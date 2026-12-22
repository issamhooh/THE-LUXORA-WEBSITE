import braceletCard from '../assets/images/bracelet-card.webp'
import earringsTwist from '../assets/images/earrings-twist.webp'
import modelCircle from '../assets/images/model-circle.webp'
import modelCoin from '../assets/images/model-coin.webp'
import modelKnot from '../assets/images/model-knot.webp'
import modelOval from '../assets/images/model-oval.webp'
import modelSPrestige from '../assets/images/model-s-prestige.webp'
import modelSolitaire from '../assets/images/model-solitaire.webp'
import modelSquare from '../assets/images/model-square.webp'
import modelTriangle from '../assets/images/model-triangle.webp'
import necklaceGlove from '../assets/images/necklace-glove.webp'
import necklacePillow from '../assets/images/necklace-pillow.webp'
import necklacePink from '../assets/images/necklace-pink.webp'
import ringsTray from '../assets/images/rings-tray.webp'
import setBluebox from '../assets/images/set-bluebox.webp'
import setDangles from '../assets/images/set-dangles.webp'
import setRedbox from '../assets/images/set-redbox.webp'
import setRoses from '../assets/images/set-roses.webp'
import setsMarble from '../assets/images/sets-marble.webp'
import setsTrio from '../assets/images/sets-trio.webp'
import setsWhitebox from '../assets/images/sets-whitebox.webp'
import wearBracelet from '../assets/images/wear-bracelet.webp'
import wearTorso from '../assets/images/wear-torso.webp'
import wearWatch from '../assets/images/wear-watch.webp'

export interface LibraryImage {
  url: string
  label: { ar: string; fr: string }
}

/**
 * Built-in image library. Catalog files and admin overrides reference these
 * images by key so URLs stay stable across rebuilds; any other string
 * (https URL or uploaded data URL) is used as-is.
 */
export const IMAGE_LIBRARY: Record<string, LibraryImage> = {
  'model-circle': { url: modelCircle, label: { ar: 'طقم دوائر النور — الحامل', fr: 'Set Cercles d’Or — présentoir' } },
  'model-square': { url: modelSquare, label: { ar: 'طقم المربعات الذهبية — الحامل', fr: 'Set Carrés Dorés — présentoir' } },
  'model-triangle': { url: modelTriangle, label: { ar: 'طقم سهم الأناقة — الحامل', fr: 'Set Flèches d’Élégance — présentoir' } },
  'model-knot': { url: modelKnot, label: { ar: 'طقم عقدة الحظ — الحامل', fr: 'Set Nœud d’Or — présentoir' } },
  'model-oval': { url: modelOval, label: { ar: 'طقم أوفال الكريستال — الحامل', fr: 'Set Oval Cristal — présentoir' } },
  'model-s-prestige': { url: modelSPrestige, label: { ar: 'طقم الحرف S الفاخر — الحامل', fr: 'Set S Prestige — présentoir' } },
  'model-coin': { url: modelCoin, label: { ar: 'أسورة الأسد الذهبي', fr: 'Bracelet Lion d’Or' } },
  'model-solitaire': { url: modelSolitaire, label: { ar: 'خاتم الماسة الملكية', fr: 'Bague Solitaire Royal' } },
  'set-roses': { url: setRoses, label: { ar: 'طقم لؤلؤة العروس', fr: 'Set Perle de Mariée' } },
  'sets-marble': { url: setsMarble, label: { ar: 'أطقم على الرخام', fr: 'Parures sur marbre' } },
  'sets-trio': { url: setsTrio, label: { ar: 'ثلاثة أطقم', fr: 'Trio de parures' } },
  'sets-whitebox': { url: setsWhitebox, label: { ar: 'أطقم بعلبة بيضاء', fr: 'Parures en écrin blanc' } },
  'set-bluebox': { url: setBluebox, label: { ar: 'طقم بعلبة زرقاء', fr: 'Parure en écrin bleu' } },
  'set-redbox': { url: setRedbox, label: { ar: 'طقم بعلبة حمراء', fr: 'Parure en écrin rouge' } },
  'set-dangles': { url: setDangles, label: { ar: 'أقراط متدلية', fr: 'Boucles pendantes' } },
  'earrings-twist': { url: earringsTwist, label: { ar: 'أقراط ملتفة', fr: 'Boucles torsadées' } },
  'necklace-glove': { url: necklaceGlove, label: { ar: 'عقد الميدالية الملكية', fr: 'Collier Médaille Royale' } },
  'necklace-pillow': { url: necklacePillow, label: { ar: 'عقد القمر المتدلي', fr: 'Collier Pendentif Lune' } },
  'necklace-pink': { url: necklacePink, label: { ar: 'عقد قلب الياسمين', fr: 'Collier Cœur de Jasmin' } },
  'bracelet-card': { url: braceletCard, label: { ar: 'أسورة على البطاقة', fr: 'Bracelet sur carte' } },
  'rings-tray': { url: ringsTray, label: { ar: 'صينية الخواتم', fr: 'Plateau de bagues' } },
  'wear-bracelet': { url: wearBracelet, label: { ar: 'أسورة على المعصم', fr: 'Bracelet porté' } },
  'wear-watch': { url: wearWatch, label: { ar: 'خاتم مع ساعة', fr: 'Bague avec montre' } },
  'wear-torso': { url: wearTorso, label: { ar: 'عقد على الجذع', fr: 'Collier porté' } }
}

export const IMAGE_KEYS = Object.keys(IMAGE_LIBRARY)

export function resolveImageRef(ref: string): string {
  return IMAGE_LIBRARY[ref]?.url ?? ref
}

/** Reverse lookup: turns a bundled URL back into its stable library key. */
export function toImageRef(url: string): string {
  for (const [key, item] of Object.entries(IMAGE_LIBRARY)) {
    if (item.url === url) return key
  }
  return url
}
