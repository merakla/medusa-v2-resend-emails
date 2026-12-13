import { ResendNotificationProviderService } from "./service"

export { ResendNotificationProviderService } from "./service"
export type {
  NotificationPayload,
  ResendClientLike,
  ResendProviderOptions,
} from "./service"
export { escapeHtml, renderMedusaEmail } from "./templates"
export type { BrandTheme, RenderedEmail, TemplateKey } from "./templates"

export default {
  services: [ResendNotificationProviderService],
}
