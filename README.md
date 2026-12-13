# AutoHub — Find Your Perfect Drive

AutoHub is a full-stack car buying and selling marketplace built with React, TypeScript, Tailwind CSS, Framer Motion, Swiper, Express, and Node's built-in `node:sqlite` persistent database.

## Features

- **Cinematic Automotive Homepage**: Full-screen hero with word-by-word headline reveal, Ken Burns zoom, mouse parallax, scroll-linked transitions, and integrated multi-filter search.
- **Browse & Discovery**: Multi-facet filtering (brand, model, price range, year, fuel, transmission, kilometres, ownership, city), sorting, pagination, and mobile filter drawer.
- **Interactive Vehicle Gallery**: Main slider + thumbnail sync, hover zoom, touch swipe, keyboard navigation, and fullscreen lightbox.
- **Sell Your Car (6-Step Flow)**: Guided submission with real `multipart/form-data` image uploads, drag-and-drop, progress bar, inline AI Price Estimator, and automatic `PENDING` moderation status.
- **User & Admin Dashboards**: Seller listing management, buyer enquiries, persistent wishlist, and a server-protected Admin Moderation Console with photo inspection, approve/reject workflows, user controls, reports, and audit logs.
- **AI Intelligence**: Live database-backed Price Estimator with 5-year projection chart, Smart Recommendations, Side-by-Side Comparison Studio, and Natural-Language AI Car Assistant.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Run in development mode (Vite frontend + Express API):
   ```bash
   npm run dev
   ```
3. Or build and run the unified production server:
   ```bash
   npm run build
   npm start
   ```

## Demo Accounts (Seeded Automatically)

- **Admin**: `admin@autohub.in` / `Admin@123`
- **Seller**: `rohan@autohub.in` / `Seller@123`
- **Buyer**: `buyer@autohub.in` / `Buyer@123`
