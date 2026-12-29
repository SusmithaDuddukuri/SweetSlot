#!/usr/bin/env python3
"""Browser smoke test: serves dist/ and visits every route, failing on console errors.
Requires: pip install playwright (and a Chrome/Chromium). Usage: python3 tools/e2e_crawl.py"""
import json, os, re, subprocess, sys, time

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 4791
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "-d", os.path.join(ROOT, "dist")], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
BASE = f"http://localhost:{PORT}/#"
errors, checks = [], 0
mods = json.loads(re.search(r"MODULES: ModuleMeta\[\] = (\[.*?\n\]);", open(os.path.join(ROOT, "src/generated/registry.ts")).read(), re.S).group(1))


def check(cond, msg):
    global checks
    checks += 1
    if not cond:
        errors.append(msg)
        print("FAIL:", msg)


with sync_playwright() as p:
    exe = next((x for x in ("/usr/bin/google-chrome", "/usr/bin/chromium") if os.path.exists(x)), None)
    b = p.chromium.launch(executable_path=exe, args=["--no-sandbox"])
    page = b.new_page(viewport={"width": 1400, "height": 900})
    PNG = bytes.fromhex("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360f8cfc0f01f0005000201a5f645400000000049454e44ae426082")
    page.route("**/images.unsplash.com/**", lambda r: r.fulfill(status=200, content_type="image/png", body=PNG))
    page.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type in ("error", "warning") else None)
    page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
    page.on("requestfailed", lambda r: errors.append(f"requestfailed: {r.url}"))

    def go(path, expect=None, settle=250):
        page.goto(BASE + path)
        page.wait_for_selector("main h1, main h2, main .empty", timeout=15000)
        page.wait_for_function("!document.querySelector('.spinner-wrap')", timeout=15000)
        page.wait_for_timeout(settle)
        body = page.inner_text("main")
        check("Something went wrong" not in body, f"crash on {path}")
        if expect: check(expect in body, f"{path} missing '{expect}'")

    links = set()

    def harvest():
        for h in page.eval_on_selector_all("a[href^='#/']", "els => els.map(e => e.getAttribute('href'))"):
            links.add(h[1:])

    def gostore(path, expect=None):
        go(path, expect); harvest()
        check("Page not found" not in page.inner_text("main"), f"store page {path} is a 404")

    def signin_admin():
        go("/admin/login", "Admin sign in")
        page.fill("#email", "admin@sweetslot.example"); page.fill("#pw", "admin123"); page.click("main form button[type=submit]")
        page.wait_for_selector("text=Open orders", timeout=15000)

    # ---------------- storefront (anonymous) ----------------
    gostore("/", "Shop by category"); check(page.locator(".pcard img, .pcard svg").count() >= 8, "home shows product images")
    for slug in ("cakes", "chocolates", "pastries", "gift-boxes"):
        gostore(f"/shop/{slug}"); check(page.locator(".pcard").count() > 0, f"{slug} has products")
    gostore("/shop");
    page.select_option("#sort", "low"); check(page.locator(".pcard").count() > 0, "sort works")
    page.check(".filters label:has-text(\"Eggless\") input"); page.wait_for_timeout(200); check(page.locator(".pcard").count() > 0, "eggless filter")
    page.click("button:has-text('Clear filters')")
    gostore("/shop?q=chocolate"); check(page.locator(".pcard").count() > 0, "shop search")
    go("/shop/nonsense", "Category not found")
    gostore("/shop/cakes"); page.click(".pcard:not(.sold) >> nth=0"); page.wait_for_selector("text=Add to cart"); harvest()
    page.click("button[role=radio] >> nth=1"); page.fill("#msg", "Happy Birthday"); page.click("button:has-text('Add to cart')")
    page.wait_for_selector(".cart-n"); check(page.inner_text(".cart-n") == "1", "cart count after add")
    gostore("/shop/chocolates"); page.click(".pcard:not(.sold) >> nth=0"); page.wait_for_selector("text=Pack size"); page.click("button:has-text('Buy now')")
    page.wait_for_selector("text=Your cart"); page.wait_for_timeout(400); check(page.locator(".line").count() == 2, "cart has two lines"); harvest()
    page.click("button[aria-label^='Increase quantity of'] >> nth=0"); page.wait_for_timeout(150)
    page.click("button:has-text('Remove') >> nth=1"); check(page.locator(".line").count() == 1, "remove line")
    go("/product/cakes/nope", "Product not found"); go("/info/zzz", "Page not found")
    for pg in ("about", "delivery", "faq", "terms", "contact"): gostore(f"/info/{pg}")
    page.fill("#c-n", "Test"); page.fill("#c-m", "Hello, do you deliver to Jorhat?"); page.click("main form button[type=submit]"); page.wait_for_selector("text=Thanks, we got your message")
    gostore("/track"); page.fill("#tref", "ORD-1001"); page.click("main form button[type=submit]"); page.wait_for_selector("text=Order ORD-1001")
    page.fill("#tref", "NOPE-1"); page.click("main form button[type=submit]"); check("could not find" in page.inner_text("main"), "track unknown order")
    gostore("/custom-cake"); check("Sign in to order a custom cake" in page.inner_text("main"), "custom cake asks for sign in")

    # ---------------- guards ----------------
    go("/checkout", "Welcome back"); check("signin" in page.url and "next=" in page.url, "checkout redirects to sign in")
    go("/account", "Welcome back"); go("/admin", "Admin sign in"); go("/m/orders", "Admin sign in")

    # ---------------- sign up / sign in / sign out ----------------
    go("/signup", "Create your account")
    page.click("main form button[type=submit]"); check("Enter your name" in page.inner_text("main"), "signup validation")
    page.fill("#su-name", "Test Buyer"); page.fill("#su-email", "buyer@example.com"); page.fill("#su-phone", "9876543210")
    page.fill("#su-password", "secret1"); page.fill("#su-confirm", "secret2"); page.click("main form button[type=submit]")
    check("do not match" in page.inner_text("main"), "password mismatch")
    page.fill("#su-confirm", "secret1"); page.click("main form button[type=submit]"); page.wait_for_selector("text=Test").__class__
    page.wait_for_selector(".acct button")
    check("Test" in page.inner_text(".acct"), "signed in after signup")
    page.click(".acct button"); page.click("text=Sign out"); page.wait_for_selector("text=Sign up")
    go("/signup"); page.fill("#su-name", "Dup"); page.fill("#su-email", "buyer@example.com"); page.fill("#su-phone", "9876543210"); page.fill("#su-password", "secret1"); page.fill("#su-confirm", "secret1"); page.click("main form button[type=submit]")
    check("already exists" in page.inner_text("main"), "duplicate email blocked")
    go("/signin", "Welcome back"); page.fill("#email", "buyer@example.com"); page.fill("#pw", "wrong"); page.click("main form button[type=submit]")
    check("Incorrect" in page.inner_text("main"), "wrong password rejected")
    page.fill("#pw", "secret1"); page.click("main form button[type=submit]"); page.wait_for_selector(".acct button")
    page.click(".acct button"); page.click("text=Sign out"); page.wait_for_selector("text=Sign up")

    # demo customer: checkout flow
    go("/signin?next=%2Fcheckout"); page.click("button:has-text('Use demo login')")
    page.wait_for_selector("text=Checkout"); check("/checkout" in page.url, "signin returns to checkout via next")
    page.click("button:has-text('Place order')"); check("full delivery address" in page.inner_text("main"), "checkout validation")
    page.fill("#addr", "12 MG Road, near the park"); page.fill("#coupon", "SWEET10"); page.click("button:has-text('Apply')"); page.wait_for_timeout(300)
    check("applied" in page.inner_text("main"), "coupon applies"); page.fill("#coupon", "BADCODE"); page.click("button:has-text('Apply')"); page.wait_for_timeout(300); check("not valid" in page.inner_text("main"), "bad coupon rejected")
    page.fill("#coupon", "SWEET10"); page.click("button:has-text('Apply')")
    page.click("button:has-text('Place order')"); page.wait_for_selector("text=Your order is placed")
    oid_url = page.url; harvest()
    page.click("text=View order"); page.wait_for_selector("text=Items"); check("Placed" in page.inner_text("main h1"), "new order is Placed")
    page.click("button:has-text('Cancel order')"); page.click(".modal button.btn-danger"); page.wait_for_selector("text=This order was cancelled")
    gostore("/account/orders"); check(page.locator("table tbody tr").count() >= 9, "demo customer order history")
    page.click("table tbody tr >> nth=1 >> a >> nth=0"); page.wait_for_selector("text=Details")
    gostore("/account"); page.fill("#pn", "Demo Customer 2"); page.click("button:has-text('Save profile')"); page.wait_for_selector("text=Profile saved")
    page.fill("#cp", "bad"); page.fill("#np", "newpass1"); page.click("button:has-text('Update password')"); check("incorrect" in page.inner_text("main"), "wrong current password")
    gostore("/custom-cake"); page.fill("#cc-w", "20"); page.click("button:has-text('Add to cart')"); check("between 0.5 and 10" in page.inner_text("main"), "custom cake weight validation")
    page.fill("#cc-w", "2"); page.click("button[role=radio]:has-text('Fondant')"); page.fill("#cc-m", "Happy Birthday"); page.click("button:has-text('Add to cart')")
    page.wait_for_selector("text=Your cart"); check("Custom" in page.inner_text("main") and page.locator(".line").count() == 1, "custom cake in cart")
    page.click("main a.btn:has-text(\"Checkout\")"); page.fill("#addr", "12 MG Road, near the park"); page.click("button:has-text('Place order')"); page.wait_for_selector("text=Your order is placed")
    gostore("/custom-cake"); page.click("button:has-text('Request a custom quote')"); page.wait_for_selector("text=Request received")
    gostore("/account/custom"); check(page.locator("table tbody tr").count() >= 2, "custom cakes listed in account")
    check(page.locator("button:has-text('Order this cake')").count() >= 1, "approved custom cake can be ordered")
    go("/admin", "Admin access only")

    # ---------------- mobile layout ----------------
    page.set_viewport_size({"width": 390, "height": 800})
    for path in ("/", "/shop", "/shop/cakes", "/cart", "/signin", "/account/orders", "/info/faq", "/track", "/custom-cake", "/account/custom"):
        go(path); check(page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"), f"mobile overflow on {path}")
    go("/shop/cakes"); page.click(".pcard:not(.sold) >> nth=0"); page.wait_for_selector("text=Add to cart")
    check(page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"), "mobile overflow on product page")
    page.click("button.burger"); check(page.locator(".snav.open").count() == 1, "mobile menu opens")
    page.set_viewport_size({"width": 1400, "height": 900})
    page.click(".acct button"); page.click("text=Sign out"); page.wait_for_selector("text=Sign up")

    # ---------------- admin ----------------
    go("/admin/login", "Admin sign in"); page.fill("#email", "admin@sweetslot.example"); page.fill("#pw", "bad"); page.click("main form button[type=submit]"); check("Incorrect" in page.inner_text("main"), "admin wrong pw")
    signin_admin(); go("/admin", "Open orders"); go("/map"); page.wait_for_timeout(500)
    check(page.locator("svg.map circle.marker").count() > 100, "map markers render")
    page.locator("svg.map circle.marker").first.click(force=True)
    check("Open record" in page.inner_text(".map-side"), "map marker select")
    go("/search?q=assam"); page.wait_for_function("document.body.innerText.includes('matches in')", timeout=60000)
    go("/modules"); go("/settings"); go("/about"); go("/tools/calendar", "Booking calendar"); go("/tools/quote", "Price breakdown")
    go("/nope/nothing", "Page not found"); go("/m/ghost", "Module not found"); go("/m/orders/zzz", "Record not found")

    for m in mods:
        i = m["id"]
        go(f"/m/{i}", m["title"])
        check(page.locator("table tbody tr").count() > 0, f"{i} list has rows")
        go(f"/m/{i}?view=analytics"); go(f"/m/{i}?view=reports")
        if m["statusField"]: go(f"/m/{i}?view=board")
        go(f"/m/{i}/new", f"New {m['singular']}")
        go(f"/m/{i}/{i}-0001"); go(f"/m/{i}/{i}-0001/edit", "Save changes")

    # sidebar navigation: click every link and make sure nothing crashes
    go("/admin")
    check(page.locator("aside a").count() <= 14, "sidebar is short")
    n = page.locator("aside a").count()
    for k in range(n):
        link = page.locator("aside a").nth(k)
        if not link.is_visible():
            continue
        link.click()
        page.wait_for_selector("main h1, main h2, main .empty", timeout=15000)
        page.wait_for_function("!document.querySelector('.spinner-wrap')", timeout=15000)
        check("Something went wrong" not in page.inner_text("main"), f"sidebar link {k} crashed")

    # CRUD flow on pickup slots
    go("/m/pickup_slots/new")
    page.fill("#f-title", "Test slot"); page.fill("#f-slotDate", "2026-12-24")
    page.fill("#f-capacity", "20"); page.fill("#f-booked", "30")
    page.fill("#f-state", "Assam"); page.fill("#f-district", "Jorhat")
    page.click("form.form button[type=submit]"); page.wait_for_timeout(300)
    check("cannot exceed" in page.inner_text("main"), "cross-field validation (booked > capacity)")
    page.fill("#f-booked", "8"); page.click("form.form button[type=submit]"); page.wait_for_selector("text=Details")
    check("Test slot" in page.inner_text("main h1"), "create slot")
    page.click("text=Edit"); page.fill("#f-title", "Renamed slot"); page.click("form.form button[type=submit]"); page.wait_for_selector("text=Details")
    check("Renamed slot" in page.inner_text("main h1"), "edit slot")
    page.fill("textarea[aria-label='New note']", "hello"); page.click("text=Add note"); check("hello" in page.inner_text("main"), "notes")
    page.click("button:has-text('Delete')"); page.click(".modal button.btn-danger"); page.wait_for_selector("table")
    go("/m/pickup_slots"); page.fill("input[aria-label='Search Pickup slots']", "Renamed slot"); page.wait_for_timeout(400)
    check(page.locator("table tbody tr").count() == 0, "deleted slot gone")

    # list interactions
    go("/m/orders"); page.click("th button:has-text('Total')"); page.click("button:has-text('Next')"); check("Page 2" in page.inner_text(".pagination"), "pagination")
    page.click("button:has-text('Filters')"); page.select_option("select[aria-label='Filter field']", "total"); page.select_option("select[aria-label='Filter operator']", "gte")
    page.fill("input[aria-label='Value']", "5000"); page.click("text=Add filter"); page.wait_for_timeout(300)
    check(page.locator(".chip").count() >= 1, "filter chip added")
    go("/m/orders?view=board"); check(page.locator(".board-card").count() > 0, "board cards")
    # quote builder -> order
    go("/tools/quote"); page.fill("#q-weight", "2.5"); page.select_option("#q-design", "fondant"); page.click("text=Create order"); page.wait_for_selector("text=Details")
    check("ORD-" in page.inner_text("main h1"), "quote creates order")
    # calendar
    go("/tools/calendar"); page.locator(".cal-day").first.click(); check(page.locator(".cal-day.on").count() == 1, "calendar day select")
    page.click("button[aria-label='Next month']"); page.click("button[aria-label='Previous month']")
    # theme
    page.click("text=Theme:"); check(page.evaluate("document.documentElement.dataset.theme") in ("light", "dark"), "theme toggles")
    # admin -> store and back, sign out
    page.click("text=View store"); page.wait_for_selector("text=Shop by category")
    page.click(".acct button"); page.click("text=Admin panel"); page.wait_for_selector("text=Open orders")
    # link audit: every internal link seen on store pages must resolve
    skip = re.compile(r"^/(order-success|checkout|account/orders/)")
    for h in sorted(links):
        if skip.match(h): continue
        go(h)
        body = page.inner_text("main")
        check("Page not found" not in body and "not found" not in body.lower().replace("could not find", ""), f"broken link {h}")
    go("/admin", "Open orders"); page.click("header button:has-text('Sign out')"); page.wait_for_selector("text=Sign up")
    go("/m/orders", "Admin sign in")
    b.close()
srv.terminate()
print(f"{checks} checks, {len(errors)} problems")
for e in errors[:30]: print(" -", e)
sys.exit(1 if errors else 0)
