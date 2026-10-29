# KrisRuck – IBXchange Inventory

Inventory submission API plus front end. No dependencies, Node 18+.

    npm start     # http://localhost:3000  (PORT and DATA_FILE env vars override)
    npm test

API: `GET/POST /api/inventory`, `GET/PUT/PATCH/DELETE /api/inventory/:id`.
Required: `sku` (unique, case-insensitive), `name`, `quantity` (whole number >= 0).
Optional: `unitCost`, `category`, `location`, `notes`. Validation failures return
422 with `{ error, fields: { field: message } }`; duplicate SKUs return 409.
Data is stored in `data/inventory.json`.
