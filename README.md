# SweetSlot - Cake & Chocolate Booking Platform

React 19 + TypeScript + Vite 8 + React Router 7. 54 connected modules across Bookings & Orders, Catalogue,
Kitchen & Production, Customers & Marketing, Stores & Delivery and Finance. Each module has list / board /
analytics / reports views, record detail with related records and notes, and validated forms. Extras: sales
dashboard, delivery map, global search, cake quote builder (creates an order) and booking calendar.
All data is synthetic; edits are stored in your browser only.

## Run

    npm install
    npm run dev          # http://localhost:5173
    npm run build        # typecheck + production bundle in dist/
    npm test             # unit tests over every module
    python3 tools/e2e_crawl.py   # optional browser crawl of every route (needs playwright + Chrome; run after build)

## Layout

- `src/core`, `src/pages`, `src/styles` - hand-written app shell, UI kit, repository, views, pages
- `src/modules/<id>/` - generated per module: types, validators, formatters, filters, stats, cells, inputs, reports, tests, `data.json`
- `tools/specs.py` defines the modules; `npm run regen` rebuilds them (`RG_RECORDS` sets records per module)


## Storefront, sign in and admin

- Customers browse `/#/shop`, add items to the cart, sign in and check out. Accounts, cart and orders live in the browser (demo only, no server).
- Demo customer: `customer@sweetslot.example` / `sweet123`
- Admin panel: `/#/admin` (sign in at `/#/admin/login`): `admin@sweetslot.example` / `admin123`
- The admin sidebar is short; every other register is under "All modules".

### Add pickup slot capacity

Manage customer pickup slots and available collection capacity.

- Module: `feature-modules/sweetslot50/pickup-slot-capacity.js`
- Export: `PickupSlotCapacity`
### Add order preparation timeline

Track bakery order progress through preparation, baking, decoration, and packing.

- Module: `feature-modules/sweetslot50/order-preparation-timeline.js`
- Export: `OrderPreparationTimeline`
### Add bakery invoice manager

Maintain customer invoices, line items, totals, and payment status.

- Module: `feature-modules/sweetslot50/bakery-invoice-manager.js`
- Export: `BakeryInvoiceManager`
### Add order customization review

Review custom cake specifications and track approval decisions.

- Module: `feature-modules/sweetslot50/order-customization-review.js`
- Export: `OrderCustomizationReview`
### Add cake box inventory

Track cake box stock, sizes, usage, and replenishment requirements.

- Module: `feature-modules/sweetslot50/cake-box-inventory.js`
- Export: `CakeBoxInventory`
### Add bakery waste register

Record discarded ingredients, damaged products, and production waste.

- Module: `feature-modules/sweetslot50/bakery-waste-register.js`
- Export: `BakeryWasteRegister`
### Add oven capacity planner

Plan oven usage based on baking batches and available capacity.

- Module: `feature-modules/sweetslot50/oven-capacity-planner.js`
- Export: `OvenCapacityPlanner`
### Add cake design catalogue

Maintain cake design options, categories, descriptions, and availability.

- Module: `feature-modules/sweetslot50/cake-design-catalogue.js`
- Export: `CakeDesignCatalogue`
### Add cake size pricing manager

Manage cake size variants, serving estimates, and corresponding prices.

- Module: `feature-modules/sweetslot50/cake-size-pricing-manager.js`
- Export: `CakeSizePricingManager`
### Add cake layer configuration

Configure cake layers, fillings, and their arrangement.

- Module: `feature-modules/sweetslot50/cake-layer-configuration.js`
- Export: `CakeLayerConfiguration`
### Add cake flavour combinations

Maintain compatible cake flavour combinations and customization options.

- Module: `feature-modules/sweetslot50/cake-flavour-combinations.js`
- Export: `CakeFlavourCombinations`
### Add cake customization builder

Organize customer-selected cake decorations, messages, and design preferences.

- Module: `feature-modules/sweetslot50/cake-customization-builder.js`
- Export: `CakeCustomizationBuilder`
### Add cake message validator

Validate custom cake messages against configurable length and content rules.

- Module: `feature-modules/sweetslot50/cake-message-validator.js`
- Export: `CakeMessageValidator`
### Add cake photo reference library

Maintain customer cake inspiration images and associated design notes.

- Module: `feature-modules/sweetslot50/cake-photo-reference-library.js`
- Export: `CakePhotoReferenceLibrary`
### Add cake occasion planner

Organize cake orders by birthdays, weddings, anniversaries, and other occasions.

- Module: `feature-modules/sweetslot50/cake-occasion-planner.js`
- Export: `CakeOccasionPlanner`
### Add eggless product catalogue

Maintain eggless bakery products and their availability information.

- Module: `feature-modules/sweetslot50/eggless-product-catalogue.js`
- Export: `EgglessProductCatalogue`
### Add dietary requirement manager

Track customer dietary requirements and product compatibility information.

- Module: `feature-modules/sweetslot50/dietary-requirement-manager.js`
- Export: `DietaryRequirementManager`
### Add bakery ingredient registry

Maintain ingredient details, units, categories, and supplier references.

- Module: `feature-modules/sweetslot50/bakery-ingredient-registry.js`
- Export: `BakeryIngredientRegistry`
### Add ingredient allergen checker

Identify allergens associated with bakery recipes and product ingredients.

- Module: `feature-modules/sweetslot50/ingredient-allergen-checker.js`
- Export: `IngredientAllergenChecker`
### Add recipe cost calculator

Calculate recipe costs using ingredient quantities and recorded unit prices.

- Module: `feature-modules/sweetslot50/recipe-cost-calculator.js`
- Export: `RecipeCostCalculator`
### Add recipe version history

Track recipe revisions, ingredient changes, and version notes.

- Module: `feature-modules/sweetslot50/recipe-version-history.js`
- Export: `RecipeVersionHistory`
### Add baking batch scheduler

Schedule baking batches using production dates and target quantities.

- Module: `feature-modules/sweetslot50/baking-batch-scheduler.js`
- Export: `BakingBatchScheduler`
### Add bakery production board

Organize bakery production jobs by stage, priority, and completion status.

- Module: `feature-modules/sweetslot50/bakery-production-board.js`
- Export: `BakeryProductionBoard`
### Add baking temperature log

Record baking temperatures, durations, and batch observations.

- Module: `feature-modules/sweetslot50/baking-temperature-log.js`
- Export: `BakingTemperatureLog`
### Add decoration work queue

Manage cake decoration tasks and track their production progress.

- Module: `feature-modules/sweetslot50/decoration-work-queue.js`
- Export: `DecorationWorkQueue`
### Add baker shift planner

Schedule bakery staff shifts and record staff availability.

- Module: `feature-modules/sweetslot50/baker-shift-planner.js`
- Export: `BakerShiftPlanner`
### Add ingredient expiry alerts

Track ingredient expiry dates and manage configurable stock alerts.

- Module: `feature-modules/sweetslot50/ingredient-expiry-alerts.js`
- Export: `IngredientExpiryAlerts`
### Add bakery stock reconciliation

Compare recorded bakery inventory against physical stock counts.

- Module: `feature-modules/sweetslot50/bakery-stock-reconciliation.js`
- Export: `BakeryStockReconciliation`
### Add bakery equipment maintenance

Track bakery equipment servicing, maintenance dates, and outstanding issues.

- Module: `feature-modules/sweetslot50/bakery-equipment-maintenance.js`
- Export: `BakeryEquipmentMaintenance`
### Add packaging size manager

Maintain packaging sizes and compatibility with bakery products.

- Module: `feature-modules/sweetslot50/packaging-size-manager.js`
- Export: `PackagingSizeManager`
### Add advance booking calendar

Manage advance bakery bookings and reserved production dates.

- Module: `feature-modules/sweetslot50/advance-booking-calendar.js`
- Export: `AdvanceBookingCalendar`
### Add bakery order deposit ledger

Track customer deposits, outstanding balances, and payment references.

- Module: `feature-modules/sweetslot50/bakery-order-deposit-ledger.js`
- Export: `BakeryOrderDepositLedger`
### Add order payment reconciliation

Compare order payment records with recorded transaction amounts.

- Module: `feature-modules/sweetslot50/order-payment-reconciliation.js`
- Export: `OrderPaymentReconciliation`
- Includes record creation, lookup, updates, deletion, filtering, and summary operations.
