# THE LUXORA — الموقع الإلكتروني / Site vitrine

متجر إلكتروني فاخر بواجهة عربية (RTL افتراضياً) وفرنسية (LTR)، بهوية **THE LUXORA** السوداء والذهبية، مبني بـ **React 19 + TypeScript + Vite 7 + Tailwind CSS 3**، ومنشور على **GitHub Pages**. يعرض 18 قطعة في 5 مجموعات، مع سلة ومفضلة وبحث، وشراء مع توصيل إلى **58 ولاية**، ودفع عند الاستلام (COD) أو تحويل بريدي/بنكي (CCP)، وتتبع الطلب برقمه ورقم الهاتف.

> **الموقع المباشر:** <https://issamhooh.github.io/THE-LUXORA-WEBSITE/> — **المستودع:** <https://github.com/issamhooh/THE-LUXORA-WEBSITE> (نشر تلقائي عبر GitHub Actions عند كل دفع إلى `main`).

> **ملاحظة أساسية:** الموقع **ثابت (Static)** بالكامل؛ لا يوجد خادم خلفي. الطلبات تُحفظ في متصفح الزبونة (`localStorage`)، ويمكن — عند إعداد متغيرات البيئة — إرسال نسخة منها إلى واتساب المتجر و/أو إلى Webhook (مثل Google Apps Script). التفاصيل في قسم [كيف يصل الطلب إلى المتجر](#كيف-يصل-الطلب-إلى-المتجر).

---

## المحتويات

- [المزايا](#المزايا)
- [لقطات من الموقع](#لقطات-من-الموقع)
- [الصفحات والمسارات](#الصفحات-والمسارات)
- [التوصيل والدفع](#التوصيل-والدفع)
- [كيف يصل الطلب إلى المتجر](#كيف-يصل-الطلب-إلى-المتجر)
- [متغيرات البيئة](#متغيرات-البيئة)
- [التشغيل المحلي والبناء](#التشغيل-المحلي-والبناء)
- [الاختبارات](#الاختبارات)
- [النشر على GitHub Pages](#النشر-على-github-pages)
- [بنية المشروع](#بنية-المشروع)
- [التخصيص](#التخصيص)
- [حدود معروفة وملاحظات](#حدود-معروفة-وملاحظات)
- [Aperçu (français)](#aperçu-français)

---

## المزايا

- **هوية فاخرة متناسقة مع تطبيقات THE LUXORA:** أسود عميق وذهبي وكريمي، زخارف زليج وأقواس، شعار التاج + حرف L، خطوط **Cairo** (400–700) و**Playfair Display** (600–700) مضمّنة داخل الحزمة (تعمل دون إنترنت).
- **عربية RTL افتراضية + فرنسية LTR:** تبديل فوري من الهيدر، يُحفظ الاختيار ويُطبَّق على `lang`/`dir` وعنوان الصفحة.
- **واجهة متجاوبة Mobile-first:** هيدر زجاجي ثابت، شريط تنقّل سفلي على الهاتف (الرئيسية، المتجر، السلة في المنتصف، المفضلة، طلباتي)، قائمة منسدلة على الحاسوب.
- **الرئيسية:** هيرو بصورة حقيقية من صور المنتجات، شريط إعلانات، شريط ثقة، المجموعات الخمس، 8 قطع مميزة مع تبويبات (الكل / أطقم كاملة…)، عرض محدود مع عدّاد تنازلي أسبوعي (ينتهي كل أحد 23:59:59)، قصة العلامة، لوك بوك، آراء الزبونات، أسئلة شائعة، نشرة بريدية.
- **المتجر:** 18 منتجاً، تصفية بالمجموعة، بحث عربي/فرنسي (مع تطبيع الحروف العربية)، ترتيب (الأكثر رواجاً، الأحدث، السعر تصاعدياً/تنازلياً)، حالة «لا توجد نتائج»، وروابط عميقة تحفظ الفلاتر في العنوان.
- **صفحة المنتج:** معرض صور (صورة رئيسية + 3 مصغّرات)، شارات (الأكثر مبيعاً / جديد / إصدار فاخر)، خصم محسوب، اختيار المقاس مع تحقق إلزامي (أساور 16/18/20 سم، خواتم 52–58)، الكمية، «أضيفي إلى السلة» و«اشتري الآن»، المفضلة، أكورديونات التفاصيل والتوصيل، منتجات مشابهة.
- **السلة (درج جانبي):** تعديل الكمية، حذف، ملخص، شريط تقدّم للتوصيل المجاني (12,000 دج)، إغلاق بـ Escape أو النقر على الخلفية.
- **بحث سريع (Overlay):** اقتراحات فورية، كلمات رائجة، «عرض كل النتائج».
- **الدفع:** تحقق كامل من الحقول (الاسم، هاتف جزائري 05/06/07 من 10 أرقام، الولاية، البلدية، العنوان، الموافقة على الشروط)، حساب تلقائي لسعر التوصيل حسب الولاية والطريقة، اختيار COD أو CCP، ملخص الطلب.
- **تأكيد الطلب وتتبعه:** رقم طلب `LX-YYMMDD-XXXX`، حالة «قيد التأكيد»، خط زمني للمراحل، نسخ الملخص، طباعة، إرسال عبر واتساب (عند الإعداد)، وصفحة «طلباتي» لاستعراض الطلبات المحفوظة والبحث برقم الطلب + رقم الهاتف.
- **أداء وخصوصية:** لا طلبات شبكة خارجية عند التحميل (خطوط وصور محلية)، صور WebP محسّنة (23 صورة ≈ 1.76 ميجابايت)، لا كوكيز تتبّع ولا تحليلات، واحترام `prefers-reduced-motion`.

---

## لقطات من الموقع

كل اللقطات في `docs/screenshots/` مولّدة آلياً بواسطة `tests/e2e/screenshots.spec.ts` (تُحدَّث مع كل تشغيل لاختبارات E2E).

| الصفحة | الهاتف (390×844) | الحاسوب (1366×900) |
|---|---|---|
| الرئيسية | [home-mobile.jpg](docs/screenshots/home-mobile.jpg) (صفحة كاملة) | [home-desktop.jpg](docs/screenshots/home-desktop.jpg) |
| المتجر | [shop-mobile.jpg](docs/screenshots/shop-mobile.jpg) | [shop-desktop.jpg](docs/screenshots/shop-desktop.jpg) |
| صفحة المنتج | [product-mobile.jpg](docs/screenshots/product-mobile.jpg) | [product-desktop.jpg](docs/screenshots/product-desktop.jpg) |
| البحث السريع | [search-mobile.jpg](docs/screenshots/search-mobile.jpg) | [search-desktop.jpg](docs/screenshots/search-desktop.jpg) |
| درج السلة | [cart-mobile.jpg](docs/screenshots/cart-mobile.jpg) | [cart-desktop.jpg](docs/screenshots/cart-desktop.jpg) |
| إتمام الطلب | [checkout-mobile.jpg](docs/screenshots/checkout-mobile.jpg) | [checkout-desktop.jpg](docs/screenshots/checkout-desktop.jpg) |
| تأكيد الطلب | [order-mobile.jpg](docs/screenshots/order-mobile.jpg) | [order-desktop.jpg](docs/screenshots/order-desktop.jpg) |

<p align="center">
  <img src="docs/screenshots/search-mobile.jpg" width="210" alt="البحث السريع على الهاتف" />
  <img src="docs/screenshots/cart-mobile.jpg" width="210" alt="درج السلة على الهاتف" />
  <img src="docs/screenshots/search-desktop.jpg" width="390" alt="البحث السريع على الحاسوب" />
  <img src="docs/screenshots/cart-desktop.jpg" width="390" alt="درج السلة على الحاسوب" />
</p>

<p align="center">
  <img src="docs/screenshots/home-desktop.jpg" width="620" alt="الصفحة الرئيسية على الحاسوب" />
</p>

---

## الصفحات والمسارات

الموقع يستخدم `HashRouter` (روابط على شكل `/#/...`) ليعمل من أي مسار استضافة ثابتة (بما في ذلك `https://<user>.github.io/<repo>/`) دون إعداد إعادة توجيه على الخادم.

| المسار | الصفحة |
|---|---|
| `/#/` | الرئيسية (تشمل `?section=story` للانتقال إلى قسم) |
| `/#/shop` | المتجر — يدعم `category=sets\|necklaces\|bracelets\|earrings\|rings`، `sort=popular\|newest\|priceAsc\|priceDesc`، `q=...` |
| `/#/shop?wishlist=1` | المفضلة |
| `/#/product/:id` | صفحة المنتج (مثال: `/#/product/set-cercles-or`) |
| `/#/checkout` | إتمام الطلب |
| `/#/order/:number` | تأكيد الطلب وتتبعه |
| `/#/orders` | طلباتي + تتبع طلب برقمه |
| `*` | صفحة 404 |

### الكتالوج الحالي

18 منتجاً في `src/data/products.ts`:

| المجموعة | العدد | أمثلة |
|---|---:|---|
| أطقم كاملة (`sets`) | 6 | طقم دوائر النور — 8,900 دج، طقم لؤلؤة العروس — 10,900 دج |
| سلاسل وقلائد (`necklaces`) | 3 | عقد القمر المتدلي — 4,200 دج، عقد الميدالية الملكية — 5,200 دج |
| أساور (`bracelets`) | 3 | أسورة العقدة الذهبية — 3,900 دج (16/18/20 سم) |
| خواتم (`rings`) | 3 | خاتم الماسة الملكية — 3,500 دج (52–58) |
| أقراط (`earrings`) | 3 | أقراط دوائر ذهبية — 2,600 دج |

الأسعار من 2,400 دج إلى 10,900 دج. المنتجات موسومة بحقول عربية/فرنسية كاملة (الاسم، الوصف، التفاصيل) وصور محلية بصيغة WebP.

---

## التوصيل والدفع

- **58 ولاية** مقسّمة إلى 5 مناطق توصيل (`src/lib/shipping.ts`):

| المنطقة | مثال | توصيل للمنزل | مكتب التوصيل | المدة التقديرية |
|---|---|---:|---:|---|
| 0 | الجزائر العاصمة (16) | 400 دج | 250 دج | 24–48 ساعة |
| 1 | الشمال والوسط (مثل وهران 31) | 600 دج | 350 دج | 24–48 ساعة |
| 2 | الهضاب والشرق | 700 دج | 400 دج | 48–72 ساعة |
| 3 | الجنوب القريب | 800 دج | 450 دج | 3–5 أيام |
| 4 | الجنوب الكبير (مثل تمنراست 11) | 1,000 دج | 600 دج | 3–5 أيام |

- **التوصيل المجاني:** لكل الطلبات من **12,000 دج** فما فوق، أياً كانت الولاية أو طريقة التوصيل (يُحتسب على المجموع الفرعي قبل التوصيل).
- **طرق الدفع:** الدفع عند الاستلام (COD)، أو تحويل بريدي/بنكي (CCP) — عند اختيار CCP لا تُعرض أي معلومات حساب على الموقع، بل تُكتب ملاحظة أن المتجر سيتواصل مع الزبونة لتزويدها بها. لا توجد بوابة دفع إلكتروني.

---

## كيف يصل الطلب إلى المتجر

عند الضغط على «تأكيد الطلب» يقوم الموقع دائماً بما يلي:

1. التحقق من المدخلات وحساب التوصيل والإجمالي.
2. توليد رقم طلب `LX-YYMMDD-XXXX` وحفظ الطلب في `localStorage` تحت `luxora_store_v1_orders` (مع تفريغ السلة).
3. الانتقال إلى صفحة التأكيد `/#/order/:number`.

بعد ذلك، وفقاً لما هو مُعدّ في البناء:

| الوضع | السلوك | متى يُستخدم |
|---|---|---|
| **محلي فقط (الافتراضي)** | الطلب يبقى في متصفح الزبونة فقط. لا يراه المتجر. | عندما تكون `VITE_STORE_WHATSAPP` و`VITE_ORDER_WEBHOOK_URL` فارغتين. |
| **واتساب المتجر** | إذا كان `VITE_STORE_WHATSAPP` مضبوطاً: بعد الطلب يفتح الموقع `wa.me/<الرقم>` برسالة جاهزة تحتوي كل تفاصيل الطلب (إن منع المتصفح النافذة المنبثقة يظهر زر «إرسال الطلب عبر واتساب» في صفحة التأكيد). | مناسب كحل بسيط بدون خادم. |
| **Webhook** | إذا كان `VITE_ORDER_WEBHOOK_URL` مضبوطاً: يُرسل `POST` بصيغة نصية (`text/plain`، بدون CORS) يحتوي JSON: `{ "type": "luxora.order", "source": "website", "order": { ... } }`. تظهر شارة «أُرسل للمتجر» في صفحة التأكيد عند نجاح الإرسال من المتصفح. | Google Apps Script (جدول Google) أو أي نقطة استقبال تقبل نصاً بصيغة JSON. |

- **الأفضل:** ضبط واتساب + Webhook معاً لزيادة فرص وصول الطلب.
- **حدود الـ Webhook:** الطلب يُرسل بأسلوب `no-cors`، لذا لا يستطيع المتصفح قراءة رد الخادم؛ شارة «أُرسل للمتجر» تعني أن المتصفح أرسل الطلب وليس تأكيداً باستلامه. كما أن رابط الـ Webhook يكون مرئياً في حزمة JavaScript المنشورة (كما هو الحال في أي موقع ثابت)، لذا استخدم نقطة استقبال مخصّصة للنماذج العامة (مثل Apps Script أدناه) ولا تضع فيها أسراراً حساسة.
- **لا توجد مزامنة تلقائية** بين طلبات الموقع وتطبيق سطح المكتب/الهاتف (THE LUXORA MANAGEMENT)؛ تطبيقات الإدارة تعمل محلياً دون خادم. يمكن لاحقاً ربط نقطة Webhook بخادم وسيط ليدخل الطلب إلى نظام الإدارة.

### مثال: Google Apps Script لحفظ الطلبات في جدول Google

1. أنشئ جدول Google جديداً، ثم من القائمة: **Extensions ← Apps Script**.
2. الصق الكود التالي واحفظه، ثم **Deploy ← New deployment ← Web app** مع: *Execute as: Me* و *Who has access: Anyone*.
3. انسخ رابط الـ Web app (`https://script.google.com/macros/s/.../exec`) وضعه في `VITE_ORDER_WEBHOOK_URL`.

```js
const SHEET_NAME = 'Orders';
const NOTIFY_EMAIL = ''; // بريد اختياري لإشعار فوري لكل طلب

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents);
    if (payload.type !== 'luxora.order' || !payload.order) {
      return ContentService.createTextOutput('ignored');
    }
    const o = payload.order;
    const c = o.customer || {};
    const items = (o.items || []).map(function (it) {
      return (it.name && it.name.ar ? it.name.ar : '') +
        (it.size ? ' (' + it.size + ')' : '') + ' × ' + it.qty;
    }).join(' | ');

    const book = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);
    sheet.appendRow([
      new Date(), o.number || '', c.fullName || '', c.phone || '',
      c.wilayaCode || '', c.commune || '', c.address || '', c.note || '',
      items, o.deliveryMethod || '', o.paymentMethod || '',
      o.shipping || 0, o.total || 0
    ]);

    if (NOTIFY_EMAIL) {
      MailApp.sendEmail(NOTIFY_EMAIL, 'طلب جديد ' + (o.number || ''), JSON.stringify(o, null, 2));
    }
    return ContentService.createTextOutput('ok');
  } catch (err) {
    return ContentService.createTextOutput('error: ' + err);
  }
}
```

> بعد أي تعديل على السكربت أنشئ نسخة نشر جديدة (New deployment) أو حدّث النشر الحالي. جرّب أولاً بطلب تجريبي وتأكد من ظهور الصف في الجدول.

---

## متغيرات البيئة

تُقرأ وقت البناء (Vite) وتُدمج في الحزمة. انسخ `.env.example` إلى `.env.local` للتطوير المحلي، أو اضبطها في GitHub (انظر [النشر](#النشر-على-github-pages)). **كل القيم افتراضياً فارغة** — لا أرقام واتساب أو بريد أو حسابات إنستغرام مفترضة.

| المتغير | الغرض | أين يُضبط في GitHub |
|---|---|---|
| `VITE_STORE_WHATSAPP` | رقم واتساب المتجر. يقبل الصيغة المحلية (`0550123456`) أو الدولية (`213550123456`) ويُحوَّل تلقائياً إلى أرقام `wa.me`. عند ضبطه تظهر أزرار/رسالة واتساب في الدفع والتأكيد. | Variables |
| `VITE_ORDER_WEBHOOK_URL` | رابط استقبال الطلبات (POST JSON). | Secrets (مفضّل) |
| `VITE_STORE_INSTAGRAM` | اسم حساب إنستغرام (بدون `@` أو به) — يظهر في الفوتر عند ضبطه. | Variables |
| `VITE_STORE_EMAIL` | بريد المتجر — يظهر في الفوتر عند ضبطه. | Variables |

> قيم `VITE_*` تظهر في الحزمة النهائية؛ لا تضع فيها كلمات مرور أو مفاتيح API خاصة.

---

## التشغيل المحلي والبناء

**المتطلبات:** Node.js 22.12 أو أحدث (تم التطوير والاختبار على Node 24.20.0)، npm.

```powershell
cd THE-LUXORA-WEBSITE
npm ci                 # أو npm install
Copy-Item .env.example .env.local   # اختياري: املأ القيم التي تحتاجها

npm run dev            # خادم التطوير → http://localhost:5180
npm run typecheck      # فحص أنواع TypeScript
npm run build          # فحص الأنواع + بناء الإنتاج → dist/
npm run preview        # معاينة dist/ → http://127.0.0.1:4180 (منفذ ثابت strictPort)
```

- `npm run dev`: المنفذ 5180 (`strictPort`).
- `npm run preview`: المنفذ 4180 (`strictPort`).
- `vite.config.ts` يستخدم `base: './'` ليعمل الموقع من أي مسار فرعي.

---

## الاختبارات

```powershell
npm run test:e2e       # يشغّل 24 اختبار Playwright (يتطلب dist/ مبنياً مسبقاً)
npm run test:all       # build ثم test:e2e
```

- **الإعداد:** `playwright.config.ts` يشغّل خادم معاينة جديداً على `127.0.0.1:4180` لكل تشغيل (`reuseExistingServer: false`)، بمشروعين:
  - `mobile`: متصفح 390×844 بكثافة 2x ولمس.
  - `desktop`: 1366×900.
- **الملفات:** `tests/e2e/storefront.spec.ts` (6 سيناريوهات)، `tests/e2e/checkout.spec.ts` (4 سيناريوهات)، `tests/e2e/screenshots.spec.ts` (سيناريوهان ينتجان لقطات `docs/screenshots/`)، والمشتركات في `tests/e2e/helpers.ts`. كل السيناريوهات تعمل على المشروعين = **24 اختباراً** (آخر تشغيل: 24 ناجحة).
- **التغطية:** الرئيسية والتبويبات والأكورديون وتبديل اللغة RTL/LTR، المتجر (تصفية/بحث/ترتيب/حالة فارغة/روابط عميقة)، صفحة المنتج (المعرض/التحقق من المقاس/المفضلة/السلة/شريط التوصيل المجاني)، البحث السريع، الطلبات (حالة فارغة، بحث خاطئ، 404)، التنقّل المتجاوب، الدفع (التحقق من الحقول، حساب التوصيل لكل منطقة، COD/CCP، التوصيل المجاني ≥ 12,000 دج، الحفظ المحلي وتفريغ السلة)، تأكيد الطلب والنسخ والطباعة، والتتبع برقم الطلب والهاتف. إضافة إلى فحص عدم وجود تمرير أفقي في كل صفحة.
- **المتصفح:** إن لم يوجد متصفح Playwright مثبت شغّل `npx playwright install chromium`. على جهة التطوير هذه يستخدم الإعداد تلقائياً Chromium المثبت في `%LOCALAPPDATA%\ms-playwright\chromium-1255` إن وُجد.
- **اللقطات:** اختبار `screenshots.spec.ts` يكتب/يحدّث ملفات JPG في `docs/screenshots/`.

---

## النشر على GitHub Pages

1. أنشئ مستودعاً على GitHub وادفع المشروع إلى الفرع `main`:

   ```powershell
   cd THE-LUXORA-WEBSITE
   git init -b main
   git add .
   git commit -m "THE LUXORA storefront — React + Vite + GitHub Pages"
   git remote add origin https://github.com/<USERNAME>/<REPO>.git
   git push -u origin main
   ```

2. في المستودع: **Settings ← Pages ← Build and deployment ← Source: GitHub Actions**.
3. (اختياري) **Settings ← Secrets and variables ← Actions**:
   - تبويب **Variables**: `VITE_STORE_WHATSAPP`، `VITE_STORE_INSTAGRAM`، `VITE_STORE_EMAIL`.
   - تبويب **Secrets**: `VITE_ORDER_WEBHOOK_URL`.
4. سير العمل `.github/workflows/deploy-pages.yml` يعمل تلقائياً عند كل دفع إلى `main` (أو يدوياً من **Actions ← Deploy to GitHub Pages ← Run workflow**): يثبّت الحزم بـ `npm ci`، يبني بـ `npm run build` مع تمرير المتغيرات، ثم ينشر `dist/` عبر `actions/deploy-pages`.
5. بعد نجاح العملية يكون الرابط عادةً: `https://<USERNAME>.github.io/<REPO>/` (أو نطاقاً مخصصاً من إعدادات Pages). الموقع يعمل من المسار الفرعي مباشرةً بفضل `base: './'` و`HashRouter`.

> **حالة النشر:** الموقع منشور ويعمل على <https://issamhooh.github.io/THE-LUXORA-WEBSITE/> (المستودع: `issamhooh/THE-LUXORA-WEBSITE`، المصدر: GitHub Actions). مثال على عملية نشر ناجحة: [Actions run #50861903870](https://github.com/issamhooh/THE-LUXORA-WEBSITE/actions/runs/50861903870). تفاصيل التحقق من النسخة المنشورة في [docs/LIVE-VERIFICATION.md](docs/LIVE-VERIFICATION.md). لم تُضبط بعد أي متغيرات واتساب/Webhook في المستودع؛ لذلك الطلبات حالياً محلية للمتصفح فقط. بعد ضبطها من **Settings ← Secrets and variables ← Actions** أعد تشغيل سير العمل من **Actions ← Deploy to GitHub Pages ← Run workflow** (أو ادفع تعديلاً جديداً إلى `main`).

---

## بنية المشروع

```
THE-LUXORA-WEBSITE/
├─ src/
│  ├─ assets/
│  │  ├─ images/          # 23 صورة WebP محسّنة من صور المنتجات
│  │  └─ fonts.css        # خطوط Cairo + Playfair Display مضمّنة Base64
│  ├─ components/         # Header، MobileNav، Footer، CartDrawer، SearchOverlay، ProductCard، Countdown، Reveal، ToastHost...
│  ├─ context/StoreContext.tsx  # السلة، المفضلة، الطلبات، اللغة، التنبيهات (localStorage)
│  ├─ data/
│  │  ├─ products.ts      # 18 منتجاً و5 مجموعات
│  │  └─ wilayas.ts       # 58 ولاية (عربي/فرنسي)
│  ├─ lib/
│  │  ├─ shipping.ts      # المناطق، أسعار التوصيل، التوصيل المجاني، المدد
│  │  ├─ orders.ts        # بناء الطلب، ترقيم LX-YYMMDD-XXXX، رسالة واتساب، Webhook
│  │  ├─ format.ts        # الأسعار، التواريخ، تطبيع رقم الهاتف الجزائري
│  │  └─ storage.ts       # قراءة/كتابة آمنة في localStorage
│  ├─ pages/              # HomePage، ShopPage، ProductPage، CheckoutPage، OrderPage، OrdersPage، NotFoundPage
│  ├─ config.ts           # STORE_CONFIG + قراءة متغيرات البيئة + تطبيع رقم واتساب
│  ├─ i18n.ts             # قاموسا العربية والفرنسية
│  ├─ App.tsx، main.tsx، index.css
├─ public/                # favicon.svg، apple-touch-icon.png، icon-192/512.png، og-cover.jpg، site.webmanifest، robots.txt، .nojekyll
├─ tests/e2e/             # storefront.spec.ts، checkout.spec.ts، screenshots.spec.ts، helpers.ts
├─ docs/screenshots/      # 14 لقطة JPG (هاتف + حاسوب) تُحدَّث آلياً
├─ .github/workflows/deploy-pages.yml
├─ .env.example
├─ index.html             # وسوم SEO وOpen Graph وTwitter + manifest
└─ vite.config.ts، playwright.config.ts، tailwind.config.js، postcss.config.js، tsconfig.json
```

### مفاتيح التخزين المحلي

| المفتاح | المحتوى |
|---|---|
| `luxora_store_v1_lang` | اللغة المختارة (`"ar"` أو `"fr"`) |
| `luxora_store_v1_cart` | عناصر السلة `[{ productId, size?, qty }]` |
| `luxora_store_v1_wishlist` | معرّفات المنتجات المفضلة |
| `luxora_store_v1_orders` | الطلبات المحفوظة (رقم الطلب، التاريخ، الحالة، العناصر، المجاميع، بيانات الزبونة، طريقتي التوصيل والدفع) |

---

## التخصيص

- **المنتجات والأسعار:** `src/data/products.ts` (الاسم والوصف والتفاصيل بالعربية والفرنسية، السعر، السعر قبل الخصم، المقاسات، الصور، الشارات، `featured`). أعد البناء بعد أي تعديل.
- **رسوم التوصيل والمناطق:** `src/lib/shipping.ts` (`ZONES` و`WILAYA_ZONE`) — وحدود التوصيل المجاني في `src/config.ts`.
- **النصوص والترجمات:** `src/i18n.ts` (يجب تحديث القاموسين `ar` و`fr` معاً).
- **الألوان والخطوط:** `tailwind.config.js` و`src/index.css`.
- **الهوية البصرية:** `src/components/Logo.tsx` و`public/` (الأيقونات و`og-cover.jpg`).
- **العدّاد التنازلي:** `src/components/Countdown.tsx` (يعيد الحساب تلقائياً حتى يوم الأحد 23:59:59 القادم).
- **روابط التواصل:** عبر متغيرات البيئة فقط، وتظهر تلقائياً عند ضبطها.

---

## حدود معروفة وملاحظات

1. **الطلبات محلية للجهاز:** تُخزَّن في `localStorage` داخل متصفح الزبونة؛ لا تظهر في متصفح آخر أو جهاز آخر، وتُفقد إذا مسحت بيانات المتصفح. لا يوجد في الموقع لوحة تحكم للتاجر لتغيير حالة الطلب (تبقى «قيد التأكيد» ما لم يعدّل التخزين مستقبلاً عبر أداة/خادم).
2. **لا خادم ولا قاعدة بيانات:** لا يوجد تسجيل دخول للزبونات ولا مزامنة مع تطبيقات THE LUXORA MANAGEMENT. للحصول على الطلبات مركزياً استخدم Webhook (أو أضف خادماً لاحقاً).
3. **الدفع عند الاستلام/التحويل فقط:** لا توجد بوابة دفع إلكتروني، ولا تُعرض معلومات حساب CCP على الموقع.
4. **الـ Webhook أفضل جهد:** يُرسل بـ `no-cors` فلا يمكن التأكد من استلام الخادم؛ شارة «أُرسل للمتجر» تعني أن الطلب أُرسل من المتصفح.
5. **واتساب:** يتطلب رقم متجر حقيقياً في `VITE_STORE_WHATSAPP`؛ الرقم الافتراضي فارغ. عند فتح واتساب تنتقل الزبونة إلى خدمة خارجية.
6. **بيانات المتجر:** لم تُضف أرقام هواتف أو حسابات إنستغرام أو بريد افتراضية؛ كلها تظهر فقط عند ضبط متغيرات البيئة. أرقام مثل `0550123456` في الاختبارات هي بيانات اختبار وهمية.
7. **الكتالوج ثابت:** 18 منتجاً بأسعار محددة في الشيفرة؛ أي تغيير في المخزون أو الأسعار يتطلب تعديل الملف وإعادة البناء والنشر.
8. **دون إنترنت:** الموقع لا يجلب أي مورد خارجي عند التحميل؛ يتطلب فقط استضافة ملفات `dist/` (GitHub Pages) ولا يحتاج اتصالاً بالإنترنت بعد تحميل الصفحة.
9. **اللغة:** العربية RTL هي الافتراضية؛ الفرنسية LTR متاحة بزر واحد. لا توجد لغات أخرى حالياً.

---

## Aperçu (français)

**THE LUXORA** est une boutique en ligne statique (React 19 + TypeScript + Vite 7 + Tailwind CSS 3) à l'identité noir/or, publiée sur **GitHub Pages** : <https://issamhooh.github.io/THE-LUXORA-WEBSITE/>. L'arabe (RTL) est la langue par défaut, le français (LTR) s'active en un clic ; les préférences, le panier, les favoris et les commandes sont conservés dans le `localStorage` du navigateur.

- **Catalogue :** 18 articles dans 5 catégories (parures, colliers, bracelets, boucles d'oreilles, bagues), 8 pièces mises en avant, photos WebP locales, prix de 2 400 à 10 900 DA.
- **Fonctionnalités :** recherche instantanée (arabe normalisé/français), filtres et tri, page produit avec galerie, tailles obligatoires, liste de souhaits, panier latéral avec jauge de livraison offerte, **livraison dans les 58 wilayas** (5 zones, domicile ou bureau, offerte dès **12 000 DA**), paiement **à la livraison (COD)** ou **virement CCP**, confirmation avec numéro `LX-AAAMMJJ-XXXX`, page « طلباتي / Mes commandes » avec suivi par numéro + téléphone.
- **Commandes :** enregistrées uniquement dans le navigateur de la cliente. Pour les recevoir côté magasin, configurez au moment du build :
  - `VITE_STORE_WHATSAPP` : numéro WhatsApp (format local `05…` ou international `213…`) pour ouvrir `wa.me` avec le récapitulatif ;
  - `VITE_ORDER_WEBHOOK_URL` : POST JSON `{ type: "luxora.order", source: "website", order }` (exemple Google Apps Script ci-dessus) ;
  - `VITE_STORE_INSTAGRAM`, `VITE_STORE_EMAIL` : liens affichés dans le pied de page s'ils sont définis.
  Aucune valeur n'est préremplie par défaut ; sans configuration, les commandes restent locales au navigateur.
- **Développement :**

  ```powershell
  npm ci
  Copy-Item .env.example .env.local
  npm run dev        # http://localhost:5180
  npm run build      # dist/
  npm run preview    # http://127.0.0.1:4180
  npm run test:e2e   # 24 tests Playwright (mobile 390×844 + desktop 1366×900)
  npm run test:all   # build + tests
  ```

- **Déploiement GitHub Pages :** le dépôt `issamhooh/THE-LUXORA-WEBSITE` est publié via **Settings → Pages → Source: GitHub Actions**. Le workflow `.github/workflows/deploy-pages.yml` construit et publie `dist/` à chaque push sur `main`. Grâce à `base: './'` et au `HashRouter`, le site fonctionne depuis le sous-chemin `https://issamhooh.github.io/THE-LUXORA-WEBSITE/`. Les Variables/Secrets (`VITE_STORE_WHATSAPP`, `VITE_ORDER_WEBHOOK_URL`, etc.) se définissent dans **Settings → Secrets and variables → Actions**, puis on relance le workflow.
- **Limites :** site statique sans serveur ni base de données ; pas de paiement en ligne ; pas de synchronisation automatique avec les applications de gestion THE LUXORA MANAGEMENT ; le webhook est un envoi « best effort » (`no-cors`) sans accusé de réception ; les commandes sont perdues si les données du navigateur sont effacées ; le catalogue est statique dans `src/data/products.ts`.
- **Captures d'écran :** voir `docs/screenshots/` (14 images mobile + desktop, régénérées par `tests/e2e/screenshots.spec.ts`).
- **Licence :** `UNLICENSED` — tous droits réservés (dépôt public pour l'hébergement GitHub Pages).
