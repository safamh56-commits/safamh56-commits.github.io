# بورتفوليو الأستاذ صفاء محمد | Personal Portfolio

موقع بورتفوليو شخصي وأكاديمي ثابت (Static) مبني بـ **HTML5 + CSS3 + Vanilla JavaScript**، بدون أي مكتبات خارجية، ويعمل مباشرة على **GitHub Pages**.

- ثنائي اللغة: العربية (RTL، افتراضي) والإنجليزية (LTR) مع تبديل فوري دون إعادة تحميل.
- حفظ اختيار اللغة في `localStorage`.
- تصميم فاتح أكاديمي (Light Academic) متجاوب بالكامل.

---

## 📁 هيكلية المشروع

```
.
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── app.js          # سلوك الواجهة: القائمة، التمرير، تحميل البيانات
│   └── i18n.js         # محرك الترجمة AR/EN
├── data/
│   ├── profile.json    # الاسم، النبذة، الأرقام، الروابط
│   ├── apps.json       # التطبيقات
│   ├── achievements.json
│   └── posts.json
├── assets/
│   └── images/         # صور نائبة (SVG) قابلة للاستبدال
├── .nojekyll           # مطلوب حتى لا يعالج GitHub Pages المجلدات بـ Jekyll
└── README.md
```

## 🚀 المعاينة محلياً

لأن الموقع يقرأ ملفات JSON عبر `fetch`، شغّله من خلال خادم محلي بسيط (لا يفتح `file://` مباشرة):

```bash
# Python
python -m http.server 8080

# أو Node.js
npx serve .
```

ثم افتح: <http://localhost:8080>

> إذا تعذّر تحميل `profile.json` أو `apps.json` (مثلاً عند الفتح المباشر للملف)، يبقى المحتوى الثابت داخل `index.html` ظاهراً، وللتطبيقات نسخة احتياطية مدمجة داخل `js/app.js`.

## 🌐 النشر على GitHub Pages

1. أنشئ مستودعاً جديداً على GitHub وارفع محتويات هذا المجلد إلى الفرع `main`.
2. من المستودع: **Settings → Pages**.
3. في **Source** اختر `Deploy from a branch`، ثم `main` والمجلد `/ (root)`.
4. احفظ، وسيُنشر الموقع على:
   `https://<username>.github.io/<repo>/`
5. إن كان اسم المستودع `<username>.github.io` فسيعمل الموقع على النطاق الجذري مباشرة.

جميع المسارات في الموقع **نسبية** (`css/style.css`, `data/...`)، لذا يعمل في أي مجلد فرعي دون تعديل.

## ✏️ تخصيص المحتوى

| ما تريد تغييره | المكان |
| --- | --- |
| الاسم، المسمى الوظيفي، النبذة | `js/i18n.js` (مفاتيح `brand.*` و `hero.*`) و `data/profile.json` |
| الأرقام في قسم البطل | `data/profile.json` → `stats` |
| البريد والروابط الاجتماعية | `data/profile.json` → `email` / `social` / `formspree_endpoint` |
| الصورة الشخصية | `assets/images/avatar.jpg` (مسار `avatar` في `data/profile.json`) |
| التطبيقات / الشهادات / المنشورات | `data/apps.json`, `data/achievements.json`, `data/posts.json` |

> ملاحظة: النصوص الجاهزة للترجمة موجودة في `js/i18n.js`، وأي عنصر يحمل `data-i18n="key"` يُحدَّث تلقائياً عند تبديل اللغة. أضف المفتاح في اللغتين معاً.

### نظام الترجمة في سطر

```html
<h2 data-i18n="section.apps.title">التطبيقات والبرامج</h2>
<img alt="صورة" data-i18n-alt="hero.portraitAlt">
<button aria-label="فتح القائمة" data-i18n-aria="nav.menuOpen">…</button>
```

### بيانات التطبيقات (`data/apps.json`)

```json
{
  "version": 2,
  "items": [
    {
      "id": "my-app",
      "title_ar": "اسم التطبيق",
      "title_en": "App name",
      "description_ar": "وصف مختصر",
      "description_en": "Short description",
      "version": "v1.0.0",
      "category_key": "desktop",
      "category_ar": "برامج مكتبية",
      "category_en": "Desktop",
      "icon": "assets/images/apps/teacher-bag-icon.jpg",
      "screenshots": ["assets/images/apps/teacher-bag-1.jpg"],
      "github_repo": "username/repo-name",
      "download_url": "https://github.com/username/repo-name/releases/latest",
      "file_size": "15 MB",
      "install_steps_ar": ["الخطوة الأولى", "الخطوة الثانية"],
      "install_steps_en": ["First step", "Second step"]
    }
  ]
}
```

- `category_key`: واحدة من `desktop` أو `educational` أو `utilities`، وتُبنى أزرار التصفية وعدّاداتها تلقائياً منها.
- عدّاد التحميلات يُقرأ من أحدث إصدار على GitHub (`releases/latest`) ويُجمع لكل الملفات. الإصدارات التجريبية الحالية تحمل `"is_demo": true` مع `downloads_fallback` لعرض رقم تجريبي دون طلب الشبكة. عند إضافة تطبيق حقيقي احذف `is_demo` (أو اجعلها `false`) وضع اسم المستودع الصحيح؛ وإن لم يكن للمستودع ملفات في الإصدار الأخير يبقى الشارة مخفية بهدوء.
- الأيقونات مربعة (يفضل 256×256) ولقطات الشاشة بنسبة 16:10 (1200×750).

### بيانات الإنجازات (`data/achievements.json`)

```json
{
  "version": 2,
  "items": [
    {
      "id": "digital-education-cert-2025",
      "type": "certificate",
      "title_ar": "اسم الشهادة",
      "title_en": "Certificate title",
      "issuer_ar": "الجهة المانحة",
      "issuer_en": "Issuing body",
      "role_ar": "متدرب معتمد",
      "role_en": "Certified participant",
      "date": "2025-11",
      "description_ar": "وصف مختصر للإنجاز",
      "description_en": "Short description of the achievement",
      "image": "assets/images/cert-1.jpg"
    }
  ]
}
```

- `type`: واحدة من `certificate` (شهادة) أو `shield` (درع) أو `workshop` (ورشة)، وتُبنى أزرار التصفية وعدّاداتها تلقائياً منها.
- `date`: بصيغة `YYYY-MM`، وتُنسّق تلقائياً حسب اللغة.
- الصورة بنسبة 3:2 (1200×800). ولإظهار وجه في طرف الصورة أضف حقل `"image_position": "12% 0%"` (موضع قصّ `object-position`).
- عناصر `data/achievements.json` لها نسخة احتياطية مدمجة في `js/app.js` (`ACH_FALLBACK`) تُستخدم عند الفتح عبر `file://` أو عند فشل الطلب — حافظ على تطابقهما.

### بيانات المنشورات (`data/posts.json`)

```json
{
  "version": 2,
  "items": [
    {
      "id": "post-1",
      "title_ar": "عنوان المقال",
      "title_en": "Article title",
      "summary_ar": "ملخص قصير يظهر في البطاقة",
      "summary_en": "Short summary shown on the card",
      "content_ar": [
        { "type": "paragraph", "text": "فقرة نصية" },
        { "type": "heading", "text": "عنوان فرعي" },
        { "type": "list", "items": ["عنصر أول", "عنصر ثانٍ"] },
        { "type": "code", "text": ".card { padding-inline: 22px; }" }
      ],
      "content_en": [
        { "type": "paragraph", "text": "A text paragraph" },
        { "type": "heading", "text": "Subheading" },
        { "type": "code", "text": ".card { padding-inline: 22px; }" }
      ],
      "date": "2026-02-18",
      "read_time_ar": "5 دقائق قراءة",
      "read_time_en": "5 min read",
      "tags_ar": ["تيبوغرافيا", "RTL"],
      "tags_en": ["Typography", "RTL"],
      "cover_image": "assets/images/avatar.jpg"
    }
  ]
}
```

- `content_*`: مصفوفة كتل مرتبة. الأنواع المدعومة: `paragraph` و `heading` و `list` (مع `items`) و `code` (يُعرض باتجاه LTR) و `quote`. النصوص تُدرج كنص خام آمن دون HTML.
- `tags_*`: تُستخدم أزواج الوسوم بالترتيب نفسه في اللغتين. الوسم الإنجليزي هو المفتاح الداخلي، لذا يبقى التبويب النشط عند تبديل اللغة. أضف أزرار التصفية تلقائياً من الوسوم.
- البحث الفوري يعمل على العنوان والملخص باللغة النشطة، ويتجاهل التشكيل وفروق الهمزات والياء.
- `date`: بصيغة `YYYY-MM-DD`، وتُنسّق تلقائياً حسب اللغة.
- صورة الغلاف بنسبة 16:10 (1200×750).
- الروابط العميقة: فتح مقال يضيف `#post=<id>` إلى العنوان، ومشاركة الرابط تفتح المقال مباشرة، وإغلاق النافذة يعيد الـ Hash لحالته السابقة دون إضافة سجلات زائدة.
- عناصر `data/posts.json` لها نسخة احتياطية مدمجة في `js/app.js` (`POSTS_FALLBACK`) تُستخدم عند الفتح عبر `file://` أو عند فشل الطلب — حافظ على تطابقهما.

## 🖼️ الصور

الصور الحقيقية داخل `assets/images/`: `avatar.jpg` و `logo.png` (الشعار الرسمي للموقع فقط) و `cert-1.jpg` … `cert-5.jpg` و `shield-1.jpg` و `shield-2.jpg`، وصور التطبيقات داخل `assets/images/apps/`، راجع `assets/images/README.md`.

> بعد النشر، اجعل مسار `og:image` **مطلقاً** (مثل `https://<username>.github.io/<repo>/assets/images/logo.png`) حتى تظهر صورة المشاركة على منصات التواصل.

## ♿ الوصول والأداء

- HTML دلالي، `skip link`، حالات `:focus-visible`، وسمات `aria-*`.
- احترام `prefers-reduced-motion`.
- لا خطوط أيقونات ولا مكتبات JS — أيقونات SVG مضمّنة.
- الخطوط: Cairo (العربية) و Inter (الإنجليزية) من Google Fonts مع `display=swap`.

### بيانات الملف الشخصي والتواصل (`data/profile.json`)

```json
{
  "name": { "ar": "صفاء محمد", "en": "Safa Mohammed" },
  "email": "mr.safa.edu@gmail.com",
  "formspree_endpoint": "",
  "location": { "ar": "العراق — بابل / بغداد", "en": "Iraq — Babil / Baghdad" },
  "availability": { "ar": "متاح للتعاون وتبادل الخبرات", "en": "Open to collaboration and knowledge exchange" },
  "social": {
    "scholar": "",
    "orcid": "",
    "github": "",
    "linkedin": "",
    "youtube": "https://youtube.com/@mr-safa-code",
    "instagram": "",
    "tiktok": "",
    "telegram": "https://t.me/mr_safa_code",
    "telegram_channel": "https://t.me/tatbek6",
    "website": ""
  }
}
```

- `social`: المفاتيح المدعومة `scholar`, `orcid`, `github`, `linkedin`, `youtube`, `instagram`, `tiktok`, `telegram`, `telegram_channel`, `website`. أي مفتاح قيمته `""` يُخفى تلقائياً من قسم التواصل ومن روابط البطل، فلا تظهر أيقونة ميتة.
- `formspree_endpoint`: اتركه `""` ليعمل النموذج عبر `mailto:` (يفتح تطبيق البريد مع تعبئة الموضوع والرسالة). ضع رابط Formspree (مثل `https://formspree.io/f/xxxxxxx`) ليُرسل النموذج عبر `fetch` ويعرض رسالة نجاح داخل الصفحة.
- `email` يُستخدم في زر «نسخ البريد» وفي رابط `mailto:` الاحتياطي.
- للنسخة الاحتياطية عند `file://` نظير مدمج في `js/app.js` باسم `PROFILE_FALLBACK` — حافظ على تطابقهما.

## ✅ قائمة التحقق السريعة لتخصيص بياناتك الحقيقية قبل النشر

عدّل الملفات الأربعة في مجلد `data/` بهذا الترتيب:

1. **`data/profile.json`** — الاسم (عربي/إنجليزي)، المسمى الوظيفي، النبذة، البريد الإلكتروني، الموقع، حالة التوفر، الأرقام الأربعة في `stats`، روابط `social` (اترك الفارغ `""` ليُخفى)، ورابط `formspree_endpoint` إن أردت استقبال الرسائل داخل الصفحة.
2. **`data/apps.json`** — التطبيقات: العنوان والوصف باللغتين، `category_key`، الأيقونة، لقطات الشاشة، `github_repo`، `download_url`، `file_size`، وخطوات التثبيت. احذف `is_demo` و `downloads_fallback` عند إضافة تطبيق حقيقي.
3. **`data/achievements.json`** — الشهادات والدروع والورش: `type`، العنوان، الجهة، الدور، التاريخ (`YYYY-MM`)، الوصف، وصورة بنسبة 3:2.
4. **`data/posts.json`** — المنشورات: العنوان والملخص والمحتوى باللغتين، `date` (`YYYY-MM-DD`)، وقت القراءة، الوسوم، وصورة غلاف بنسبة 16:10.

ثم:

- استبدل `assets/images/` بصورك الحقيقية (راجع `assets/images/README.md` للمقاسات)، وأبقِ الأسماء نفسها أو حدّث المسارات في ملفات `data/`.
- حدّث النصوص الثابتة في `js/i18n.js` (مفاتيح `brand.*`, `hero.*`, `footer.*`) إن غيّرت الاسم أو التخصص.
- بعد النشر، اجعل `og:image` في `index.html` رابطاً مطلقاً بصيغة PNG أو JPG.
- أضف `robots.txt` و `sitemap.xml` إن أردت فهرسة أدق (اختياري).

## 🧭 الخطوات التالية المقترحة

1. إضافة الوضع الداكن (اختياري) مع `prefers-color-scheme`.
2. ربط نموذج التواصل بـ Formspree أو Netlify Forms عند الحاجة.

---

© جميع الحقوق محفوظة.
