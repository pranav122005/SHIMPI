# SHIMPI — Custom Tailored Clothing Platform

A Node.js, Express, EJS, and Three.js web platform for a bespoke custom tailoring brand that blends heritage craftsmanship with modern interactive 3D garment visualization.

## Features
- **Interactive 3D Mannequin Viewer**: Three.js WebGL fitting model (`GLTFLoader` + `OrbitControls`) with drag-to-rotate, zoom, and outfit switching
- **Garment Configurator**: Mix and match shirts, trousers, waistcoats, and coats in real time
- **Scroll-Driven Brand Film**: Cinematic scroll-synchronized storytelling on the homepage
- **Customer Workflow**: Registration, login, measurement profiles, custom tailoring orders, and home/virtual appointment booking
- **Admin Dashboard**: Manage products, orders, customers, and seed data
- **Zero-Config Local Mode**: Automatically falls back to a local file-backed Firestore mock (`firestore_mock_db.json`) when Firebase credentials are not configured

## Tech Stack
- **Backend**: Node.js, Express, EJS, Express Session, Helmet, Bcryptjs
- **Database**: Firebase Admin SDK / Firestore (with local JSON mock fallback)
- **Frontend & 3D**: Vanilla JS (ES Modules), Three.js (`three`, `GLTFLoader`, `OrbitControls`), Bootstrap 5

## Project Structure
```text
├── config/          # Firebase Admin & local Firestore mock setup
├── middleware/      # Authentication & admin route guards
├── public/
│   ├── css/         # Brand & storefront styling
│   ├── js/          # 3D mannequin viewer, configurator, scroll story
│   ├── media/       # Brand video & imagery
│   ├── models/      # GLB 3D garment & mannequin assets
│   └── vendor/      # Local Three.js ES modules
├── scripts/         # Database bootstrap & product seeding
├── utils/           # Currency & ID helpers
└── views/           # EJS pages, partials, and admin templates
```

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. *(Optional)* Create `.env` from `.env.example` and fill in your Firebase service account values. Without `.env`, the app runs using the local Firestore mock.

3. Seed the database:
   ```bash
   npm run seed
   ```

4. Start the server:
   ```bash
   npm start
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Firebase Setup
Create a Firebase project, enable Firestore, and generate a service account key from Firebase Console / Google Cloud Console.

This app uses Firestore collections:
- `users`
- `measurements`
- `products`
- `orders`
- `appointments`
- `site_config`

The bootstrap script also creates:
- `site_config/bootstrap`
- `site_config/schema`

## Default Admin
The seed script can create an admin user using:
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

## Notes
This is a full working starter. For production, you should:
- move authentication to Firebase Auth
- add CSRF protection
- add image upload storage to Firebase Storage
- add payment gateway integration
- add email/SMS notifications
