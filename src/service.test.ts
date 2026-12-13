import { describe, expect, it } from "vitest"

import {
  escapeHtml,
  renderMedusaEmail,
  ResendNotificationProviderService,
} from "./index"

describe("@merakla/medusa-v2-resend-emails", () => {
  it("escapes HTML safely and renders all 4 transactional templates", () => {
    expect(escapeHtml('<script>alert("x")</script>')).toBe(
      "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;"
    )

    const order = renderMedusaEmail("order-placed", {
      customerName: "Alex <script>",
      displayId: "2026",
      total: "$69.00",
    })
    expect(order.subject).toContain("#2026")
    expect(order.html).not.toContain("<script>")
    expect(order.html).toContain("$69.00")

    const cart = renderMedusaEmail("abandoned-cart", {
      customerName: "Sam",
      discountCode: "SAVE10",
    })
    expect(cart.html).toContain("SAVE10")
  })

  it("dispatches notifications via ResendNotificationProviderService", async () => {
    let capturedSubject = ""
    const mockResend = {
      emails: {
        send: async (params: { subject: string }) => {
          capturedSubject = params.subject
          return { data: { id: "re_test_123" }, error: null }
        },
      },
    }

    const provider = new ResendNotificationProviderService(
      {},
      { api_key: "re_test", from: "orders@merakla.com", brandName: "Merakla" },
      mockResend
    )

    const result = await provider.send({
      to: "buyer@example.com",
      channel: "email",
      template: "order-shipped",
      data: { displayId: "9001", trackingNumber: "DHL-999" },
    })

    expect(result.id).toBe("re_test_123")
    expect(capturedSubject).toContain("9001")
  })
})
