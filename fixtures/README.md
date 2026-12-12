# Fixtures

Test fixtures for `contract/receipt.js`. Every bad model output caught in testing gets added here.

- `receipt-normal.json`: Clean expected read result with store, item, full ISO purchase date, raw date text, and total.
- `receipt-ugly.json`: Crumpled gift receipt with no year on the date (`purchaseDate: null`, `purchaseDateRaw: "12/09"`) and no price (`total: null`).
