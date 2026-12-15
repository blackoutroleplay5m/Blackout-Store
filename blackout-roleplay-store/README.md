# BLACKOUT ROLEPLAY FiveM Store

A responsive, purple/black branded storefront starter built around your BLACKOUT ROLEPLAY logo. It is designed to deploy as a Render Static Site and use the Tebex Headless API for checkout.

## Included
- Responsive storefront, department navigation, search and category filtering
- Cart drawer with quantities and estimated totals
- Tebex Headless basket creation, package addition and checkout redirect
- `config.js` catalog with example products and prices based on the supplied reference screenshots
- Render Blueprint file (`render.yaml`)

## 1. Connect your Tebex store

1. Create/configure your FiveM webstore in the Tebex Creator Panel.
2. Find your **public webstore token** and each product's **package ID**.
3. Edit `config.js`:
   - Replace `ADD_YOUR_TEBEX_PUBLIC_TOKEN` with your public webstore token.
   - Replace each product's empty `id` with its matching Tebex package ID.
   - Edit product names, categories, descriptions and prices to match the products actually configured in Tebex.
4. Do not put a Tebex private key, secret, or API credential in `config.js` or any browser-side file.

This starter uses the Tebex Headless API (`POST /baskets`, then `POST /baskets/{basketIdent}/packages`) and redirects customers to the checkout URL returned by Tebex. Confirm the current API requirements and your store's package configuration in the [Tebex Headless API docs](https://docs.tebex.io/developers/headless-api/endpoints).

## 2. Deploy to Render

### Git-based deploy
1. Create a GitHub repository and upload the contents of this folder.
2. In Render, choose **New → Static Site** and connect the repository.
3. Use the repository root as the root directory.
4. Build command: `echo "Static storefront ready"`
5. Publish directory: `.`
6. Deploy. Render will provide an `onrender.com` URL; you can add a custom domain in the Render dashboard.

You can also use the included `render.yaml` as a Render Blueprint.

## 3. Before going live

- Replace the Discord support URL in `config.js` and `index.html` with your actual support invite.
- Add real Tebex package IDs and verify every product price against the Tebex panel.
- Confirm FiveM delivery commands, permissions and package actions are configured in Tebex for your server.
- Test a complete low-value purchase in your live Tebex store before announcing the site.
- Add your own terms, refund policy, privacy policy and support contact details.

## Notes

The listed products/prices are starter content transcribed from the visual references, not live Tebex products. Until you configure the public token and package IDs, the store runs in preview mode and checkout intentionally will not proceed. The included logo is the uploaded `server_icon_512.webp` asset.
