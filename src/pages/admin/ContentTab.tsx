import { useEffect, useState } from 'react'
import { Check, RotateCcw } from 'lucide-react'
import { ConfirmDialog, type ConfirmState } from '../../components/admin/ConfirmDialog'
import { useStore } from '../../context/StoreContext'
import { dictionaries } from '../../i18n'
import type { CatalogData, ContentOverrides, OfferCopyFields } from '../../lib/catalog'
import { contentToDraft, type ContentDraft } from './adminUtils'

const OFFER_KEYS: Array<keyof OfferCopyFields> = ['title', 'text', 'point1', 'point2', 'point3']
const ANNOUNCE_AR_DEFAULT = dictionaries.ar.announce.join('\n')
const ANNOUNCE_FR_DEFAULT = dictionaries.fr.announce.join('\n')

export function ContentTab() {
  const { t, catalog, saveCatalog, notify } = useStore()
  const [draft, setDraft] = useState<ContentDraft>(() => contentToDraft(catalog.content))
  const [confirm, setConfirm] = useState<ConfirmState | null>(null)

  useEffect(() => {
    setDraft(contentToDraft(catalog.content))
  }, [catalog.content])

  const hasOverrides = !!catalog.content

  const setAnnounce = (which: 'ar' | 'fr', value: string) => {
    setDraft((prev) =>
      which === 'ar' ? { ...prev, announceAr: value } : { ...prev, announceFr: value }
    )
  }

  const setOfferField = (which: 'ar' | 'fr', key: keyof OfferCopyFields, value: string) => {
    setDraft((prev) => {
      const nextOffer: OfferCopyFields = { ...prev[which], [key]: value }
      return { ...prev, [which]: nextOffer }
    })
  }

  const handleSave = () => {
    const toLines = (raw: string) =>
      raw
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, 8)

    const cleanOffer = (fields: OfferCopyFields): Partial<OfferCopyFields> => {
      const result: Partial<OfferCopyFields> = {}
      for (const key of OFFER_KEYS) {
        const value = fields[key].trim()
        if (value) result[key] = value
      }
      return result
    }

    const arAnnounce = toLines(draft.announceAr)
    const frAnnounce = toLines(draft.announceFr)
    const arOffer = cleanOffer(draft.ar)
    const frOffer = cleanOffer(draft.fr)

    const content: ContentOverrides = {}
    if (arAnnounce.length > 0 || frAnnounce.length > 0) {
      content.announce = {}
      if (arAnnounce.length > 0) content.announce.ar = arAnnounce
      if (frAnnounce.length > 0) content.announce.fr = frAnnounce
    }
    if (Object.keys(arOffer).length > 0 || Object.keys(frOffer).length > 0) {
      content.offer = {}
      if (Object.keys(arOffer).length > 0) content.offer.ar = arOffer
      if (Object.keys(frOffer).length > 0) content.offer.fr = frOffer
    }

    const next: CatalogData = { ...catalog }
    if (Object.keys(content).length > 0) next.content = content
    else delete next.content

    if (saveCatalog(next)) notify(t.admin.content.saved)
  }

  const requestReset = () => {
    setConfirm({
      title: t.admin.content.reset,
      text: t.admin.content.resetConfirm,
      confirmLabel: t.admin.common.confirm,
      cancelLabel: t.admin.common.cancel,
      danger: true,
      onConfirm: () => {
        const next: CatalogData = { ...catalog }
        delete next.content
        if (saveCatalog(next)) {
          setDraft(contentToDraft(undefined))
          notify(t.admin.content.resetDone)
        }
      }
    })
  }

  return (
    <section
      data-testid="admin-content-panel"
      className="rounded-[1.75rem] border border-white/[0.08] bg-[#0d0c10]/80 p-4 shadow-modal sm:p-6"
    >
      <div className="min-w-0">
        <h2 className="text-lg font-bold text-luxora-cream sm:text-xl">{t.admin.content.title}</h2>
        <p className="mt-1.5 max-w-2xl text-[12.5px] leading-6 text-luxora-muted">
          {t.admin.content.text}
        </p>
      </div>

      <div className="mt-5 space-y-4">
        {/* Announcement ticker */}
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 sm:p-5">
          <h3 className="text-sm font-bold text-luxora-cream">{t.admin.content.announceTitle}</h3>
          <p className="mt-1.5 text-[12px] leading-6 text-luxora-muted">
            {t.admin.content.announceHint}
          </p>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div>
              <label htmlFor="content-announce-ar" className="field-label">
                <span className="inline-flex items-center rounded-full border border-luxora-gold/25 bg-luxora-gold/10 px-2.5 py-0.5 text-[10.5px] font-bold text-luxora-goldLight">
                  {t.admin.content.ar}
                </span>
              </label>
              <textarea
                id="content-announce-ar"
                dir="rtl"
                rows={5}
                data-testid="content-announce-ar"
                value={draft.announceAr}
                onChange={(event) => setAnnounce('ar', event.target.value)}
                placeholder={ANNOUNCE_AR_DEFAULT}
                className="field min-h-[132px] resize-y leading-7 placeholder:text-luxora-muted/45"
              />
            </div>
            <div>
              <label htmlFor="content-announce-fr" className="field-label">
                <span className="inline-flex items-center rounded-full border border-luxora-gold/25 bg-luxora-gold/10 px-2.5 py-0.5 text-[10.5px] font-bold text-luxora-goldLight">
                  {t.admin.content.fr}
                </span>
              </label>
              <textarea
                id="content-announce-fr"
                dir="ltr"
                rows={5}
                data-testid="content-announce-fr"
                value={draft.announceFr}
                onChange={(event) => setAnnounce('fr', event.target.value)}
                placeholder={ANNOUNCE_FR_DEFAULT}
                className="field min-h-[132px] resize-y leading-7 placeholder:text-luxora-muted/45"
              />
            </div>
          </div>
        </div>

        {/* Offer banner */}
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 sm:p-5">
          <h3 className="text-sm font-bold text-luxora-cream">{t.admin.content.offerTitle}</h3>
          <p className="mt-1.5 text-[12px] leading-6 text-luxora-muted">
            {t.admin.content.offerHint}
          </p>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            {(['ar', 'fr'] as const).map((code) => (
              <div
                key={code}
                className="min-w-0 rounded-2xl border border-white/[0.07] bg-black/20 p-4"
              >
                <span className="inline-flex items-center rounded-full border border-luxora-gold/25 bg-luxora-gold/10 px-2.5 py-0.5 text-[10.5px] font-bold text-luxora-goldLight">
                  {code === 'ar' ? t.admin.content.ar : t.admin.content.fr}
                </span>
                <div className="mt-3.5 space-y-3.5">
                  {OFFER_KEYS.map((key) => (
                    <div key={key}>
                      <label htmlFor={`content-offer-${code}-${key}`} className="field-label">
                        {t.admin.content.fields[key]}
                      </label>
                      {key === 'text' ? (
                        <textarea
                          id={`content-offer-${code}-${key}`}
                          dir={code === 'ar' ? 'rtl' : 'ltr'}
                          rows={3}
                          data-testid={`content-offer-${code}-${key}`}
                          value={draft[code][key]}
                          onChange={(event) => setOfferField(code, key, event.target.value)}
                          placeholder={dictionaries[code].offer[key]}
                          className="field min-h-[92px] resize-y leading-7 placeholder:text-luxora-muted/45"
                        />
                      ) : (
                        <input
                          id={`content-offer-${code}-${key}`}
                          type="text"
                          dir={code === 'ar' ? 'rtl' : 'ltr'}
                          data-testid={`content-offer-${code}-${key}`}
                          value={draft[code][key]}
                          onChange={(event) => setOfferField(code, key, event.target.value)}
                          placeholder={dictionaries[code].offer[key]}
                          autoComplete="off"
                          className="field"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-col-reverse gap-2 border-t border-white/[0.07] pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          data-testid="content-reset"
          onClick={requestReset}
          disabled={!hasOverrides}
          className="btn-ghost-cream btn-md disabled:opacity-40"
        >
          <RotateCcw className="h-4 w-4" />
          {t.admin.content.reset}
        </button>
        <button
          type="button"
          data-testid="content-save"
          onClick={handleSave}
          className="btn-gold btn-shine btn-md"
        >
          <Check className="h-4 w-4" />
          {t.admin.content.save}
        </button>
      </div>

      <ConfirmDialog state={confirm} onClose={() => setConfirm(null)} />
    </section>
  )
}
