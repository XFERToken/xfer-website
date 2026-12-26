# XFER Wallet Landing Website

Responsive React + TypeScript + Vite landing page inspired by modern crypto-wallet marketing websites. It uses original XFER branding and content; it is not affiliated with or an exact copy of MetaMask.

## Run locally
1. Extract the ZIP.
2. Open the `xfer-wallet-landing` folder in VS Code (the folder containing `package.json`).
3. In the VS Code terminal run:
   ```bash
   npm install
   npm run dev
   ```
4. Open the local URL shown by Vite, usually `http://localhost:5173`.

## Customize
- Content: `src/App.tsx`
- Design and responsive layout: `src/styles.css`
- Page title: `index.html`

## Important
This is a landing website only. It does not create wallets, connect wallets, sign transactions, show live balances, or provide a real download. The wallet illustration is a product preview. Replace the placeholder contact email and social links before publishing.

## Live supply APIs (Vercel)
This update uses Vercel Functions in the root `api/` folder. Deploy the folder containing package.json with Vite selected, install `npm ci`, build `npm run build`, output `dist`. Node 22+ is recommended. Import this folder's files into your existing Git repository; do not upload node_modules or .git.

After deployment, open these paths on your actual production domain:
- `/api/circulating-supply` — plain text numeric estimate for Blockspot
- `/api/total-supply` — plain text
- `/api/reserve-supply` — plain text
- `/api/tokenomics` — JSON with methodology, block and timestamp

The calculation reads totalSupply, balanceOf the disclosed reserve and decimals at the same BSC block. The project reported no other reserve wallets. The circulating estimate may still require further exclusions under a market tracker's methodology. The API returns HTTP 503 rather than invented or stale values on RPC failure. If needed, set the server-only BSC_RPC_URL environment variable to a reliable BSC mainnet RPC. No wallet key is needed. The Vite-only local preview does not run Vercel Functions; use `vercel dev` or a Vercel deployment for the live UI. Test using `node --test tests/supply.test.mjs`.

The original wallet landing page is preserved; it is not a working wallet or exchange. Source ZIP does not deploy anything by itself.
