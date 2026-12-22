# THE LUXORA — الموقع الإلكتروني / Site vitrine

متجر إلكتروني فاخر بواجهة عربية (RTL افتراضياً) وفرنسية (LTR)، بهوية **THE LUXORA** السوداء والذهبية، مبني بـ **React 19 + TypeScript + Vite 7 + Tailwind CSS 3**، ومنشور على **GitHub Pages**. يعرض **19 قطعة** في 5 مجموعات، مع سلة ومفضلة وبحث، وشراء مع توصيل إلى **69 ولاية**، ودفع عند الاستلام (COD) أو تحويل بريدي/بنكي (CCP)، وتتبع الطلب برقمه ورقم الهاتف، **ولوحة تحكم للتاجر** لإدارة المنتجات والأسعار والمخزون والطلبات ونصوص الواجهة.

> **الموقع المباشر:** <https://issamhooh.github.io/THE-LUXORA-WEBSITE/> — **المستودع:** <https://github.com/issamhooh/THE-LUXORA-WEBSITE> (نشر تلقائي عبر GitHub Actions عند كل دفع إلى `main`).

> **ملاحظة أساسية:** الموقع **ثابت (Static)** بالكامل؛ لا يوجد خادم خلفي. الطلبات تُحفظ في متصفح الزبونة (`localStorage`)، وتُرسل نسخة منها إلى واتساب المتجر (`0777230306`) بعد تأكيد الطلب، ويمكن — عند إعداد Webhook — إرسالها أيضاً إلى جدول/خدمة خارجية. تفاصيل لوحة التحكم في قسم [لوحة التحكم](#لوحة-التحكم-للتاجر).

> **سياسة الأسعار:** **لا تُعرض أي مبالغ لسعر التوصيل في الموقع.** يظهر التوصيل بعبارة «يُحدد لاحقاً» / «À confirmer» ويُتفق عليه مع المتجر عند تأكيد الطلب، لذا فمجموع الطلب = مجموع أسعار القطع فقط.

---

## المحتويات

- [المزايا](#المزايا)
- [لقطات من الموقع](#لقطات-من-الموقع)
- [الصفحات والمسارات](#الصفحات-والمسارات)
- [التوصيل والدفع](#التوصيل-والدفع)
- [كيف يصل الطلب إلى المتجر](#كيف-يصل-الطلب-إلى-المتجر)
- [لوحة التحكم للتاجر](#لوحة-التحكم-للتاجر)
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
- **عربية RTL افتراضية + فرنسية LTR:** تبديل فوري من الهيدر، يُحفظ الاختيار ويُطبَّق على `lang`/`dir` وعنوان الصفحة (وكذلك داخل لوحة التحكم).
- **واجهة متجاوبة Mobile-first:** هيدر زجاجي ثابت، شريط تنقّل سفلي على الهاتف (الرئيسية، المتجر، السلة في المنتصف، المفضلة، طلباتي)، قائمة منسدلة على الحاسوب.
- **الرئيسية:** هيرو بصور **الحوامل المخملية السوداء مع الإكسسوار** (الصور الست المسلّمة)، شريط إعلانات، شريط ثقة، المجموعات الخمس، 8 قطع مميزة مع تبويبات (الكل / أطقم كاملة…)، عرض محدود مع عدّاد تنازلي أسبوعي (ينتهي كل أحد 23:59:59)، قصة العلامة، **لوك بوك من 6 صور للحوامل (`#lookbook`)**، آراء الزبونات، أسئلة شائعة، نشرة بريدية.
- **المتجر:** 19 منتجاً، تصفية بالمجموعة، بحث عربي/فرنسي (مع تطبيع الحروف العربية)، ترتيب (الأكثر رواجاً، الأحدث، السعر تصاعدياً/تنازلياً)، حالة «لا توجد نتائج»، وروابط عميقة تحفظ الفلاتر في العنوان.
- **صفحة المنتج:** معرض صور (صورة رئيسية + مصغّرات)، شارات (الأكثر مبيعاً / جديد / إصدار فاخر)، خصم محسوب، اختيار المقاس مع تحقق إلزامي (أساور 16/18/20 سم، خواتم 52–58)، الكمية **محدودة بالمخزون المتوفر**، «أضيفي إلى السلة» و«اشتري الآن»، المفضلة، أكورديونات التفاصيل والتوصيل، منتجات مشابهة.
- **السلة (درج جانبي):** تعديل الكمية ضمن حدود المخزون، حذف، ملخص، **بدون أي مبالغ توصيل أو شريط «توصيل مجاني»**؛ سطر التوصيل يعرض «يُحدد لاحقاً» فقط. إغلاق بـ Escape أو النقر على الخلفية.
- **بحث سريع (Overlay):** اقتراحات فورية، كلمات رائجة، «عرض كل النتائج».
- **الدفع:** تحقق كامل من الحقول (الاسم، هاتف جزائري 05/06/07 من 10 أرقام، الولاية من 69 ولاية، البلدية، العنوان، الموافقة على الشروط)، تقدير مدة التوصيل حسب الولاية، **تعديل كميات القطع مباشرة من ملخص الطلب**، اختيار COD أو CCP، ملخص الطلب (المجموع = الأسعار فقط).
- **تأكيد الطلب وتتبعه:** رقم طلب `LX-YYMMDD-XXXX`، حالة «قيد التأكيد»، خط زمني للمراحل، نسخ الملخص، طباعة، إرسال عبر واتساب المتجر، وصفحة «طلباتي» لاستعراض الطلبات المحفوظة والبحث برقم الطلب + رقم الهاتف.
- **لوحة تحكم (`/#/admin`):** إدارة المنتجات والأسعار والمخزون والطلبات ونصوص الشريط والعرض، مع تصدير/استيراد `catalog.json` لاستعادة النسخ الاحتياطية أو نشرها للجميع.
- **أداء وخصوصية:** الخطوط والصور محلية (24 صورة WebP ≈ 1.67 ميجابايت)، لا كوكيز تتبّع ولا تحليلات، واحترام `prefers-reduced-motion`. الموقع لا يجلب أي مورد خارجي عند التحميل سوى ملف الكتالوج المنشور من نفس الموقع.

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
| `/#/` | الرئيسية (تشمل `?section=story` للانتقال إلى قسم، وقسم `#lookbook`) |
| `/#/shop` | المتجر — يدعم `category=sets\|necklaces\|bracelets\|earrings\|rings`، `sort=popular\|newest\|priceAsc\|priceDesc`، `q=...` |
| `/#/shop?wishlist=1` | المفضلة |
| `/#/product/:id` | صفحة المنتج (مثال: `/#/product/set-cercles-or`) |
| `/#/checkout` | إتمام الطلب |
| `/#/order/:number` | تأكيد الطلب وتتبعه |
| `/#/orders` | طلباتي + تتبع طلب برقمه |
| `/#/admin` | لوحة التحكم للتاجر (رابط «لوحة التحكم» في تذييل الموقع) — بواجهة مستقلة بلا هيدر/فوتر المتجر |
| `*` | صفحة 404 |

### الكتالوج الحالي

19 منتجاً في `src/data/products.ts` (وتُحمَّل النسخة المنشورة `public/catalog.json` عند الإقلاع):

| المجموعة | العدد | أمثلة |
|---|---:|---|
| أطقم كاملة (`sets`) | 7 | طقم دوائر النور — 8,900 دج، طقم الحرف S الفاخر — 9,800 دج، طقم لؤلؤة العروس — 10,900 دج |
| سلاسل وقلائد (`necklaces`) | 3 | عقد القمر المتدلي — 4,200 دج، عقد الميدالية الملكية — 5,200 دج |
| أساور (`bracelets`) | 3 | أسورة العقدة الذهبية — 3,900 دج (16/18/20 سم) |
| خواتم (`rings`) | 3 | خاتم الماسة الملكية — 3,500 دج (52–58) |
| أقراط (`earrings`) | 3 | أقراط دوائر ذهبية — 2,600 دج |

الأسعار من 2,400 دج إلى 10,900 دج. المنتجات موسومة بحقول عربية/فرنسية كاملة (الاسم، الوصف، التفاصيل) وصور محلية بصيغة WebP. **صور الحوامل المخملية السوداء** (الطقم بخلفية الحامل) هي الصور الأساسية لستة أطقم وللواجهة الرئيسية (الهيرو، العرض، القصة، اللوك بوك، آراء الزبونات)، ومفاتيحها في `src/data/images.ts`: `model-knot`، `model-oval`، `model-square`، `model-triangle`، `model-circle`، `model-s-prestige`.

---

## التوصيل والدفع

- **69 ولاية** (القائمة الكاملة في `src/data/wilayas.ts`، أكواد 1–69، بأسماء عربية وفرنسية، وتشمل الولايات الجديدة 59–69: آفلو، بريكة، القنطرة، بئر العاتر، العريشة، قصر الشلالة، عين وسارة، مسعد، قصر البخاري، بوسعادة، الأبيض سيدي الشيخ).
- **لا تُعرض أسعار التوصيل إطلاقاً.** تُستخدم 5 مناطق زمنية فقط لتقدير مدة الوصول (`src/lib/shipping.ts`):

| المنطقة | مثال | المدة التقديرية |
|---|---|---|
| 0 | الجزائر العاصمة (16) | 24–48 ساعة |
| 1 | الشمال والوسط (مثل وهران 31) | 24–48 ساعة |
| 2 | الهضاب والشرق | 48–72 ساعة |
| 3 | الجنوب القريب | 3–5 أيام |
| 4 | الجنوب الكبير (مثل تمنراست 11) | 3–5 أيام |

- **طريقتا الاستلام:** توصيل إلى المنزل أو مكتب التوصيل — الاختيار يبقى متاحاً في الطلب دون أي مبلغ، وتكلفة التوصيل يُتفق عليها مع المتجر عند تأكيد الطلب.
- **المجموع:** مجموع أسعار القطع فقط (الكمية × السعر)، وسطر التوصيل في السلة والدفع وصفحة الطلب يظهر بعبارة «يُحدد لاحقاً» (فرنسية: «À confirmer»). الطلبات المحفوظة تحمل `shipping: 0` و`total = subtotal`.
- **طرق الدفع:** الدفع عند الاستلام (COD)، أو تحويل بريدي/بنكي (CCP) — عند اختيار CCP لا تُعرض أي معلومات حساب على الموقع، بل تُكتب ملاحظة أن المتجر سيتواصل مع الزبونة لتزويدها بها. لا توجد بوابة دفع إلكتروني.

---

## كيف يصل الطلب إلى المتجر

عند الضغط على «تأكيد الطلب» يقوم الموقع دائماً بما يلي:

1. التحقق من المدخلات (بما فيها المخزون المتاح والمقاسات) وحساب المجموع من أسعار القطع فقط.
2. توليد رقم طلب `LX-YYMMDD-XXXX` وحفظ الطلب في `localStorage` تحت `luxora_store_v1_orders` (مع تفريغ السلة وإنقاص المخزون المعروض محلياً).
3. الانتقال إلى صفحة التأكيد `/#/order/:number`.
4. فتح واتساب المتجر (`wa.me/213777230306`) برسالة جاهزة تحتوي رقم الطلب والزبونة والعنوان والقطع والإجمالي وسطر «التوصيل: يُحدد لاحقاً». إن منع المتصفح النافذة المنبثقة يبقى زر «إرسال الطلب عبر واتساب» ظاهراً في صفحة التأكيد.

بعد ذلك، وفقاً لما هو مُعدّ في البناء:

| الوضع | السلوك | متى يُستخدم |
|---|---|---|
| **محلي + واتساب (الحالي)** | الطلب يُحفظ في متصفح الزبونة ويُرسل نصه إلى واتساب المتجر. يظهر الطلب أيضاً في لوحة التحكم على **نفس المتصفح** فقط. | عندما يكون `VITE_STORE_WHATSAPP` مضبوطاً (وهو مضبوط على `0777230306`) و`VITE_ORDER_WEBHOOK_URL` فارغاً. |
| **Webhook (اختياري)** | إذا كان `VITE_ORDER_WEBHOOK_URL` مضبوطاً: يُرسل `POST` بصيغة نصية (`text/plain`، بدون CORS) يحتوي JSON: `{ "type": "luxora.order", "source": "website", "order": { ... } }`. تظهر شارة «أُرسل للمتجر» في صفحة التأكيد عند نجاح الإرسال من المتصفح. | Google Apps Script (جدول Google) أو أي نقطة استقبال تقبل نصاً بصيغة JSON. |

- **حدود الـ Webhook:** الطلب يُرسل بأسلوب `no-cors`، لذا لا يستطيع المتصفح قراءة رد الخادم؛ شارة «أُرسل للمتجر» تعني أن المتصفح أرسل الطلب وليس تأكيداً باستلامه. كما أن رابط الـ Webhook يكون مرئياً في حزمة JavaScript المنشورة (كما هو الحال في أي موقع ثابت)، لذا استخدم نقطة استقبال مخصّصة للنماذج العامة (مثل Apps Script أدناه) ولا تضع فيها أسراراً حساسة.
- **لا توجد مزامنة تلقائية** بين طلبات الموقع وتطبيق سطح المكتب/الهاتف (THE LUXORA MANAGEMENT)؛ لوحة تحكم الموقع تعمل في المتصفح المحلي، ويمكن لاحقاً ربط نقطة Webhook بخادم وسيط ليدخل الطلب إلى نظام الإدارة.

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

## لوحة التحكم للتاجر

اللوحة صفحة مستقلة على `/#/admin` (رابط «لوحة التحكم» في تذييل الموقع) بواجهة خاصة (هيدر مبسط، تبديل لغة، عودة إلى المتجر) دون هيدر/فوتر/شريط سفلي للمتجر.

### التبويبات

| التبويب | الإمكانات |
|---|---|
| **المنتجات** | بحث بالاسم/المعرّف، تصفية بالمجموعة، إحصائيات (منتج، طلب، مخزون منخفض ≤ 3، نفد المخزون). **إضافة/تعديل منتج**: الاسم والوصف والتفاصيل بالعربية والفرنسية، المجموعة، السعر، السعر قبل الخصم (يجب أن يكون أكبر من السعر)، المخزون، الشارة (الأكثر مبيعاً/جديد/إصدار فاخر)، «مميز»، المقاسات (مفصولة بفواصل)، التقييم والمراجعات والمبيعات والرواج والحداثة، الصورة الأساسية ومعرض الصور. **معرّف تلقائي** من الاسم الفرنسي قابل للتعديل (أحرف صغيرة وأرقام وشرطات). **نسخ منتج** بمعرّف مشتق، **حذف** مع تأكيد (مع منع حذف آخر منتج)، **معاينة** المنتج في تبويب جديد. |
| **الطلبات** | الطلبات المحفوظة في هذا المتصفح: تصفية بالحالة، عدّادات، تفاصيل كاملة (الزبونة، العنوان، القطع، المجموع، ملاحظة)، تغيير الحالة (قيد التأكيد/تم التأكيد/تم الإرسال/تم التسليم)، رابط واتساب للطلب، فتح صفحة الطلب، وحذف الطلب مع تأكيد. |
| **المحتوى** | تعديل نصوص شريط الإعلانات (سطر لكل سطر) ونصوص العرض المحدود (العنوان، النص، النقاط الثلاث) بالعربية والفرنسية، مع حفظ فوري في المتجر واستعادة الأصل. |
| **التصدير والنشر** | تنزيل `catalog.json`، نسخ JSON إلى الحافظة، استيراد ملف أو نص JSON (مع رسالة خطأ واضحة إن كان غير صالح)، عرض مصدر البيانات الحالي، خطوات نشر التعديلات لكل الزوار، واستعادة النسخة المنشورة. |

### الصور والمكتبة

منتقي الصور يدعم ثلاث تبويبات: **مكتبة الصور المحلية** (24 صورة WebP، تشمل صور الحوامل المخملية الست)، **رابط صورة** (يُتحقق من صحته)، و**رفع من الجهاز** (حتى 8 ميجابايت؛ تُضغط الصورة داخل المتصفح إلى WebP بحد أقصى 1100 بكسل). يمكن ترتيب الصور في المعرض، تعيين أي صورة كصورة أساسية (تُستبدل مع السابقة)، وحذف صور المعرض.

### مصادر البيانات والاستمرارية

| المصدر | المعنى |
|---|---|
| النسخة الأساسية (`builtin`) | المنتجات الافتراضية في `src/data/products.ts` (تُستخدم إن غاب `catalog.json`). |
| ملف `catalog.json` المنشور (`published`) | `public/catalog.json` يُجلب عند الإقلاع من نفس الموقع؛ وهو الأساس الحالي (19 منتجاً). |
| تعديلات هذا المتصفح (`local`) | تُحفظ تلقائياً في `localStorage` تحت `luxora_store_v1_catalog` وتُطبَّق فوراً على المتجر في هذا المتصفح. |

### كيف تظهر التعديلات لجميع الزوار؟

تعديلات اللوحة محلية لهذا المتصفح فقط ولا يراها الآخرون. لنشرها:

1. عدّلي المنتجات والأسعار والمحتوى من اللوحة.
2. نزّلي `catalog.json` المحدّث من تبويب «التصدير والنشر».
3. ضعي الملف مكان `public/catalog.json` في المشروع ثم ارفعيه إلى GitHub (`git push`) ليُبنى الموقع ويُنشر تلقائياً.

> **تنبيه:** اللوحة بلا كلمة مرور (موقع ثابت). لا تضعي فيها بيانات حساسة، وتذكّري أن أي زائر يستطيع فتح `/#/admin` وتعديل نسخته المحلية فقط؛ التغييرات لا تصل إلى بقية الزوار إلا عبر `public/catalog.json` في المستودع. للإبقاء على نسخة احتياطية نزّلي `catalog.json` دورياً.

---

## متغيرات البيئة

تُقرأ وقت البناء (Vite) وتُدمج في الحزمة. انسخ `.env.example` إلى `.env.local` للتطوير المحلي، أو اضبطها في GitHub (انظر [النشر](#النشر-على-github-pages)).

| المتغير | الغرض | الحالة الحالية |
|---|---|---|
| `VITE_STORE_WHATSAPP` | رقم واتساب المتجر. يقبل الصيغة المحلية (`0777230306`) أو الدولية (`213777230306`) ويُحوَّل تلقائياً إلى أرقام `wa.me`. | **مضبوط** كمتغير مستودع (Variables) بالقيمة `0777230306` → `213777230306` في الموقع المبني عبر GitHub Actions؛ ومضبوط محلياً في `.env.local` (غير مرفوع) لبناء الاختبارات. |
| `VITE_ORDER_WEBHOOK_URL` | رابط استقبال الطلبات (POST JSON). | غير مضبوط (اختياري). |
| `VITE_STORE_INSTAGRAM` | اسم حساب إنستغرام (بدون `@` أو به) — يظهر في الفوتر عند ضبطه. | غير مضبوط (اختياري). |
| `VITE_STORE_EMAIL` | بريد المتجر — يظهر في الفوتر عند ضبطه. | غير مضبوط (اختياري). |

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
- `vite.config.ts` يستخدم `base: './'` ليعمل الموقع من أي مسار فرعي، ويُنسخ محتوى `public/` (بما فيه `catalog.json`) إلى `dist/`.

---

## الاختبارات

```powershell
npm run test:e2e       # يشغّل 36 اختبار Playwright (يتطلب dist/ مبنياً مسبقاً)
npm run test:all       # build ثم test:e2e
```

- **الإعداد:** `playwright.config.ts` يشغّل خادم معاينة جديداً على `127.0.0.1:4180` لكل تشغيل (`reuseExistingServer: false`)، بمشروعين:
  - `mobile`: متصفح 390×844 بكثافة 2x ولمس.
  - `desktop`: 1366×900.
- **الملفات:** `tests/e2e/storefront.spec.ts` (6 سيناريوهات)، `tests/e2e/checkout.spec.ts` (4 سيناريوهات)، `tests/e2e/admin.spec.ts` (6 سيناريوهات)، `tests/e2e/screenshots.spec.ts` (سيناريوهان ينتجان لقطات `docs/screenshots/`)، والمشتركات في `tests/e2e/helpers.ts`. كل السيناريوهات تعمل على المشروعين = **36 اختباراً**.
- **التغطية:** الرئيسية (بما فيها صورة الحامل في الهيرو واللوك بوك) والتبويبات والأكورديون وتبديل اللغة RTL/LTR، المتجر (19 منتجاً، تصفية/بحث/ترتيب/حالة فارغة/روابط عميقة)، صفحة المنتج (المعرض/التحقق من المقاس/المفضلة/السلة/سقف المخزون)، البحث السريع، الطلبات (حالة فارغة، بحث خاطئ، 404)، التنقّل المتجاوب، الدفع (التحقق من الحقول، 69 ولاية = 70 خياراً مع «الكل»، عدم ظهور أي مبلغ توصيل، تعديل كميات ملخص الطلب، COD/CCP، فتح واتساب على `213777230306`، الحفظ المحلي `shipping: 0` وتفريغ السلة)، تأكيد الطلب والنسخ والطباعة، التتبع برقم الطلب والهاتف، ولوحة التحكم (الإحصائيات والفلاتر والتبويبات واللغة، إضافة منتج بالتحقق والمعرّف التلقائي ومنتقي الصور والرفع والمعرض، تعديل الأسعار والمخزون والنسخ والحذف، إدارة الطلبات وحالاتها وواتسابها، تعديل المحتوى، التصدير والاستيراد والرفض وإعادة التعيين)، وفحص عدم وجود تمرير أفقي في كل صفحة.
- **المتصفح:** إن لم يوجد متصفح Playwright مثبت شغّل `npx playwright install chromium`. على جهة التطوير هذه يستخدم الإعداد تلقائياً Chromium المثبت في `%LOCALAPPDATA%\ms-playwright\chromium-1255` إن وُجد.
- **اللقطات:** اختبار `screenshots.spec.ts` يكتب/يحدّث 14 ملف JPG في `docs/screenshots/`.
- **ملاحظة محلية:** كلمة المرور/الرقم غير مطلوب في الاختبارات؛ اختبار واتساب يعترض نافذة `api.whatsapp.com` دون إرسال أي طلب حقيقي.

---

## النشر على GitHub Pages

1. المستودع جاهز على GitHub: `issamhooh/THE-LUXORA-WEBSITE` والفرع `main`.
2. **Settings ← Pages ← Build and deployment ← Source: GitHub Actions**.
3. **Settings ← Secrets and variables ← Actions**:
   - تبويب **Variables**: `VITE_STORE_WHATSAPP=0777230306` (مضبوط)، واختيارياً `VITE_STORE_INSTAGRAM`، `VITE_STORE_EMAIL`.
   - تبويب **Secrets**: `VITE_ORDER_WEBHOOK_URL` (غير مضبوط حالياً).
4. سير العمل `.github/workflows/deploy-pages.yml` يعمل تلقائياً عند كل دفع إلى `main` (أو يدوياً من **Actions ← Deploy to GitHub Pages ← Run workflow**): يثبّت الحزم بـ `npm ci`، يبني بـ `npm run build` مع تمرير المتغيرات، ثم ينشر `dist/` عبر `actions/deploy-pages`.
5. الرابط: <https://issamhooh.github.io/THE-LUXORA-WEBSITE/> — يعمل من المسار الفرعي بفضل `base: './'` و`HashRouter`.

> **حالة النشر:** آخر نشر ناجح قبل تحديث 69 ولاية/اللوحة كان من commit `f17540b` ([run #50863866025](https://github.com/issamhooh/THE-LUXORA-WEBSITE/actions/runs/50863866025)). تفاصيل التحقق من النسخة المنشورة الحالية في [docs/LIVE-VERIFICATION.md](docs/LIVE-VERIFICATION.md).

---

## بنية المشروع

```
THE-LUXORA-WEBSITE/
├─ src/
│  ├─ assets/
│  │  ├─ images/          # 24 صورة WebP محسّنة (منها 6 صور حوامل مخملية)
│  │  └─ fonts.css        # خطوط Cairo + Playfair Display مضمّنة Base64
│  ├─ components/         # Header، MobileNav، Footer، CartDrawer، SearchOverlay، ProductCard، Countdown، Reveal، ToastHost...
│  │  └─ admin/           # ProductFormModal، ImagePickerModal، ConfirmDialog
│  ├─ context/StoreContext.tsx  # الكتالوج، السلة، المفضلة، الطلبات، اللغة، التنبيهات (localStorage)
│  ├─ data/
│  │  ├─ products.ts      # 19 منتجاً و5 مجموعات
│  │  ├─ images.ts        # مكتبة الصور وIMAGE_LIBRARY ودوال resolveImageRef/toImageRef
│  │  └─ wilayas.ts       # 69 ولاية (عربي/فرنسي)
│  ├─ lib/
│  │  ├─ catalog.ts       # نموذج الكتالوج، التحقق، التحميل، التصدير، المحتوى القابل للتعديل
│  │  ├─ shipping.ts      # المناطق الزمنية والمدد (بدون أسعار توصيل)
│  │  ├─ orders.ts        # بناء الطلب (مع المخزون والمقاسات)، ترقيم LX-YYMMDD-XXXX، رسالة واتساب
│  │  ├─ format.ts        # الأسعار، التواريخ، تطبيع رقم الهاتف الجزائري
│  │  └─ storage.ts       # قراءة/كتابة آمنة في localStorage
│  ├─ pages/              # HomePage، ShopPage، ProductPage، CheckoutPage، OrderPage، OrdersPage، AdminPage، NotFoundPage
│  │  └─ admin/           # ProductsTab، OrdersTab، ContentTab، DataTab، adminUtils
│  ├─ config.ts           # STORE_CONFIG + قراءة متغيرات البيئة + تطبيع رقم واتساب
│  ├─ i18n.ts             # قاموسا العربية والفرنسية (يشمل نصوص لوحة التحكم)
│  ├─ App.tsx، main.tsx، index.css
├─ public/                # catalog.json، favicon.svg، apple-touch-icon.png، icon-192/512.png، og-cover.jpg، site.webmanifest، robots.txt، .nojekyll
├─ tests/e2e/             # storefront.spec.ts، checkout.spec.ts، admin.spec.ts، screenshots.spec.ts، helpers.ts
├─ docs/screenshots/      # 14 لقطة JPG (هاتف + حاسوب) تُحدَّث آلياً
├─ docs/LIVE-VERIFICATION.md
├─ .github/workflows/deploy-pages.yml
├─ .env.example
├─ index.html             # وسوم SEO وOpen Graph وTwitter + manifest (69 ولاية)
└─ vite.config.ts، playwright.config.ts، tailwind.config.js، postcss.config.js، tsconfig.json
```

### مفاتيح التخزين المحلي

| المفتاح | المحتوى |
|---|---|
| `luxora_store_v1_lang` | اللغة المختارة (`"ar"` أو `"fr"`) |
| `luxora_store_v1_cart` | عناصر السلة `[{ productId, size?, qty }]` |
| `luxora_store_v1_wishlist` | معرّفات المنتجات المفضلة |
| `luxora_store_v1_orders` | الطلبات المحفوظة (رقم الطلب، التاريخ، الحالة، العناصر، المجاميع، `shipping: 0`، بيانات الزبونة، طريقتي التوصيل والدفع) |
| `luxora_store_v1_catalog` | تعديلات لوحة التحكم المحلية (المنتجات والمحتوى) — يظهر فقط بعد أول تعديل/استيراد من اللوحة |

---

## التخصيص

- **المنتجات والأسعار والمخزون:** من **لوحة التحكم** `/#/admin` مباشرةً (تُحفظ محلياً)، ولنشرها للجميع نزّلي `catalog.json` وضعيه في `public/catalog.json` ثم ادفعي إلى `main`. يمكن أيضاً تعديل الافتراضيات في `src/data/products.ts`.
- **الصور:** أضيفي الصور الجديدة إلى `src/assets/images/` وسجّليها في `IMAGE_LIBRARY` داخل `src/data/images.ts` لتظهر في مكتبة منتقي الصور (أو استخدمي رابطاً/رفعاً مباشرة من اللوحة).
- **المحتوى التحريري (شريط الإعلانات والعرض):** من تبويب «المحتوى» في اللوحة، أو من `src/i18n.ts`.
- **المناطق الزمنية:** `src/lib/shipping.ts` (`ZONES` و`WILAYA_ZONE`) — للمدد التقديرية فقط؛ **لا تضف أسعار توصيل**.
- **النصوص والترجمات:** `src/i18n.ts` (يجب تحديث القاموسين `ar` و`fr` معاً).
- **الألوان والخطوط:** `tailwind.config.js` و`src/index.css`.
- **الهوية البصرية:** `src/components/Logo.tsx` و`public/` (الأيقونات و`og-cover.jpg`).
- **العدّاد التنازلي:** `src/components/Countdown.tsx` (يعيد الحساب تلقائياً حتى يوم الأحد 23:59:59 القادم).
- **روابط التواصل:** عبر متغيرات البيئة فقط، وتظهر تلقائياً عند ضبطها.

---

## حدود معروفة وملاحظات

1. **الطلبات محلية للجهاز:** تُخزَّن في `localStorage` داخل متصفح الزبونة؛ لا تظهر في متصفح آخر أو جهاز آخر، وتُفقد إذا مسحت بيانات المتصفح. النسخة التي تصل المتجر هي رسالة واتساب (وزيادةً Webhook إن ضُبط).
2. **لوحة التحكم محلية وبلا مصادقة:** موقع ثابت لا يوفّر تسجيل دخول؛ تعديلات اللوحة تُحفظ في متصفح من يستخدمها فقط، ولا تصل إلى الزوار إلا بنشر `public/catalog.json`. الطلبات الظاهرة في تبويب «الطلبات» هي طلبات هذا المتصفح حصراً.
3. **لا خادم ولا قاعدة بيانات:** لا مزامنة تلقائية مع تطبيقات THE LUXORA MANAGEMENT. للحصول على الطلبات مركزياً استخدم Webhook (أو أضف خادماً لاحقاً).
4. **الدفع عند الاستلام/التحويل فقط:** لا توجد بوابة دفع إلكتروني، ولا تُعرض معلومات حساب CCP على الموقع.
5. **الـ Webhook أفضل جهد:** يُرسل بـ `no-cors` فلا يمكن التأكد من استلام الخادم؛ شارة «أُرسل للمتجر» تعني أن الطلب أُرسل من المتصفح.
6. **واتساب:** مضبوط على رقم المتجر `0777230306` (يُحوَّل إلى `213777230306`) في متغيرات المستودع و`.env.local` المحلي. عند فتح واتساب تنتقل الزبونة إلى خدمة خارجية. لتغييره عدّلي متغير المستودع `VITE_STORE_WHATSAPP` ثم أعيدي نشر سير العمل.
7. **بيانات المتجر الأخرى:** لم تُضف أرقام هواتف أو حسابات إنستغرام أو بريد افتراضية غير رقم واتساب أعلاه؛ إنستغرام والبريد يظهران فقط عند ضبط متغيراتهما. أرقام مثل `0550123456` في الاختبارات هي بيانات اختبار وهمية.
8. **دون إنترنت:** الموقع لا يجلب أي مورد خارجي عند التحميل (الخطوط والصور والكتالوج من نفس الموقع)؛ لا يحتاج اتصالاً بالإنترنت بعد تحميل الصفحة (عدا فتح واتساب/الـ Webhook عند الطلب).
9. **اللغة:** العربية RTL هي الافتراضية؛ الفرنسية LTR متاحة بزر واحد. لا توجد لغات أخرى حالياً.

---

## Aperçu (français)

**THE LUXORA** est une boutique en ligne statique (React 19 + TypeScript + Vite 7 + Tailwind CSS 3) à l'identité noir/or, publiée sur **GitHub Pages** : <https://issamhooh.github.io/THE-LUXORA-WEBSITE/>. L'arabe (RTL) est la langue par défaut, le français (LTR) s'active en un clic ; les préférences, le panier, les favoris, les commandes et les modifications d'administration sont conservés dans le `localStorage` du navigateur.

- **Catalogue :** 19 articles dans 5 catégories (7 parures, 3 colliers, 3 bracelets, 3 boucles d'oreilles, 3 bagues), 8 pièces mises en avant, photos WebP locales (dont **6 photos de présentoirs noirs en velours** utilisées en image principale et dans le visuel d'accueil), prix de 2 400 à 10 900 DA.
- **Fonctionnalités :** recherche instantanée (arabe normalisé/français), filtres et tri, page produit avec galerie, tailles obligatoires, stock plafonné, liste de souhaits, panier latéral **sans aucun montant de livraison ni jauge « livraison offerte »** (ligne livraison : « À confirmer »), **livraison dans les 69 wilayas** (5 zones utilisées uniquement pour les délais indicatifs), paiement **à la livraison (COD)** ou **virement CCP**, confirmation avec numéro `LX-AAAMMJJ-XXXX`, page « طلباتي / Mes commandes » avec suivi par numéro + téléphone.
- **Administration (`/#/admin`) :** espace dédié (lien « لوحة التحكم » dans le pied de page) pour ajouter/modifier/dupliquer/supprimer des produits (prix, stock, remise, tailles, badge, photos depuis la bibliothèque, une URL ou un fichier uploadé), suivre et changer le statut des commandes, modifier les textes du bandeau et de l'offre, exporter/importer `catalog.json` (fichier ou copier-coller) et revenir à la version publiée. Les modifications sont **locales au navigateur** ; pour les publier à tous les visiteurs, télécharger `catalog.json`, le placer dans `public/catalog.json` et pousser sur `main`. Pas d'authentification (site statique).
- **Tarifs de livraison :** **aucun montant de livraison n'est affiché** ; le total = somme des articles, `shipping: 0` dans les commandes, mention « التوصيل : يُحدد لاحقاً / Livraison : À confirmer » dans le message WhatsApp. Les frais sont convenus avec la boutique à la confirmation.
- **Commandes :** enregistrées dans le navigateur de la cliente et envoyées via WhatsApp au numéro configuré (`0777230306` → `213777230306`, variable de dépôt `VITE_STORE_WHATSAPP`). Webhook optionnel `VITE_ORDER_WEBHOOK_URL` : POST JSON `{ type: "luxora.order", source: "website", order }` (exemple Google Apps Script ci-dessus) ; `VITE_STORE_INSTAGRAM`, `VITE_STORE_EMAIL` : liens affichés dans le pied de page s'ils sont définis.
- **Développement :**

  ```powershell
  npm ci
  Copy-Item .env.example .env.local
  npm run dev        # http://localhost:5180
  npm run build      # dist/
  npm run preview    # http://127.0.0.1:4180
  npm run test:e2e   # 36 tests Playwright (mobile 390×844 + desktop 1366×900)
  npm run test:all   # build + tests
  ```

- **Déploiement GitHub Pages :** le dépôt `issamhooh/THE-LUXORA-WEBSITE` est publié via **Settings → Pages → Source: GitHub Actions**. Le workflow `.github/workflows/deploy-pages.yml` construit et publie `dist/` à chaque push sur `main`. Grâce à `base: './'` et au `HashRouter`, le site fonctionne depuis le sous-chemin `https://issamhooh.github.io/THE-LUXORA-WEBSITE/`. Les Variables/Secrets (`VITE_STORE_WHATSAPP`, `VITE_ORDER_WEBHOOK_URL`, etc.) se définissent dans **Settings → Secrets and variables → Actions**, puis on relance le workflow.
- **Limites :** site statique sans serveur ni base de données ; pas de paiement en ligne ; pas de synchronisation automatique avec les applications de gestion THE LUXORA MANAGEMENT ; le webhook est un envoi « best effort » (`no-cors`) sans accusé de réception ; les commandes et les modifications d'administration sont perdues si les données du navigateur sont effacées ; seul le contenu de `public/catalog.json` est partagé entre visiteurs ; le panneau d'administration n'est pas protégé.
- **Captures d'écran :** voir `docs/screenshots/` (14 images mobile + desktop, régénérées par `tests/e2e/screenshots.spec.ts`).
- **Licence :** `UNLICENSED` — tous droits réservés (dépôt public pour l'hébergement GitHub Pages).
