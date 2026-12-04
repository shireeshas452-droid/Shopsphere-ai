# ShopSphere AI

A personalized e-commerce storefront with rule-based recommendations and a shopping assistant chatbot, built as a frontend internship project.

**Live demo:** https://shopsphere-ai-kappa.vercel.app/
**Admin dashboard:** https://shopsphere-ai-kappa.vercel.app/admin

## Features

- Product catalog with live search
- Wishlist with heart button (saved in the browser)
- Cart with quantity change, remove and total price
- Checkout form with validation (name, email, 10-digit phone, address)
- Mock payment options (no real payment is made)
- Order confirmation with order ID and order history
- Recommendations: Recently Viewed and Similar Products
- Rule-based shopping chatbot (understands words and prices, for example "beauty under 20")
- Admin dashboard: order status updates, revenue, and a product stock table

## Tech stack

- Next.js 13 (App Router) and React
- TypeScript
- DummyJSON free API for product data
- Browser localStorage for wishlist and orders
- Deployed on Vercel

## How to run locally

1. Install Node.js (version 18 or higher)
2. Clone the repository: `git clone https://github.com/shireeshas452-droid/Shopsphere-ai.git`
3. Go to the folder: `cd Shopsphere-ai`
4. Install packages: `npm install`
5. Start the app: `npm run dev`
6. Open http://localhost:3000

## Project structure

- `app/page.tsx` - main shop page (products, wishlist, cart, checkout, recommendations, chatbot)
- `app/admin/page.tsx` - admin dashboard
- `app/layout.tsx` - page layout

## Data and API

- Products come from `https://dummyjson.com/products` (free, no key needed)
- Wishlist and orders are saved in localStorage, so there is no backend or database

## Limitations

- Orders are stored only in the browser, so the admin page shows orders from the same browser
- The chatbot works on simple keyword rules and does not use a real AI model
- Payment is a demo only

## Author

Ura Shireesha, B.Tech (ECE), Siddhartha Institute of Engineering and Technology
