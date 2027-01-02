# RSUS B2S Builders website

Real estate and construction website with an admin panel.

| Folder | What it is |
| --- | --- |
| `Frontend` | Public website and admin panel (React, Vite, Tailwind) |
| `backend` | REST API and uploaded media (Express, MongoDB) |

## Run it on your computer

You need Node.js 20.19 or newer and a MongoDB database.

```bash
# API, on http://localhost:4000
cd backend
npm install
cp .env.example .env      # then fill it in
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a long password' npm run create-admin
npm run dev

# Website, on http://localhost:5173
cd Frontend
npm install
echo "VITE_API_BASE_URL=http://localhost:4000" > .env
npm run dev
```

The admin panel is at `/admin`. Run `create-admin` again with the same email to change a password.
It also ends all of that admin's open sessions.

## Checks

```bash
cd Frontend && npm run lint && npm test && npm run build
cd backend && TEST_MONGO_URI=mongodb://127.0.0.1:27017/builder_test npm test
```

The backend tests erase the database they use, so never point them at real data.

## Putting it live

1. Set `NODE_ENV=production` and every value in `backend/.env.example` on the API server.
2. Serve the website and API over HTTPS. Admin login cookies need it.
3. Keep both on the same domain, such as `example.com` and `api.example.com`. If they must differ,
   set `COOKIE_SAMESITE=none`. Some browsers block such cookies.
4. Set `TRUST_PROXY` to the number of proxies in front of the API (1 for a single nginx), so rate
   limits count visitors correctly.
5. Make the website host return `index.html` for unknown addresses.
6. Back up `backend/public/temp`. It holds uploaded photos and videos, and new ones are not in Git.

## Google and website settings

Admins change these under **Google & Website**. They are stored in the database, so no new build is
needed: page titles and descriptions, hidden pages, website address, photo for shared links, phone,
WhatsApp, address, opening hours and social links. Each property can also have its own title and
description, and gets sensible ones by itself.

- `GET /sitemap.xml` on the API lists every public page and available property.
- `robots.txt` is made during the website build and points to that sitemap, so build with
  `VITE_API_BASE_URL` set.
- Save the website address in the admin panel once. The sitemap does not exist until then.

Titles are set by the page itself in the browser. Google reads that, but WhatsApp and Facebook do not
run pages, so their previews use the general text in `Frontend/index.html`.

## How prices work

- **Home:** `unitPrice` is the full asking price.
- **Land:** `unitPrice` is the price per sq ft. The total is `unitPrice` x `landArea`.

Every page uses `getPrice` in `Frontend/src/lib/price.js`.
