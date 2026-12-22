import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import clsx from 'clsx'
import { Image as ImageIcon, Link2, Loader2, Upload, X } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import { IMAGE_LIBRARY } from '../../data/images'

type PickerTab = 'library' | 'url' | 'upload'

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024
const MAX_IMAGE_DIMENSION = 1100

class UploadTooLargeError extends Error {}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(new Error('read-failed'))
    reader.readAsDataURL(file)
  })
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('decode-failed'))
    img.src = src
  })
}

/** Resizes and compresses an uploaded image so it can be stored in localStorage / catalog.json. */
async function prepareUpload(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('invalid-type')
  if (file.size > MAX_UPLOAD_BYTES) throw new UploadTooLargeError('too-large')
  const raw = await readFileAsDataUrl(file)
  const img = await loadImage(raw)
  const sourceWidth = img.naturalWidth || img.width
  const sourceHeight = img.naturalHeight || img.height
  if (!sourceWidth || !sourceHeight) throw new Error('empty-image')

  const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(sourceWidth, sourceHeight))
  const width = Math.max(1, Math.round(sourceWidth * scale))
  const height = Math.max(1, Math.round(sourceHeight * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return raw

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, 0, 0, width, height)

  let compressed = canvas.toDataURL('image/webp', 0.82)
  if (!compressed.startsWith('data:image/webp')) {
    compressed = canvas.toDataURL('image/jpeg', 0.84)
  }
  return compressed.length < raw.length ? compressed : raw
}

export function ImagePickerModal({
  mode,
  onSelect,
  onClose
}: {
  mode: 'primary' | 'gallery'
  onSelect: (ref: string) => void
  onClose: () => void
}) {
  const { lang, t, notify } = useStore()
  const [tab, setTab] = useState<PickerTab>('library')
  const [url, setUrl] = useState('')
  const [urlError, setUrlError] = useState<string | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const tabs: Array<{ id: PickerTab; label: string }> = [
    { id: 'library', label: t.admin.products.libraryTab },
    { id: 'url', label: t.admin.products.urlTab },
    { id: 'upload', label: t.admin.products.uploadTab }
  ]

  const handleUrlSubmit = (event: FormEvent) => {
    event.preventDefault()
    const value = url.trim()
    let valid = false
    try {
      const parsed = new URL(value)
      valid = parsed.protocol === 'http:' || parsed.protocol === 'https:'
    } catch {
      valid = false
    }
    if (!valid) {
      setUrlError(t.admin.products.urlInvalid)
      return
    }
    setUrlError(null)
    onSelect(value)
  }

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setUploadError(null)
    setUploading(true)
    try {
      const dataUrl = await prepareUpload(file)
      notify(t.admin.products.uploaded)
      onSelect(dataUrl)
    } catch (error) {
      setUploadError(
        error instanceof UploadTooLargeError
          ? t.admin.products.uploadTooLarge
          : t.admin.products.uploadInvalid
      )
    } finally {
      setUploading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="image-picker-title"
        data-testid="image-picker"
        className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl flex-col overflow-hidden rounded-[1.75rem] border border-luxora-gold/25 bg-[#100e12] shadow-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gold-sheen text-luxora-black">
              <ImageIcon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2
                id="image-picker-title"
                className="truncate text-base font-bold text-luxora-cream sm:text-lg"
              >
                {t.admin.products.pickerTitle}
              </h2>
              <p className="mt-0.5 truncate text-[11px] text-luxora-muted">
                {mode === 'primary' ? t.admin.products.image : t.admin.products.gallery}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.admin.common.close}
            data-testid="picker-close"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 text-luxora-cream/75 transition hover:border-luxora-gold/40 hover:text-luxora-goldLight"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto border-b border-white/[0.07] px-4 py-3 no-scrollbar sm:px-6">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              data-testid={`picker-tab-${item.id}`}
              aria-pressed={tab === item.id}
              onClick={() => {
                setTab(item.id)
                setUrlError(null)
                setUploadError(null)
              }}
              className={clsx(
                'inline-flex h-9 shrink-0 items-center rounded-full border px-3.5 text-[12px] font-bold transition',
                tab === item.id
                  ? 'border-luxora-gold/55 bg-luxora-gold/[0.14] text-luxora-goldLight'
                  : 'border-white/10 bg-white/[0.025] text-luxora-cream/70 hover:border-luxora-gold/35 hover:text-luxora-cream'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          {tab === 'library' ? (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {Object.entries(IMAGE_LIBRARY).map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  data-testid={`picker-library-item-${key}`}
                  onClick={() => onSelect(key)}
                  className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] text-start transition hover:border-luxora-gold/55 hover:bg-white/[0.06] focus-visible:ring-2 focus-visible:ring-luxora-gold/60"
                >
                  <span className="block aspect-[4/3] overflow-hidden bg-[#e9dfcf]">
                    <img
                      src={item.url}
                      alt={item.label[lang]}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </span>
                  <span className="block px-2.5 py-2 text-[11px] font-semibold leading-5 text-luxora-cream/85">
                    {item.label[lang]}
                  </span>
                </button>
              ))}
            </div>
          ) : null}

          {tab === 'url' ? (
            <form onSubmit={handleUrlSubmit} noValidate className="space-y-3">
              <label htmlFor="picker-url" className="field-label">
                {t.admin.products.urlTab}
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <Link2 className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-luxora-gold/70" />
                  <input
                    id="picker-url"
                    type="url"
                    dir="ltr"
                    data-testid="picker-url-input"
                    value={url}
                    onChange={(event) => {
                      setUrl(event.target.value)
                      setUrlError(null)
                    }}
                    placeholder={t.admin.products.urlPh}
                    autoComplete="off"
                    spellCheck={false}
                    className={clsx('field ps-11 text-start', urlError && 'field-error')}
                  />
                </div>
                <button type="submit" data-testid="picker-url-add" className="btn-gold btn-md shrink-0">
                  {t.admin.products.urlAdd}
                </button>
              </div>
              {urlError ? (
                <p
                  role="alert"
                  data-testid="picker-url-error"
                  className="text-[11.5px] font-semibold text-luxora-danger"
                >
                  {urlError}
                </p>
              ) : null}
            </form>
          ) : null}

          {tab === 'upload' ? (
            <div className="rounded-2xl border border-dashed border-luxora-gold/30 bg-white/[0.02] p-5 text-center sm:p-8">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-luxora-gold/25 bg-luxora-gold/[0.08] text-luxora-goldLight">
                <Upload className="h-6 w-6" />
              </span>
              <label
                htmlFor="picker-upload"
                className={clsx(
                  'btn-gold btn-md mt-4 cursor-pointer',
                  uploading && 'pointer-events-none opacity-60'
                )}
              >
                {uploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                {uploading ? t.common.loading : t.admin.products.uploadBtn}
              </label>
              <input
                id="picker-upload"
                data-testid="picker-upload-input"
                type="file"
                accept="image/*"
                className="sr-only"
                disabled={uploading}
                onChange={(event) => void handleFile(event)}
              />
              <p className="mx-auto mt-3 max-w-md text-[11.5px] leading-6 text-luxora-muted">
                {t.admin.products.uploadHint}
              </p>
              {uploadError ? (
                <p
                  role="alert"
                  data-testid="picker-upload-error"
                  className="mt-3 inline-flex items-start gap-1.5 text-[11.5px] font-semibold text-luxora-danger"
                >
                  {uploadError}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
