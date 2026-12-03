# Drugstore Shop 💊

A full online pharmacy storefront with an admin panel, built with **React 18**, **Redux Toolkit**, **React Query** and **Tailwind CSS**.

Customers browse products by category, view details, manage a cart and go through checkout and payment. Admins sign in to a protected panel to manage products, prices, stock and orders.

## Features

**Storefront**
- Product catalog with categories and subcategories
- Product detail pages with image slider (Swiper)
- Shopping cart with quantity controls, persisted in local storage
- Checkout flow: order finalization, payment, success / failure pages
- Pagination, loading skeletons and toast notifications

**Admin panel** (protected route, JWT login with refresh token)
- Products table with add / edit / delete modals
- Inline price and stock (availability) editing
- Orders list with waiting and delivered tabs

## Tech stack

| Area | Tools |
| --- | --- |
| UI | React 18, Tailwind CSS, MUI, Flowbite, Headless UI |
| State | Redux Toolkit, redux-persist, Zustand, Context API |
| Data | Axios, TanStack React Query |
| Routing | React Router v6 (lazy-loaded routes, private routes) |
| Forms | Yup, validator |
| Language | JavaScript + TypeScript |

## Getting started

```bash
git clone https://github.com/itsnimadrs/drugstore-shop.git
cd drugstore-shop
npm install
npm start
```

The app runs at `http://localhost:3000` and expects the REST API at `http://localhost:8000/api` (set in `src/api/api.js`).

## Project structure

```
src/
  api/          axios instances and endpoints
  components/   UI components (cards, modals, tables, header, sidebar)
  features/     Redux slices (auth, cart, products, categories)
  pages/        storefront and admin pages
  layouts/      main and admin layouts
  Routes/       app routing
  services/     API service helpers
```

## Author

**Nima Rajabi** — Front-End Developer (React · TypeScript · Next.js)
[Portfolio](https://github.com/itsnimadrs/Portfolio) · [GitHub](https://github.com/itsnimadrs)
