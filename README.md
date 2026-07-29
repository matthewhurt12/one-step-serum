# One Step Serum

Public consumer-brand site for Project One Step, a proposed 30 mL topical cosmetic face serum.

## Current state

- Multi-page product-story storefront with product detail, ingredients, standards, education, and policy surfaces
- Original project imagery stored under `assets/`
- No checkout, payment, waitlist, or customer-data collection
- Product and supplier qualification still in progress
- Search indexing intentionally disabled until the name, formula, label, and operating setup are approved

## Local preview

Serve this directory with any static web server. For example:

```sh
npx serve .
```

## Routes

- `/` — brand and product overview
- `/product` — full serum detail, directions, product facts, and launch gates
- `/ingredients` — working ingredient library and final-INCI disclosure
- `/approach` — brand philosophy, product principles, and launch sequence
- `/standards` — quality, evidence, label, traceability, and customer-care standards
- `/journal` — short educational field notes
- `/policies` — current privacy, availability, support, shipping, and returns status

The site uses self-hosted SIL Open Font License typefaces under `assets/fonts/` and a small
progressively enhanced interaction layer in `site.js`. All content remains available without
animation, and motion is disabled for reduced-motion preferences.

## Deployment

Production: <https://one-step-serum.vercel.app>

The Vercel project is connected to this GitHub repository. A push to `main` creates the next production deployment.
