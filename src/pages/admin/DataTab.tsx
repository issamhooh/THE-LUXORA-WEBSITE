import { useState, type ChangeEvent } from 'react'
import clsx from 'clsx'
import {
  CircleAlert,
  Clipboard,
  Database,
  Download,
  FileText,
  RotateCcw,
  Upload
} from 'lucide-react'
import { ConfirmDialog, type ConfirmState } from '../../components/admin/ConfirmDialog'
import { useStore } from '../../context/StoreContext'
import { sanitizeCatalog } from '../../lib/catalog'
import { formatDate } from '../../lib/format'
import { SOURCE_CHIP } from './adminUtils'

export function DataTab() {
  const {
    lang,
    t,
    catalog,
    catalogSource,
    products,
    orders,
    saveCatalog,
    resetCatalog,
    notify
  } = useStore()
  const [importText, setImportText] = useState('')
  const [importError, setImportError] = useState<string | null>(null)
  const [importFileName, setImportFileName] = useState('')
  const [confirm, setConfirm] = useState<ConfirmState | null>(null)

  const serializeCatalog = () => JSON.stringify(catalog, null, 2)

  const applyImport = (raw: string, fileName?: string) => {
    const trimmed = raw.trim()
    if (!trimmed) {
      setImportError(t.admin.data.importInvalid)
      return
    }
    let parsed: unknown
    try {
      parsed = JSON.parse(trimmed)
    } catch {
      setImportError(t.admin.data.importInvalid)
      return
    }
    const clean = sanitizeCatalog(parsed)
    if (!clean || !saveCatalog(clean)) {
      setImportError(t.admin.data.importInvalid)
      return
    }
    setImportError(null)
    setImportText('')
    setImportFileName(fileName ?? '')
    notify(t.admin.data.imported)
  }

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setImportFileName(file.name)
    setImportError(null)
    try {
      const content = await file.text()
      applyImport(content, file.name)
    } catch {
      setImportError(t.admin.data.importInvalid)
    }
  }

  const handleDownload = () => {
    try {
      const blob = new Blob([serializeCatalog()], { type: 'application/json;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = 'catalog.json'
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1500)
      notify(t.admin.data.downloaded)
    } catch {
      notify(t.admin.data.exportFailed)
    }
  }

  const handleCopy = async () => {
    const text = serializeCatalog()
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
        notify(t.admin.data.copied)
        return
      }
    } catch {
      // Fall through to the legacy copy path below.
    }
    try {
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      const copied = document.execCommand('copy')
      textarea.remove()
      if (!copied) throw new Error('copy-failed')
      notify(t.admin.data.copied)
    } catch {
      notify(t.admin.data.exportFailed)
    }
  }

  const requestResetCatalog = () => {
    setConfirm({
      title: t.admin.data.resetTitle,
      text: t.admin.data.resetConfirm,
      confirmLabel: t.admin.data.reset,
      cancelLabel: t.admin.common.cancel,
      danger: true,
      onConfirm: () => {
        resetCatalog()
        setImportError(null)
        setImportText('')
        setImportFileName('')
        notify(t.admin.data.resetDone)
      }
    })
  }

  return (
    <section data-testid="admin-data-panel" className="space-y-4">
      <div className="rounded-[1.75rem] border border-white/[0.08] bg-[#0d0c10]/80 p-4 shadow-modal sm:p-6">
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-luxora-cream sm:text-xl">{t.admin.data.title}</h2>
          <p className="mt-1.5 max-w-2xl text-[12.5px] leading-6 text-luxora-muted">
            {t.admin.data.text}
          </p>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {/* Export */}
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 sm:p-5">
            <h3 className="text-sm font-bold text-luxora-cream">{t.admin.data.exportTitle}</h3>
            <p className="mt-1.5 text-[12px] leading-6 text-luxora-muted">
              {t.admin.data.exportText}
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <button
                type="button"
                data-testid="data-download"
                onClick={handleDownload}
                className="btn-gold btn-shine btn-md"
              >
                <Download className="h-4 w-4" />
                {t.admin.data.download}
              </button>
              <button
                type="button"
                data-testid="data-copy"
                onClick={() => void handleCopy()}
                className="btn-outline-gold btn-md"
              >
                <Clipboard className="h-4 w-4" />
                {t.admin.data.copy}
              </button>
            </div>
            <p className="mt-3 text-[11px] leading-5 text-luxora-muted/80">
              {t.admin.data.localNote}
            </p>
          </div>

          {/* Current version */}
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 sm:p-5">
            <h3 className="text-sm font-bold text-luxora-cream">{t.admin.data.sourceInfoTitle}</h3>
            <dl className="mt-3.5 space-y-2.5 text-[12px] leading-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <dt className="text-luxora-muted">{t.admin.sourceLabel}</dt>
                <dd>
                  <span
                    data-testid="data-source"
                    className={clsx(
                      'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-bold',
                      SOURCE_CHIP[catalogSource]
                    )}
                  >
                    <Database className="h-3.5 w-3.5" />
                    {t.admin.source[catalogSource]}
                  </span>
                </dd>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <dt className="text-luxora-muted">{t.admin.updated}</dt>
                <dd className="num font-semibold text-luxora-cream">
                  {formatDate(catalog.updatedAt, lang)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-luxora-muted">{t.admin.tabs.products}</dt>
                <dd className="num font-bold text-luxora-cream">{products.length}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-luxora-muted">{t.admin.tabs.orders}</dt>
                <dd className="num font-bold text-luxora-cream">{orders.length}</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Publishing guide */}
        <div className="mt-4 rounded-2xl border border-luxora-gold/20 bg-luxora-gold/[0.045] p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-luxora-gold/25 bg-luxora-gold/10 text-luxora-goldLight">
              <Database className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-luxora-cream">{t.admin.data.publishTitle}</h3>
              <ol className="mt-3 space-y-2.5" data-testid="data-publish-steps">
                {t.admin.data.publishSteps.map((step, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2.5 text-[12.5px] leading-6 text-luxora-cream/85"
                  >
                    <span className="num mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-luxora-gold/20 text-[10.5px] font-extrabold text-luxora-goldLight">
                      {index + 1}
                    </span>
                    <span className="min-w-0 break-words">{step}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-3.5 flex items-start gap-2 rounded-xl border border-luxora-gold/20 bg-black/20 px-3 py-2.5 text-[11.5px] leading-6 text-luxora-goldLight/90">
                <CircleAlert className="mt-1 h-3.5 w-3.5 shrink-0" />
                <span className="min-w-0 break-words">{t.admin.data.publishNote}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {/* Import */}
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 sm:p-5">
            <h3 className="text-sm font-bold text-luxora-cream">{t.admin.data.importTitle}</h3>
            <p className="mt-1.5 text-[12px] leading-6 text-luxora-muted">
              {t.admin.data.importHint}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <label
                htmlFor="data-import-file"
                className="btn-outline-gold btn-sm h-10 cursor-pointer"
              >
                <Upload className="h-4 w-4" />
                {t.admin.data.importFile}
              </label>
              <input
                id="data-import-file"
                data-testid="data-import-file"
                type="file"
                accept="application/json,.json"
                className="sr-only"
                onChange={(event) => void handleImportFile(event)}
              />
              {importFileName ? (
                <span
                  data-testid="data-import-file-name"
                  className="max-w-full truncate text-[11.5px] text-luxora-muted"
                  dir="auto"
                >
                  {importFileName}
                </span>
              ) : null}
            </div>
            <label htmlFor="data-import-text" className="sr-only">
              {t.admin.data.importPaste}
            </label>
            <textarea
              id="data-import-text"
              data-testid="data-import-text"
              dir="ltr"
              rows={4}
              value={importText}
              onChange={(event) => {
                setImportText(event.target.value)
                if (importError) setImportError(null)
                if (importFileName) setImportFileName('')
              }}
              placeholder={t.admin.data.importPaste}
              spellCheck={false}
              className="field mt-3 min-h-[108px] resize-y text-start font-mono text-[11.5px] leading-5"
            />
            {importError ? (
              <p
                role="alert"
                data-testid="import-error"
                className="mt-2 flex items-start gap-1.5 text-[11.5px] font-semibold leading-6 text-luxora-danger"
              >
                <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {importError}
              </p>
            ) : null}
            <button
              type="button"
              data-testid="data-import-action"
              onClick={() => applyImport(importText)}
              disabled={!importText.trim()}
              className="btn-gold btn-shine btn-md mt-3 w-full disabled:opacity-40 sm:w-auto"
            >
              <FileText className="h-4 w-4" />
              {t.admin.data.importAction}
            </button>
          </div>

          {/* Reset local overrides */}
          <div className="flex flex-col rounded-2xl border border-luxora-danger/20 bg-luxora-danger/[0.035] p-4 sm:p-5">
            <h3 className="text-sm font-bold text-luxora-cream">{t.admin.data.resetTitle}</h3>
            <p className="mt-1.5 text-[12px] leading-6 text-luxora-muted">
              {t.admin.data.resetText}
            </p>
            <div className="mt-4 sm:mt-auto sm:pt-4">
              <button
                type="button"
                data-testid="data-reset"
                onClick={requestResetCatalog}
                disabled={catalogSource !== 'local'}
                className="btn-outline-gold btn-md w-full border-luxora-danger/35 text-luxora-danger hover:border-luxora-danger hover:bg-luxora-danger/10 disabled:opacity-40 sm:w-auto"
              >
                <RotateCcw className="h-4 w-4" />
                {t.admin.data.reset}
              </button>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog state={confirm} onClose={() => setConfirm(null)} />
    </section>
  )
}
