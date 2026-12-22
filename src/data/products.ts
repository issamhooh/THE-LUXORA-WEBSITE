import modelCircle from '../assets/images/model-circle.webp'
import modelSquare from '../assets/images/model-square.webp'
import modelTriangle from '../assets/images/model-triangle.webp'
import modelKnot from '../assets/images/model-knot.webp'
import modelOval from '../assets/images/model-oval.webp'
import modelSPrestige from '../assets/images/model-s-prestige.webp'
import modelSolitaire from '../assets/images/model-solitaire.webp'
import modelCoin from '../assets/images/model-coin.webp'
import setRoses from '../assets/images/set-roses.webp'
import necklacePillow from '../assets/images/necklace-pillow.webp'
import setsMarble from '../assets/images/sets-marble.webp'
import setsWhitebox from '../assets/images/sets-whitebox.webp'
import setsTrio from '../assets/images/sets-trio.webp'
import setBluebox from '../assets/images/set-bluebox.webp'
import earringsTwist from '../assets/images/earrings-twist.webp'
import setDangles from '../assets/images/set-dangles.webp'
import necklacePink from '../assets/images/necklace-pink.webp'
import setRedbox from '../assets/images/set-redbox.webp'
import braceletCard from '../assets/images/bracelet-card.webp'
import ringsTray from '../assets/images/rings-tray.webp'
import wearBracelet from '../assets/images/wear-bracelet.webp'
import wearWatch from '../assets/images/wear-watch.webp'
import wearTorso from '../assets/images/wear-torso.webp'
import necklaceGlove from '../assets/images/necklace-glove.webp'

export type Localized = { ar: string; fr: string }
export type CategoryId = 'sets' | 'necklaces' | 'bracelets' | 'earrings' | 'rings'
export type ProductBadge = 'best' | 'new' | 'luxe'

export interface Product {
  id: string
  name: Localized
  category: CategoryId
  price: number
  compareAt?: number
  badge?: ProductBadge
  rating: number
  reviews: number
  sold: number
  stock: number
  popularity: number
  newest: number
  sizes?: string[]
  image: string
  gallery: string[]
  short: Localized
  description: Localized
  details: Localized[]
  featured?: boolean
}

export interface Category {
  id: CategoryId
  name: Localized
  tagline: Localized
  count: number
  image: string
}

export const CATEGORY_ORDER: CategoryId[] = ['sets', 'necklaces', 'bracelets', 'earrings', 'rings']

const CATEGORY_BASE: Array<Omit<Category, 'count'>> = [
  {
    id: 'sets',
    name: { ar: 'أطقم كاملة', fr: 'Sets complets' },
    tagline: { ar: 'تناسق يُغني عن الكثير', fr: 'L’harmonie en un geste' },
    image: modelKnot
  },
  {
    id: 'necklaces',
    name: { ar: 'سلاسل وقلادات', fr: 'Colliers & pendentifs' },
    tagline: { ar: 'تفاصيل قريبة من القلب', fr: 'Tout près du cœur' },
    image: necklaceGlove
  },
  {
    id: 'bracelets',
    name: { ar: 'أساور', fr: 'Bracelets' },
    tagline: { ar: 'لمسة ذهبية لمعصمك', fr: 'Une étreinte dorée' },
    image: wearBracelet
  },
  {
    id: 'earrings',
    name: { ar: 'أقراط', fr: 'Boucles d’oreilles' },
    tagline: { ar: 'بريق يليق بإطلالتك', fr: 'L’éclat qui vous ressemble' },
    image: earringsTwist
  },
  {
    id: 'rings',
    name: { ar: 'خواتم', fr: 'Bagues' },
    tagline: { ar: 'توقيعك على كل التفاصيل', fr: 'Votre signature au doigt' },
    image: modelSolitaire
  }
]

export const PRODUCTS: Product[] = [
  {
    id: 'set-cercles-or',
    name: { ar: 'طقم دوائر النور', fr: 'Set Cercles d’Or' },
    category: 'sets',
    price: 8900,
    compareAt: 11900,
    badge: 'best',
    rating: 4.9,
    reviews: 128,
    sold: 214,
    stock: 8,
    popularity: 100,
    newest: 12,
    image: modelCircle,
    gallery: [modelCircle, setRoses, setBluebox],
    featured: true,
    short: {
      ar: 'طقم من 4 قطع: عقد، أسورة، خاتم وأقراط بتصميم الدوائر الخالدة.',
      fr: 'Parure 4 pièces : collier, bracelet, bague et boucles au motif cercles intemporel.'
    },
    description: {
      ar: 'طقم متكامل يجمع العقد والأسورة والخاتم والأقراط في تصميم واحد متناغم. لمسة كلاسيكية بخطوط ذهبية ناعمة تضيف حضوراً هادئاً وفخماً إلى إطلالتك اليومية أو المناسبات الخاصة.',
      fr: 'Une parure complète réunissant collier, bracelet, bague et boucles dans un dessin parfaitement coordonné. Des lignes dorées sobres qui apportent une présence élégante à votre quotidien comme à vos soirées.'
    },
    details: [
      { ar: 'ستانلس ستيل 316L بطلاء ذهبي 18 قيراط', fr: 'Acier inoxydable 316L, placage or 18 carats' },
      { ar: 'مقاوم للماء والعرق ولا يتغير لونه', fr: 'Résistant à l’eau et à la transpiration, sans ternissement' },
      { ar: 'يصل داخل علبة هدايا LUXORA أنيقة', fr: 'Livré dans un écrin cadeau LUXORA' }
    ]
  },
  {
    id: 'set-carres-dores',
    name: { ar: 'طقم المربعات الذهبية', fr: 'Set Carrés Dorés' },
    category: 'sets',
    price: 8400,
    compareAt: 11200,
    badge: 'new',
    rating: 4.8,
    reviews: 64,
    sold: 96,
    stock: 6,
    popularity: 92,
    newest: 17,
    image: modelSquare,
    gallery: [modelSquare, setsMarble, setsTrio],
    featured: true,
    short: {
      ar: 'هندسة ذهبية جريئة: عقد وأسورة وخاتم وأقراط بإطار المربعات.',
      fr: 'Géométrie dorée affirmée : collier, bracelet, bague et boucles carrés.'
    },
    description: {
      ar: 'تصميم هندسي يجمع بين الجرأة والرقي. مربعات ذهبية متداخلة تمنحك إطلالة عصرية ملفتة، مع إمكانية تنسيق القطع معاً أو ارتدائها منفردة حسب المزاج.',
      fr: 'Un design géométrique à la fois audacieux et raffiné. Les carrés dorés emboîtés signent une allure contemporaine, à porter en parure ou en pièces séparées selon l’envie.'
    },
    details: [
      { ar: 'تصميم هندسي حصري من ورشة LUXORA', fr: 'Motif géométrique exclusif LUXORA' },
      { ar: 'طلاء ذهبي مقاوم للخدش والبهتان', fr: 'Finition dorée résistante aux rayures et à l’oxydation' },
      { ar: 'وزن خفيف ومريح لارتداء طوال اليوم', fr: 'Léger et confortable toute la journée' }
    ]
  },
  {
    id: 'set-fleches-elegance',
    name: { ar: 'طقم سهم الأناقة', fr: 'Set Flèches d’Élégance' },
    category: 'sets',
    price: 7600,
    compareAt: 9900,
    rating: 4.7,
    reviews: 41,
    sold: 58,
    stock: 5,
    popularity: 80,
    newest: 14,
    image: modelTriangle,
    gallery: [modelTriangle, setDangles, setsTrio],
    short: {
      ar: 'خطوط مثلثة أنيقة في عقد وأقراط متدلية وأسورة وخاتم.',
      fr: 'Lignes triangulaires fines : collier, boucles pendantes, bracelet et bague.'
    },
    description: {
      ar: 'طقم يجسّد الأناقة الهادئة بخطوط مثلثة رقيقة تتبع حركة الجسم وتعكس الضوء بنعومة. اختيار مثالي لإطلالة مكتبية راقية أو خروجة مسائية مميزة.',
      fr: 'Une parure qui incarne l’élégance discrète : des triangles fins suivent le mouvement et captent la lumière avec douceur. Idéale pour un look de bureau sophistiqué ou une sortie en soirée.'
    },
    details: [
      { ar: 'أقراط خفيفة لا تثقل الأذن', fr: 'Boucles légères, agréables toute la journée' },
      { ar: 'سلسلة قابلة للتعديل بطول 40–45 سم', fr: 'Chaîne ajustable de 40 à 45 cm' },
      { ar: 'مقاوم للماء ومناسب للاستعمال اليومي', fr: 'Résistant à l’eau, pensé pour le quotidien' }
    ]
  },
  {
    id: 'set-noeud-or',
    name: { ar: 'طقم عقدة الحظ', fr: 'Set Nœud d’Or' },
    category: 'sets',
    price: 8200,
    compareAt: 10900,
    badge: 'best',
    rating: 4.9,
    reviews: 88,
    sold: 142,
    stock: 7,
    popularity: 96,
    newest: 15,
    image: modelKnot,
    gallery: [modelKnot, setsTrio, setBluebox],
    featured: true,
    short: {
      ar: 'عقدة ذهبية منحوتة بعناية: عقد، خاتم، أقراط وأسورة.',
      fr: 'Le nœud doré sculpté avec soin : collier, bague, boucles et bracelet.'
    },
    description: {
      ar: 'العقدة رمز للحظ والارتباط الجميل. صممناها بتفاصيل ذهبية مجدولة تلفت النظر دون مبالغة، لتكون قطعة تجذب السؤال عنها في كل مرة ترتدينها.',
      fr: 'Le nœud, symbole de chance et de liens précieux. Un dessin doré tressé qui attire les regards sans excès et ne manque jamais de faire parler de lui.'
    },
    details: [
      { ar: 'تفاصيل مجدولة ثلاثية الأبعاد', fr: 'Nœuds tressés en relief 3D' },
      { ar: 'طلاء ذهبي 18 قيراط فوق الستانلس ستيل', fr: 'Placage or 18 carats sur acier inoxydable' },
      { ar: 'هدية مثالية للمناسبات والأعياد', fr: 'Un cadeau idéal pour toutes les occasions' }
    ]
  },
  {
    id: 'set-oval-cristal',
    name: { ar: 'طقم أوفال الكريستال', fr: 'Set Oval Cristal' },
    category: 'sets',
    price: 9400,
    compareAt: 12500,
    badge: 'luxe',
    rating: 5,
    reviews: 36,
    sold: 47,
    stock: 4,
    popularity: 84,
    newest: 11,
    image: modelOval,
    gallery: [modelOval, setsMarble, setRoses],
    featured: true,
    short: {
      ar: 'أوفال مرصّع بالكريستال الشفاف في طقم من 4 قطع فاخرة.',
      fr: 'Ovale serti de cristaux clairs, une parure 4 pièces précieuse.'
    },
    description: {
      ar: 'لمعة الكريستال الشفاف داخل إطار أوفال ذهبي تمنح هذا الطقم إحساساً راقياً يشبه المجوهرات الثمينة. اختاري قطعة واحدة أو نسّقي الطقم كاملاً لإطلالة استثنائية.',
      fr: 'L’éclat des cristaux clairs dans un écrin ovale doré donne à cette parure une allure de bijou précieux. Portez une pièce ou l’ensemble pour un moment d’exception.'
    },
    details: [
      { ar: 'كريستال شفاف مثبت بدقة عالية', fr: 'Cristaux clairs sertis avec précision' },
      { ar: 'إطار أوفال ذهبي مصقول', fr: 'Cadre ovale doré poli miroir' },
      { ar: 'تغليف هدايا فاخر مع بطاقة إهداء', fr: 'Écrin cadeau luxe avec carte message' }
    ]
  },
  {
    id: 'collier-pendentif-lune',
    name: { ar: 'عقد القمر المتدلي', fr: 'Collier Pendentif Lune' },
    category: 'necklaces',
    price: 4200,
    compareAt: 5500,
    badge: 'new',
    rating: 4.8,
    reviews: 52,
    sold: 77,
    stock: 12,
    popularity: 78,
    newest: 16,
    image: necklacePillow,
    gallery: [necklacePillow, necklaceGlove, wearTorso],
    featured: true,
    short: {
      ar: 'عقد رقيق بمدالية ذهبية مستوحاة من هلال القمر.',
      fr: 'Collier fin au pendentif doré inspiré du croissant de lune.'
    },
    description: {
      ar: 'سلسلة ناعمة تحتضن ميدالية دائرية بتفاصيل مستوحاة من القمر. قطعة يومية سهلة التنسيق مع القمصان والفساتين، تُضفي لمسة منوّرة على منطقة العنق.',
      fr: 'Une chaîne délicate sublimée par un pendentif rond aux détails inspirés de la lune. Une pièce du quotidien qui illumine le décolleté, seule ou superposée.'
    },
    details: [
      { ar: 'طول قابل للتعديل من 42 إلى 47 سم', fr: 'Longueur ajustable de 42 à 47 cm' },
      { ar: 'مقاوم للماء والعرق', fr: 'Résiste à l’eau et à la transpiration' },
      { ar: 'يأتي مع علبة LUXORA سوداء', fr: 'Livré avec son écrin noir LUXORA' }
    ]
  },
  {
    id: 'collier-coeur-jasmin',
    name: { ar: 'عقد قلب الياسمين', fr: 'Collier Cœur de Jasmin' },
    category: 'necklaces',
    price: 3600,
    compareAt: 4700,
    rating: 4.7,
    reviews: 39,
    sold: 51,
    stock: 10,
    popularity: 69,
    newest: 8,
    image: necklacePink,
    gallery: [necklacePink, necklaceGlove, wearWatch],
    short: {
      ar: 'قلادة رقيقة بقلب وردي لامع في إطار ذهبي.',
      fr: 'Collier délicat au cœur rose lumineux serti d’or.'
    },
    description: {
      ar: 'لمسة رومانسية بقلب وردي يعكس الضوء كقطرة ندى. خفيفة وأنيقة، تليق بالهدايا وتضيء إطلالاتك الناعمة.',
      fr: 'Une touche romantique : un cœur rose qui capte la lumière comme une goutte de rosée. Léger et tendre, parfait à offrir comme à porter.'
    },
    details: [
      { ar: 'قلب وردي لامع بإطار ذهبي', fr: 'Cœur rose facetté serti dans son cadre doré' },
      { ar: 'سلسلة رفيعة مريحة', fr: 'Chaîne fine et confortable' },
      { ar: 'مثالي كهدية عيد ميلاد أو عيد الحب', fr: 'Idéal en cadeau d’anniversaire ou de Saint-Valentin' }
    ]
  },
  {
    id: 'collier-medaille-royale',
    name: { ar: 'عقد الميدالية الملكية', fr: 'Collier Médaille Royale' },
    category: 'necklaces',
    price: 5200,
    compareAt: 6800,
    badge: 'best',
    rating: 4.9,
    reviews: 73,
    sold: 131,
    stock: 6,
    popularity: 90,
    newest: 9,
    image: necklaceGlove,
    gallery: [necklaceGlove, necklacePillow, wearTorso],
    featured: true,
    short: {
      ar: 'ميدالية ذهبية مستطيلة بتفاصيل مستوحاة من الأختام الملكية.',
      fr: 'Médaille dorée allongée aux détails inspirés des sceaux royaux.'
    },
    description: {
      ar: 'ميدالية مميزة تجمع بين الخطوط المستقيمة والنقوش الدقيقة، مستوحاة من الأختام الملكية. قطعة عملية وجريئة تنسّق بسهولة مع التيشرتات والقمصان الرسمية.',
      fr: 'Un pendentif signature qui mêle lignes droites et gravures fines, inspiré des sceaux royaux. Une pièce affirmée qui s’accorde aussi bien avec un t-shirt qu’une chemise.'
    },
    details: [
      { ar: 'ميدالية بإطار ذهبي مصقول', fr: 'Médaille au cadre doré poli' },
      { ar: 'سلسلة 45 سم مع إمكانية التعديل', fr: 'Chaîne de 45 cm ajustable' },
      { ar: 'تصميم محايد يليق بالنساء والرجال', fr: 'Un design mixte, à porter par toutes et tous' }
    ]
  },
  {
    id: 'bracelet-noeud-dore',
    name: { ar: 'أسورة العقدة الذهبية', fr: 'Bracelet Nœud Doré' },
    category: 'bracelets',
    price: 3900,
    compareAt: 5100,
    badge: 'best',
    rating: 4.8,
    reviews: 61,
    sold: 109,
    stock: 9,
    popularity: 88,
    newest: 10,
    image: setBluebox,
    gallery: [setBluebox, wearBracelet, wearWatch],
    sizes: ['16 cm', '18 cm', '20 cm'],
    featured: true,
    short: {
      ar: 'أسورة ذهبية بتصميم الحلقات المتداخلة، أنيقة ومريحة.',
      fr: 'Bracelet doré aux anneaux entrelacés, élégant et confortable.'
    },
    description: {
      ar: 'حلقات ذهبية متداخلة بتصميم بسيط وراقٍ يرافقك في كل يوم. تُلبس بسهولة وتُنسّق مع ساعة أو أساور أخرى لطلة عملية.',
      fr: 'Des anneaux dorés entrelacés dans un dessin simple et raffiné qui vous accompagne partout. Facile à porter et à assortir à une montre ou d’autres bracelets.'
    },
    details: [
      { ar: 'متوفر بثلاثة مقاسات: 16، 18 و20 سم', fr: 'Disponible en 16, 18 et 20 cm' },
      { ar: 'قفل آمن وسهل الاستعمال', fr: 'Fermoir sûr et facile à utiliser' },
      { ar: 'مقاوم للماء ولا يترك أثراً على البشرة', fr: 'Résistant à l’eau, sans trace sur la peau' }
    ]
  },
  {
    id: 'bracelet-lion-or',
    name: { ar: 'أسورة الأسد الذهبي', fr: 'Bracelet Lion d’Or' },
    category: 'bracelets',
    price: 4100,
    compareAt: 5400,
    rating: 4.8,
    reviews: 47,
    sold: 64,
    stock: 7,
    popularity: 74,
    newest: 6,
    image: modelCoin,
    gallery: [modelCoin, braceletCard, wearBracelet],
    sizes: ['16 cm', '18 cm', '20 cm'],
    short: {
      ar: 'أسورة بحلقات ذهبية ومدالية مستوحاة من العملة القديمة.',
      fr: 'Bracelet à maillons dorés et médaille inspirée des pièces antiques.'
    },
    description: {
      ar: 'أسورة بحلقات بيضاوية متينة تتدلى منها ميدالية دائرية بنقش بارز. قطعة تجمع بين الطابع الكلاسيكي والجرأة العصرية.',
      fr: 'Un bracelet aux maillons ovales robustes, rehaussé d’une médaille ronde ciselée. Une pièce qui marie classicisme et audace contemporaine.'
    },
    details: [
      { ar: 'حلقات بيضاوية عريضة ومتينة', fr: 'Maillons ovales larges et solides' },
      { ar: 'مدالية بنقش بارز', fr: 'Médaille au relief travaillé' },
      { ar: 'متوفر بثلاثة مقاسات', fr: 'Disponible en trois tailles' }
    ]
  },
  {
    id: 'bracelet-eclat-royal',
    name: { ar: 'أسورة الماسة الملكية', fr: 'Bracelet Éclat Royal' },
    category: 'bracelets',
    price: 4600,
    compareAt: 5900,
    badge: 'new',
    rating: 4.9,
    reviews: 33,
    sold: 38,
    stock: 5,
    popularity: 66,
    newest: 18,
    image: setRedbox,
    gallery: [setRedbox, wearBracelet, braceletCard],
    sizes: ['16 cm', '18 cm', '20 cm'],
    short: {
      ar: 'أسورة ذهبية مرصّعة بحجر لامع مركزي يخطف الأنظار.',
      fr: 'Bracelet doré orné d’une pierre éclatante en son centre.'
    },
    description: {
      ar: 'قطعة مركزية بحجر لامع يحيط به إطار ذهبي دقيق. اختاريها لإطلالة مسائية أو أضيفيها إلى مجموعة أساورك اليومية.',
      fr: 'Une pièce centrale à la pierre éclatante, entourée d’un fin liseré doré. À choisir pour une soirée ou à associer à vos bracelets du quotidien.'
    },
    details: [
      { ar: 'حجر لامع مركزي عالي الصفاء', fr: 'Pierre centrale taille brillant' },
      { ar: 'مقاسات 16، 18 و20 سم', fr: 'Tailles 16, 18 et 20 cm' },
      { ar: 'يُباع مع علبة هدايا', fr: 'Vendu avec son écrin cadeau' }
    ]
  },
  {
    id: 'bague-solitaire-royal',
    name: { ar: 'خاتم الماسة الملكية', fr: 'Bague Solitaire Royal' },
    category: 'rings',
    price: 3500,
    compareAt: 4600,
    badge: 'luxe',
    rating: 5,
    reviews: 58,
    sold: 121,
    stock: 8,
    popularity: 86,
    newest: 13,
    image: modelSolitaire,
    gallery: [modelSolitaire, ringsTray, setBluebox],
    sizes: ['52', '54', '56', '58'],
    featured: true,
    short: {
      ar: 'خاتم بحجر لامع مركزي وخطين ذهبيين أنيقين.',
      fr: 'Bague solitaire éclatante soulignée de deux filets dorés.'
    },
    description: {
      ar: 'خاتم أنثوي بلمعة راقية يجمع بين البساطة والفخامة. حجر مركزي لامع وإطار ذهبي دقيق يمنح يدك إطلالة مميزة في كل المناسبات.',
      fr: 'Une bague féminine à l’éclat raffiné, entre sobriété et luxe. Sa pierre centrale lumineuse et son fin entourage doré subliment la main en toute occasion.'
    },
    details: [
      { ar: 'متوفر بمقاسات 52، 54، 56 و58', fr: 'Disponible en 52, 54, 56 et 58' },
      { ar: 'حجر لامع بقطع دقيق', fr: 'Pierre éclatante à la taille précise' },
      { ar: 'قاعدة مريحة لا تترك أثراً', fr: 'Bande confortable, sans trace' }
    ]
  },
  {
    id: 'bague-filet-or',
    name: { ar: 'خاتم الخط الذهبي', fr: 'Bague Filet d’Or' },
    category: 'rings',
    price: 2700,
    compareAt: 3500,
    rating: 4.7,
    reviews: 29,
    sold: 49,
    stock: 11,
    popularity: 58,
    newest: 5,
    image: wearWatch,
    gallery: [wearWatch, ringsTray, setDangles],
    sizes: ['52', '54', '56', '58'],
    short: {
      ar: 'خاتم رفيع بخط ذهبي بسيط يناسب كل الأصابع.',
      fr: 'Bague fine au filet d’or minimal, à porter seule ou empilée.'
    },
    description: {
      ar: 'البساطة هي قمة الأناقة. خاتم رفيع يمكن ارتداؤه منفرداً أو تنسيقه مع خواتم أخرى لخلق توقيعك الخاص.',
      fr: 'La simplicité est le comble de l’élégance. Une bague fine à porter seule ou à empiler pour créer votre propre signature.'
    },
    details: [
      { ar: 'تصميم رفيع ومريح', fr: 'Design fin et confortable' },
      { ar: 'مقاسات 52 إلى 58', fr: 'Tailles 52 à 58' },
      { ar: 'مقاوم للماء والاستعمال اليومي', fr: 'Résiste à l’eau et à l’usage quotidien' }
    ]
  },
  {
    id: 'bague-signature-luxora',
    name: { ar: 'خاتم توقيع LUXORA', fr: 'Bague Signature LUXORA' },
    category: 'rings',
    price: 3200,
    compareAt: 4100,
    badge: 'new',
    rating: 4.8,
    reviews: 22,
    sold: 33,
    stock: 6,
    popularity: 54,
    newest: 19,
    image: ringsTray,
    gallery: [ringsTray, modelSquare, modelSolitaire],
    sizes: ['52', '54', '56', '58'],
    short: {
      ar: 'خاتم هندسي بتصميم المربعات المتداخلة من توقيع LUXORA.',
      fr: 'Bague géométrique aux carrés emboîtés, signature LUXORA.'
    },
    description: {
      ar: 'إصدار خاص يعكس هوية LUXORA: مربعات ذهبية متداخلة في خاتم واحد يجذب النظر بتفاصيله الدقيقة.',
      fr: 'Une édition spéciale qui reflète l’identité LUXORA : des carrés dorés emboîtés dans une bague au détail précis qui attire le regard.'
    },
    details: [
      { ar: 'إصدار محدود من مجموعة التوقيع', fr: 'Édition limitée de la collection Signature' },
      { ar: 'تفاصيل هندسية بارزة', fr: 'Relief géométrique marqué' },
      { ar: 'متوفر بمقاسات 52 إلى 58', fr: 'Tailles 52 à 58' }
    ]
  },
  {
    id: 'boucles-cercles-dores',
    name: { ar: 'أقراط الدوائر الذهبية', fr: 'Boucles Cercles Dorés' },
    category: 'earrings',
    price: 2600,
    compareAt: 3400,
    rating: 4.7,
    reviews: 44,
    sold: 72,
    stock: 14,
    popularity: 70,
    newest: 4,
    image: earringsTwist,
    gallery: [earringsTwist, setBluebox, setRoses],
    short: {
      ar: 'أقراط ذهبية خفيفة بتصميم الحلقات الملتفة.',
      fr: 'Boucles dorées légères aux anneaux torsadés.'
    },
    description: {
      ar: 'حلقات ذهبية ملتفة بلمسة عصرية، خفيفة على الأذن ومناسبة للعمل والخروج اليومي. تنسّق بسهولة مع العقد الرفيع.',
      fr: 'Des anneaux dorés torsadés à la fois modernes et faciles à porter. Légers, parfaits au bureau comme en sortie, ils s’accordent à un collier fin.'
    },
    details: [
      { ar: 'خفيفة الوزن وآمنة على الأذن', fr: 'Ultra-légers et doux pour les oreilles' },
      { ar: 'قفل مريح', fr: 'Fermoir confortable' },
      { ar: 'طلاء ذهبي مقاوم', fr: 'Finition dorée résistante' }
    ]
  },
  {
    id: 'boucles-gouttes-or',
    name: { ar: 'أقراط قطرات الأناقة', fr: 'Boucles Gouttes d’Or' },
    category: 'earrings',
    price: 2800,
    compareAt: 3600,
    badge: 'best',
    rating: 4.8,
    reviews: 57,
    sold: 84,
    stock: 10,
    popularity: 76,
    newest: 7,
    image: setDangles,
    gallery: [setDangles, earringsTwist, setsTrio],
    short: {
      ar: 'أقراط متدلية بتصميم القطرات الذهبية الممدودة.',
      fr: 'Boucles pendantes aux longues gouttes dorées.'
    },
    description: {
      ar: 'قطرات ذهبية طويلة ترسم حركة أنيقة مع كل التفاتة. تمنح إطلالتك لمسة مسائية راقية وتُبرز ملامح الوجه.',
      fr: 'De longues gouttes dorées qui dessinent un mouvement élégant à chaque mouvement. Elles apportent une touche soirée raffinée et illuminent le visage.'
    },
    details: [
      { ar: 'طول مثالي يليق بكل تسريحات الشعر', fr: 'Longueur idéale pour toutes les coiffures' },
      { ar: 'طلاء ذهبي لامع', fr: 'Finition dorée brillante' },
      { ar: 'خفيفة ومريحة', fr: 'Légères et confortables' }
    ]
  },
  {
    id: 'boucles-etoile-luxora',
    name: { ar: 'أقراط نجمة LUXORA', fr: 'Boucles Étoile LUXORA' },
    category: 'earrings',
    price: 2400,
    compareAt: 3100,
    rating: 4.6,
    reviews: 26,
    sold: 41,
    stock: 9,
    popularity: 50,
    newest: 3,
    image: setsWhitebox,
    gallery: [setsWhitebox, earringsTwist, setRoses],
    short: {
      ar: 'أقراط صغيرة أنيقة بلمسة ذهبية تناسب كل الأوقات.',
      fr: 'Petites boucles élégantes à la touche dorée, pour toutes les occasions.'
    },
    description: {
      ar: 'أقراط صغيرة بتصميم بسيط ومتقن، اختيار عملي لكل يوم ولمن تحب اللمسات الهادئة. يمكن تنسيقها مع أي قطعة من المجموعة.',
      fr: 'De petites boucles au dessin simple et soigné, un choix pratique pour tous les jours et pour celles qui aiment les touches discrètes.'
    },
    details: [
      { ar: 'تصميم صغير وعملي', fr: 'Format discret et pratique' },
      { ar: 'مناسب للاستعمال اليومي', fr: 'Pensé pour le quotidien' },
      { ar: 'يصل في علبة هدايا', fr: 'Livré en écrin cadeau' }
    ]
  },
  {
    id: 'set-perle-mariee',
    name: { ar: 'طقم لؤلؤة العروس', fr: 'Set Perle de Mariée' },
    category: 'sets',
    price: 10900,
    compareAt: 14500,
    badge: 'luxe',
    rating: 5,
    reviews: 45,
    sold: 69,
    stock: 3,
    popularity: 82,
    newest: 18,
    image: setRoses,
    gallery: [setRoses, setsMarble, setRedbox],
    featured: true,
    short: {
      ar: 'طقم العروس: عقد وأسورة وخاتم وأقراط بلمسة كلاسيكية خالدة.',
      fr: 'La parure de la mariée : collier, bracelet, bague et boucles, un classique éternel.'
    },
    description: {
      ar: 'طقم فاخر يجمع القطع الأساسية بإطلالة واحدة متناسقة، مستوحى من أناقة اللؤلؤ والذهب. هدية مثالية للعرائس والمناسبات الكبيرة.',
      fr: 'Une parure précieuse qui réunit les pièces essentielles dans une harmonie inspirée de l’élégance des perles et de l’or. Le cadeau idéal pour les mariées et les grandes occasions.'
    },
    details: [
      { ar: '4 قطع متناسقة في علبة فاخرة', fr: '4 pièces assorties dans un écrin luxe' },
      { ar: 'تفاصيل كلاسيكية خالدة', fr: 'Détails classiques intemporels' },
      { ar: 'إمكانية إضافة بطاقة إهداء مجانية', fr: 'Carte message offerte sur demande' }
    ]
  },
  {
    id: 'set-s-prestige',
    name: { ar: 'طقم الحرف S الفاخر', fr: 'Set S Prestige' },
    category: 'sets',
    price: 9800,
    compareAt: 12800,
    badge: 'luxe',
    rating: 4.9,
    reviews: 31,
    sold: 42,
    stock: 5,
    popularity: 85,
    newest: 20,
    image: modelSPrestige,
    gallery: [modelSPrestige, setsMarble, setRedbox],
    featured: true,
    short: {
      ar: 'حرف S مرصّع بالكريستال الشفاف في طقم من 4 قطع: عقد، أسورة، خاتم وأقراط.',
      fr: 'Un S serti de cristaux clairs dans une parure 4 pièces : collier, bracelet, bague et boucles.'
    },
    description: {
      ar: 'طقم يجمع بين فخامة الحرف S المرصّع بالكريستال الشفاف وسلاسل ذهبية متداخلة بلمعة هادئة. العقد والأسورة والخاتم والأقراط تنسّق معاً لإطلالة مميزة في المناسبات، ويمكن ارتداء كل قطعة منفردة في اليوم العادي.',
      fr: 'Une parure qui marie l’éclat des cristaux clairs sur un S précieux à des chaînes dorées aux maillons tressés. Collier, bracelet, bague et boucles se portent ensemble pour les grandes occasions, ou séparément au quotidien.'
    },
    details: [
      { ar: 'حرف S مرصّع بالكريستال الشفاف', fr: 'S serti de cristaux clairs' },
      { ar: 'طلاء ذهبي 18 قيراط فوق الستانلس ستيل 316L', fr: 'Placage or 18 carats sur acier inoxydable 316L' },
      { ar: 'يصل داخل علبة هدايا LUXORA أنيقة', fr: 'Livré dans un écrin cadeau LUXORA' }
    ]
  }
]

export function buildCategories(products: Product[]): Category[] {
  return CATEGORY_BASE.map((cat) => ({
    ...cat,
    count: products.filter((p) => p.category === cat.id).length
  }))
}

export const CATEGORIES: Category[] = buildCategories(PRODUCTS)

export function getProductFrom(products: Product[], id: string | undefined): Product | undefined {
  if (!id) return undefined
  return products.find((p) => p.id === id)
}

export function getCategoryFrom(categories: Category[], id: CategoryId): Category {
  return categories.find((c) => c.id === id) ?? categories[0]
}

export function getProduct(id: string | undefined): Product | undefined {
  return getProductFrom(PRODUCTS, id)
}

export function getCategory(id: CategoryId): Category {
  return getCategoryFrom(CATEGORIES, id)
}

export function isCategoryId(value: string | null | undefined): value is CategoryId {
  return !!value && CATEGORY_ORDER.includes(value as CategoryId)
}

export function discountPercentOf(product: Pick<Product, 'price' | 'compareAt'>): number {
  if (!product.compareAt || product.compareAt <= product.price) return 0
  return Math.round(((product.compareAt - product.price) / product.compareAt) * 100)
}

export function relatedProductsFrom(products: Product[], product: Product, limit = 4): Product[] {
  const same = products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .sort((a, b) => b.popularity - a.popularity)
  const others = products
    .filter((p) => p.id !== product.id && p.category !== product.category)
    .sort((a, b) => b.popularity - a.popularity)
  return [...same, ...others].slice(0, limit)
}

export function relatedProducts(product: Product, limit = 4): Product[] {
  return relatedProductsFrom(PRODUCTS, product, limit)
}
