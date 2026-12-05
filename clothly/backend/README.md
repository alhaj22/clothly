# Clothly API

See the [project README](../../README.md) for environment setup and deployment. Checkout requires a MongoDB replica set.

| Route | Access |
| --- | --- |
| `GET /api/products`, `GET /api/products/:id`, `GET /api/products/:id/image` | Public |
| `POST /api/auth/register`, `POST /api/auth/login` | Public |
| `GET /api/auth/profile` | Customer or admin |
| `POST /api/orders`, `GET /api/orders/mine` | Customer or admin |
| `GET /api/orders/admin`, `PATCH /api/orders/admin/:id` | Admin |
| `/api/admin/products` | Admin product CRUD and image upload |

An order request includes `items` with `product` and `qty` per line, a delivery `address`, a UUID `checkoutId`, and the customer-confirmed `expectedTotal`. The API calculates the actual total from current prices and shipping rules. It returns HTTP 409 for unavailable quantities or a changed total. Retrying an accepted request with the same customer and checkout ID returns the existing order.

Admin fulfillment moves cash-on-delivery orders from Pending to Shipped to Delivered. Only mark Delivered after cash collection.
