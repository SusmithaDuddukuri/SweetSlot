# Add custom cake order management

## Purpose

Capture custom cake requirements including size, flavour, design notes, message, and requested date.

## Module

``text
feature-modules/sweetslot30/custom-cake-orders.js
``

## Capabilities

- Create and validate basic records.
- Retrieve a record by its identifier.
- List records with exact-field filtering.
- Update an existing record.
- Remove records and inspect the current record count.

## Integration notes

The module currently uses in-memory storage. Connect it to the application's
existing persistence layer and user interface when integrating it into the
main SweetSlot application.

## Export

The module exports the feature key, title, description, and service class.
