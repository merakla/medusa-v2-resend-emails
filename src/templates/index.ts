export type TemplateKey =
  | "order-placed"
  | "order-shipped"
  | "abandoned-cart"
  | "password-reset"

export interface BrandTheme {
  brandName: string
  brandUrl: string
  accentColor: string
  supportEmail: string
}

export interface RenderedEmail {
  subject: string
  html: string
  text: string
}

const defaultTheme: BrandTheme = {
  brandName: "Merakla Store",
  brandUrl: "https://merakla.com",
  accentColor: "#6366f1",
  supportEmail: "hello@merakla.com",
}

export function escapeHtml(input: unknown): string {
  return String(input ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

function wrapLayout(
  theme: BrandTheme,
  previewText: string,
  title: string,
  bodyHtml: string
): string {
  const safeBrand = escapeHtml(theme.brandName)
  const safeUrl = escapeHtml(theme.brandUrl)
  const safeSupport = escapeHtml(theme.supportEmail)
  const safeAccent = escapeHtml(theme.accentColor)

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta name="color-scheme" content="light dark" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#09090d;color:#fafafa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(previewText)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#13131a;border:1px solid #272734;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="padding:24px 28px;border-bottom:1px solid #272734;">
              <a href="${safeUrl}" style="color:#fafafa;font-size:16px;font-weight:700;text-decoration:none;letter-spacing:-0.02em;">
                <span style="display:inline-block;width:10px;height:10px;border-radius:999px;background-color:${safeAccent};margin-right:8px;"></span>${safeBrand}
              </a>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:#fafafa;">${escapeHtml(title)}</h1>
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:20px 28px;border-top:1px solid #272734;font-size:12px;color:#a1a1aa;">
              Need help? Reply to <a href="mailto:${safeSupport}" style="color:#c7d2fe;">${safeSupport}</a> · Powered by <a href="https://merakla.com/products/medusa-resend-emails" style="color:#a1a1aa;">Merakla Studio</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

export function renderMedusaEmail(
  template: TemplateKey,
  data: Record<string, unknown> = {},
  customTheme: Partial<BrandTheme> = {}
): RenderedEmail {
  const theme: BrandTheme = { ...defaultTheme, ...customTheme }
  const customerName = escapeHtml(data.customerName || "there")

  switch (template) {
    case "order-placed": {
      const orderId = escapeHtml(data.displayId || data.orderId || "1042")
      const total = escapeHtml(data.total || "$129.00")
      const orderUrl = escapeHtml(data.orderUrl || `${theme.brandUrl}/account`)
      const subject = `Order #${orderId} confirmed — ${theme.brandName}`
      const html = wrapLayout(
        theme,
        `Your order #${orderId} (${total}) has been confirmed.`,
        `Order #${orderId} Confirmed`,
        `<p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#d4d4d8;">Hi ${customerName}, thanks for your order. We have received your payment and started preparing your shipment.</p>
        <div style="background:#0c0c12;border:1px solid #272734;border-radius:12px;padding:16px;margin:16px 0;">
          <div style="font-size:12px;color:#a1a1aa;">Order Total</div>
          <div style="font-size:24px;font-weight:700;color:#fafafa;margin-top:4px;">${total}</div>
        </div>
        <a href="${orderUrl}" style="display:inline-block;background:${escapeHtml(theme.accentColor)};color:#ffffff;padding:11px 20px;border-radius:10px;text-decoration:none;font-size:14px;font-weight:600;">View Order Status</a>`
      )
      return {
        subject,
        html,
        text: `Hi ${String(data.customerName || "there")}, your order #${String(data.displayId || "1042")} (${String(data.total || "$129.00")}) is confirmed. Track it at ${String(data.orderUrl || theme.brandUrl)}.`,
      }
    }

    case "order-shipped": {
      const orderId = escapeHtml(data.displayId || "1042")
      const trackingCode = escapeHtml(data.trackingNumber || "DHL-88429103")
      const trackingUrl = escapeHtml(data.trackingUrl || theme.brandUrl)
      const subject = `Order #${orderId} is on the way`
      const html = wrapLayout(
        theme,
        `Your order #${orderId} has shipped. Tracking: ${trackingCode}`,
        `Your order #${orderId} has shipped`,
        `<p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#d4d4d8;">Hi ${customerName}, your package has left our warehouse.</p>
        <div style="background:#0c0c12;border:1px solid #272734;border-radius:12px;padding:16px;margin:16px 0;">
          <div style="font-size:12px;color:#a1a1aa;">Tracking Number</div>
          <div style="font-family:monospace;font-size:16px;font-weight:600;color:#fafafa;margin-top:4px;">${trackingCode}</div>
        </div>
        <a href="${trackingUrl}" style="display:inline-block;background:${escapeHtml(theme.accentColor)};color:#ffffff;padding:11px 20px;border-radius:10px;text-decoration:none;font-size:14px;font-weight:600;">Track Shipment</a>`
      )
      return {
        subject,
        html,
        text: `Hi ${String(data.customerName || "there")}, order #${String(data.displayId || "1042")} has shipped. Tracking: ${String(data.trackingNumber || "DHL-88429103")}.`,
      }
    }

    case "abandoned-cart": {
      const cartUrl = escapeHtml(data.cartUrl || `${theme.brandUrl}/cart`)
      const discountCode = data.discountCode
        ? escapeHtml(data.discountCode)
        : null
      const subject = `You left something in your cart at ${theme.brandName}`
      const html = wrapLayout(
        theme,
        "Your saved items are still waiting for you.",
        "Still thinking it over?",
        `<p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#d4d4d8;">Hi ${customerName}, we saved the items in your cart so you can pick up right where you left off.</p>
        ${
          discountCode
            ? `<div style="background:#0c0c12;border:1px dashed ${escapeHtml(theme.accentColor)};border-radius:12px;padding:14px;margin:16px 0;font-size:13px;color:#e4e4e7;">Use code <strong style="font-family:monospace;color:#ffffff;">${discountCode}</strong> at checkout for 10% off.</div>`
            : ""
        }
        <a href="${cartUrl}" style="display:inline-block;background:${escapeHtml(theme.accentColor)};color:#ffffff;padding:11px 20px;border-radius:10px;text-decoration:none;font-size:14px;font-weight:600;">Resume Checkout</a>`
      )
      return {
        subject,
        html,
        text: `Hi ${String(data.customerName || "there")}, your cart is waiting at ${String(data.cartUrl || theme.brandUrl)}.`,
      }
    }

    case "password-reset": {
      const resetUrl = escapeHtml(data.resetUrl || `${theme.brandUrl}/reset-password`)
      const subject = `Reset your ${theme.brandName} password`
      const html = wrapLayout(
        theme,
        "Click the link inside to reset your password.",
        "Reset your password",
        `<p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#d4d4d8;">Hi ${customerName}, we received a request to reset your password. This link expires in 30 minutes.</p>
        <a href="${resetUrl}" style="display:inline-block;background:${escapeHtml(theme.accentColor)};color:#ffffff;padding:11px 20px;border-radius:10px;text-decoration:none;font-size:14px;font-weight:600;">Reset Password</a>
        <p style="margin:16px 0 0;font-size:12px;color:#a1a1aa;">If you did not request this, you can safely ignore this email.</p>`
      )
      return {
        subject,
        html,
        text: `Reset your ${theme.brandName} password: ${String(data.resetUrl || theme.brandUrl)}`,
      }
    }
  }
}
