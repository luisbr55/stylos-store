# Stylos Store

Online catalog for **Stylos Store**, a real clothing, perfume and bag shop in Costa Rica. Customers browse products with live stock by size, color or ml, and place their order through WhatsApp. The shop owner manages everything from a simple admin panel.

> **Status:** in development. The admin panel is working; the public storefront is next. See the [roadmap](#roadmap).

## Features

**Storefront** *(in progress)*
- Catalog organized by audience (Men, Women, Kids) and product type (Clothing, Perfumes, Bags)
- Variants: size and color for clothing, ml for perfumes, single item for bags
- Live stock per variant, with sold-out items clearly marked
- Always-visible prices and a Promotions section with the old price crossed out
- Filters (size, color, price), sorting and search by name
- Ordering by WhatsApp: a pre-filled message with the product, color and size or ml
- Contact page with the physical store's address, hours and map

**Admin panel** *(working)*
- Secure login; only accounts listed in an `admins` table can get in
- Product list with search, filters, publish/hide toggle and delete with confirmation
- Create and edit products with variants that adapt to the product type
- Optimistic UI: changes show up instantly, without waiting for the server
- Server-side validation with clear error messages in Spanish

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Cache Components) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Backend | Supabase (Auth, Postgres with Row Level Security, Storage) |
| Validation | Zod |
| Hosting | Vercel |

## Design decisions

- **WhatsApp instead of a cart.** The shop already sells through conversations, so there is no checkout or payment gateway to build or maintain.
- **Security in the database.** Row Level Security restricts writes to admins, so protection does not depend only on the application code. The route proxy also checks `is_admin()`, not just that a session exists.
- **Atomic variant updates.** Variants are replaced inside a single Postgres function, so a failed save can never leave a product without variants.
- **One shape for every product.** A bag is stored as a product with a single variant, so stock works the same way for all types.

## Getting started

### Prerequisites
- Node.js 20 or later
- A free [Supabase](https://supabase.com) project

### Setup

1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/<your-user>/stylos-store.git
   cd stylos-store
   npm install
   ```
2. In the Supabase SQL Editor, run `supabase/schema.sql`. It creates the tables, security policies, the variants function and the image bucket.
3. In Supabase, go to **Authentication → Users** and create the admin accounts. Then register them as admins:
   ```sql
   insert into admins (user_id)
   select id from auth.users where email in ('admin@example.com');
   ```
4. Create a `.env.local` file in the project root:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<your-project-id>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-publishable-key>
   ```
   Use the **publishable** key only. Never put a secret key in a variable that starts with `NEXT_PUBLIC_`.
5. Start the development server:
   ```bash
   npm run dev
   ```
   The admin panel is at [http://localhost:3000/admin](http://localhost:3000/admin).

## Project structure

```
app/
  admin/
    login/            # admin login
    (panel)/          # protected admin pages (products, stock)
components/
  admin/              # admin UI (product form, products table, login form)
lib/
  supabase/           # browser, server and proxy clients
  validaciones.ts     # Zod schemas
  colores.ts          # fixed color list
  slug.ts             # URL-friendly names
  formato.ts          # price formatting
supabase/
  schema.sql          # database schema and policies
proxy.ts              # protects /admin/**
```

## Roadmap

- [x] Project setup, database schema and security policies
- [x] Admin login and route protection
- [ ] Admin: products *(CRUD and variants done; image manager in progress)*
- [ ] Admin: stock table and promotions
- [ ] Storefront: home page and catalog with filters
- [ ] Storefront: product page and WhatsApp ordering
- [ ] Promotions and contact pages
- [ ] UX polish: loading skeletons and button states
- [ ] SEO, security review and deployment

**Planned for v2:** sales history and a counter of WhatsApp orders per product.

## Author

Built by **Luis** · [GitHub](https://github.com/<your-user>) · [Portfolio](https://<your-portfolio-url>)
