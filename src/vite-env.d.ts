/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_STORE_WHATSAPP?: string
  readonly VITE_ORDER_WEBHOOK_URL?: string
  readonly VITE_STORE_INSTAGRAM?: string
  readonly VITE_STORE_EMAIL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
