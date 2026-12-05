# Clothly

Clothly is a React and Express clothing storefront backed by MongoDB. Customers can search and filter the catalog, manage a shopping bag, check out with cash on delivery, and review their orders. Store admins manage products, inventory, images and fulfillment from the dashboard.

## Run locally

Install Node.js 22.12 or newer and use a MongoDB Atlas cluster or a local MongoDB replica set. Checkout uses MongoDB transactions to commit the order and stock updates together.

From the repository root:

```powershell
cd clothly
npm run install:all
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

Set `MONGO_URI` and a strong random `JWT_SECRET` in `backend/.env`. To create a store admin, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` there and run `npm --prefix backend run seed`. The password must have at least 12 characters and fit within 72 bytes. An existing email cannot be promoted by the seed command.

Run these in separate terminals inside `clothly`:

```powershell
npm run dev:backend
npm run dev:frontend
```

Open [the local storefront](http://localhost:3000). If you want to explore with illustrative products, point the backend at a dedicated demo database, set `ENABLE_DEMO_SEED=true`, and run `npm --prefix backend run seed:demo`. The command preserves existing product records.

## Build and deploy

```powershell
npm --prefix frontend test
npm run build:frontend
```

The frontend builds to `clothly/frontend/dist`. For Vercel, use separate projects with root directories `clothly/frontend` and `clothly/backend`. Set `VITE_API_URL` to the HTTPS API origin at frontend build time. Set `CLIENT_URL` to the HTTPS frontend origin, plus `MONGO_URI` and `JWT_SECRET`, on the API. Existing deployments can also use the legacy `REACT_APP_API_URL` variable.

## Store settings

The existing USD pricing and shipping policy are used throughout the store. Shipping is $5 and becomes free at $50. The checkout accepts cash on delivery. In the dashboard, mark an order shipped after dispatch and mark it delivered after delivery and cash collection.

Use actual product details, photos, delivery terms and store policies before going live. The bundled campaign and demo catalog art were generated for this redesign. An existing database seeded by the prototype may contain the old default admin account. Remove that account or rotate its password before exposing the API publicly.

Product images can be hosted at an HTTPS URL or uploaded as a JPEG, PNG or WebP up to 512 KB. Uploaded small images are stored with the product. For larger media, use a hosted asset URL.
