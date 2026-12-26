# LOOMFORM

A full-stack clothing store with a React storefront and an admin dashboard. Shoppers can choose a size and color, manage their cart, and check out as guests. Store managers can update stock by color, publish products, and track orders.

[Live store](https://loomform.vercel.app/) · [Local setup](#local-setup) · [Manual checks](#manual-checks) · [Admin workspace](#admin-workspace)

## Highland Reverie · V2

| [Storefront](docs/loomform/storefront.webp) | [Admin dashboard](docs/loomform/admin.webp) |
| --- | --- |
| ![Storefront](docs/loomform/storefront.webp) | ![Admin dashboard with sample orders](docs/loomform/admin.webp) |

| [New arrivals](docs/loomform/arrivals.webp) | [Product detail](docs/loomform/jacket.webp) |
| --- | --- |
| ![New arrivals](docs/loomform/arrivals.webp) | ![Suede varsity jacket](docs/loomform/jacket.webp) |

| Home | Shop | Product | Admin |
| --- | --- | --- | --- |
| ![Mobile home](docs/loomform/mobile.webp) | ![Collection](docs/loomform/mobile-shop.webp) | ![Product](docs/loomform/mobile-product.webp) | ![Mobile admin in dark mode](docs/loomform/mobile-admin.webp) |

[Full product page](docs/loomform/product-full.webp) · [Mobile arrivals](docs/loomform/mobile-arrivals.webp) · [Quick add](docs/loomform/quick.webp) · [Bag drawer](docs/loomform/bag.webp) · [Dashboard in dark mode](docs/loomform/dark.webp) · [Inventory grid](docs/loomform/inventory.webp)

These screenshots show a local production build with sample accounts and orders.

Explore the campaign with the arrows or swipe through it on touch screens. Search across the collection, change the grid density and use the plus button to choose a color, size and quantity without leaving the page. The bag drawer supports quantity changes and links to checkout. Signed-in shoppers can follow fulfilment in their order history.

The [campaign](frontend/public/atelier) and [28 styled images](frontend/public/field) are AI-generated. Product pages show paired views on wide screens and swipeable photos on mobile. Use **View original photos** to check the garment's exact color, print and other details. Original uploads remain in the product editor. The [image map](frontend/src/data/looks.js) pairs each existing cover URL and color with its styled images. New products, new covers and other colors use their own uploaded photography.

The account and order history pages use the API. Customers with only an old browser-based account need to register with the API.

## From product selection to fulfillment

1. **Choose a variant.** Shoppers search the catalog, select a color to see its image gallery, and choose a size. Each product tracks stock by color.
2. **Place an order.** Guests can check out without registering. When a shopper signs in, the order is linked to their account.
3. **Preserve order details.** Each order stores a snapshot of the purchased items so later catalog edits do not rewrite the original order.
4. **Manage fulfillment.** An administrator can review pending orders, update shipping status, and manage cancellations.

> **Payment scope**
> Checkout records the selected payment method, either cash on delivery or card. The app has no payment gateway and does not charge cards.

## Admin workspace

Go to `/admin` to manage products, images, stock by size and color, order status, and store preferences. Sales charts group delivered orders by the date they were placed. Choose a status in the order breakdown to see matching orders, or open a recent order to see its details. Inventory supports list and photo grid views with availability filters. Light and dark themes are available. The [archived screenshots](docs/screenshots) show the previous design.

## Deployment

Development uses `http://localhost:5000/api`. Set `REACT_APP_API_URL` to override the API base URL. Production defaults to `/api` through the [Vercel rewrite](vercel.json). Deploy the backend changes to the API project before deploying the frontend so the storefront can load the store name, currency, discount and delivery fee from `GET /api/settings/store`. Existing custom store names are preserved.

## Architecture

The [React frontend](frontend) calls the [Express API](backend). Customers and administrators use the same catalog and order data. The API checks the user's role before permitting administrative changes.

| Layer | Technology | Responsibilities |
| --- | --- | --- |
| Client | React, React Router, CSS, Framer Motion, Axios | Storefront, cart, checkout, and admin views |
| API | Node.js, Express | Product queries, order processing, reviews, and store settings |
| Authentication | JWT, HttpOnly cookies | Account sessions and role checks |
| Database | MongoDB, Mongoose | Users, products, orders, reviews, and settings |

A compound unique index on user and product IDs limits each customer to one review per product.

## Local setup

Use Git, Node.js 18 or later, npm, and a local MongoDB server or MongoDB Atlas database.

### 1. Clone and install

```bash
git clone https://github.com/saaddev2004/loomform.git
cd loomform
npm --prefix backend install
npm --prefix frontend install
```

### 2. Configure the API

Create `backend/.env`. Replace the example values before starting the server. Keep the file out of version control.

```dotenv
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/shopco_db
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:3000
ADMIN_EMAIL=replace_with_your_test_admin_email
ADMIN_PASSWORD=replace_with_a_unique_test_password
```

For MongoDB Atlas, replace `MONGO_URI` with the connection string for your development database.

### 3. Start the app

Run these commands in separate terminals, both starting at the repository root.

**API**

```bash
npm --prefix backend run dev
```

**Storefront**

```bash
npm --prefix frontend start
```

Open [localhost:3000](http://localhost:3000). To check the catalog API separately, open [localhost:5000/api/products](http://localhost:5000/api/products).

### 4. Create a local administrator (optional)

Check that `MONGO_URI` points to your development database. This script creates or promotes the account specified in `backend/.env`.

```bash
cd backend
node seedAdmin.js
```

If the local catalog is empty, sign in as the administrator and add a test product with two colors and different stock quantities.

### Admin account changes

Open **Settings → Account & Security** to edit your own admin name, sign-in email or password. Enter your current password to save. Leave both new password fields blank to keep the existing password. New passwords require at least 15 characters and can use up to 72 UTF-8 bytes. Changing your email or password signs out other sessions.

The seed script is for setup. Use the account form to update an existing login. To run the account integration tests, start a local MongoDB instance and run `node --test test/account.test.js` from `backend`. The suite creates and removes its own test database on localhost.

## Manual checks

Use a local test database for these checks.

| Scenario | Expected result |
| --- | --- |
| Switch between two product colors | The selected gallery and available stock correspond to the chosen color. |
| Open quick add from a product card | Out-of-stock sizes are disabled and quantities already in the bag count toward the limit. |
| Select a status on the dashboard | The orders list opens with that status selected. |
| Place a guest order | The confirmation page opens without requiring an account. |
| Place an order while signed in | The order appears in the shopper's order history. |
| Change the product price after placing an order | The existing order retains the original price. |
| Attempt a second review for the same product and account | The app prevents a duplicate review. |
| Update an order as an administrator | The saved status remains visible after refreshing the order list. |

## License

The [backend package](backend/package.json) declares the ISC license.

Built by [Muhammad Saad](https://github.com/saaddev2004) · [View repository](https://github.com/saaddev2004/loomform)
