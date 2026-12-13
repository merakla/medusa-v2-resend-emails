# @merakla/medusa-v2-resend-emails

Drop-in **MedusaJS v2 Notification Module Provider** for [Resend](https://resend.com) with dark-mode tested, XSS-safe transactional email templates built by [Merakla Studio](https://merakla.com/products/medusa-resend-emails).

## Features
- Native MedusaJS v2 Notification Provider interface (`send(notification)`).
- 4 production transactional templates:
  - `order-placed`
  - `order-shipped`
  - `abandoned-cart` (with optional discount code box)
  - `password-reset`
- Brandable via provider options (`brandName`, `brandUrl`, `accentColor`, `supportEmail`).
- Plain-text fallback + HTML entity escaping on every variable.
- MIT licensed — free for commercial & client stores.

## Quick Setup (`medusa-config.ts`)

```ts
import { defineConfig } from "@medusajs/framework/utils"

export default defineConfig({
  modules: [
    {
      resolve: "@medusajs/medusa/notification",
      options: {
        providers: [
          {
            resolve: "@merakla/medusa-v2-resend-emails",
            id: "resend",
            options: {
              channels: ["email"],
              api_key: process.env.RESEND_API_KEY,
              from: "Merakla Store <orders@yourdomain.com>",
              brandName: "Merakla Store",
              brandUrl: "https://yourdomain.com",
              accentColor: "#6366f1",
              supportEmail: "support@yourdomain.com",
            },
          },
        ],
      },
    },
  ],
})
```

## Full Commerce Suite
Looking for a complete Next.js 16 + MedusaJS v2 storefront with slide-over cart, Meilisearch AI search, and Docker deploy? Visit [merakla.com/products](https://merakla.com/products).
