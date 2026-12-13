# AGENT_GUIDE.md — @merakla/medusa-v2-resend-emails

Instructions for AI coding agents (Cursor, Antigravity, Claude Code, Codex) customizing this package:

1. **Change Brand Identity:** Pass `brandName`, `brandUrl`, `accentColor`, and `supportEmail` inside `medusa-config.ts` provider `options`.
2. **Add a New Template:**
   - Extend `TemplateKey` union in `src/templates/index.ts`.
   - Add a `case` branch in `renderMedusaEmail` using `wrapLayout()` and `escapeHtml()` on every dynamic field.
   - Add the new key to `SUPPORTED_TEMPLATES` in `src/service.ts`.
3. **Verify Safety:** Never interpolate unescaped user/order strings directly into HTML; always wrap with `escapeHtml()`.
