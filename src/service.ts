import {
  renderMedusaEmail,
  type BrandTheme,
  type TemplateKey,
} from "./templates"

export interface ResendProviderOptions {
  api_key: string
  from: string
  brandName?: string
  brandUrl?: string
  accentColor?: string
  supportEmail?: string
}

export interface NotificationPayload {
  to: string
  channel: string
  template: string
  data?: Record<string, unknown>
}

export interface ResendClientLike {
  emails: {
    send: (params: {
      from: string
      to: string[]
      subject: string
      html: string
      text: string
    }) => Promise<{ data?: { id?: string } | null; error?: { message: string } | null }>
  }
}

const SUPPORTED_TEMPLATES = new Set<TemplateKey>([
  "order-placed",
  "order-shipped",
  "abandoned-cart",
  "password-reset",
])

export class ResendNotificationProviderService {
  static identifier = "merakla-resend-emails"

  private readonly options: ResendProviderOptions
  private readonly theme: Partial<BrandTheme>
  private readonly resendClient?: ResendClientLike

  constructor(
    _container: Record<string, unknown>,
    options: ResendProviderOptions,
    resendClient?: ResendClientLike
  ) {
    if (!options?.api_key) {
      throw new Error(
        "[@merakla/medusa-v2-resend-emails] Missing required `api_key` option."
      )
    }
    if (!options?.from) {
      throw new Error(
        "[@merakla/medusa-v2-resend-emails] Missing required `from` option."
      )
    }

    this.options = options
    this.resendClient = resendClient
    this.theme = {
      brandName: options.brandName,
      brandUrl: options.brandUrl,
      accentColor: options.accentColor,
      supportEmail: options.supportEmail,
    }
  }

  private async getClient(): Promise<ResendClientLike> {
    if (this.resendClient) return this.resendClient
    // Lazy dynamic import keeps module loading resilient in CLI/build contexts
    const pkgName = "resend"
    const mod = (await import(pkgName)) as {
      Resend: new (key: string) => ResendClientLike
    }
    return new mod.Resend(this.options.api_key)
  }

  async send(notification: NotificationPayload): Promise<{ id: string }> {
    const templateKey = SUPPORTED_TEMPLATES.has(
      notification.template as TemplateKey
    )
      ? (notification.template as TemplateKey)
      : "order-placed"

    const rendered = renderMedusaEmail(
      templateKey,
      notification.data ?? {},
      this.theme
    )

    const client = await this.getClient()
    const result = await client.emails.send({
      from: this.options.from,
      to: [notification.to],
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
    })

    if (result.error) {
      throw new Error(
        `[@merakla/medusa-v2-resend-emails] Resend error: ${result.error.message}`
      )
    }

    return { id: result.data?.id ?? `merakla-${Date.now()}` }
  }
}
