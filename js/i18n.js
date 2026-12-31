/* =========================================================
   i18n.js — Bilingual (AR / EN) engine
   - Instant switch, no reload
   - Persists choice in localStorage
   - Updates <html lang/dir>, fonts, meta, and all [data-i18n*] nodes
   ========================================================= */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'portfolio.lang';
  var DEFAULT_LANG = 'ar';
  var SUPPORTED = ['ar', 'en'];

  /* ---------- Dictionaries ---------- */
  var translations = {
    ar: {
      'a11y.skip': 'تجاوز إلى المحتوى الرئيسي',

      'meta.title': 'الأستاذ صفاء محمد | باحث في الذكاء الاصطناعي ومطور تطبيقات',
      'meta.description': 'بورتفوليو شخصي: باحث في الذكاء الاصطناعي ومطور تطبيقات، مشاريع برمجية، شهادات شكر وتقدير، ودروع تميز وإبداع.',

      'brand.name': 'الأستاذ صفاء محمد',
      'brand.role': 'الذكاء الاصطناعي وتطوير التطبيقات',

      'nav.aria': 'التنقل الرئيسي',
      'nav.home': 'الرئيسية',
      'nav.apps': 'التطبيقات',
      'nav.achievements': 'الشهادات والدروع',
      'nav.posts': 'الورش والمنشورات',
      'nav.contact': 'تواصل معي',
      'nav.menuOpen': 'فتح القائمة',
      'nav.menuClose': 'إغلاق القائمة',

      'lang.toggle': 'EN — التبديل إلى الإنجليزية',
      'lang.label': 'EN',

      'hero.badge': 'متاح للتعاون وتبادل الخبرات',
      'hero.greeting': 'مرحباً، أنا',
      'hero.name': 'الأستاذ صفاء محمد',
      'hero.title': 'باحث في الذكاء الاصطناعي · مطور تطبيقات',
      'hero.lead': 'باحث في مجال الذكاء الاصطناعي ومطور تطبيقات، أستكشف التقنيات الحديثة وأحوّل الأفكار إلى حلول برمجية مبتكرة تخدم الإنسان والتعليم والأعمال.',
      'hero.ctaPrimary': 'اكتشف مشاريعي',
      'hero.ctaSecondary': 'تواصل معي',
      'hero.portraitAlt': 'صورة شخصية للأستاذ صفاء محمد',
      'hero.cardTitle': 'باحث ومطور تطبيقات',
      'hero.cardText': 'الذكاء الاصطناعي · تطبيقات عربية',
      'hero.stats.aria': 'أرقام سريعة',
      'hero.stats.years': 'مشاريع برمجية',
      'hero.stats.apps': 'شهادات شكر وتقدير',
      'hero.stats.awards': 'دروع تميز وإبداع',
      'hero.stats.workshops': 'محاضرات وندوات تدريبية',
      'hero.social.aria': 'روابط التواصل',
      'hero.social.scholar': 'جوجل سكولار',
      'hero.social.github': 'جيت هاب',
      'hero.social.linkedin': 'لينكدإن',
      'hero.social.orcid': 'أوركيد',
      'hero.social.youtube': 'يوتيوب',
      'hero.social.telegram': 'تيليغرام',
      'hero.social.telegram_channel': 'قناة صُنّاع للأعمال البرمجية',

      'section.apps.eyebrow': 'التطبيقات',
      'section.apps.title': 'التطبيقات والبرامج',
      'section.apps.desc': 'تطبيقات وبرامج طوّرتها لخدمة التعليم وإدارة الأعمال وتنظيم العمل اليومي.',

      'apps.filter.aria': 'تصفية التطبيقات حسب التصنيف',
      'apps.filter.all': 'الكل',
      'apps.filter.desktop': 'برامج مكتبية',
      'apps.filter.educational': 'أدوات تعليمية',
      'apps.filter.utilities': 'أدوات مساعدة',
      'apps.download': 'تحميل مباشر',
      'apps.details': 'التفاصيل',
      'apps.downloads': 'تحميل',
      'apps.downloadsLabel': 'التحميلات',
      'apps.empty': 'لا توجد تطبيقات في هذا التصنيف حالياً.',
      'apps.status': 'عدد التطبيقات المعروضة: ',
      'apps.version': 'الإصدار',
      'apps.size': 'الحجم',
      'apps.category': 'التصنيف',
      'apps.notAvailable': 'غير متاح',
      'apps.modal.close': 'إغلاق نافذة التفاصيل',
      'apps.modal.install': 'خطوات التثبيت',
      'apps.modal.galleryAria': 'لقطات شاشة التطبيق',
      'apps.modal.screenshot': 'لقطة شاشة',
      'apps.modal.repo': 'عرض المستودع على GitHub',
      'apps.modal.toolbar': 'أدوات العرض',
      'apps.modal.zoom': 'تكبير',
      'apps.modal.zoomIn': 'تكبير',
      'apps.modal.zoomOut': 'تصغير',
      'apps.modal.zoomActual': 'الحجم الأصلي 1:1',
      'apps.modal.zoomFit': 'ملاءمة الشاشة',
      'apps.modal.fit': 'ملاءمة',
      'apps.modal.openViewer': 'عرض الصورة بحجم كامل',
      'apps.modal.closeViewer': 'إغلاق العارض',
      'apps.modal.closeViewerShort': 'إغلاق',
      'apps.modal.prev': 'الصورة السابقة',
      'apps.modal.next': 'الصورة التالية',
      'apps.modal.nav': 'التنقل بين اللقطات',
      'apps.modal.loading': 'جارٍ تحميل اللقطة…',
      'apps.modal.loadError': 'تعذر تحميل اللقطة.',
      'apps.modal.retry': 'إعادة المحاولة',
      'apps.categories.aria': 'تصفية التطبيقات حسب الفئة',
      'apps.versions.button': 'الإصدارات السابقة',
      'apps.versions.title': 'سجل الإصدارات السابقة',
      'apps.versions.hint': 'نسخ أقدم متاحة للتحميل المباشر. زر التحميل الرئيسي أعلاه يفتح أحدث إصدار دائماً.',
      'apps.versions.download': 'تحميل هذه النسخة',
      'apps.versions.fact': 'الإصدار الحالي',

      'category.uncategorized': 'غير مصنف',

      'section.achievements.eyebrow': 'التقدير',
      'section.achievements.title': 'الشهادات والدروع والورش التدريبية',
      'section.achievements.desc': 'شهادات شكر وتقدير، ودروع تميز وإبداع توثّق المحاضرات والندوات والدورات التدريبية.',

      'ach.filter.aria': 'تصفية الإنجازات حسب النوع',
      'ach.filter.all': 'الكل',
      'ach.filter.certificate': 'الشهادات',
      'ach.filter.shield': 'الدروع والتكريمات',
      'ach.filter.workshop': 'الورش التدريبية',
      'ach.type.certificate': 'شهادة',
      'ach.type.shield': 'درع',
      'ach.type.workshop': 'ورشة',
      'ach.status': 'عدد العناصر المعروضة: ',
      'ach.empty': 'لا توجد عناصر في هذا التصنيف حالياً.',
      'ach.open': 'عرض تفاصيل',
      'ach.issuerLabel': 'الجهة',
      'ach.roleLabel': 'الدور',
      'ach.dateLabel': 'التاريخ',
      'ach.prev': 'السابق',
      'ach.next': 'التالي',
      'ach.modal.close': 'إغلاق نافذة المعاينة',
      'ach.modal.nav': 'التنقل بين العناصر',
      'ach.modal.counter': 'العنصر',
      'ach.modal.of': 'من',
      'ach.modal.imageAlt': 'صورة الإنجاز',
      'ach.categories.aria': 'تصفية الإنجازات حسب الفئة',

      'section.posts.eyebrow': 'المعرفة',
      'section.posts.title': 'المنشورات والمقالات',
      'section.posts.desc': 'نبذة تعريفية ومقالات قصيرة عن الذكاء الاصطناعي وتطوير التطبيقات.',

      'posts.search.label': 'ابحث في المنشورات',
      'posts.search.placeholder': 'ابحث في العناوين والملخصات…',
      'posts.search.clear': 'مسح البحث',
      'posts.tags.aria': 'تصفية المنشورات حسب الوسم',
      'posts.filter.all': 'الكل',
      'posts.status': 'عدد المنشورات المعروضة: ',
      'posts.empty': 'لا توجد منشورات مطابقة.',
      'posts.read': 'اقرأ المقال',
      'posts.modal.close': 'إغلاق نافذة القراءة',
      'posts.modal.copy': 'نسخ رابط المقال',
      'posts.modal.copied': 'تم نسخ الرابط',
      'posts.modal.copyStatus': 'تم نسخ رابط المقال إلى الحافظة.',
      'posts.modal.copyError': 'تعذّر نسخ الرابط. انسخه من شريط العنوان.',
      'posts.modal.readerAria': 'نص المقال',
      'posts.categories.aria': 'تصفية المنشورات حسب الفئة',

      'section.contact.eyebrow': 'تواصل',
      'section.contact.title': 'لنتحدث',
      'section.contact.desc': 'أرحب بفرص التعاون وتبادل الخبرات في المشاريع التقنية والبحثية.',

      'contact.info.title': 'معلومات التواصل المباشر',
      'contact.email.label': 'البريد الإلكتروني',
      'contact.copy': 'نسخ البريد',
      'contact.copied': 'تم النسخ',
      'contact.copyStatus': 'تم نسخ البريد الإلكتروني إلى الحافظة.',
      'contact.copyError': 'تعذّر النسخ. انسخ البريد يدوياً.',
      'contact.location.label': 'الموقع',
      'contact.availability.label': 'الحالة',
      'contact.social.title': 'المنصات والمواقع',
      'contact.social.aria': 'روابط المنصات والمواقع',
      'header.links.aria': 'روابط التواصل والمواقع',

      'social.scholar': 'جوجل سكولار',
      'social.orcid': 'أوركيد',
      'social.github': 'جيت هاب',
      'social.linkedin': 'لينكدإن',
      'social.youtube': 'يوتيوب',
      'social.telegram': 'تيليغرام',
      'social.telegram_channel': 'قناة صُنّاع للأعمال البرمجية',
      'social.instagram': 'إنستغرام',
      'social.tiktok': 'تيك توك',
      'social.facebook': 'فيسبوك',
      'social.x': 'منصة X',
      'social.whatsapp': 'واتساب',
      'social.custom': 'رابط خارجي',
      'social.email': 'البريد الإلكتروني',
      'social.website': 'الموقع الشخصي',

      'contact.form.title': 'أرسل رسالة سريعة',
      'contact.form.hint': 'الحقول المعلّمة بـ * مطلوبة.',
      'contact.form.name': 'الاسم',
      'contact.form.email': 'البريد الإلكتروني',
      'contact.form.subject': 'الموضوع',
      'contact.form.message': 'الرسالة',
      'contact.form.submit': 'إرسال الرسالة',
      'contact.form.sending': 'جارٍ الإرسال…',
      'contact.form.required': 'هذا الحقل مطلوب.',
      'contact.form.nameShort': 'أدخل اسمك (حرفان على الأقل).',
      'contact.form.emailInvalid': 'أدخل بريداً إلكترونياً صحيحاً.',
      'contact.form.subjectShort': 'أدخل موضوعاً من 3 أحرف على الأقل.',
      'contact.form.messageShort': 'اكتب رسالة من 10 أحرف على الأقل.',
      'contact.form.invalid': 'تحقق من الحقول المعلّمة قبل الإرسال.',
      'contact.form.success': 'تم إرسال رسالتك. شكراً لتواصلك!',
      'contact.form.error': 'تعذّر الإرسال. حاول مرة أخرى أو استخدم البريد المباشر.',
      'contact.form.mailtoNote': 'يفتح هذا النموذج تطبيق البريد لديك مع تعبئة الرسالة تلقائياً.',
      'contact.form.mailtoStatus': 'فتحنا تطبيق البريد لديك. أرسل الرسالة من هناك.',

      'footer.tagline': 'بورتفوليو شخصي · الذكاء الاصطناعي وتطوير التطبيقات',
      'footer.nav.aria': 'روابط سريعة',
      'footer.top': 'العودة للأعلى',
      'footer.rights': 'جميع الحقوق محفوظة للأستاذ صفاء محمد.'
    },

    en: {
      'a11y.skip': 'Skip to main content',

      'meta.title': 'Mr. Safa Mohammed | AI Researcher & App Developer',
      'meta.description': 'Personal portfolio: AI researcher and app developer. Software projects, certificates of appreciation, and excellence shields.',

      'brand.name': 'Mr. Safa Mohammed',
      'brand.role': 'AI & App Development',

      'nav.aria': 'Main navigation',
      'nav.home': 'Home',
      'nav.apps': 'Apps',
      'nav.achievements': 'Awards',
      'nav.posts': 'Workshops',
      'nav.contact': 'Contact',
      'nav.menuOpen': 'Open menu',
      'nav.menuClose': 'Close menu',

      'lang.toggle': 'عربي — Switch to Arabic',
      'lang.label': 'عربي',

      'hero.badge': 'Open to collaboration and knowledge exchange',
      'hero.greeting': "Hi, I'm",
      'hero.name': 'Mr. Safa Mohammed',
      'hero.title': 'AI Researcher · Application Developer',
      'hero.lead': 'Researcher in artificial intelligence and app developer. I explore modern technologies and turn ideas into innovative software solutions that serve people, education and business.',
      'hero.ctaPrimary': 'Discover my projects',
      'hero.ctaSecondary': 'Get in touch',
      'hero.portraitAlt': 'Portrait of Mr. Safa Mohammed',
      'hero.cardTitle': 'Researcher & App Developer',
      'hero.cardText': 'Artificial intelligence · Arabic apps',
      'hero.stats.aria': 'Quick facts',
      'hero.stats.years': 'Software projects',
      'hero.stats.apps': 'Certificates of appreciation',
      'hero.stats.awards': 'Excellence shields',
      'hero.stats.workshops': 'Lectures & training seminars',
      'hero.social.aria': 'Contact links',
      'hero.social.scholar': 'Google Scholar',
      'hero.social.github': 'GitHub',
      'hero.social.linkedin': 'LinkedIn',
      'hero.social.orcid': 'ORCID',
      'hero.social.youtube': 'YouTube',
      'hero.social.telegram': 'Telegram',
      'hero.social.telegram_channel': "Suna'a Software Channel",

      'section.apps.eyebrow': 'Apps',
      'section.apps.title': 'Apps & software',
      'section.apps.desc': 'Apps and programs I built to serve education, business management and daily work.',

      'apps.filter.aria': 'Filter apps by category',
      'apps.filter.all': 'All',
      'apps.filter.desktop': 'Desktop',
      'apps.filter.educational': 'Educational',
      'apps.filter.utilities': 'Utilities',
      'apps.download': 'Download',
      'apps.details': 'Details',
      'apps.downloads': 'downloads',
      'apps.downloadsLabel': 'Downloads',
      'apps.empty': 'No apps in this category yet.',
      'apps.status': 'Apps shown: ',
      'apps.version': 'Version',
      'apps.size': 'Size',
      'apps.category': 'Category',
      'apps.notAvailable': 'N/A',
      'apps.modal.close': 'Close app details',
      'apps.modal.install': 'Installation steps',
      'apps.modal.galleryAria': 'Application screenshots',
      'apps.modal.screenshot': 'Screenshot',
      'apps.modal.repo': 'View repository on GitHub',
      'apps.modal.toolbar': 'Viewer controls',
      'apps.modal.zoom': 'Zoom',
      'apps.modal.zoomIn': 'Zoom in',
      'apps.modal.zoomOut': 'Zoom out',
      'apps.modal.zoomActual': 'Actual size 1:1',
      'apps.modal.zoomFit': 'Fit to screen',
      'apps.modal.fit': 'Fit',
      'apps.modal.openViewer': 'View screenshot full size',
      'apps.modal.closeViewer': 'Close viewer',
      'apps.modal.closeViewerShort': 'Close',
      'apps.modal.prev': 'Previous screenshot',
      'apps.modal.next': 'Next screenshot',
      'apps.modal.nav': 'Screenshot navigation',
      'apps.modal.loading': 'Loading screenshot…',
      'apps.modal.loadError': 'Could not load this screenshot.',
      'apps.modal.retry': 'Try again',
      'apps.categories.aria': 'Filter apps by category',
      'apps.versions.button': 'Previous versions',
      'apps.versions.title': 'Version history',
      'apps.versions.hint': 'Older builds are available for direct download. The main download button above always opens the latest version.',
      'apps.versions.download': 'Download this version',
      'apps.versions.fact': 'Current version',

      'category.uncategorized': 'Uncategorized',

      'section.achievements.eyebrow': 'Recognition',
      'section.achievements.title': 'Certificates, awards & workshops',
      'section.achievements.desc': 'Certificates of appreciation, and excellence and creativity shields that document lectures, seminars and training courses.',

      'ach.filter.aria': 'Filter achievements by type',
      'ach.filter.all': 'All',
      'ach.filter.certificate': 'Certificates',
      'ach.filter.shield': 'Awards & honours',
      'ach.filter.workshop': 'Workshops',
      'ach.type.certificate': 'Certificate',
      'ach.type.shield': 'Shield',
      'ach.type.workshop': 'Workshop',
      'ach.status': 'Items shown: ',
      'ach.empty': 'No items in this category yet.',
      'ach.open': 'View details',
      'ach.issuerLabel': 'Issuer',
      'ach.roleLabel': 'Role',
      'ach.dateLabel': 'Date',
      'ach.prev': 'Previous',
      'ach.next': 'Next',
      'ach.modal.close': 'Close preview',
      'ach.modal.nav': 'Browse items',
      'ach.modal.counter': 'Item',
      'ach.modal.of': 'of',
      'ach.modal.imageAlt': 'Achievement image',
      'ach.categories.aria': 'Filter achievements by category',

      'section.posts.eyebrow': 'Knowledge',
      'section.posts.title': 'Blog & posts',
      'section.posts.desc': 'A short introduction and articles about artificial intelligence and app development.',

      'posts.search.label': 'Search posts',
      'posts.search.placeholder': 'Search titles and summaries…',
      'posts.search.clear': 'Clear search',
      'posts.tags.aria': 'Filter posts by tag',
      'posts.filter.all': 'All',
      'posts.status': 'Posts shown: ',
      'posts.empty': 'No matching posts.',
      'posts.read': 'Read article',
      'posts.modal.close': 'Close article reader',
      'posts.modal.copy': 'Copy article link',
      'posts.modal.copied': 'Link copied',
      'posts.modal.copyStatus': 'Article link copied to clipboard.',
      'posts.modal.copyError': 'Could not copy the link. Copy it from the address bar.',
      'posts.modal.readerAria': 'Article body',
      'posts.categories.aria': 'Filter posts by category',

      'section.contact.eyebrow': 'Contact',
      'section.contact.title': "Let's talk",
      'section.contact.desc': 'I welcome opportunities for cooperation and knowledge exchange in technical and research projects.',

      'contact.info.title': 'Direct contact',
      'contact.email.label': 'Email',
      'contact.copy': 'Copy email',
      'contact.copied': 'Copied',
      'contact.copyStatus': 'Email address copied to the clipboard.',
      'contact.copyError': 'Could not copy. Copy the address by hand.',
      'contact.location.label': 'Location',
      'contact.availability.label': 'Status',
      'contact.social.title': 'Platforms & websites',
      'contact.social.aria': 'Platform and website links',
      'header.links.aria': 'Contact and website links',

      'social.scholar': 'Google Scholar',
      'social.orcid': 'ORCID',
      'social.github': 'GitHub',
      'social.linkedin': 'LinkedIn',
      'social.youtube': 'YouTube',
      'social.telegram': 'Telegram',
      'social.telegram_channel': "Suna'a Software Channel",
      'social.instagram': 'Instagram',
      'social.tiktok': 'TikTok',
      'social.facebook': 'Facebook',
      'social.x': 'X (Twitter)',
      'social.whatsapp': 'WhatsApp',
      'social.custom': 'External link',
      'social.email': 'Email',
      'social.website': 'Personal website',

      'contact.form.title': 'Send a quick message',
      'contact.form.hint': 'Fields marked with * are required.',
      'contact.form.name': 'Name',
      'contact.form.email': 'Email',
      'contact.form.subject': 'Subject',
      'contact.form.message': 'Message',
      'contact.form.submit': 'Send message',
      'contact.form.sending': 'Sending…',
      'contact.form.required': 'This field is required.',
      'contact.form.nameShort': 'Enter your name (at least 2 characters).',
      'contact.form.emailInvalid': 'Enter a valid email address.',
      'contact.form.subjectShort': 'Enter a subject of at least 3 characters.',
      'contact.form.messageShort': 'Write a message of at least 10 characters.',
      'contact.form.invalid': 'Check the marked fields before sending.',
      'contact.form.success': 'Your message was sent. Thank you!',
      'contact.form.error': 'Sending failed. Try again or use the direct email.',
      'contact.form.mailtoNote': 'This form opens your email app with the message filled in.',
      'contact.form.mailtoStatus': 'We opened your email app. Send the message from there.',

      'footer.tagline': 'Personal portfolio · Artificial intelligence & app development',
      'footer.nav.aria': 'Quick links',
      'footer.top': 'Back to top',
      'footer.rights': 'All rights reserved to Mr. Safa Mohammed.'
    }
  };

  /* ---------- Helpers ---------- */
  function normalize(lang) {
    return SUPPORTED.indexOf(lang) !== -1 ? lang : DEFAULT_LANG;
  }

  function getSavedLang() {
    try {
      var stored = localStorage.getItem(STORAGE_KEY);
      if (SUPPORTED.indexOf(stored) !== -1) return stored;
    } catch (e) { /* ignore */ }
    return DEFAULT_LANG;
  }

  function saveLang(lang) {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* ignore */ }
  }

  function t(key, lang) {
    var dict = translations[normalize(lang || getLanguage())];
    return Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : key;
  }

  var currentLang = DEFAULT_LANG;

  function getLanguage() { return currentLang; }

  function setMeta(attr, name, value) {
    var el = document.querySelector('meta[' + attr + '="' + name + '"]');
    if (el && value) el.setAttribute('content', value);
  }

  /* ---------- Core: apply a language ---------- */
  function applyLanguage(lang, options) {
    options = options || {};
    lang = normalize(lang);
    currentLang = lang;

    var dict = translations[lang];
    var isRTL = lang === 'ar';

    /* 1. Document level: dir, lang, font token */
    var root = document.documentElement;
    root.setAttribute('lang', lang);
    root.setAttribute('dir', isRTL ? 'rtl' : 'ltr');
    root.setAttribute('data-lang', lang);

    /* 2. Text nodes */
    var i18nNodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < i18nNodes.length; i++) {
      var el = i18nNodes[i];
      var key = el.getAttribute('data-i18n');
      if (Object.prototype.hasOwnProperty.call(dict, key)) {
        el.textContent = dict[key];
      }
    }

    /* 3. Attribute translations */
    var attrs = [
      ['data-i18n-aria', 'aria-label'],
      ['data-i18n-alt', 'alt'],
      ['data-i18n-title', 'title'],
      ['data-i18n-placeholder', 'placeholder']
    ];
    attrs.forEach(function (pair) {
      var nodes = document.querySelectorAll('[' + pair[0] + ']');
      for (var j = 0; j < nodes.length; j++) {
        var node = nodes[j];
        var k = node.getAttribute(pair[0]);
        if (Object.prototype.hasOwnProperty.call(dict, k)) {
          node.setAttribute(pair[1], dict[k]);
        }
      }
    });

    /* 4. Language toggle label */
    var labels = document.querySelectorAll('[data-lang-label]');
    for (var m = 0; m < labels.length; m++) {
      labels[m].textContent = dict['lang.label'];
    }

    /* 5. Page metadata */
    if (dict['meta.title']) document.title = dict['meta.title'];
    if (dict['meta.description']) {
      setMeta('name', 'description', dict['meta.description']);
    }
    setMeta('property', 'og:title', dict['meta.title']);
    setMeta('property', 'og:description', dict['meta.description']);
    setMeta('property', 'og:locale', isRTL ? 'ar_AR' : 'en_US');
    setMeta('name', 'twitter:title', dict['meta.title']);
    setMeta('name', 'twitter:description', dict['meta.description']);

    /* 6. Persist + notify */
    if (options.persist !== false) saveLang(lang);

    /* Dispatched on document with bubbling so both document- and
       window-level listeners receive it. */
    document.dispatchEvent(new CustomEvent('languagechange', {
      bubbles: true,
      detail: { lang: lang, dir: isRTL ? 'rtl' : 'ltr', messages: dict }
    }));
  }

  function toggleLanguage() {
    applyLanguage(currentLang === 'ar' ? 'en' : 'ar');
    return currentLang;
  }

  /* ---------- Boot ---------- */
  function init() {
    applyLanguage(getSavedLang(), { persist: false });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }

  /* ---------- Public API ---------- */
  global.I18N = {
    init: init,
    applyLanguage: applyLanguage,
    setLanguage: function (lang) { applyLanguage(lang); },
    toggleLanguage: toggleLanguage,
    getLanguage: getLanguage,
    getDirection: function () { return currentLang === 'ar' ? 'rtl' : 'ltr'; },
    t: t,
    translations: translations,
    supported: SUPPORTED.slice(),
    storageKey: STORAGE_KEY
  };

})(window);
