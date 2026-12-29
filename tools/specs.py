"""Entity specifications for SweetSlot (cake and chocolate booking platform).

Field mini-language:  key:type[(args)][!][*]
  !  required         *  shown as a default table column
  types: text longtext int number money percent date enum bool email phone lat lng ref
  args:  int(0..500 kg)   enum(A|B|C)   ref(module)   bool(0.8)   int(<=capacity)
Title templates support {field} tokens plus {person} {org} {city} {city2} {district} {state}
{n} {code} {plate} and {pick:A|B|C}.
"""

GROUPS = [
    ("Bookings & Orders", "🎂"),
    ("Catalogue", "🍫"),
    ("Kitchen & Production", "🧑‍🍳"),
    ("Customers & Marketing", "💌"),
    ("Stores & Delivery", "🏬"),
    ("Finance", "💳"),
]

GEO = ["state:text!*", "district:text!*", "lat:lat!", "lng:lng!"]
LOC = ["state:text!*", "district:text!*"]
FLAV = "Chocolate Truffle|Vanilla Bean|Red Velvet|Butterscotch|Black Forest|Mango|Pineapple|Coffee Walnut|Lemon Drizzle|Rasmalai|Blueberry|Pistachio"
OCC = "Birthday|Anniversary|Wedding|Festival|Corporate|Baby Shower|Graduation|Just Because"
SLOT = "9am-12pm|12pm-3pm|3pm-6pm|6pm-9pm"
PAY = "UPI|Card|Netbanking|Wallet|Cash"
ALLERGEN = "None|Nuts|Dairy|Gluten|Eggs|Soy"
FEST = "Diwali|Christmas|Eid|Valentine's Day|Raksha Bandhan|Holi|New Year|Mother's Day"

ENTITIES = []


def E(id, singular, title, group, icon, desc, tpl, fields, status=None, date=None, name=None):
    flat = []
    for f in fields:
        flat.extend(f if isinstance(f, list) else [f])
    ENTITIES.append(dict(id=id, singular=singular, title=title, group=group, icon=icon, desc=desc,
                         tpl=tpl, fields=flat, status=status, date=date, name=name))


# ------------------------------------------------------------ Bookings & Orders
E("orders", "Order", "Orders", "Bookings & Orders", "🎂",
  "Cake, chocolate and gift orders from placement to delivery.", "ORD-{n}",
  ["reference:text!*", "customer:ref(customers)*", "store:ref(stores)*", "status:enum(Placed|Confirmed|Baking|Ready|Out for Delivery|Delivered|Cancelled)!*",
   "orderDate:date!*", "deliveryDate:date!*", "deliveryType:enum(Pickup|Home Delivery|Courier)!", "occasion:enum(" + OCC + ")!*", "items:int(1..12)", "total:money(299..60000)!*",
   "advancePaid:money(0..30000)", "paymentStatus:enum(Unpaid|Advance Paid|Paid|Refunded)!*", "slot:enum(" + SLOT + ")", "giftWrap:bool(0.3)", "messageOnCake:text", GEO, "notes:longtext"],
  status="status", date="orderDate", name="reference")

E("custom_cakes", "Custom cake request", "Custom cake requests", "Bookings & Orders", "🎨",
  "Design-your-own cake requests with quotes and approvals.", "{shape} {flavour} cake for {occasion}",
  ["title:text!*", "customer:ref(customers)*", "status:enum(Submitted|Quoted|Approved|In Design|Baking|Delivered|Declined)!*", "flavour:enum(" + FLAV + ")!*",
   "shape:enum(Round|Square|Heart|Tiered|Number|Cupcake Tower)!", "occasion:enum(" + OCC + ")!", "weightKg:number(0.5..10 kg)*", "tiers:int(1..5)", "eggless:bool(0.4)", "sugarFree:bool(0.1)",
   "theme:text", "referenceImages:int(0..6)", "requestedFor:date!*", "budget:money(500..50000)*", "quote:money(500..60000)", "designer:ref(staff)", "notes:longtext"],
  status="status", date="requestedFor")

E("tasting_bookings", "Tasting booking", "Tasting bookings", "Bookings & Orders", "🥄",
  "Tasting sessions booked for weddings, events and new flavours.", "Tasting - {person}",
  ["title:text!*", "customer:ref(customers)*", "store:ref(stores)", "status:enum(Booked|Confirmed|Completed|No Show|Cancelled)!*", "sessionDate:date!*", "slot:enum(" + SLOT + ")",
   "guests:int(1..10)*", "packageType:enum(Cake|Chocolate|Wedding Menu|Dessert Table)", "fee:money(0..2500)", "creditedToOrder:bool(0.5)", "host:ref(staff)", "feedbackScore:number(1..5)", "notes:longtext"],
  status="status", date="sessionDate")

E("pickup_slots", "Pickup slot", "Pickup slots", "Bookings & Orders", "🕑",
  "Store pickup and delivery slot capacity by day.", "{city} slot {n}",
  ["title:text!*", "store:ref(stores)*", "slotDate:date!*", "window:enum(" + SLOT + ")!*", "capacity:int(5..60)!*", "booked:int(<=capacity)!*", "status:enum(Open|Filling Fast|Full|Closed)!*",
   "fastLane:bool(0.2)", "surchargePercent:percent", LOC], status="status", date="slotDate")

E("delivery_runs", "Delivery run", "Delivery runs", "Bookings & Orders", "🛵",
  "Grouped delivery routes with stops, cold chain and timing.", "Run {code}",
  ["runCode:text!*", "partner:ref(delivery_partners)*", "store:ref(stores)", "status:enum(Scheduled|Loading|On Route|Completed|Delayed|Cancelled)!*", "runDate:date!*",
   "vehicle:enum(Bike|Scooter|Van|Cold Van)", "stops:int(1..20)*", "distanceKm:number(2..90 km)", "coldChain:bool(0.4)", "onTimePercent:percent", "temperatureC:number(2..12 °C)", GEO],
  status="status", date="runDate", name="runCode")

E("subscriptions", "Subscription", "Subscriptions", "Bookings & Orders", "🔁",
  "Recurring chocolate boxes, cupcakes and birthday clubs.", "{person} - {plan}",
  ["title:text!*", "customer:ref(customers)*", "plan:enum(Monthly Chocolate Box|Weekly Cupcakes|Birthday Club|Dessert of the Week|Corporate Hamper)!*",
   "status:enum(Active|Paused|Cancelled|Expired|Trial)!*", "startDate:date!*", "nextDelivery:date*", "price:money(299..9999)", "frequency:enum(Weekly|Fortnightly|Monthly)", "box:enum(Small|Medium|Large)",
   "autoRenew:bool(0.7)", "giftSubscription:bool(0.15)", "discountPercent:percent", "paymentMode:enum(" + PAY + ")", "pausedCount:int(0..6)"], status="status", date="startDate")

E("gift_orders", "Gift order", "Gift orders", "Bookings & Orders", "🎁",
  "Gifts sent to someone else with message cards.", "GFT-{n}",
  ["reference:text!*", "sender:ref(customers)*", "recipientName:text!", "recipientCity:text*", "status:enum(Placed|Packed|In Transit|Delivered|Returned)!*", "giftBox:ref(gift_boxes)",
   "occasion:enum(" + OCC + ")", "deliveryDate:date!*", "surprise:bool(0.4)", "anonymous:bool(0.1)", "cardStyle:enum(Classic|Floral|Playful|Elegant)", "total:money(399..15000)*", "message:longtext"],
  status="status", date="deliveryDate", name="reference")

E("corporate_orders", "Corporate order", "Corporate orders", "Bookings & Orders", "🏢",
  "Bulk and corporate gifting orders.", "{company} order {n}",
  ["title:text!*", "company:text!*", "contactPerson:text", "phone:phone", "email:email", "status:enum(Enquiry|Quoted|Confirmed|Delivered|Invoiced|Lost)!*", "quantity:int(20..5000)*", "eventDate:date!*",
   "budget:money(10000..2000000)", "invoiceTerms:enum(Advance|Net 15|Net 30)", "logoPrinting:bool(0.5)", "salesRep:ref(staff)", LOC, "notes:longtext"], status="status", date="eventDate")

E("festival_preorders", "Festival pre-order", "Festival pre-orders", "Bookings & Orders", "🪔",
  "Pre-bookings for festive boxes and seasonal cakes.", "{festival} pre-order {n}",
  ["title:text!*", "festival:enum(" + FEST + ")!*", "customer:ref(customers)*", "product:ref(gift_boxes)", "status:enum(Reserved|Confirmed|Ready|Delivered|Cancelled)!*", "quantity:int(1..200)*",
   "deliveryDate:date!*", "deposit:money(0..20000)", "price:money(399..90000)*", "slot:enum(" + SLOT + ")", LOC], status="status", date="deliveryDate")

E("cancellations", "Cancellation", "Cancellations", "Bookings & Orders", "🚫",
  "Cancellation requests and refund handling.", "CAN-{n}",
  ["reference:text!*", "order:ref(orders)*", "status:enum(Requested|Approved|Rejected|Refunded)!*", "reason:enum(Change of plan|Late delivery|Wrong item|Quality issue|Duplicate order|Payment failed|Event cancelled)!*",
   "requestedOn:date!*", "refundAmount:money(0..60000)*", "fee:money(0..5000)", "handledBy:ref(staff)", "hoursBeforeDelivery:int(0..240 h)", "notes:longtext"],
  status="status", date="requestedOn", name="reference")

# ------------------------------------------------------------ Catalogue
E("cakes", "Cake", "Cakes", "Catalogue", "🍰", "Cake catalogue with flavours, sizes and pricing.",
  "{flavour} {pick:Cake|Gateau|Torte|Cheesecake|Layer Cake}",
  ["name:text!*", "flavour:enum(" + FLAV + ")!*", "category:enum(Classic|Premium|Eggless|Sugar-free|Vegan|Wedding|Kids)!*", "status:enum(Available|Limited|Sold Out|Discontinued|Seasonal)!*",
   "basePrice:money(299..8000)!*", "pricePerKg:money(400..2500)*", "minWeightKg:number(0.5..2 kg)", "maxWeightKg:number(2..10 kg)", "prepHours:int(4..72 h)", "shelfLifeDays:int(1..7 d)",
   "calories:int(250..520)", "eggless:bool(0.4)", "vegan:bool(0.1)", "bestseller:bool(0.2)", "rating:number(3.5..5)*", "allergen:enum(" + ALLERGEN + ")"], status="status")

E("chocolates", "Chocolate", "Chocolates", "Catalogue", "🍫", "Chocolate range: truffles, bars, pralines and fudge.",
  "{pick:Dark|Milk|White|Ruby|Hazelnut|Salted Caramel|Orange Peel|Mint} {pick:Truffle|Bar|Praline|Bonbon|Fudge|Bark}",
  ["name:text!*", "type:enum(Dark|Milk|White|Ruby|Filled|Vegan)!*", "status:enum(Available|Limited|Sold Out|Discontinued|Seasonal)!*", "cocoaPercent:percent*", "pricePer100g:money(120..1500)!*",
   "weightG:int(25..1000 g)", "stock:int(0..5000)*", "shelfLifeDays:int(30..365 d)", "nutFree:bool(0.5)", "vegan:bool(0.2)", "handmade:bool(0.5)", "origin:enum(Belgium|Ghana|Ecuador|Karnataka|Kerala|Ivory Coast)",
   "rating:number(3.5..5)", "flavourNotes:text"], status="status")

E("pastries", "Pastry", "Pastries & cupcakes", "Catalogue", "🧁", "Cupcakes, brownies, macarons and pastries.",
  "{pick:Brownie|Cupcake|Eclair|Macaron|Donut|Croissant|Tart|Muffin} {pick:Classic|Hazelnut|Berry|Caramel|Mocha|Pistachio}",
  ["name:text!*", "category:enum(Cupcake|Brownie|Macaron|Eclair|Donut|Tart|Cookie)!*", "status:enum(Available|Limited|Sold Out|Discontinued|Seasonal)!*", "price:money(40..600)!*", "packSize:int(1..24)", "stock:int(0..800)*",
   "bakedFresh:bool(0.8)", "eggless:bool(0.3)", "calories:int(120..480)", "rating:number(3.5..5)", "allergen:enum(" + ALLERGEN + ")", "minOrder:int(1..24)"], status="status")

E("flavours", "Flavour", "Flavours", "Catalogue", "🍓", "Flavour library used across cakes and chocolates.",
  "{pick:Belgian Dark|Madagascar Vanilla|Alphonso Mango|Kashmiri Saffron|Hazelnut Praline|Rose Cardamom|Espresso|Passion Fruit|Coconut|Orange Zest}",
  ["name:text!*", "family:enum(Chocolate|Fruit|Nutty|Spice|Coffee|Floral)!*", "status:enum(Active|Testing|Retired)!*", "popularityPercent:percent*", "seasonal:bool(0.3)", "costPerKg:money(80..4000)",
   "supplier:ref(suppliers)", "vegan:bool(0.5)", "allergen:enum(" + ALLERGEN + ")", "introducedOn:date", "notes:longtext"], status="status", date="introducedOn")

E("fillings", "Filling", "Fillings", "Catalogue", "🥧", "Fillings and frostings for cakes and pastries.",
  "{pick:Dark|Milk|Salted Caramel|Strawberry|Lemon|Hazelnut|Vanilla|Coffee} {pick:Ganache|Buttercream|Compote|Custard|Cream Cheese|Praline}",
  ["name:text!*", "type:enum(Ganache|Buttercream|Fruit Compote|Custard|Cream Cheese|Praline|Caramel)!*", "status:enum(Active|Testing|Retired)!*", "costPerKg:money(60..2500)*", "shelfLifeDays:int(2..60 d)",
   "refrigerated:bool(0.7)", "allergen:enum(" + ALLERGEN + ")", "vegan:bool(0.1)", "sweetness:int(1..10)", "recipe:ref(recipes)"], status="status")

E("toppings", "Topping", "Toppings", "Catalogue", "🍒", "Toppings and decorations.",
  "{pick:Fresh Strawberries|Toasted Almonds|Rainbow Sprinkles|Fondant Flowers|Edible Gold Leaf|Chocolate Shards|Macaron Crown|Cherry|Pistachio Dust|Candy Pearls}",
  ["name:text!*", "type:enum(Fresh Fruit|Nuts|Sprinkles|Fondant|Edible Flowers|Chocolate Shards|Gold Leaf)!*", "status:enum(In Stock|Low Stock|Out of Stock|Discontinued)!*", "cost:money(5..2000)*",
   "stock:int(0..3000)", "extraCharge:money(0..800)", "vegan:bool(0.6)", "allergen:enum(" + ALLERGEN + ")", "perishable:bool(0.4)", "supplier:ref(suppliers)"], status="status")

E("design_templates", "Design template", "Design templates", "Catalogue", "🖌️", "Reusable cake design templates.",
  "{pick:Floral|Minimal|Superhero|Princess|Galaxy|Wedding Lace|Cartoon|Drip} design {n}",
  ["title:text!*", "category:enum(Birthday|Wedding|Kids|Festive|Minimal|Corporate)!*", "difficulty:enum(Easy|Medium|Hard|Master)!*", "status:enum(Draft|Live|Retired)!*", "hoursToCraft:number(0.5..16 h)*",
   "priceAddOn:money(0..9000)", "popularityPercent:percent", "designer:ref(staff)", "imageCount:int(1..12)", "tiersSupported:int(1..5)", "fondantRequired:bool(0.4)", "createdOn:date", "description:longtext"],
  status="status", date="createdOn")

E("seasonal_collections", "Seasonal collection", "Seasonal collections", "Catalogue", "🎄", "Festival and seasonal product collections.",
  "{festival} collection {n}",
  ["title:text!*", "festival:enum(" + FEST + ")!*", "status:enum(Planned|Live|Ended|Cancelled)!*", "startDate:date!*", "endDate:date*", "items:int(4..60)", "targetRevenue:money(100000..9000000)",
   "actualRevenue:money(0..9000000)", "discountPercent:percent", "bannerReady:bool(0.6)", "manager:ref(staff)", "preorderOpen:bool(0.5)", "notes:longtext"], status="status", date="startDate")

E("gift_boxes", "Gift box", "Gift boxes", "Catalogue", "🎀", "Curated gift boxes and hampers.",
  "{pick:Classic|Luxe|Celebration|Midnight|Sunrise|Heritage} {pick:Hamper|Box|Tin|Basket} {n}",
  ["name:text!*", "tier:enum(Standard|Premium|Luxury)!*", "status:enum(Available|Limited|Sold Out|Discontinued|Seasonal)!*", "price:money(399..12000)!*", "items:int(3..40)", "weightG:int(150..3000 g)",
   "includesCake:bool(0.3)", "includesCard:bool(0.8)", "reusablePackaging:bool(0.4)", "stock:int(0..900)*", "rating:number(3.5..5)", "theme:enum(Birthday|Festive|Romantic|Corporate|Thank You)", "sku:text"], status="status")

E("packaging", "Packaging item", "Packaging", "Catalogue", "📦", "Boxes, ribbons, cards and cooler bags.",
  "{pick:Cake Box|Chocolate Box|Satin Ribbon|Greeting Card|Cooler Bag|Gift Tin|Wrapper} {pick:Small|Medium|Large|Premium}",
  ["item:text!*", "type:enum(Cake Box|Chocolate Box|Ribbon|Card|Cooler Bag|Tin|Wrapper)!*", "status:enum(In Stock|Low Stock|Out of Stock|On Order)!*", "stock:int(0..20000)*", "reorderLevel:int(0..3000)",
   "unitCost:money(2..400)", "supplier:ref(suppliers)", "recyclable:bool(0.7)", "customBranded:bool(0.4)", "leadDays:int(1..30 d)"], status="status", name="item")

E("price_lists", "Price list", "Price lists", "Catalogue", "🏷️", "Pricing rules, discounts and surcharges.",
  "{pick:Standard|Festive|Weekend|Corporate|Early Bird} pricing {n}",
  ["title:text!*", "status:enum(Draft|Active|Expired)!*", "startDate:date!*", "endDate:date", "discountPercent:percent*", "appliesTo:enum(Cakes|Chocolates|Gift Boxes|All)", "minOrder:money(0..5000)",
   "rushFee:money(0..1500)", "weekendSurchargePercent:percent", "createdBy:ref(staff)", "approved:bool(0.7)"], status="status", date="startDate")

# ------------------------------------------------------------ Kitchen & Production
E("production_batches", "Production batch", "Production batches", "Kitchen & Production", "🏭", "Baking and chocolate-making batches.", "Batch {code}",
  ["batchCode:text!*", "product:enum(Cakes|Chocolates|Pastries|Cookies|Fillings)!*", "status:enum(Planned|Mixing|Baking|Cooling|Decorating|Packed|Rejected)!*", "plannedOn:date!*", "units:int(10..800)*",
   "yieldPercent:percent", "baker:ref(staff)", "oven:ref(equipment)", "durationHours:number(0.5..14 h)", "store:ref(stores)", "costPerUnit:money(10..900)", "qualityScore:number(1..10)", "wastePercent:percent",
   "recipe:ref(recipes)"], status="status", date="plannedOn", name="batchCode")

E("recipes", "Recipe", "Recipes", "Kitchen & Production", "📖", "Tested recipes with yields and costs.",
  "{flavour} {pick:cake|ganache|truffle|brownie|frosting|cookie} recipe",
  ["title:text!*", "flavour:enum(" + FLAV + ")", "category:enum(Cake|Chocolate|Pastry|Filling|Frosting|Cookie)!*", "status:enum(Draft|Tested|Approved|Retired)!*", "version:number(1..9)", "yields:int(1..120)",
   "prepMinutes:int(10..240 min)", "bakeMinutes:int(0..120 min)", "ovenTempC:int(0..220 °C)", "difficulty:enum(Easy|Medium|Hard)", "costPerUnit:money(10..1500)*", "author:ref(staff)", "vegan:bool(0.15)",
   "allergen:enum(" + ALLERGEN + ")", "instructions:longtext"], status="status")

E("ingredients", "Ingredient", "Ingredients", "Kitchen & Production", "🌾", "Raw materials with stock levels and expiry.",
  "{pick:Cocoa Powder|Dark Couverture|Unsalted Butter|Cake Flour|Caster Sugar|Eggs|Fresh Cream|Vanilla Extract|Almonds|Hazelnuts|Cream Cheese|Food Colour|Gelatin|Condensed Milk}",
  ["name:text!*", "category:enum(Dairy|Cocoa|Flour & Sugar|Nuts|Flavouring|Fruit|Colour & Decor)!*", "status:enum(In Stock|Low Stock|Out of Stock|Expired)!*", "stock:number(0..5000 kg)*", "unit:enum(Kg|Litres|Pieces)",
   "reorderLevel:int(0..800)", "unitCost:money(20..3000)", "supplier:ref(suppliers)", "expiryDate:date*", "storage:enum(Room|Chilled|Frozen)", "organic:bool(0.2)", "allergen:enum(" + ALLERGEN + ")",
   "batchNumber:text", "receivedOn:date"], status="status", date="receivedOn")

E("suppliers", "Supplier", "Suppliers", "Kitchen & Production", "🚚", "Approved ingredient and packaging suppliers.",
  "{pick:Golden|Sweet|Fresh|Royal|Heritage|Pure} {pick:Dairy|Cocoa|Mills|Farms|Packaging|Spices} {pick:Co.|Traders|Exports}",
  ["name:text!*", "category:enum(Dairy|Cocoa|Flour & Sugar|Nuts & Fruit|Packaging|Equipment)!*", "status:enum(Approved|Trial|Blacklisted|Inactive)!*", "rating:number(1..5)*", "contactPerson:text", "phone:phone",
   "email:email", "leadDays:int(1..21 d)", "minOrder:money(1000..300000)", "paymentTerms:enum(Advance|Net 15|Net 30|Net 45)", "reliabilityPercent:percent", "certification:enum(FSSAI|Organic|Fairtrade|ISO 22000|None)",
   "onboardedOn:date", LOC], status="status", date="onboardedOn")

E("purchase_orders", "Purchase order", "Purchase orders", "Kitchen & Production", "🧾", "Stock purchase orders to suppliers.", "PO-{n}",
  ["reference:text!*", "supplier:ref(suppliers)*", "store:ref(stores)", "status:enum(Draft|Sent|Confirmed|Received|Partially Received|Cancelled)!*", "orderedOn:date!*", "expectedOn:date*", "items:int(1..40)",
   "total:money(1000..900000)!*", "paymentStatus:enum(Unpaid|Part Paid|Paid)", "freight:money(0..9000)", "approvedBy:text", "notes:longtext"], status="status", date="orderedOn", name="reference")

E("stock_movements", "Stock movement", "Stock movements", "Kitchen & Production", "🔄", "Ingredient receipts, usage, waste and transfers.", "MOV-{n}",
  ["reference:text!*", "ingredient:ref(ingredients)*", "type:enum(Received|Used|Wasted|Transferred|Adjusted)!*", "quantity:number(0.1..500 kg)!*", "movedOn:date!*", "store:ref(stores)", "batch:ref(production_batches)",
   "status:enum(Posted|Pending|Reversed)!*", "performedBy:ref(staff)", "reason:text", "unitCost:money(20..3000)", "balanceAfter:number(0..5000 kg)"], status="status", date="movedOn", name="reference")

E("equipment", "Equipment", "Equipment", "Kitchen & Production", "🔧", "Ovens, mixers, tempering machines and chillers.",
  "{pick:Convection Oven|Planetary Mixer|Tempering Machine|Chocolate Melter|Blast Chiller|Display Fridge|Dough Sheeter|Cake Turntable} {n}",
  ["name:text!*", "type:enum(Oven|Mixer|Tempering|Chiller|Display|Decorating|Packing)!*", "status:enum(Operational|In Use|Maintenance|Broken|Retired)!*", "store:ref(stores)*", "purchasedOn:date", "lastService:date",
   "nextService:date*", "powerKw:number(0.2..30 kW)", "warrantyUntil:date", "cost:money(5000..2500000)", "supplier:ref(suppliers)", "energyRating:enum(A|B|C|D)"], status="status", date="purchasedOn")

E("maintenance_logs", "Maintenance log", "Maintenance logs", "Kitchen & Production", "🛠️", "Preventive and corrective maintenance records.", "MNT-{n}",
  ["reference:text!*", "equipment:ref(equipment)*", "status:enum(Scheduled|In Progress|Completed|Deferred)!*", "type:enum(Preventive|Repair|Calibration|Cleaning|Inspection)!*", "performedOn:date!*", "technician:text",
   "cost:money(0..250000)*", "downtimeHours:number(0..96 h)", "partsReplaced:int(0..8)", "nextDue:date", "notes:longtext"], status="status", date="performedOn", name="reference")

E("quality_checks", "Quality check", "Quality checks", "Kitchen & Production", "✅", "Batch quality inspections.", "QC-{n}",
  ["reference:text!*", "batch:ref(production_batches)*", "status:enum(Passed|Failed|Rework|Pending)!*", "checkedOn:date!*", "inspector:ref(staff)", "tasteScore:number(1..10)*", "textureScore:number(1..10)",
   "appearanceScore:number(1..10)", "weightVariancePercent:number(0..8)", "temperatureC:number(-20..30 °C)", "packagingOk:bool(0.9)", "allergenLabelOk:bool(0.95)", "notes:longtext"],
  status="status", date="checkedOn", name="reference")

E("waste_logs", "Waste log", "Waste logs", "Kitchen & Production", "🗑️", "Wasted and returned products.", "WST-{n}",
  ["reference:text!*", "item:text!", "reason:enum(Overbaked|Dropped|Expired|Customer Return|Spoiled|Display Over|Wrong Order)!*", "quantity:int(1..200)*", "loggedOn:date!*", "store:ref(stores)", "cost:money(20..40000)",
   "preventable:bool(0.6)", "loggedBy:ref(staff)", "status:enum(Logged|Reviewed|Actioned)!*", "notes:longtext"], status="status", date="loggedOn", name="reference")

E("cold_storage", "Cold storage unit", "Cold storage", "Kitchen & Production", "🧊", "Fridges and freezers with live temperature.", "Cold unit {code}",
  ["unitCode:text!*", "store:ref(stores)*", "type:enum(Walk-in|Display Chiller|Freezer|Blast Chiller|Chocolate Cabinet)!*", "status:enum(Normal|Alarm|Defrosting|Offline)!*", "temperatureC:number(-22..18 °C)*",
   "targetC:number(-20..16 °C)", "humidityPercent:percent", "capacityLitres:int(100..4000 L)", "utilisationPercent:percent", "lastDefrost:date", "sensorOk:bool(0.9)"], status="status", date="lastDefrost", name="unitCode")

# ------------------------------------------------------------ Customers & Marketing
E("customers", "Customer", "Customers", "Customers & Marketing", "🧑", "Customer profiles, preferences and lifetime value.", "{person}",
  ["name:text!*", "status:enum(Active|New|Lapsed|VIP|Blocked)!*", "email:email!", "phone:phone!", "joinedOn:date!*", "ordersCount:int(0..120)*", "lifetimeValue:money(0..400000)*",
   "preferredFlavour:enum(" + FLAV + ")", "dietary:enum(None|Eggless|Vegan|Sugar-free|Nut-free)", "birthday:date", "anniversary:date", "marketingOptIn:bool(0.7)",
   "loyaltyTier:enum(Bronze|Silver|Gold|Platinum)", "referredBy:ref(customers)", LOC], status="status", date="joinedOn")

E("loyalty_members", "Loyalty member", "Loyalty members", "Customers & Marketing", "⭐", "Points, tiers and rewards.", "{person}",
  ["name:text!*", "customer:ref(customers)*", "tier:enum(Bronze|Silver|Gold|Platinum)!*", "status:enum(Active|Inactive|Suspended)!*", "points:int(0..40000)*", "nextTierPoints:int(0..20000)", "joinedOn:date!*",
   "lastEarnedOn:date", "pointsRedeemed:int(0..30000)", "birthdayPerk:bool(0.6)", "expiringPoints:int(0..3000)"], status="status", date="joinedOn")

E("reviews", "Review", "Reviews", "Customers & Marketing", "💬", "Customer reviews and ratings.", "Review {n}",
  ["title:text!*", "customer:ref(customers)*", "order:ref(orders)", "rating:int(1..5)!*", "status:enum(Pending|Published|Flagged|Removed)!*", "product:enum(Cake|Chocolate|Pastry|Gift Box|Service)!*", "reviewedOn:date!*",
   "verifiedPurchase:bool(0.8)", "helpfulVotes:int(0..120)", "replied:bool(0.4)", "sentiment:enum(Positive|Neutral|Negative)", "photos:int(0..5)", "comment:longtext"], status="status", date="reviewedOn")

E("coupons", "Coupon", "Coupons", "Customers & Marketing", "🎟️", "Discount codes and usage.", "{pick:SWEET|CAKE|CHOC|FEAST|YUM|BAKE}{n}",
  ["code:text!*", "type:enum(Percent|Flat|Free Delivery|BOGO)!*", "status:enum(Active|Scheduled|Expired|Disabled)!*", "value:int(5..1000)*", "startDate:date!*", "endDate:date*", "usageLimit:int(10..5000)!", "used:int(<=usageLimit)*",
   "minOrder:money(0..5000)", "firstOrderOnly:bool(0.3)", "campaign:ref(campaigns)", "appliesTo:enum(Cakes|Chocolates|Gift Boxes|All)", "stackable:bool(0.1)"], status="status", date="startDate", name="code")

E("campaigns", "Campaign", "Campaigns", "Customers & Marketing", "📣", "Marketing campaigns with budget and results.",
  "{pick:Valentine|Diwali|Birthday|Monsoon|Weekend|Wedding Season|Loyalty} campaign {n}",
  ["title:text!*", "channel:enum(Email|SMS|Instagram|WhatsApp|In-store|Influencer)!*", "status:enum(Draft|Scheduled|Live|Completed|Paused)!*", "startDate:date!*", "endDate:date", "budget:money(5000..2000000)*",
   "spent:money(0..2000000)", "impressions:int(1000..5000000)", "clicks:int(10..200000)", "ordersGenerated:int(0..8000)*", "revenue:money(0..9000000)", "owner:ref(staff)", "audience:enum(All|New|Lapsed|VIP|Corporate)"],
  status="status", date="startDate")

E("referrals", "Referral", "Referrals", "Customers & Marketing", "🤝", "Refer-a-friend tracking.", "REF-{n}",
  ["reference:text!*", "referrer:ref(customers)*", "referee:ref(customers)", "status:enum(Invited|Signed Up|First Order|Rewarded|Expired)!*", "invitedOn:date!*", "reward:money(50..500)*",
   "channel:enum(Link|Code|In-store)", "orderValue:money(299..20000)", "rewardPaid:bool(0.5)", "code:text"], status="status", date="invitedOn", name="reference")

E("subscribers", "Newsletter subscriber", "Newsletter subscribers", "Customers & Marketing", "📰", "Email subscribers and engagement.", "{person}",
  ["name:text!*", "email:email!*", "status:enum(Subscribed|Unsubscribed|Bounced|Pending)!*", "source:enum(Website|Store|Instagram|Event|Referral)", "subscribedOn:date!*", "openRate:percent*", "clickRate:percent",
   "frequency:enum(Weekly|Monthly|Festive Only)", "preference:enum(Cakes|Chocolates|Offers|All)", "lastOpenedOn:date", LOC], status="status", date="subscribedOn")

E("complaints", "Complaint", "Complaints", "Customers & Marketing", "😟", "Customer complaints and resolutions.", "CMP-{n}",
  ["reference:text!*", "order:ref(orders)", "customer:ref(customers)*", "status:enum(Open|Investigating|Resolved|Escalated|Closed)!*",
   "category:enum(Late Delivery|Damaged Cake|Wrong Design|Taste Quality|Missing Item|Allergen Concern|Staff Behaviour)!*", "severity:enum(Low|Moderate|High|Critical)!*", "raisedOn:date!*", "assignedTo:ref(staff)",
   "resolutionHours:number(0.5..240 h)", "compensation:money(0..20000)", "satisfied:bool(0.6)", "channel:enum(Phone|Email|App|Store|Social)", "description:longtext"],
  status="status", date="raisedOn", name="reference")

E("gift_cards", "Gift card", "Gift cards", "Customers & Marketing", "💳", "Prepaid gift cards.", "GC-{n}",
  ["code:text!*", "status:enum(Active|Redeemed|Expired|Cancelled)!*", "value:money(250..10000)!*", "balance:money(0..10000)*", "issuedOn:date!*", "expiresOn:date", "buyer:ref(customers)", "recipientEmail:email",
   "theme:enum(Birthday|Festive|Romantic|Thank You)", "redeemedOn:date", "message:longtext"], status="status", date="issuedOn", name="code")

E("enquiries", "Enquiry", "Enquiries", "Customers & Marketing", "❓", "Pre-sales enquiries from phone, chat and social.", "Enquiry {n}",
  ["title:text!*", "contactName:text", "channel:enum(Phone|WhatsApp|Instagram|Website|Walk-in)!*", "status:enum(New|Replied|Converted|Lost)!*",
   "subject:enum(Custom Cake|Bulk Order|Pricing|Delivery Area|Wedding|Allergy Query|Other)!*", "receivedOn:date!*", "assignedTo:ref(staff)", "responseMinutes:int(1..2880 min)*", "converted:bool(0.3)",
   "estimatedValue:money(300..300000)", LOC, "message:longtext"], status="status", date="receivedOn")

# ------------------------------------------------------------ Stores & Delivery
E("stores", "Store", "Stores", "Stores & Delivery", "🏬", "Bakery outlets and cloud kitchens.",
  "{city} {pick:Central|Mall|Market|High Street|Airport|Lakeside} Store",
  ["name:text!*", "status:enum(Open|Temporarily Closed|Renovating|Planned|Closed)!*", "type:enum(Flagship|Kiosk|Cloud Kitchen|Cafe|Factory Outlet)!*", "manager:text", "phone:phone", "email:email", "openedOn:date",
   "seats:int(0..80)", "dailyCapacity:int(40..600)*", "rating:number(3.5..5)", "rentMonthly:money(15000..600000)", "hasKitchen:bool(0.6)", "deliveryRadiusKm:int(3..25 km)", GEO], status="status", date="openedOn")

E("staff", "Staff member", "Staff", "Stores & Delivery", "👩‍🍳", "Bakers, decorators and store teams.", "{person}",
  ["name:text!*", "role:enum(Head Baker|Pastry Chef|Chocolatier|Decorator|Cashier|Store Manager|Delivery Coordinator|Packer|Customer Support)!*", "status:enum(Active|On Leave|Probation|Resigned)!*", "store:ref(stores)*",
   "shift:enum(Morning|Evening|Night|Rotating)", "hiredOn:date!*", "salaryMonthly:money(12000..120000)", "experienceYears:int(0..30)", "skillLevel:enum(Trainee|Junior|Senior|Master)", "phone:phone", "email:email",
   "foodSafetyCertified:bool(0.8)", "rating:number(1..5)", LOC], status="status", date="hiredOn")

E("shifts", "Shift", "Shifts", "Stores & Delivery", "🕒", "Staff shift roster.", "Shift {n}",
  ["title:text!*", "staff:ref(staff)*", "store:ref(stores)", "shiftDate:date!*", "start:enum(06:00|10:00|14:00|18:00)", "status:enum(Scheduled|Completed|Absent|Swapped)!*", "hours:number(4..12 h)*",
   "overtimeHours:number(0..4 h)", "role:enum(Baking|Decorating|Counter|Packing|Delivery)", "notes:longtext"], status="status", date="shiftDate")

E("delivery_partners", "Delivery partner", "Delivery partners", "Stores & Delivery", "🛵", "Riders and drivers.", "{person}",
  ["name:text!*", "status:enum(Available|On Delivery|Offline|Suspended)!*", "vehicle:enum(Bike|Scooter|Van|Cold Van|Cycle)!*", "registration:text", "deliveriesDone:int(0..3000)*", "rating:number(3..5)",
   "onTimePercent:percent", "phone:phone!", "store:ref(stores)", "joinedOn:date", "coldBagCertified:bool(0.5)", "engagement:enum(Employee|Freelance|Agency)", GEO], status="status", date="joinedOn")

E("delivery_zones", "Delivery zone", "Delivery zones", "Stores & Delivery", "🗺️", "Delivery zones with fees and timings.", "{city} zone {pick:A|B|C|D}",
  ["name:text!*", "store:ref(stores)*", "status:enum(Active|Limited|Suspended)!*", "radiusKm:int(1..25 km)", "deliveryFee:money(0..250)*", "minOrder:money(0..2000)", "averageMinutes:int(20..120 min)*",
   "surgeActive:bool(0.15)", "ordersPerDay:int(2..200)", GEO], status="status")

E("training_sessions", "Training session", "Training sessions", "Stores & Delivery", "🎓", "Staff training in baking, safety and service.",
  "{pick:Cake decorating|Tempering chocolate|Food safety|Customer service|Allergen handling} training {n}",
  ["title:text!*", "topic:enum(Decorating|Chocolate Work|Food Safety|Customer Service|Allergen Handling)!*", "status:enum(Scheduled|Completed|Cancelled)!*", "trainer:ref(staff)", "sessionDate:date!*",
   "participants:int(3..60)*", "hours:int(1..40 h)", "certificationIssued:bool(0.5)", "store:ref(stores)", "cost:money(0..80000)", "scorePercent:percent"], status="status", date="sessionDate")

# ------------------------------------------------------------ Finance
E("payments", "Payment", "Payments", "Finance", "💰", "Customer payments and gateway results.", "PAY-{n}",
  ["reference:text!*", "order:ref(orders)*", "customer:ref(customers)", "amount:money(100..60000)!*", "status:enum(Pending|Success|Failed|Refunded|Disputed)!*", "method:enum(" + PAY + "|Pay on Delivery)!*",
   "paidOn:date!*", "gateway:enum(Gateway A|Gateway B|Gateway C|Counter)", "transactionId:text", "feePercent:number(0..3)", "settled:bool(0.8)", "kind:enum(Advance|Full|Balance)", "store:ref(stores)"],
  status="status", date="paidOn", name="reference")

E("refunds", "Refund", "Refunds", "Finance", "↩️", "Refunds issued to customers.", "RFD-{n}",
  ["reference:text!*", "order:ref(orders)*", "payment:ref(payments)", "status:enum(Requested|Approved|Processed|Rejected)!*", "amount:money(50..60000)!*",
   "reason:enum(Cancelled order|Quality issue|Late delivery|Wrong item|Duplicate payment)!*", "requestedOn:date!*", "processedOn:date", "method:enum(Original|Wallet|Bank Transfer)", "approvedBy:ref(staff)", "partial:bool(0.4)"],
  status="status", date="requestedOn", name="reference")

E("invoices", "Invoice", "Invoices", "Finance", "🧮", "Tax invoices for orders.", "INV-{n}",
  ["reference:text!*", "order:ref(orders)*", "customer:ref(customers)", "status:enum(Draft|Issued|Paid|Overdue|Void)!*", "issuedOn:date!*", "dueDate:date*", "subtotal:money(250..55000)", "gstPercent:number(5..18)",
   "total:money(260..65000)!*", "corporate:bool(0.15)", "store:ref(stores)", "paymentTerms:enum(Advance|Net 15|Net 30)"], status="status", date="issuedOn", name="reference")

E("expenses", "Expense", "Expenses", "Finance", "🧾", "Operating expenses by store.", "EXP-{n}",
  ["reference:text!*", "category:enum(Ingredients|Packaging|Rent|Utilities|Salaries|Marketing|Delivery|Maintenance)!*", "amount:money(200..900000)!*", "status:enum(Submitted|Approved|Paid|Rejected)!*",
   "spentOn:date!*", "store:ref(stores)", "supplier:ref(suppliers)", "approvedBy:text", "paymentMode:enum(" + PAY + ")", "receiptAttached:bool(0.9)", "description:longtext"], status="status", date="spentOn", name="reference")

E("payouts", "Payout", "Payouts", "Finance", "🏦", "Delivery partner payouts.", "PYT-{n}",
  ["reference:text!*", "partner:ref(delivery_partners)*", "period:enum(Weekly|Fortnightly|Monthly)", "status:enum(Pending|Processed|Failed|On Hold)!*", "amount:money(500..60000)!*", "deliveries:int(1..400)*",
   "incentives:money(0..8000)", "deductions:money(0..4000)", "paidOn:date!*", "method:enum(UPI|Bank Transfer)"], status="status", date="paidOn", name="reference")

E("daily_sales", "Daily sales summary", "Daily sales", "Finance", "📈", "End-of-day sales per store.", "Sales {city} {n}",
  ["title:text!*", "store:ref(stores)*", "salesDate:date!*", "orders:int(5..400)*", "revenue:money(5000..600000)!*", "averageOrder:money(300..3000)", "cakesSold:int(0..250)", "chocolatesSold:int(0..600)",
   "onlinePercent:percent", "discountsGiven:money(0..40000)", "refundsTotal:money(0..30000)", "status:enum(Open|Closed|Reconciled|Disputed)!*"], status="status", date="salesDate")
