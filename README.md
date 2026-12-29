# Nook & Co. — React E-commerce Demo

A fictional modern lifestyle store built in React.js with Vite. Eight product photos are generated for this demo and bundled locally. All prices and products are illustrative. This is a frontend demonstration, not a real shop.

## Features

- Responsive home page, category browsing, searchable product catalog and sorting
- Product details, discounts and rupee prices
- Wishlist, cart, quantities, removal, subtotals and simulated delivery charges
- Local storage for the cart and wishlist
- Simulated checkout and confirmation (no actual payment, shipping, API or backend)
- Production build, Docker/Nginx and Netlify deployment configuration

## Run locally

Install a current Node.js LTS release from https://nodejs.org/ and install Visual Studio Code if desired. Extract the ZIP, open the **nook-shop** folder in VS Code, and open Terminal > New Terminal. Run:

```bash
npm install
npm run dev
```

Open the local URL printed in the terminal, usually http://localhost:5173. Press Ctrl+C to stop. You can use npm ci for a clean, locked dependency installation.

## Free public deployment — Netlify Drop

The ZIP already includes the built **dist/** folder. To publish it:

1. Sign in or create an account on Netlify: https://app.netlify.com/login. Choose a free plan if prompted.
2. Visit https://app.netlify.com/drop.
3. Drag the **dist** folder (not the ZIP or src folder) onto the drop zone. It includes index.html, assets and products.
4. Wait for the deploy to finish. Netlify assigns a public HTTPS URL ending in .netlify.app.
5. Set the website to public visibility and remove visitor password protection if enabled.
6. Use the generated URL, optionally rename the site if a name is available, and test it in an incognito/private browser window.
7. Share the actual link with HR, friends or recruiters. Your PC does not need to stay on.

Free hosting is subject to plan usage limits. The website is not hosted automatically by downloading the ZIP. Official guide: https://docs.netlify.com/start/quickstarts/netlify-drop-quickstart/

After modifying the React code, run npm run build and deploy the new dist folder to the same Netlify project. Run npm run preview to test the production files locally.

## Docker

Install Docker Desktop (https://www.docker.com/products/docker-desktop/) and start the Docker engine. In the project folder containing Dockerfile:

```bash
docker build -t nook-shop .
docker run -d --name nook-shop -p 8081:80 nook-shop
```

Open http://localhost:8081.

To stop and remove:

```bash
docker stop nook-shop
docker rm nook-shop
```

The multi-stage Dockerfile builds the React source with Node.js and serves the compiled site with Nginx. It does not require the included dist folder. Docker local URLs are not public; use a Docker-compatible hosting service for a publicly hosted container, or use Netlify Drop for static hosting.

## Alternative: GitHub Pages

1. Create a new public repository (e.g. nook-shop) on GitHub.
2. Upload the CONTENTS of dist (index.html, assets, products) to the root of the repository.
3. Open Settings > Pages. Under Build and deployment, select Deploy from a branch, then main and /(root); save.
4. Wait for GitHub Pages to publish and use the displayed URL. The relative Vite base supports this subdirectory hosting.

Official instructions: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Source code structure

- src/App.jsx — React UI, product filters, details, cart, wishlist and checkout
- src/products.js — example product data and prices
- src/styles.css — responsive design
- src/main.jsx — React entry point
- public/products/ — original generated demo packshots
- package.json / package-lock.json — dependencies and scripts
- vite.config.js / netlify.toml — build and hosting config
- Dockerfile / .dockerignore / nginx.conf — container setup
- dist/ — compiled website, ready to publish

No node_modules folder is included in this ZIP. No private real customer data or payment information should be entered into the sample checkout.
