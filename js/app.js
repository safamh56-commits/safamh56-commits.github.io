/* =========================================================
   app.js — UI behaviour
   Navbar · mobile menu · scroll spy · reveals · data hydration
   Vanilla ES5+/ES2015, no dependencies.
   ========================================================= */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var core = window.PortfolioCore || {};

  /* =======================================================
     1. Header shadow on scroll
     ======================================================= */
  var header = doc.getElementById('siteHeader');
  var ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      var scrolled = window.scrollY > 8;
      if (header) header.classList.toggle('is-scrolled', scrolled);

      /* At the very bottom the short last section may never enter the spy band */
      if (sections && sections.length) {
        var atBottom = window.innerHeight + window.scrollY >=
          (doc.documentElement.scrollHeight - 4);
        if (atBottom) setActive(sections[sections.length - 1].id);
      }

      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* =======================================================
     2. Mobile menu
     ======================================================= */
  var menuToggle = doc.getElementById('menuToggle');
  var nav = doc.getElementById('primaryNav');

  function setMenu(open) {
    if (!nav || !menuToggle) return;
    nav.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');

    var key = open ? 'nav.menuClose' : 'nav.menuOpen';
    menuToggle.setAttribute('data-i18n-aria', key);
    if (window.I18N) menuToggle.setAttribute('aria-label', window.I18N.t(key, window.I18N.getLanguage()));
  }

  function closeMenu(returnFocus) {
    if (!nav || !nav.classList.contains('is-open')) return;
    setMenu(false);
    if (returnFocus && menuToggle) menuToggle.focus();
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', function () {
      setMenu(!nav.classList.contains('is-open'));
    });

    /* Close after choosing a destination */
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeMenu(false);
    });

    /* Close on outside click */
    doc.addEventListener('click', function (event) {
      if (!nav.classList.contains('is-open')) return;
      if (nav.contains(event.target) || menuToggle.contains(event.target)) return;
      closeMenu(false);
    });

    /* Close on Escape */
    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' || event.key === 'Esc') closeMenu(true);
    });

    /* Reset state when leaving mobile layout */
    var mq = window.matchMedia('(min-width: 901px)');
    var onChange = function (e) {
      if (e.matches) {
        nav.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }

  /* =======================================================
     3. Language toggle
     ======================================================= */
  var langToggle = doc.getElementById('langToggle');
  if (langToggle && window.I18N) {
    langToggle.addEventListener('click', function () {
      window.I18N.toggleLanguage();
      closeMenu(false);
    });
  }

  /* =======================================================
     4. Active link (scroll spy)
     ======================================================= */
  var navLinks = Array.prototype.slice.call(doc.querySelectorAll('.nav__link'));
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute('href');
      return id && id.charAt(0) === '#' ? doc.querySelector(id) : null;
    })
    .filter(Boolean);

  function setActive(id) {
    navLinks.forEach(function (link) {
      var isActive = link.getAttribute('href') === '#' + id;
      link.classList.toggle('is-active', isActive);
      if (isActive) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  if ('IntersectionObserver' in window && sections.length) {
    var visible = new Map();

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) visible.set(entry.target.id, entry.intersectionRatio);
        else visible.delete(entry.target.id);
      });

      var currentId = null;
      sections.forEach(function (section) {
        if (currentId === null && visible.has(section.id)) currentId = section.id;
      });
      if (currentId) setActive(currentId);
    }, {
      rootMargin: '-45% 0px -45% 0px',
      threshold: [0, 0.25, 0.5, 1]
    });

    sections.forEach(function (section) { spy.observe(section); });
  }

  /* =======================================================
     5. Reveal on scroll
     ======================================================= */
  var revealItems = doc.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });

    Array.prototype.forEach.call(revealItems, function (item) {
      revealObserver.observe(item);
    });
  } else {
    Array.prototype.forEach.call(revealItems, function (item) {
      item.classList.add('is-visible');
    });
  }

  /* =======================================================
     6. Hydrate from data/profile.json (graceful fallback)
     ======================================================= */

  /* Offline / file:// fallback. Mirrors data/profile.json — keep in sync. */
  var PROFILE_FALLBACK = {
    "name": {
      "ar": "الأستاذ صفاء محمد",
      "en": "Mr. Safa Mohammed"
    },
    "email": "mr.safa.edu@gmail.com",
    "formspree_endpoint": "",
    "location": {
      "ar": "العراق — بابل / بغداد",
      "en": "Iraq — Babil / Baghdad"
    },
    "availability": {
      "ar": "متاح للتعاون وتبادل الخبرات",
      "en": "Open to collaboration and knowledge exchange"
    },
    "avatar": "assets/images/avatar.jpg",
    "stats": [
      {
        "id": "years",
        "value": "4"
      },
      {
        "id": "apps",
        "value": "5"
      },
      {
        "id": "awards",
        "value": "2"
      },
      {
        "id": "workshops",
        "value": "5"
      }
    ],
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
  };

  var profileState = { data: null };
  var contactEndpoint = '';

  function localized(value) {
    if (!value) return '';
    if (typeof value === 'string') return value;
    return value[appLang()] || value.ar || value.en || '';
  }

  function applyProfileTexts() {
    var profile = profileState.data;
    if (!profile) return;

    var name = localized(profile.name);
    if (name) {
      Array.prototype.forEach.call(doc.querySelectorAll('[data-profile-name]'), function (node) {
        node.textContent = name;
      });
    }

    var location = localized(profile.location);
    if (location) {
      Array.prototype.forEach.call(doc.querySelectorAll('[data-profile-location]'), function (node) {
        node.textContent = location;
      });
    }

    var availability = localized(profile.availability);
    if (availability) {
      Array.prototype.forEach.call(doc.querySelectorAll('[data-profile-availability]'), function (node) {
        node.textContent = availability;
      });
    }
  }

  function applyProfile(profile) {
    if (!profile) return;
    profileState.data = profile;

    var stats = Array.isArray(profile.stats) ? profile.stats : [];
    stats.forEach(function (stat) {
      if (!stat || !stat.id) return;
      var node = doc.querySelector('[data-profile-stat="' + stat.id + '"]');
      if (node && stat.value !== undefined && stat.value !== null) {
        node.textContent = String(stat.value);
      }
    });

    if (profile.email) {
      var emailLinks = doc.querySelectorAll('[data-email-link]');
      Array.prototype.forEach.call(emailLinks, function (link) {
        link.setAttribute('href', 'mailto:' + profile.email);
      });
      var emailNodes = doc.querySelectorAll('[data-profile-email]');
      Array.prototype.forEach.call(emailNodes, function (node) {
        node.textContent = profile.email;
      });
    }

    var avatar = doc.querySelector('.portrait img');
    if (avatar && profile.avatar) avatar.setAttribute('src', profile.avatar);

    applyProfileTexts();
    renderProfileLinks(profile);
    setContactEndpoint(profile.formspree_endpoint);
  }

  /* Skip the fetch on file:// so the browser does not log a CORS error.
     The fallback runs at the end of this file, after the contact helpers exist. */
  var profileUseFallback = true;

  if (window.fetch && window.location.protocol !== 'file:') {
    profileUseFallback = false;
    fetch('data/profile.json', { cache: 'no-cache' })
      .then(function (response) {
        if (!response.ok) throw new Error('profile.json ' + response.status);
        return response.json();
      })
      .then(applyProfile)
      .catch(function () {
        applyProfile(PROFILE_FALLBACK);
      });
  }

  /* =======================================================
     7. Footer year
     ======================================================= */
  var yearNodes = doc.querySelectorAll('[data-year]');
  Array.prototype.forEach.call(yearNodes, function (node) {
    node.textContent = String(new Date().getFullYear());
  });

  /* =======================================================
     8. Apps: data, filtering, GitHub stats, details modal
     ======================================================= */

  /* Offline / file:// fallback. Mirrors data/apps.json — keep in sync. */
  var APPS_FALLBACK = [
    {
      "id": "teacher-bag",
      "title_ar": "حقيبة المعلم",
      "title_en": "Teacher Bag",
      "description_ar": "تطبيق عربي متكامل صُمم ليكون رفيق المعلم اليومي في تنظيم عمله التربوي والإداري، ويجمع في مكان واحد أدوات عملية يحتاجها المعلم بشكل متكرر: إعداد الجداول المدرسية، وإنتاج شهادات التقدير، وكتابة الخطابات الرسمية، وتنظيم المستندات والملفات التعليمية. طوّره صفاء محمد ضمن فريق صُنّاع اعتباراً من عام 2026، بواجهة عربية أصيلة تعتمد مبدأ «العربية أولاً» في التصميم والتجربة.",
      "description_en": "An integrated Arabic app designed to be the teacher’s daily companion for organising educational and administrative work. It brings repeated teacher tasks together in one place: school timetables, certificates of appreciation, official letters, and teaching documents and files. Developed by Safa Mohammed with the Sunna‘ (Maker) team from 2026, with an authentic Arabic interface built on an “Arabic first” principle.",
      "version": "1.1.3",
      "category_key": "educational",
      "category_ar": "أدوات تعليمية",
      "category_en": "Educational",
      "icon": "assets/images/apps/teacher-bag-icon.jpg",
      "screenshots": ["assets/images/apps/teacher-bag-1.jpg", "assets/images/apps/teacher-bag-2.jpg"],
      "github_repo": "",
      "download_url": "",
      "file_size": "",
      "install_steps_ar": [
        "لم يُضف رابط التحميل بعد. تواصل معي عبر البريد الإلكتروني للحصول على نسخة من التطبيق."
      ],
      "install_steps_en": [
        "The download link is not available yet. Contact me by email to get a copy of the app."
      ],
      "is_demo": false,
      "downloads_fallback": null
    },
    {
      "id": "office-bag",
      "title_ar": "الحقيبة المكتبية",
      "title_en": "Office Bag",
      "description_ar": "الحقيبة المكتبية تطبيق عربي متكامل يجمع الأدوات المكتبية اليومية في مكان واحد، طوّره صفاء محمد ضمن فريق صُنّاع عام 2026، ليكون رفيقاً عملياً في تنظيم العمل المكتبي وإنتاج المستندات، بواجهة عربية أصيلة تدعم الاتجاه من اليمين إلى اليسار. يشمل تنظيم المستندات والصور، وتجهيز واستنساخ المستمسكات والوثائق الرسمية.",
      "description_en": "Office Bag is an integrated Arabic app that brings everyday office tools together in one place. Developed by Safa Mohammed with the Sunna‘ (Maker) team in 2026, it is a practical companion for organising office work and producing documents, with an authentic Arabic interface that supports right-to-left layout. It includes organising documents and images, and preparing and copying official documents and IDs.",
      "version": "",
      "category_key": "desktop",
      "category_ar": "برامج مكتبية",
      "category_en": "Desktop",
      "icon": "assets/images/apps/office-bag-icon.jpg",
      "screenshots": ["assets/images/apps/office-bag-1.jpg", "assets/images/apps/office-bag-2.jpg"],
      "github_repo": "",
      "download_url": "",
      "file_size": "",
      "install_steps_ar": [
        "لم يُضف رابط التحميل بعد. تواصل معي عبر البريد الإلكتروني للحصول على نسخة من التطبيق."
      ],
      "install_steps_en": [
        "The download link is not available yet. Contact me by email to get a copy of the app."
      ],
      "is_demo": false,
      "downloads_fallback": null
    },
    {
      "id": "anki-accounting",
      "title_ar": "أنكي المحاسبي",
      "title_en": "Anki Accounting",
      "description_ar": "نظام محاسبي وإداري محلي بالكامل يعمل دون الحاجة إلى اتصال بالإنترنت (100% Offline)، طوّره صفاء محمد وفريق صُنّاع عام 2026. صُمم خصيصاً لتلبية احتياجات الورش ومحلات الهواتف والصيانة ومراكز الخدمة والأنشطة التجارية التي تدير مخازن وقطع غيار وتفاصيل صيانة، ويشمل: إدارة أوامر الصيانة وأجور العمل، وإدارة المخزون وقطع الغيار، والفواتير والمبيعات السريعة، وحسابات العملاء والموردين، والتقارير المالية والأرباح.",
      "description_en": "A fully local accounting and management system that works completely offline (100% Offline), developed by Safa Mohammed and the Sunna‘ (Maker) team in 2026. It is designed for workshops, phone and repair shops, service centres and businesses that manage stock, spare parts and repair details. It includes repair orders and labour costs, inventory and spare-parts management, fast invoicing and sales, customer and supplier accounts, and financial and profit reports.",
      "version": "",
      "category_key": "utilities",
      "category_ar": "أدوات مساعدة",
      "category_en": "Utilities",
      "icon": "assets/images/apps/anki-icon.jpg",
      "screenshots": ["assets/images/apps/anki-1.jpg"],
      "github_repo": "",
      "download_url": "",
      "file_size": "",
      "install_steps_ar": [
        "لم يُضف رابط التحميل بعد. تواصل معي عبر البريد الإلكتروني للحصول على نسخة من التطبيق."
      ],
      "install_steps_en": [
        "The download link is not available yet. Contact me by email to get a copy of the app."
      ],
      "is_demo": false,
      "downloads_fallback": null
    },
    {
      "id": "iraqi-smart-university",
      "title_ar": "الجامعة العراقية الذكية",
      "title_en": "Iraqi Smart University",
      "description_ar": "منصة أكاديمية متكاملة للطلبة العراقيين، طوّرها صفاء محمد لتكون مرجعاً ذكياً لإدارة وتحليل الدرجات الجامعية باستخدام الذكاء الاصطناعي المتقدم، وفق جميع الأنظمة الدراسية المعتمدة في الجامعات العراقية. تشمل حساب المعدل، وإدارة النتائج، ومساعداً ذكياً يعمل على مدار الساعة، وبأدوات مصممة لدعم الطالب العراقي بجميع مراحله الجامعية.",
      "description_en": "An integrated academic platform for Iraqi students, developed by Safa Mohammed as a smart reference for managing and analysing university grades with advanced artificial intelligence, following all study systems approved in Iraqi universities. It includes GPA calculation, results management, and a smart assistant available around the clock, with tools designed to support Iraqi students at every university stage.",
      "version": "",
      "category_key": "educational",
      "category_ar": "أدوات تعليمية",
      "category_en": "Educational",
      "icon": "assets/images/apps/iraqi-icon.jpg",
      "screenshots": ["assets/images/apps/iraqi-1.jpg"],
      "github_repo": "",
      "download_url": "",
      "file_size": "",
      "install_steps_ar": [
        "لم يُضف رابط التحميل بعد. تواصل معي عبر البريد الإلكتروني للحصول على نسخة من التطبيق."
      ],
      "install_steps_en": [
        "The download link is not available yet. Contact me by email to get a copy of the app."
      ],
      "is_demo": false,
      "downloads_fallback": null
    }
  ];

  var appsGrid = doc.getElementById('appsGrid');
  var appsEmpty = doc.getElementById('appsEmpty');
  var appsStatus = doc.getElementById('appsStatus');
  var cardTemplate = doc.getElementById('appCardTemplate');
  var filterBar = doc.querySelector('#apps .filter-tabs');
  var modal = doc.getElementById('appModal');

  var appsState = {
    items: [],
    categoriesRaw: [],
    categoryFilter: null,
    dynamic: false,
    filter: 'all',
    stats: {},
    nodes: {},
    ready: false,
    openApp: null
  };

  var GH_CACHE_KEY = 'portfolio.gh.downloads.v1';
  var GH_CACHE_TTL = 60 * 60 * 1000;
  var lastFocused = null;

  function appLang() {
    return (window.I18N && window.I18N.getLanguage()) || 'ar';
  }

  function tr(key) {
    return window.I18N ? window.I18N.t(key) : key;
  }

  function pickLocalized(raw, base) {
    var lang = appLang();
    return raw[base + '_' + lang] || raw[base + '_ar'] || raw[base + '_en'] || '';
  }

  function formatNumber(value) {
    try { return new Intl.NumberFormat('en-US').format(value); }
    catch (e) { return String(value); }
  }

  /* =======================================================
     Shared public helpers: categories, image metrics, links
     ======================================================= */

  function applyMediaMetrics(frame, img) {
    if (core.applyImageMetrics) return core.applyImageMetrics(frame, img);
    return null;
  }

  function categoryLabel(cat) {
    if (!cat) return '';
    if (core.categoryName) return core.categoryName(cat, appLang());
    return (appLang() === 'en' ? (cat.name_en || cat.name_ar) : (cat.name_ar || cat.name_en)) || '';
  }

  function categoryNote(cat) {
    if (!cat) return '';
    if (core.categoryDescription) return core.categoryDescription(cat, appLang());
    return (appLang() === 'en' ? (cat.description_en || cat.description_ar) : (cat.description_ar || cat.description_en)) || '';
  }

  var CATEGORY_ICON_SVGS = {
    folder: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path></svg>',
    tag: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13 13 20l-9-9V4h7z"></path><circle cx="7.5" cy="7.5" r="1.2" fill="currentColor" stroke="none"></circle></svg>',
    star: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"></path></svg>',
    book: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"></path><path d="M4 19a2 2 0 0 1 2-2h13"></path></svg>',
    graduation: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4 2 9l10 5 10-5-10-5Z"></path><path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5"></path></svg>',
    code: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"></path></svg>',
    briefcase: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"></rect><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 12h18"></path></svg>',
    award: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="9" r="5.5"></circle><path d="m8.5 13.5-1.5 7 5-2.5 5 2.5-1.5-7"></path></svg>',
    certificate: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2"></rect><path d="M7 8h7M7 11h5M16 14v6l2-1.5 2 1.5v-6"></path></svg>',
    layers: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5z"></path><path d="m3 13 9 5 9-5"></path></svg>',
    tool: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 6.5a4 4 0 0 0-5.2 5.2L4 17l3 3 5.3-5.3a4 4 0 0 0 5.2-5.2l-2.4 2.4-2.5-2.5z"></path></svg>',
    sparkles: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6zM18.5 14l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"></path></svg>',
    heart: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.5A3.9 3.9 0 0 1 12 7.7a3.9 3.9 0 0 1 7 2.8C19 15.6 12 20 12 20Z"></path></svg>',
    file: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"></path><path d="M14 3v4h4M9 12h6M9 16h6"></path></svg>',
    image: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"></rect><circle cx="8.5" cy="9.5" r="1.5"></circle><path d="m4 18 5-5 4 4 3-3 4 4"></path></svg>',
    globe: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"></path></svg>',
    link: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1.5 1.5"></path><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1.5-1.5"></path></svg>'
  };

  var CATEGORY_ICON_ALIASES = {
    website: 'globe', site: 'globe', web: 'globe', network: 'globe',
    github: 'code', git: 'code', development: 'code', developer: 'code',
    school: 'graduation', education: 'graduation', educational: 'graduation', university: 'graduation', academic: 'graduation', course: 'book', courses: 'book', workshop: 'book', workshops: 'book', blog: 'file', posts: 'file', post: 'file', article: 'file', document: 'file',
    shield: 'award', medal: 'award', trophy: 'award', awards: 'award', achievements: 'award', achievement: 'award', certificate: 'certificate', certificates: 'certificate',
    apps: 'layers', app: 'layers', applications: 'layers', utilities: 'tool', desktop: 'briefcase', office: 'briefcase', business: 'briefcase', work: 'briefcase',
    art: 'sparkles', design: 'sparkles', ai: 'sparkles', ai_tools: 'sparkles', social: 'heart', external: 'link', custom: 'link', url: 'link'
  };

  function categoryIconSvg(name) {
    var key = String(name || '').trim().toLowerCase();
    var resolved = CATEGORY_ICON_SVGS[key] ? key : CATEGORY_ICON_ALIASES[key];
    return CATEGORY_ICON_SVGS[resolved] || CATEGORY_ICON_SVGS.folder;
  }

  function buildCategoryTab(attrName, tab, activeKey, onPick) {
    var button = doc.createElement('button');
    button.type = 'button';
    button.className = 'filter-tab';
    button.setAttribute(attrName, tab.key);
    button.setAttribute('aria-pressed', tab.key === activeKey ? 'true' : 'false');

    var cat = tab.category || null;
    if (cat) {
      var note = categoryNote(cat);
      if (note) button.setAttribute('title', note);
      if (cat.image) {
        var img = doc.createElement('img');
        img.className = 'filter-tab__icon filter-tab__icon--image';
        img.src = cat.image;
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        button.appendChild(img);
      } else if (cat.icon) {
        var iconWrap = doc.createElement('span');
        iconWrap.className = 'filter-tab__icon';
        iconWrap.innerHTML = categoryIconSvg(cat.icon);
        button.appendChild(iconWrap);
      }
    } else if (tab.kind === 'uncategorized') {
      var uncat = doc.createElement('span');
      uncat.className = 'filter-tab__icon';
      uncat.innerHTML = categoryIconSvg('folder');
      button.appendChild(uncat);
    }

    var label = doc.createElement('span');
    label.textContent = tab.label;
    button.appendChild(label);

    if (typeof tab.count === 'number') {
      var count = doc.createElement('span');
      count.className = 'filter-tab__count';
      count.textContent = String(tab.count);
      button.appendChild(count);
    }

    button.addEventListener('click', function () { onPick(tab.key); });
    return button;
  }

  function renderCategoryTabs(bar, attrName, tabs, activeKey, onPick, ariaLabel) {
    if (!bar) return;
    if (ariaLabel) bar.setAttribute('aria-label', ariaLabel);
    bar.innerHTML = '';
    tabs.forEach(function (tab) {
      bar.appendChild(buildCategoryTab(attrName, tab, activeKey, onPick));
    });
  }

  function syncTabPressed(bar, attrName, activeKey) {
    if (!bar) return;
    Array.prototype.forEach.call(bar.querySelectorAll('[' + attrName + ']'), function (tab) {
      tab.setAttribute('aria-pressed', tab.getAttribute(attrName) === activeKey ? 'true' : 'false');
    });
  }

  function resolveAppReleases(raw) {
    if (core.resolveReleases) return core.resolveReleases(raw);
    return {
      version: raw.version || '',
      download_url: raw.download_url || '',
      older: [],
      has_versions: false
    };
  }

  /** Visible dynamic category assigned to an app (null when uncategorised/hidden/legacy). */
  function appCategoryFor(app) {
    if (!appsState.dynamic || !appsState.categoryFilter) return null;
    if (core.categoryForItem) return core.categoryForItem(app, appsState.categoryFilter.map);
    var live = app.category_id ? appsState.categoryFilter.map[app.category_id] : null;
    return live && !live.hidden ? live : null;
  }

  function normalizeApp(raw) {
    if (!raw || !raw.id) return null;
    var releases = resolveAppReleases(raw);

    var app = {
      id: String(raw.id),
      version: releases.version,
      download_url: releases.download_url,
      older: releases.older,
      has_versions: releases.has_versions,
      file_size: raw.file_size || '',
      category_key: raw.category_key || 'utilities',
      category_id: String(raw.category_id || '').trim().toLowerCase(),
      icon: raw.icon || 'assets/images/apps/teacher-bag-icon.jpg',
      screenshots: Array.isArray(raw.screenshots) ? raw.screenshots.filter(Boolean) : [],
      github_repo: raw.github_repo || '',
      is_demo: raw.is_demo === true,
      downloads_fallback: typeof raw.downloads_fallback === 'number' ? raw.downloads_fallback : null,
      title: function () { return pickLocalized(raw, 'title'); },
      description: function () { return pickLocalized(raw, 'description'); },
      category: function () {
        if (appsState.dynamic) {
          var cat = appCategoryFor(app);
          return cat ? categoryLabel(cat) : tr('category.uncategorized');
        }
        return pickLocalized(raw, 'category') || tr('apps.filter.' + (raw.category_key || 'utilities'));
      },
      steps: function () {
        var steps = raw['install_steps_' + appLang()] || raw.install_steps_ar || raw.install_steps_en;
        return Array.isArray(steps) ? steps : [];
      }
    };
    return app;
  }

  function setText(node, value) {
    if (node) node.textContent = value;
  }

  /* ---------- Badges & status ---------- */
  function applyDownloadBadge(app) {
    var badge = appsState.nodes[app.id];
    if (!badge) return;

    var count = appsState.stats[app.id];
    if (typeof count === 'number' && count > 0) {
      badge.hidden = false;
      setText(badge.querySelector('.app-downloads__value'), formatNumber(count));
      setText(badge.querySelector('.app-downloads__label'), tr('apps.downloads'));
    } else {
      badge.hidden = true;
    }
  }

  function updateAppsStatus(count) {
    if (appsStatus) appsStatus.textContent = tr('apps.status') + formatNumber(count);
  }

  /** Rebuild the apps filter tabs: dynamic categories when the doc defines them,
      otherwise the static legacy category tabs stay in place. */
  function renderAppTabs() {
    if (!filterBar) return;

    if (appsState.dynamic && appsState.categoryFilter) {
      renderCategoryTabs(
        filterBar,
        'data-filter',
        appsState.categoryFilter.tabs,
        appsState.filter,
        setFilter,
        tr('apps.categories.aria')
      );
      return;
    }

    Array.prototype.forEach.call(filterBar.querySelectorAll('[data-filter]'), function (tab) {
      if (tab.__portfolioTabBound) return;
      tab.__portfolioTabBound = true;
      tab.addEventListener('click', function () {
        setFilter(tab.getAttribute('data-filter'));
      });
    });
    syncTabPressed(filterBar, 'data-filter', appsState.filter);
  }

  function updateFilterCounts() {
    if (appsState.dynamic) return;
    var counts = { all: appsState.items.length };
    appsState.items.forEach(function (app) {
      counts[app.category_key] = (counts[app.category_key] || 0) + 1;
    });

    Array.prototype.forEach.call(doc.querySelectorAll('#apps [data-count-for]'), function (node) {
      var key = node.getAttribute('data-count-for');
      node.textContent = String(counts[key] || 0);
    });
  }

  function appMatchesFilter(app, key) {
    if (!key || key === 'all') return true;
    if (appsState.dynamic && appsState.categoryFilter) {
      return core.itemMatchesCategory ? core.itemMatchesCategory(app, key, appsState.categoryFilter) : true;
    }
    return app.category_key === key;
  }

  function filterKeyExists(key) {
    if (!appsState.dynamic || !appsState.categoryFilter) return true;
    return appsState.categoryFilter.tabs.some(function (tab) { return tab.key === key; });
  }

  /* ---------- Rendering ---------- */
  function renderApps() {
    if (!appsGrid || !cardTemplate || !cardTemplate.content) return;

    var items = appsState.items.filter(function (app) {
      return appMatchesFilter(app, appsState.filter);
    });

    appsGrid.innerHTML = '';
    appsState.nodes = {};

    items.forEach(function (app) {
      var card = cardTemplate.content.firstElementChild.cloneNode(true);
      card.setAttribute('data-app-id', app.id);

      var icon = card.querySelector('.app-card__icon img');
      if (icon) icon.src = app.icon;

      setText(card.querySelector('.app-card__category'), app.category());
      setText(card.querySelector('.app-card__title'), app.title());
      setText(card.querySelector('.app-card__desc'), app.description());
      setText(card.querySelector('.app-card__size-value'), app.file_size || tr('apps.notAvailable'));

      var versionChip = card.querySelector('.app-card__version');
      if (versionChip) {
        if (app.version) setText(versionChip, app.version);
        else versionChip.hidden = true;
      }

      var download = card.querySelector('.app-card__download');
      if (download) {
        setText(card.querySelector('.app-card__download-label'), tr('apps.download'));
        if (app.download_url) download.href = app.download_url;
        else {
          download.setAttribute('aria-disabled', 'true');
          download.hidden = true;
        }
      }

      var versionsBtn = card.querySelector('.app-card__versions');
      if (versionsBtn) {
        if (app.has_versions) {
          versionsBtn.hidden = false;
          setText(card.querySelector('.app-card__versions-label'), tr('apps.versions.button'));
          var vCount = card.querySelector('.app-card__versions-count');
          if (vCount) vCount.textContent = String(app.older.length);
          versionsBtn.setAttribute('aria-label', tr('apps.versions.button') + ': ' + app.title());
          versionsBtn.addEventListener('click', function () {
            openAppModal(app, versionsBtn, { focusVersions: true });
          });
        } else {
          versionsBtn.hidden = true;
        }
      }

      var details = card.querySelector('.app-card__details');
      setText(card.querySelector('.app-card__details-label'), tr('apps.details'));
      if (details) {
        details.addEventListener('click', function () {
          openAppModal(app, details);
        });
      }

      appsState.nodes[app.id] = card.querySelector('.app-downloads');
      appsGrid.appendChild(card);
      applyDownloadBadge(app);
    });

    if (appsEmpty) appsEmpty.hidden = items.length > 0;
    updateAppsStatus(items.length);
  }

  function setFilter(key) {
    if (!filterKeyExists(key)) key = 'all';
    appsState.filter = key;
    if (filterBar) {
      if (appsState.dynamic && appsState.categoryFilter) {
        renderCategoryTabs(
          filterBar,
          'data-filter',
          appsState.categoryFilter.tabs,
          appsState.filter,
          setFilter,
          tr('apps.categories.aria')
        );
      } else {
        syncTabPressed(filterBar, 'data-filter', key);
      }
    }
    renderApps();
  }

  /* ---------- GitHub release downloads ---------- */
  function readStatsCache(repo) {
    try {
      var store = JSON.parse(sessionStorage.getItem(GH_CACHE_KEY) || '{}');
      var entry = store[repo];
      if (!entry || typeof entry.t !== 'number') return undefined;
      if (Date.now() - entry.t > GH_CACHE_TTL) return undefined;
      return entry.n;
    } catch (e) {
      return undefined;
    }
  }

  function writeStatsCache(repo, count) {
    try {
      var store = JSON.parse(sessionStorage.getItem(GH_CACHE_KEY) || '{}');
      store[repo] = { t: Date.now(), n: (typeof count === 'number' ? count : null) };
      sessionStorage.setItem(GH_CACHE_KEY, JSON.stringify(store));
    } catch (e) { /* storage unavailable — ignore */ }
  }

  /*
   * Sums asset downloads of the latest GitHub release.
   * Resolves with a number, or null for missing/private/demo repos.
   * Never rejects, so failures stay quiet in the console.
   */
  function fetchReleaseDownloads(repo) {
    return new Promise(function (resolve) {
      if (!window.fetch || !repo || !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) {
        resolve(null);
        return;
      }

      var options = { headers: { Accept: 'application/vnd.github+json' } };
      var controller = null;
      var timer = null;

      if (typeof AbortController !== 'undefined') {
        controller = new AbortController();
        options.signal = controller.signal;
        timer = window.setTimeout(function () { controller.abort(); }, 7000);
      }

      window.fetch('https://api.github.com/repos/' + repo + '/releases/latest', options)
        .then(function (response) {
          if (!response.ok) return null;
          return response.json();
        })
        .then(function (release) {
          if (!release || !Array.isArray(release.assets)) return null;
          var total = release.assets.reduce(function (sum, asset) {
            return sum + (Number(asset && asset.download_count) || 0);
          }, 0);
          return total > 0 ? total : null;
        })
        .catch(function () { return null; })
        .then(function (total) {
          if (timer) window.clearTimeout(timer);
          resolve(total);
        });
    });
  }

  function loadDownloadStats() {
    appsState.items.forEach(function (app) {
      if (!app.github_repo) return;

      /* Demo entries never hit the API, so placeholder repos cannot 404. */
      if (app.is_demo) {
        if (app.downloads_fallback !== null) appsState.stats[app.id] = app.downloads_fallback;
        applyDownloadBadge(app);
        return;
      }

      var cached = readStatsCache(app.github_repo);
      if (cached !== undefined) {
        appsState.stats[app.id] = cached;
        applyDownloadBadge(app);
        return;
      }

      fetchReleaseDownloads(app.github_repo).then(function (total) {
        appsState.stats[app.id] = total;
        writeStatsCache(app.github_repo, total);
        applyDownloadBadge(app);
        updateModalDownloads(app);
      });
    });
  }

  /* ---------- Modal ---------- */
  function updateModalDownloads(app) {
    var node = doc.getElementById('modalDownloadsFact');
    if (!node) return;

    var count = appsState.stats[app.id];
    node.textContent = (typeof count === 'number' && count > 0)
      ? formatNumber(count) + ' ' + tr('apps.downloads')
      : tr('apps.notAvailable');
  }

  /* ---------- Screenshot gallery (dimension-aware preview + lightbox) ---------- */
  var GALLERY_MAX_ZOOM = 8;
  var GALLERY_ZOOM_STEP = 1.35;

  var galleryState = {
    appId: null,
    app: null,
    shots: [],
    index: 0,
    lightbox: false,
    zoom: 1,
    fit: 1,
    naturalW: 0,
    naturalH: 0,
    loaded: false,
    error: false,
    state: 'idle',
    requestId: 0,
    retryToken: 0,
    pointers: {},
    drag: null,
    pinch: null,
    lastTap: 0,
    lastZoomTap: 0,
    savedScroll: 0
  };

  function galleryNodes() {
    if (!modal) return {};
    return {
      view: doc.getElementById('modalGalleryView'),
      stage: doc.getElementById('modalStage'),
      img: doc.getElementById('modalImage'),
      openBtn: doc.getElementById('modalOpenViewer'),
      statusText: doc.getElementById('modalStatusText'),
      retry: doc.getElementById('modalRetry'),
      thumbs: doc.getElementById('modalThumbs'),
      viewer: doc.getElementById('modalViewer'),
      viewerTitle: doc.getElementById('modalViewerTitle'),
      viewerCounter: doc.getElementById('modalViewerCounter'),
      zoomOut: doc.getElementById('modalZoomOut'),
      zoomIn: doc.getElementById('modalZoomIn'),
      zoomLevel: doc.getElementById('modalZoomLevel'),
      zoomActual: doc.getElementById('modalZoomActual'),
      zoomFit: doc.getElementById('modalZoomFit'),
      viewerClose: doc.getElementById('modalViewerClose'),
      prev: doc.getElementById('modalPrev'),
      next: doc.getElementById('modalNext')
    };
  }

  function galleryAlt(index) {
    var title = galleryState.app ? galleryState.app.title() : '';
    return title + ' — ' + tr('apps.modal.screenshot') + ' ' + (index + 1);
  }

  function gallerySetState(state, message) {
    var n = galleryNodes();
    galleryState.state = state;
    if (n.view) n.view.setAttribute('data-state', state);
    if (n.statusText) n.statusText.textContent = message || '';
    if (n.retry) n.retry.hidden = state !== 'error';
    if (galleryState.lightbox && n.stage) {
      /* keep the error overlay/loading state reachable while panning */
      n.stage.setAttribute('data-state', state);
    } else if (n.stage) {
      n.stage.removeAttribute('data-state');
    }
    galleryUpdateControls();
  }

  function galleryFitScale() {
    var n = galleryNodes();
    if (!n.stage || !galleryState.naturalW || !galleryState.naturalH) return 1;
    var sr = n.stage.getBoundingClientRect();
    if (!sr.width || !sr.height) return 1;
    var scale = Math.min(sr.width / galleryState.naturalW, sr.height / galleryState.naturalH);
    if (!isFinite(scale) || scale <= 0) scale = 1;
    return Math.min(scale, 1);
  }

  function galleryUpdateControls() {
    var n = galleryNodes();
    if (!n.zoomLevel) return;
    var fit = galleryState.fit || 1;
    var zoom = galleryState.zoom || 1;
    var scale = fit * zoom;
    var unavailable = galleryState.error || !galleryState.loaded;

    n.zoomLevel.textContent = Math.round(scale * 100) + '%';
    if (n.zoomOut) n.zoomOut.disabled = unavailable || zoom <= 1.001;
    if (n.zoomIn) n.zoomIn.disabled = unavailable || zoom >= GALLERY_MAX_ZOOM - 0.001;
    if (n.zoomActual) {
      n.zoomActual.disabled = unavailable;
      n.zoomActual.setAttribute('aria-pressed', (!unavailable && Math.abs(scale - 1) < 0.012) ? 'true' : 'false');
    }
    if (n.zoomFit) {
      n.zoomFit.disabled = unavailable;
      n.zoomFit.setAttribute('aria-pressed', (!unavailable && Math.abs(zoom - 1) < 0.001) ? 'true' : 'false');
    }
    var multi = galleryState.shots.length > 1;
    if (n.prev) n.prev.hidden = !galleryState.lightbox || !multi;
    if (n.next) n.next.hidden = !galleryState.lightbox || !multi;
    if (n.openBtn) n.openBtn.disabled = unavailable;
  }

  function galleryUpdateViewerText() {
    var n = galleryNodes();
    var app = galleryState.app;
    var total = galleryState.shots.length;
    if (n.viewerTitle) n.viewerTitle.textContent = app ? app.title() : '';
    if (n.viewerCounter) {
      n.viewerCounter.textContent = total
        ? (formatNumber(galleryState.index + 1) + ' / ' + formatNumber(total))
        : '';
    }
    if (n.statusText) {
      if (galleryState.state === 'error') n.statusText.textContent = tr('apps.modal.loadError');
      else if (galleryState.state === 'loading') n.statusText.textContent = tr('apps.modal.loading');
    }
  }

  function gallerySyncThumbs(reveal) {
    var n = galleryNodes();
    if (!n.thumbs) return;
    Array.prototype.forEach.call(n.thumbs.children, function (child, i) {
      var active = i === galleryState.index;
      child.setAttribute('aria-pressed', active ? 'true' : 'false');
      child.setAttribute('aria-label', galleryAlt(i));
    });
    if (reveal !== false) galleryRevealThumb(galleryState.index);
  }

  function galleryRevealThumb(index) {
    var n = galleryNodes();
    if (!n.thumbs) return;
    var btn = n.thumbs.children[index];
    if (!btn) return;
    var strip = n.thumbs;
    var br = btn.getBoundingClientRect();
    var sr = strip.getBoundingClientRect();
    if (!br.width && !br.height) return;
    if (br.left < sr.left) strip.scrollLeft += br.left - sr.left - 8;
    else if (br.right > sr.right) strip.scrollLeft += br.right - sr.right + 8;
  }

  function galleryApplyZoom(nextZoom, anchorX, anchorY) {
    var n = galleryNodes();
    if (!n.img || !n.stage || !galleryState.lightbox) return;
    if (!galleryState.loaded || galleryState.error || !galleryState.naturalW || !galleryState.naturalH) return;

    nextZoom = Math.max(1, Math.min(GALLERY_MAX_ZOOM, nextZoom || 1));
    var fit = galleryState.fit || galleryFitScale();
    if (!fit || !isFinite(fit)) return;

    var sr = n.stage.getBoundingClientRect();
    var ir = n.img.getBoundingClientRect();
    var ax = typeof anchorX === 'number' ? anchorX : sr.width / 2;
    var ay = typeof anchorY === 'number' ? anchorY : sr.height / 2;
    var fx = ir.width > 0 ? (sr.left + n.stage.scrollLeft + ax - ir.left) / ir.width : 0.5;
    var fy = ir.height > 0 ? (sr.top + n.stage.scrollTop + ay - ir.top) / ir.height : 0.5;
    fx = Math.max(0, Math.min(1, fx));
    fy = Math.max(0, Math.min(1, fy));

    galleryState.fit = fit;
    galleryState.zoom = nextZoom;
    var scale = fit * nextZoom;
    n.img.style.width = Math.max(1, Math.floor(galleryState.naturalW * scale)) + 'px';
    n.img.style.height = Math.max(1, Math.floor(galleryState.naturalH * scale)) + 'px';

    /* Keep the point under the anchor stationary when possible. */
    var ir2 = n.img.getBoundingClientRect();
    var sr2 = n.stage.getBoundingClientRect();
    var contentLeft = ir2.left - sr2.left + n.stage.scrollLeft;
    var contentTop = ir2.top - sr2.top + n.stage.scrollTop;
    n.stage.scrollLeft = contentLeft + fx * ir2.width - ax;
    n.stage.scrollTop = contentTop + fy * ir2.height - ay;

    var canPan = (ir2.width > sr2.width + 1) || (ir2.height > sr2.height + 1);
    n.stage.classList.toggle('is-pannable', canPan);
    galleryUpdateControls();
  }

  function galleryResetZoom() {
    var n = galleryNodes();
    if (!n.img || !n.stage) return;
    if (!galleryState.lightbox) {
      galleryState.zoom = 1;
      galleryState.fit = 1;
      n.img.style.width = '';
      n.img.style.height = '';
      galleryUpdateControls();
      return;
    }
    galleryState.fit = galleryFitScale();
    galleryApplyZoom(1);
    n.stage.scrollLeft = 0;
    n.stage.scrollTop = 0;
    n.stage.classList.remove('is-pannable');
    galleryUpdateControls();
  }

  function galleryTapZoom(event) {
    var n = galleryNodes();
    if (!n.stage || !galleryState.lightbox) return;
    var now = Date.now();
    if (now - galleryState.lastZoomTap < 380) return;
    galleryState.lastZoomTap = now;
    if (galleryState.zoom > 1.001) {
      galleryResetZoom();
      return;
    }
    var sr = n.stage.getBoundingClientRect();
    galleryApplyZoom(2, event.clientX - sr.left, event.clientY - sr.top);
  }

  function galleryAfterImageReady() {
    var n = galleryNodes();
    if (!n.img || !n.stage) return;
    if (galleryState.lightbox) {
      galleryState.fit = galleryFitScale();
      galleryApplyZoom(galleryState.zoom || 1);
      if ((galleryState.zoom || 1) <= 1.001) {
        n.stage.scrollLeft = 0;
        n.stage.scrollTop = 0;
        n.stage.classList.remove('is-pannable');
      }
    } else {
      n.img.style.width = '';
      n.img.style.height = '';
      galleryState.zoom = 1;
      galleryState.fit = 1;
    }
    galleryUpdateControls();
  }

  function galleryOnImageLoad() {
    var n = galleryNodes();
    if (!n.img || !n.stage) return;
    if (n.img.getAttribute('data-request') !== String(galleryState.requestId)) return;
    var w = n.img.naturalWidth;
    var h = n.img.naturalHeight;
    if (!w || !h) {
      galleryOnImageError();
      return;
    }
    galleryState.naturalW = w;
    galleryState.naturalH = h;
    galleryState.loaded = true;
    galleryState.error = false;
    galleryState.retryToken = 0;
    n.stage.style.setProperty('--media-ratio', String(w / h));
    var metrics = core.imageMetrics ? core.imageMetrics(w, h) : null;
    if (metrics) {
      n.stage.setAttribute('data-orientation', metrics.orientation);
      n.stage.setAttribute('data-aspect', metrics.aspect_class.replace('is-', ''));
      n.stage.setAttribute('data-ratio', metrics.ratio_text);
      n.stage.classList.remove('is-landscape', 'is-portrait', 'is-square');
      n.stage.classList.add(metrics.aspect_class);
      n.img.setAttribute('data-orientation', metrics.orientation);
      n.img.setAttribute('data-ratio', metrics.ratio_text);
    } else {
      n.stage.setAttribute('data-orientation', w > h ? 'landscape' : (h > w ? 'portrait' : 'square'));
    }
    n.stage.setAttribute('data-natural', w + 'x' + h);
    var activeThumb = n.thumbs && n.thumbs.children[galleryState.index];
    if (activeThumb) activeThumb.classList.remove('is-error');
    gallerySetState('ready', '');
    galleryAfterImageReady();
  }

  function galleryOnImageError() {
    var n = galleryNodes();
    if (!n.img || !n.stage) return;
    if (n.img.getAttribute('data-request') !== String(galleryState.requestId)) return;
    galleryState.loaded = false;
    galleryState.error = true;
    galleryState.naturalW = 0;
    galleryState.naturalH = 0;
    n.img.style.width = '';
    n.img.style.height = '';
    n.stage.style.setProperty('--media-ratio', '1.6');
    n.stage.removeAttribute('data-orientation');
    n.stage.removeAttribute('data-natural');
    n.stage.classList.remove('is-pannable');
    var activeThumb = n.thumbs && n.thumbs.children[galleryState.index];
    if (activeThumb) activeThumb.classList.add('is-error');
    gallerySetState('error', tr('apps.modal.loadError'));
    if (galleryState.lightbox) {
      n.stage.scrollLeft = 0;
      n.stage.scrollTop = 0;
    }
  }

  function galleryShow(index, opts) {
    opts = opts || {};
    var n = galleryNodes();
    var shots = galleryState.shots;
    if (!n.img || !shots.length) return;

    var count = shots.length;
    index = ((index % count) + count) % count;
    galleryState.index = index;
    gallerySyncThumbs();

    var src = shots[index];
    var prevSrc = n.img.getAttribute('data-shot-src');

    /* Same image (e.g. a language switch while open): keep pixels and zoom. */
    if (!opts.force && prevSrc === src && galleryState.loaded && !galleryState.error) {
      galleryUpdateViewerText();
      n.img.alt = galleryAlt(index);
      galleryAfterImageReady();
      return;
    }

    if (!opts.keepZoom) {
      galleryState.zoom = 1;
      galleryState.fit = galleryState.lightbox ? galleryFitScale() : 1;
    }

    n.img.setAttribute('data-shot-src', src);
    n.img.alt = galleryAlt(index);
    galleryState.loaded = false;
    galleryState.error = false;
    galleryState.naturalW = 0;
    galleryState.naturalH = 0;
    galleryUpdateViewerText();

    var requestId = ++galleryState.requestId;
    n.img.setAttribute('data-request', String(requestId));

    if (galleryState.lightbox) {
      n.img.style.width = '';
      n.img.style.height = '';
      n.stage.scrollLeft = 0;
      n.stage.scrollTop = 0;
      n.stage.classList.remove('is-pannable', 'is-panning');
    }

    gallerySetState('loading', tr('apps.modal.loading'));

    var url = src;
    if (opts.retry) {
      galleryState.retryToken = Date.now();
      url += (src.indexOf('?') === -1 ? '?' : '&') + 'retry=' + galleryState.retryToken;
    }
    n.img.src = url;
  }

  function galleryStep(delta) {
    if (galleryState.shots.length < 2) return;
    galleryShow(galleryState.index + delta, { keepZoom: false });
  }

  function galleryOpenLightbox() {
    var n = galleryNodes();
    if (!modal || modal.hidden || galleryState.lightbox) return;
    if (!galleryState.loaded || galleryState.error) return;

    galleryState.lightbox = true;
    galleryState.zoom = 1;
    var scroller = modal.querySelector('.modal__scroll');
    galleryState.savedScroll = scroller ? scroller.scrollTop : 0;

    modal.classList.add('is-lightbox');
    if (n.viewer) n.viewer.hidden = false;
    if (n.stage) n.stage.setAttribute('tabindex', '0');

    galleryUpdateViewerText();
    galleryState.fit = galleryFitScale();
    galleryApplyZoom(1);
    if (n.stage) {
      n.stage.scrollLeft = 0;
      n.stage.scrollTop = 0;
      n.stage.classList.remove('is-pannable', 'is-panning');
      try { n.stage.focus({ preventScroll: true }); } catch (err) { n.stage.focus(); }
    }
    galleryUpdateControls();
  }

  function galleryCloseLightbox(restoreFocus) {
    var n = galleryNodes();
    if (!galleryState.lightbox) return;

    galleryState.lightbox = false;
    galleryState.zoom = 1;
    galleryState.fit = 1;
    galleryState.pointers = {};
    galleryState.drag = null;
    galleryState.pinch = null;

    if (modal) modal.classList.remove('is-lightbox');
    if (n.viewer) n.viewer.hidden = true;
    if (n.stage) {
      n.stage.removeAttribute('tabindex');
      n.stage.classList.remove('is-pannable', 'is-panning');
      n.stage.scrollLeft = 0;
      n.stage.scrollTop = 0;
      n.stage.removeAttribute('data-state');
    }
    if (n.img) {
      n.img.style.width = '';
      n.img.style.height = '';
    }
    var scroller = modal ? modal.querySelector('.modal__scroll') : null;
    if (scroller) scroller.scrollTop = galleryState.savedScroll || 0;

    galleryUpdateControls();

    if (restoreFocus !== false) {
      var target = (n.openBtn && galleryState.loaded && !galleryState.error)
        ? n.openBtn
        : (modal ? modal.querySelector('.modal__close') : null);
      if (target) target.focus();
    }
  }

  function galleryResetForApp(app) {
    var n = galleryNodes();
    galleryState.appId = app ? app.id : null;
    galleryState.app = app || null;
    galleryState.shots = [];
    galleryState.index = 0;
    galleryState.lightbox = false;
    galleryState.zoom = 1;
    galleryState.fit = 1;
    galleryState.naturalW = 0;
    galleryState.naturalH = 0;
    galleryState.loaded = false;
    galleryState.error = false;
    galleryState.state = 'idle';
    galleryState.retryToken = 0;
    galleryState.pointers = {};
    galleryState.drag = null;
    galleryState.pinch = null;
    galleryState.savedScroll = 0;
    galleryState.requestId++;

    if (modal) modal.classList.remove('is-lightbox');
    if (n.viewer) n.viewer.hidden = true;
    if (n.stage) {
      n.stage.removeAttribute('tabindex');
      n.stage.removeAttribute('data-state');
      n.stage.removeAttribute('data-orientation');
      n.stage.removeAttribute('data-natural');
      n.stage.classList.remove('is-pannable', 'is-panning');
      n.stage.style.removeProperty('--media-ratio');
      n.stage.scrollLeft = 0;
      n.stage.scrollTop = 0;
    }
    if (n.img) {
      n.img.style.width = '';
      n.img.style.height = '';
      n.img.removeAttribute('data-shot-src');
      n.img.removeAttribute('data-request');
    }
    if (n.view) n.view.setAttribute('data-state', 'idle');
    if (n.statusText) n.statusText.textContent = '';
    if (n.retry) n.retry.hidden = true;
  }

  function galleryPointerDistance(a, b) {
    var dx = a.x - b.x;
    var dy = a.y - b.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function galleryOnPointerDown(event) {
    var n = galleryNodes();
    if (!galleryState.lightbox || !n.stage) return;
    if (event.target && event.target.closest && event.target.closest('button')) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    galleryState.pointers[event.pointerId] = { x: event.clientX, y: event.clientY };
    try { n.stage.setPointerCapture(event.pointerId); } catch (err) {}

    var ids = Object.keys(galleryState.pointers);
    if (ids.length === 1) {
      galleryState.drag = {
        id: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        scrollLeft: n.stage.scrollLeft,
        scrollTop: n.stage.scrollTop,
        moved: false
      };
      galleryState.pinch = null;
    } else if (ids.length === 2) {
      var a = galleryState.pointers[ids[0]];
      var b = galleryState.pointers[ids[1]];
      galleryState.drag = null;
      galleryState.pinch = {
        dist: Math.max(1, galleryPointerDistance(a, b)),
        zoom: galleryState.zoom
      };
      n.stage.classList.add('is-panning');
    }
  }

  function galleryOnPointerMove(event) {
    var n = galleryNodes();
    if (!galleryState.lightbox || !n.stage) return;
    if (!galleryState.pointers[event.pointerId]) return;
    galleryState.pointers[event.pointerId] = { x: event.clientX, y: event.clientY };

    var ids = Object.keys(galleryState.pointers);
    if (ids.length >= 2 && galleryState.pinch) {
      var a = galleryState.pointers[ids[0]];
      var b = galleryState.pointers[ids[1]];
      var dist = Math.max(1, galleryPointerDistance(a, b));
      var sr = n.stage.getBoundingClientRect();
      var target = galleryState.pinch.zoom * (dist / galleryState.pinch.dist);
      galleryApplyZoom(target, (a.x + b.x) / 2 - sr.left, (a.y + b.y) / 2 - sr.top);
      return;
    }

    var drag = galleryState.drag;
    if (drag && drag.id === event.pointerId) {
      var dx = event.clientX - drag.startX;
      var dy = event.clientY - drag.startY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) drag.moved = true;
      if (drag.moved) {
        n.stage.classList.add('is-panning');
        n.stage.scrollLeft = drag.scrollLeft - dx;
        n.stage.scrollTop = drag.scrollTop - dy;
      }
    }
  }

  function galleryOnPointerUp(event) {
    var n = galleryNodes();
    if (!n.stage) return;
    var wasTracked = !!galleryState.pointers[event.pointerId];
    if (wasTracked) {
      delete galleryState.pointers[event.pointerId];
      try { n.stage.releasePointerCapture(event.pointerId); } catch (err) {}
    }

    var ids = Object.keys(galleryState.pointers);
    if (!ids.length) {
      var lastDrag = galleryState.drag;
      galleryState.drag = null;
      galleryState.pinch = null;
      n.stage.classList.remove('is-panning');

      if (wasTracked && event.type === 'pointerup' && event.pointerType !== 'mouse' &&
          lastDrag && !lastDrag.moved && lastDrag.id === event.pointerId) {
        var now = Date.now();
        if (now - galleryState.lastTap < 340) {
          galleryState.lastTap = 0;
          galleryTapZoom(event);
        } else {
          galleryState.lastTap = now;
        }
      }
    } else if (ids.length === 1) {
      var id = Number(ids[0]);
      var p = galleryState.pointers[ids[0]];
      galleryState.drag = {
        id: id,
        startX: p.x,
        startY: p.y,
        scrollLeft: n.stage.scrollLeft,
        scrollTop: n.stage.scrollTop,
        moved: true
      };
      galleryState.pinch = null;
    }
  }

  function galleryOnWheel(event) {
    var n = galleryNodes();
    if (!galleryState.lightbox || !n.stage) return;
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    var sr = n.stage.getBoundingClientRect();
    var factor = event.deltaY < 0 ? 1.12 : (1 / 1.12);
    galleryApplyZoom(galleryState.zoom * factor, event.clientX - sr.left, event.clientY - sr.top);
  }

  function galleryOnResize() {
    var n = galleryNodes();
    if (!galleryState.lightbox || !galleryState.loaded || galleryState.error) return;
    var zoom = galleryState.zoom || 1;
    galleryState.fit = galleryFitScale();
    galleryApplyZoom(zoom);
    if (zoom <= 1.001 && n.stage) {
      n.stage.scrollLeft = 0;
      n.stage.scrollTop = 0;
    }
  }

  function initGallery() {
    var n = galleryNodes();
    if (!n.img || !n.stage) return;

    n.img.addEventListener('load', galleryOnImageLoad);
    n.img.addEventListener('error', galleryOnImageError);

    if (n.openBtn) n.openBtn.addEventListener('click', galleryOpenLightbox);
    if (n.viewerClose) n.viewerClose.addEventListener('click', function () { galleryCloseLightbox(true); });
    if (n.zoomIn) n.zoomIn.addEventListener('click', function () {
      galleryApplyZoom(galleryState.zoom * GALLERY_ZOOM_STEP);
    });
    if (n.zoomOut) n.zoomOut.addEventListener('click', function () {
      galleryApplyZoom(galleryState.zoom / GALLERY_ZOOM_STEP);
    });
    if (n.zoomActual) n.zoomActual.addEventListener('click', function () {
      if (!galleryState.fit) galleryState.fit = galleryFitScale();
      galleryApplyZoom(1 / galleryState.fit);
    });
    if (n.zoomFit) n.zoomFit.addEventListener('click', galleryResetZoom);
    if (n.prev) n.prev.addEventListener('click', function () { galleryStep(-1); });
    if (n.next) n.next.addEventListener('click', function () { galleryStep(1); });
    if (n.retry) n.retry.addEventListener('click', function () {
      galleryShow(galleryState.index, { force: true, retry: true, keepZoom: galleryState.lightbox });
    });

    n.stage.addEventListener('pointerdown', galleryOnPointerDown);
    n.stage.addEventListener('pointermove', galleryOnPointerMove);
    n.stage.addEventListener('pointerup', galleryOnPointerUp);
    n.stage.addEventListener('pointercancel', galleryOnPointerUp);
    n.stage.addEventListener('dblclick', function (event) {
      if (!galleryState.lightbox) return;
      if (event.target && event.target.closest && event.target.closest('button')) return;
      galleryTapZoom(event);
    });
    n.stage.addEventListener('wheel', galleryOnWheel, { passive: false });
    window.addEventListener('resize', galleryOnResize);
  }

  function renderGallery(app) {
    var n = galleryNodes();
    if (!n.img || !n.thumbs) return;

    var shots = app.screenshots.length ? app.screenshots.slice() : [app.icon];
    galleryState.app = app;
    galleryState.appId = app.id;
    galleryState.shots = shots;
    if (galleryState.index < 0 || galleryState.index >= shots.length) galleryState.index = 0;

    n.thumbs.innerHTML = '';
    shots.forEach(function (src, index) {
      var button = doc.createElement('button');
      button.type = 'button';
      button.className = 'modal__thumb';
      button.setAttribute('aria-pressed', index === galleryState.index ? 'true' : 'false');
      button.setAttribute('aria-label', galleryAlt(index));

      var img = doc.createElement('img');
      img.src = src;
      img.alt = '';
      img.width = 180;
      img.height = 112;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.draggable = false;
      img.addEventListener('error', function () { button.classList.add('is-error'); });
      applyMediaMetrics(button, img);

      button.appendChild(img);
      button.addEventListener('click', function () {
        galleryShow(index, { keepZoom: false });
      });

      n.thumbs.appendChild(button);
    });

    galleryUpdateViewerText();
    galleryShow(galleryState.index, { keepZoom: galleryState.lightbox });
  }

  function formatVersionDate(value) {
    var parts = String(value || '').split('-');
    var year = parseInt(parts[0], 10);
    var month = parseInt(parts[1], 10);
    var day = parseInt(parts[2], 10);
    if (!year || !month) return value || '';

    try {
      var options = { month: 'long', year: 'numeric', timeZone: 'UTC' };
      if (day) options.day = 'numeric';
      var date = day ? new Date(Date.UTC(year, month - 1, day)) : new Date(Date.UTC(year, month - 1, 1));
      return new Intl.DateTimeFormat(appLang() === 'ar' ? 'ar-u-nu-latn' : 'en-US', options).format(date);
    } catch (e) {
      return value || '';
    }
  }

  function renderModalVersions(app) {
    var section = doc.getElementById('modalVersionsSection');
    var list = doc.getElementById('modalVersions');
    if (!section || !list) return;

    list.innerHTML = '';
    var older = Array.isArray(app.older) ? app.older : [];
    section.hidden = older.length === 0;
    if (!older.length) return;

    older.forEach(function (rel) {
      var li = doc.createElement('li');
      li.className = 'version-row';

      var head = doc.createElement('div');
      head.className = 'version-row__head';

      var badge = doc.createElement('span');
      badge.className = 'chip version-row__version';
      badge.setAttribute('dir', 'ltr');
      badge.textContent = rel.version;
      head.appendChild(badge);

      if (rel.date) {
        var time = doc.createElement('time');
        time.className = 'version-row__date';
        time.setAttribute('datetime', rel.date);
        time.textContent = formatVersionDate(rel.date);
        head.appendChild(time);
      }

      li.appendChild(head);

      if (rel.notes) {
        var notes = doc.createElement('p');
        notes.className = 'version-row__notes';
        notes.textContent = rel.notes;
        li.appendChild(notes);
      }

      var link = doc.createElement('a');
      link.className = 'btn btn--ghost btn--sm version-row__download';
      link.href = rel.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = tr('apps.versions.download');
      link.setAttribute('aria-label', tr('apps.versions.download') + ' — ' + rel.version);
      li.appendChild(link);

      list.appendChild(li);
    });
  }

  function fillModal(app) {
    if (!modal) return;

    setText(doc.getElementById('modalTitle'), app.title());
    setText(doc.getElementById('modalDesc'), app.description());
    setText(doc.getElementById('modalCategory'), app.category());
    setText(doc.getElementById('modalVersionFact'), app.version || tr('apps.notAvailable'));
    setText(doc.getElementById('modalSizeFact'), app.file_size || tr('apps.notAvailable'));

    var icon = doc.getElementById('modalIcon');
    if (icon) icon.src = app.icon;

    updateModalDownloads(app);
    renderGallery(app);
    renderModalVersions(app);

    var steps = app.steps();
    var list = doc.getElementById('modalSteps');
    if (list) {
      list.innerHTML = '';
      steps.forEach(function (step) {
        var li = doc.createElement('li');
        li.textContent = step;
        list.appendChild(li);
      });
      var section = list.parentNode;
      if (section) section.hidden = steps.length === 0;
    }

    var download = doc.getElementById('modalDownload');
    if (download) {
      if (app.download_url) {
        download.hidden = false;
        download.href = app.download_url;
      } else {
        download.hidden = true;
      }
    }

    var repoLink = doc.getElementById('modalRepo');
    var repoName = doc.getElementById('modalRepoName');
    if (repoLink && repoName) {
      if (app.github_repo) {
        repoLink.hidden = false;
        repoLink.href = 'https://github.com/' + app.github_repo;
        repoName.textContent = app.github_repo;
      } else {
        repoLink.hidden = true;
      }
    }
  }

  function openAppModal(app, trigger, options) {
    if (!modal) return;
    options = options || {};

    appsState.openApp = app;
    lastFocused = trigger || doc.activeElement;

    galleryResetForApp(app);
    fillModal(app);
    modal.hidden = false;
    root.classList.add('modal-open');

    var scroller = modal.querySelector('.modal__scroll');
    if (scroller) scroller.scrollTop = 0;

    var closeButton = modal.querySelector('.modal__close');
    if (closeButton) closeButton.focus();

    if (options.focusVersions) {
      var section = doc.getElementById('modalVersionsSection');
      if (section && typeof section.scrollIntoView === 'function') {
        try { section.scrollIntoView({ block: 'nearest' }); } catch (e) { /* older WebViews */ }
      }
    }
  }

  function closeAppModal() {
    if (!modal || modal.hidden) return;

    if (galleryState.lightbox) galleryCloseLightbox(false);
    modal.hidden = true;
    modal.classList.remove('is-lightbox');
    root.classList.remove('modal-open');
    appsState.openApp = null;

    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  /* Shared keyboard trap for the app modal and the achievements lightbox. */
  function trapTabKey(event, container) {
    if (!container || event.key !== 'Tab') return;

    var focusables = container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    /* Skip the backdrop (tabindex="-1") and anything hidden. */
    var list = Array.prototype.filter.call(focusables, function (el) {
      if (el.getAttribute('tabindex') === '-1') return false;
      return el.offsetParent !== null || el === doc.activeElement;
    });
    if (!list.length) return;

    var first = list[0];
    var last = list[list.length - 1];

    if (event.shiftKey && doc.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && doc.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  if (modal) {
    initGallery();

    Array.prototype.forEach.call(modal.querySelectorAll('[data-modal-close]'), function (el) {
      el.addEventListener('click', closeAppModal);
    });

    doc.addEventListener('keydown', function (event) {
      if (modal.hidden) return;

      if (event.key === 'Escape' || event.key === 'Esc') {
        event.preventDefault();
        if (galleryState.lightbox) galleryCloseLightbox(true);
        else closeAppModal();
        return;
      }

      if (galleryState.lightbox && !event.ctrlKey && !event.metaKey && !event.altKey) {
        var handled = true;
        var rtl = appLang() === 'ar';
        switch (event.key) {
          case 'ArrowLeft': galleryStep(rtl ? 1 : -1); break;
          case 'ArrowRight': galleryStep(rtl ? -1 : 1); break;
          case '+': case '=': galleryApplyZoom(galleryState.zoom * GALLERY_ZOOM_STEP); break;
          case '-': case '_': galleryApplyZoom(galleryState.zoom / GALLERY_ZOOM_STEP); break;
          case '0': galleryResetZoom(); break;
          case '1':
            if (!galleryState.fit) galleryState.fit = galleryFitScale();
            galleryApplyZoom(1 / galleryState.fit);
            break;
          default: handled = false;
        }
        if (handled) {
          event.preventDefault();
          return;
        }
      }

      trapTabKey(event, modal);
    });
  }

  /* ---------- Boot & language sync ---------- */
  function rebuildAppCategoryFilter() {
    appsState.categoryFilter = core.buildCategoryFilters
      ? core.buildCategoryFilters(appsState.categoriesRaw, appsState.items, appLang(), {
        allLabel: tr('apps.filter.all'),
        uncategorizedLabel: tr('category.uncategorized')
      })
      : null;
    appsState.dynamic = !!(appsState.categoryFilter && appsState.categoryFilter.dynamic);
  }

  function initApps(rawItems, rawCategories) {
    appsState.categoriesRaw = Array.isArray(rawCategories) ? rawCategories : [];
    appsState.items = rawItems.map(normalizeApp).filter(Boolean);
    appsState.ready = true;
    rebuildAppCategoryFilter();
    if (!filterKeyExists(appsState.filter)) appsState.filter = 'all';

    if (appsGrid) appsGrid.setAttribute('aria-busy', 'false');

    appsState.items.forEach(function (app) {
      if (app.is_demo && app.downloads_fallback !== null) {
        appsState.stats[app.id] = app.downloads_fallback;
      }
    });

    renderAppTabs();
    updateFilterCounts();
    renderApps();
    loadDownloadStats();
  }

  function bootApps() {
    if (!appsGrid) return;

    /* Avoid a blocked fetch (and its console noise) when opened from disk. */
    if (!window.fetch || window.location.protocol === 'file:') {
      initApps(APPS_FALLBACK);
      return;
    }

    window.fetch('data/apps.json', { cache: 'no-cache' })
      .then(function (response) {
        if (!response.ok) throw new Error('apps.json ' + response.status);
        return response.json();
      })
      .then(function (data) {
        var items = Array.isArray(data) ? data : (data && data.items);
        if (!items || !items.length) throw new Error('apps data is empty');
        initApps(items, data && !Array.isArray(data) ? data.categories : []);
      })
      .catch(function () {
        initApps(APPS_FALLBACK);
      });
  }

  doc.addEventListener('languagechange', function () {
    if (!appsState.ready) return;

    rebuildAppCategoryFilter();
    renderAppTabs();
    renderApps();

    if (modal && !modal.hidden && appsState.openApp) {
      /* Keep the focus-return target valid after the grid is rebuilt. */
      var openId = appsState.openApp.id;
      Array.prototype.forEach.call(appsGrid.querySelectorAll('[data-app-id]'), function (card) {
        if (card.getAttribute('data-app-id') !== openId) return;
        var trigger = card.querySelector('.app-card__details');
        if (trigger) lastFocused = trigger;
      });

      var hadFocus = modal.contains(doc.activeElement);
      fillModal(appsState.openApp);

      if (!hadFocus) {
        var closeButton = modal.querySelector('.modal__close');
        if (closeButton) closeButton.focus();
      }
    }
  });

  bootApps();

  /* =======================================================
     9. Achievements: data, filtering, lightbox
     ======================================================= */

  /* Offline / file:// fallback. Mirrors data/achievements.json — keep in sync. */
  var ACH_FALLBACK = [
    {
      "id": "belm-nartaqi-lecture-1",
      "type": "certificate",
      "title_ar": "شهادة شكر وتقدير — محاضرة: استخدام الأوامر النصية لبرمجة تطبيقات الهاتف الذكي",
      "title_en": "Certificate of Appreciation — Lecture: Using Text Prompts to Build Smartphone Apps",
      "issuer_ar": "مؤسسة بالعلم نرتقي للتطوير",
      "issuer_en": "Bel-Ilm Nartaqi Development Foundation",
      "role_ar": "مدرب ومحاضر",
      "role_en": "Trainer & lecturer",
      "date": "",
      "description_ar": "شهادة شكر وتقدير على تقديم محاضرة بعنوان «استخدام الأوامر النصية لبرمجة تطبيقات الهاتف الذكي» بوسام التقدير الاستثنائي.",
      "description_en": "A certificate of appreciation for delivering the lecture \"Using Text Prompts to Build Smartphone Apps\" with an exceptional appreciation award.",
      "image": "assets/images/cert-1.jpg"
    },
    {
      "id": "flame-of-hope-ai-course-2025",
      "type": "certificate",
      "title_ar": "شهادة شكر وتقدير — دورة مهارات الذكاء الاصطناعي في التعليم وصناعة المحتوى",
      "title_en": "Certificate of Appreciation — AI Skills in Education and Content Creation Course",
      "issuer_ar": "منظمة شعلة الأمل للتنمية المستدامة",
      "issuer_en": "Flame of Hope Organization for Sustainable Development",
      "role_ar": "مدرب",
      "role_en": "Trainer",
      "date": "2025-12",
      "description_ar": "شهادة شكر وتقدير على تقديم دورة «مهارات الذكاء الاصطناعي في التعليم وصناعة المحتوى» خلال الفترة من 16 إلى 22 ديسمبر 2025.",
      "description_en": "A certificate of appreciation for delivering the course \"AI Skills in Education and Content Creation\", held from 16 to 22 December 2025.",
      "image": "assets/images/cert-2.jpg"
    },
    {
      "id": "future-academy-lecture-2026",
      "type": "certificate",
      "title_ar": "شهادة شكر وتقدير — محاضرة: استخدام الأوامر النصية لبرمجة تطبيقات الهاتف الذكي",
      "title_en": "Certificate of Appreciation — Lecture: Using Text Prompts to Build Smartphone Apps",
      "issuer_ar": "أكاديمية المستقبل",
      "issuer_en": "The Academy of Future",
      "role_ar": "مدرب",
      "role_en": "Trainer",
      "date": "2026-01",
      "description_ar": "شهادة شكر وتقدير على تقديم محاضرة بعنوان «استخدام الأوامر النصية لبرمجة تطبيقات الهاتف الذكي» بتاريخ 8 يناير 2026.",
      "description_en": "A certificate of appreciation for delivering the lecture \"Using Text Prompts to Build Smartphone Apps\" on 8 January 2026.",
      "image": "assets/images/cert-3.jpg"
    },
    {
      "id": "riyad-alnajah-seminar-2026",
      "type": "certificate",
      "title_ar": "شهادة شكر وتقدير — ندوة إلكترونية: برمجة التطبيقات باستخدام الذكاء الاصطناعي",
      "title_en": "Certificate of Appreciation — Online Seminar: Building Apps with Artificial Intelligence",
      "issuer_ar": "منظمة رياض النجاح للتنمية المستدامة",
      "issuer_en": "Riyad Al-Najah Organization for Sustainable Development",
      "role_ar": "مقدم الندوة",
      "role_en": "Seminar presenter",
      "date": "2026-03",
      "description_ar": "شهادة شكر وتقدير على تقديم ندوة إلكترونية بعنوان «برمجة التطبيقات باستخدام الذكاء الاصطناعي» بتاريخ 25 مارس 2026.",
      "description_en": "A certificate of appreciation for presenting the online seminar \"Building Apps with Artificial Intelligence\" on 25 March 2026.",
      "image": "assets/images/cert-4.jpg"
    },
    {
      "id": "flame-of-hope-ai-education-2026",
      "type": "certificate",
      "title_ar": "شهادة شكر وتقدير — ندوة: توظيف الذكاء الاصطناعي في التعليم",
      "title_en": "Certificate of Appreciation — Seminar: Using Artificial Intelligence in Education",
      "issuer_ar": "منظمة شعلة الأمل للتنمية المستدامة",
      "issuer_en": "Flame of Hope Organization for Sustainable Development",
      "role_ar": "مقدم الندوة",
      "role_en": "Seminar presenter",
      "date": "2026-04",
      "description_ar": "شهادة شكر وتقدير على تقديم ندوة بعنوان «توظيف الذكاء الاصطناعي في التعليم» بتاريخ 30 أبريل 2026.",
      "description_en": "A certificate of appreciation for presenting the seminar \"Using Artificial Intelligence in Education\" on 30 April 2026.",
      "image": "assets/images/cert-5.jpg"
    },
    {
      "id": "al-iraqia-university-shield-2026",
      "type": "shield",
      "title_ar": "درع الإبداع والتميز — برنامج الجامعة العراقية الذكية",
      "title_en": "Creativity and Excellence Shield — Iraqi Smart University Program",
      "issuer_ar": "قسم علوم الحاسوب — كلية التربية، الجامعة العراقية",
      "issuer_en": "Department of Computer Science — College of Education, Al-Iraqia University",
      "role_ar": "طالب — مبتكر البرنامج",
      "role_en": "Student — Creator of the program",
      "date": "2026",
      "description_ar": "درع الإبداع والتميز مُنح تقديراً للجهود المتميزة والإبداع في ابتكار برنامج الجامعة العراقية الذكية للعام الدراسي 2025–2026.",
      "description_en": "The Creativity and Excellence Shield, awarded for distinguished effort and creativity in creating the Iraqi Smart University program for the 2025–2026 academic year.",
      "image": "assets/images/shield-1.jpg"
    },
    {
      "id": "al-iraqia-university-shield-ceremony-2026",
      "type": "shield",
      "title_ar": "درع الإبداع والتميز — حفل التكريم الجامعي",
      "title_en": "Creativity and Excellence Shield — University Honour Ceremony",
      "issuer_ar": "قسم علوم الحاسوب — كلية التربية، الجامعة العراقية",
      "issuer_en": "Department of Computer Science — College of Education, Al-Iraqia University",
      "role_ar": "طالب مكرّم",
      "role_en": "Honoured student",
      "date": "2026",
      "description_ar": "صورة استلام درع الإبداع والتميز في حفل التكريم الذي أقامه قسم علوم الحاسوب — كلية التربية، الجامعة العراقية.",
      "description_en": "Photo of receiving the Creativity and Excellence Shield at the honour ceremony held by the Department of Computer Science, College of Education, Al-Iraqia University.",
      "image": "assets/images/shield-2.jpg",
      "image_position": "12% 0%"
    }
  ];

  var achGrid = doc.getElementById('achGrid');
  var achEmpty = doc.getElementById('achEmpty');
  var achStatus = doc.getElementById('achStatus');
  var achTemplate = doc.getElementById('achCardTemplate');
  var achFilterBar = doc.querySelector('#achievements .filter-tabs');
  var achModal = doc.getElementById('achievementModal');
  var achCounter = doc.getElementById('achCounter');
  var achPrev = doc.getElementById('achPrev');
  var achNext = doc.getElementById('achNext');

  var achState = {
    items: [],
    categoriesRaw: [],
    categoryFilter: null,
    dynamic: false,
    filter: 'all',
    visible: [],
    openId: null,
    triggerId: null,
    ready: false
  };
  var achLastFocused = null;

  function achCategoryFor(item) {
    if (!achState.dynamic || !achState.categoryFilter) return null;
    if (core.categoryForItem) return core.categoryForItem(item, achState.categoryFilter.map);
    var live = item.category_id ? achState.categoryFilter.map[item.category_id] : null;
    return live && !live.hidden ? live : null;
  }

  function normalizeAch(raw) {
    if (!raw || !raw.id) return null;

    var type = raw.type;
    if (type !== 'certificate' && type !== 'shield' && type !== 'workshop') type = 'certificate';

    var item = {
      id: String(raw.id),
      type: type,
      category_id: String(raw.category_id || '').trim().toLowerCase(),
      date: raw.date || '',
      image: raw.image || 'assets/images/cert-1.jpg',
      imagePosition: raw.image_position || '',
      title: function () { return pickLocalized(raw, 'title'); },
      issuer: function () { return pickLocalized(raw, 'issuer'); },
      role: function () { return pickLocalized(raw, 'role'); },
      description: function () { return pickLocalized(raw, 'description'); },
      typeLabel: function () { return tr('ach.type.' + type); },
      badgeLabel: function () {
        if (achState.dynamic && achState.categoryFilter) {
          var cat = achCategoryFor(item);
          return cat ? categoryLabel(cat) : tr('category.uncategorized');
        }
        return tr('ach.type.' + type);
      },
      badgeClass: function () {
        if (achState.dynamic) return 'ach-type ach-type--category';
        return 'ach-type ach-type--' + type;
      }
    };
    return item;
  }

  function formatAchDate(value) {
    var parts = String(value || '').split('-');
    var year = parseInt(parts[0], 10);
    var month = parseInt(parts[1], 10);
    if (!year || !month) return value || '';

    try {
      return new Intl.DateTimeFormat(appLang() === 'ar' ? 'ar-u-nu-latn' : 'en-US', {
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC'
      }).format(new Date(Date.UTC(year, month - 1, 1)));
    } catch (e) {
      return year + '/' + (month < 10 ? '0' + month : String(month));
    }
  }

  function achMatchesFilter(item, key) {
    if (!key || key === 'all') return true;
    if (achState.dynamic && achState.categoryFilter) {
      return core.itemMatchesCategory ? core.itemMatchesCategory(item, key, achState.categoryFilter) : true;
    }
    return item.type === key;
  }

  function achFilterKeyExists(key) {
    if (!achState.dynamic || !achState.categoryFilter) return true;
    return achState.categoryFilter.tabs.some(function (tab) { return tab.key === key; });
  }

  function getVisibleAch() {
    return achState.items.filter(function (item) { return achMatchesFilter(item, achState.filter); });
  }

  function getAchById(id) {
    for (var i = 0; i < achState.items.length; i += 1) {
      if (achState.items[i].id === id) return achState.items[i];
    }
    return null;
  }

  function getAchIndex() {
    for (var i = 0; i < achState.visible.length; i += 1) {
      if (achState.visible[i].id === achState.openId) return i;
    }
    return -1;
  }

  function updateAchCounts() {
    if (achState.dynamic) return;
    var counts = { all: achState.items.length };
    achState.items.forEach(function (item) {
      counts[item.type] = (counts[item.type] || 0) + 1;
    });

    Array.prototype.forEach.call(doc.querySelectorAll('#achievements [data-ach-count-for]'), function (node) {
      node.textContent = String(counts[node.getAttribute('data-ach-count-for')] || 0);
    });
  }

  function updateAchStatus(count) {
    if (achStatus) achStatus.textContent = tr('ach.status') + String(count);
  }

  function achTriggerFor(id) {
    var trigger = null;
    Array.prototype.forEach.call(achGrid.querySelectorAll('[data-ach-id]'), function (card) {
      if (card.getAttribute('data-ach-id') !== id) return;
      trigger = card.querySelector('.ach-card__open');
    });
    return trigger;
  }

  function updateAchCounter() {
    if (!achCounter) return;
    var index = getAchIndex();
    var total = achState.visible.length;
    achCounter.textContent = index < 0
      ? ''
      : tr('ach.modal.counter') + ' ' + (index + 1) + ' ' + tr('ach.modal.of') + ' ' + total;
  }

  function fillAchModal(item) {
    if (!achModal || !item) return;

    var type = doc.getElementById('achModalType');
    if (type) {
      type.textContent = item.badgeLabel();
      type.className = item.badgeClass();
    }

    setText(doc.getElementById('achModalTitle'), item.title());
    setText(doc.getElementById('achModalDesc'), item.description());
    setText(doc.getElementById('achModalIssuer'), item.issuer());
    setText(doc.getElementById('achModalRole'), item.role());

    var date = doc.getElementById('achModalDate');
    if (date) {
      date.setAttribute('datetime', item.date);
      date.textContent = formatAchDate(item.date);
    }

    var image = doc.getElementById('achModalImage');
    if (image) {
      image.style.objectPosition = item.imagePosition || '';
      image.src = item.image;
      image.alt = item.title() + ' — ' + tr('ach.modal.imageAlt');
      var frame = doc.querySelector('#achievementModal .lightbox__media');
      applyMediaMetrics(frame, image);
    }

    updateAchCounter();
  }

  function renderAchCards() {
    if (!achGrid || !achTemplate || !achTemplate.content) return;

    achState.visible = getVisibleAch();
    achGrid.innerHTML = '';

    achState.visible.forEach(function (item) {
      var card = achTemplate.content.firstElementChild.cloneNode(true);
      card.setAttribute('data-ach-id', item.id);

      var media = card.querySelector('.ach-card__media');
      var image = card.querySelector('.ach-card__media img');
      if (image) {
        image.style.objectPosition = item.imagePosition || '';
        image.src = item.image;
        image.alt = item.title() + ' — ' + item.badgeLabel();
        applyMediaMetrics(media, image);
      }

      var type = card.querySelector('.ach-card__type');
      if (type) {
        type.textContent = item.badgeLabel();
        var badgeClass = item.badgeClass();
        type.className = badgeClass + ' ach-card__type';
      }

      setText(card.querySelector('.ach-card__title'), item.title());
      setText(card.querySelector('.ach-card__issuer-value'), item.issuer());
      setText(card.querySelector('.ach-card__role'), item.role());

      var date = card.querySelector('.ach-card__date');
      if (date) {
        date.setAttribute('datetime', item.date);
        date.hidden = !item.date;
      }
      setText(card.querySelector('.ach-card__date-value'), formatAchDate(item.date));

      var open = card.querySelector('.ach-card__open');
      if (open) {
        open.setAttribute('aria-label', tr('ach.open') + ': ' + item.title());
        open.addEventListener('click', function () { openAch(item.id, open); });
      }

      achGrid.appendChild(card);
    });

    if (achEmpty) achEmpty.hidden = achState.visible.length > 0;
    updateAchStatus(achState.visible.length);

    if (achModal && !achModal.hidden && achState.openId) {
      var refreshedTrigger = achTriggerFor(achState.triggerId || achState.openId);
      if (refreshedTrigger) achLastFocused = refreshedTrigger;
    }
  }

  function renderAchTabs() {
    if (!achFilterBar) return;

    if (achState.dynamic && achState.categoryFilter) {
      renderCategoryTabs(
        achFilterBar,
        'data-ach-filter',
        achState.categoryFilter.tabs,
        achState.filter,
        setAchFilter,
        tr('ach.categories.aria')
      );
      return;
    }

    Array.prototype.forEach.call(achFilterBar.querySelectorAll('[data-ach-filter]'), function (tab) {
      if (tab.__portfolioTabBound) return;
      tab.__portfolioTabBound = true;
      tab.addEventListener('click', function () {
        setAchFilter(tab.getAttribute('data-ach-filter'));
      });
    });
    syncTabPressed(achFilterBar, 'data-ach-filter', achState.filter);
  }

  function setAchFilter(key) {
    if (!achFilterKeyExists(key)) key = 'all';
    achState.filter = key;
    if (achFilterBar) {
      if (achState.dynamic && achState.categoryFilter) {
        renderCategoryTabs(
          achFilterBar,
          'data-ach-filter',
          achState.categoryFilter.tabs,
          achState.filter,
          setAchFilter,
          tr('ach.categories.aria')
        );
      } else {
        syncTabPressed(achFilterBar, 'data-ach-filter', key);
      }
    }
    renderAchCards();
  }

  function openAch(id, trigger) {
    if (!achModal) return;
    var item = getAchById(id);
    if (!item) return;

    achState.openId = id;
    achState.triggerId = id;
    achLastFocused = trigger || doc.activeElement;

    fillAchModal(item);
    achModal.hidden = false;
    root.classList.add('modal-open');

    var scroller = achModal.querySelector('.lightbox__scroll');
    if (scroller) scroller.scrollTop = 0;

    var closeButton = achModal.querySelector('.modal__close');
    if (closeButton) closeButton.focus();
  }

  function closeAch() {
    if (!achModal || achModal.hidden) return;

    achModal.hidden = true;
    root.classList.remove('modal-open');
    achState.openId = null;
    achState.triggerId = null;

    if (achLastFocused && typeof achLastFocused.focus === 'function' && doc.contains(achLastFocused)) {
      achLastFocused.focus();
    }
  }

  function stepAch(direction) {
    if (!achModal || achModal.hidden || !achState.visible.length) return;

    var index = getAchIndex();
    if (index < 0) index = 0;
    var next = (index + direction + achState.visible.length) % achState.visible.length;

    achState.openId = achState.visible[next].id;
    fillAchModal(achState.visible[next]);

    var scroller = achModal.querySelector('.lightbox__scroll');
    if (scroller) scroller.scrollTop = 0;
  }

  if (achModal) {
    Array.prototype.forEach.call(achModal.querySelectorAll('[data-ach-close]'), function (el) {
      el.addEventListener('click', closeAch);
    });

    if (achPrev) achPrev.addEventListener('click', function () { stepAch(-1); });
    if (achNext) achNext.addEventListener('click', function () { stepAch(1); });

    doc.addEventListener('keydown', function (event) {
      if (achModal.hidden) return;

      if (event.key === 'Escape' || event.key === 'Esc') {
        event.preventDefault();
        closeAch();
        return;
      }

      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        var isRTL = appLang() === 'ar';
        var forward = isRTL ? event.key === 'ArrowLeft' : event.key === 'ArrowRight';
        stepAch(forward ? 1 : -1);
        return;
      }

      trapTabKey(event, achModal);
    });
  }

  function rebuildAchCategoryFilter() {
    achState.categoryFilter = core.buildCategoryFilters
      ? core.buildCategoryFilters(achState.categoriesRaw, achState.items, appLang(), {
        allLabel: tr('ach.filter.all'),
        uncategorizedLabel: tr('category.uncategorized')
      })
      : null;
    achState.dynamic = !!(achState.categoryFilter && achState.categoryFilter.dynamic);
  }

  function initAch(rawItems, rawCategories) {
    achState.categoriesRaw = Array.isArray(rawCategories) ? rawCategories : [];
    achState.items = rawItems.map(normalizeAch).filter(Boolean);
    achState.ready = true;
    rebuildAchCategoryFilter();
    if (!achFilterKeyExists(achState.filter)) achState.filter = 'all';

    if (achGrid) achGrid.setAttribute('aria-busy', 'false');

    renderAchTabs();
    updateAchCounts();
    renderAchCards();
  }

  function bootAch() {
    if (!achGrid) return;

    if (!window.fetch || window.location.protocol === 'file:') {
      initAch(ACH_FALLBACK);
      return;
    }

    window.fetch('data/achievements.json', { cache: 'no-cache' })
      .then(function (response) {
        if (!response.ok) throw new Error('achievements.json ' + response.status);
        return response.json();
      })
      .then(function (data) {
        var items = Array.isArray(data) ? data : (data && data.items);
        if (!items || !items.length) throw new Error('achievements data is empty');
        initAch(items, data && !Array.isArray(data) ? data.categories : []);
      })
      .catch(function () {
        initAch(ACH_FALLBACK);
      });
  }

  doc.addEventListener('languagechange', function () {
    if (!achState.ready) return;

    var openId = achState.openId;
    rebuildAchCategoryFilter();
    renderAchTabs();
    renderAchCards();

    if (achModal && !achModal.hidden && openId) {
      fillAchModal(getAchById(openId));
      updateAchCounter();
    }
  });

  bootAch();

  /* =======================================================
     10. Posts: data, search, tag filter, reader, deep links
     ======================================================= */

  /* Offline / file:// fallback. Mirrors data/posts.json — keep in sync. */
  var POSTS_FALLBACK = [
    {
      "id": "about-safa",
      "title_ar": "نبذة عني: الذكاء الاصطناعي وتطوير التطبيقات",
      "title_en": "About Me: Artificial Intelligence and App Development",
      "summary_ar": "تعريف موجز بي وبمجالات اهتمامي ومشاريعي البرمجية، ورؤيتي لبناء تطبيقات ذكية وعملية تخدم التعليم والأعمال.",
      "summary_en": "A short introduction to me, my fields of interest and my software projects, and my vision for building smart, practical apps for education and business.",
      "content_ar": [
        {
          "type": "paragraph",
          "text": "أنا الأستاذ صفاء محمد، باحث في مجال الذكاء الاصطناعي ومطور تطبيقات. أهتم باستكشاف التقنيات الحديثة وتوظيفها في تطوير حلول برمجية مبتكرة تخدم الإنسان والتعليم والأعمال."
        },
        {
          "type": "paragraph",
          "text": "أؤمن بأن البرمجة ليست مجرد كتابة شيفرات، بل هي عملية ابتكار تبدأ بفهم المشكلة وتنتهي ببناء حل عملي يسهّل حياة المستخدم ويحقق قيمة حقيقية."
        },
        {
          "type": "heading",
          "text": "مجالات الاهتمام"
        },
        {
          "type": "list",
          "items": [
            "الذكاء الاصطناعي وتطبيقاته.",
            "البحث والتطوير في التقنيات الحديثة.",
            "تطوير تطبيقات سطح المكتب والويب.",
            "التقنيات التعليمية والتعليم الذكي.",
            "هندسة البرمجيات وقواعد البيانات.",
            "تصميم واجهات وتجربة المستخدم.",
            "التحول الرقمي وأتمتة الأعمال."
          ]
        },
        {
          "type": "heading",
          "text": "مشاريعي البرمجية"
        },
        {
          "type": "paragraph",
          "text": "أعمل على مشاريع متنوعة، منها حقيبة المعلم للمواد والأدوات التعليمية، والحقيبة المكتبية لتنظيم المستندات في المكاتب ومراكز الطباعة، وأنكي المحاسبي لإدارة الأعمال المالية، والجامعة العراقية الذكية في مجال التعليم الجامعي الذكي."
        },
        {
          "type": "heading",
          "text": "رؤيتي التقنية"
        },
        {
          "type": "paragraph",
          "text": "أطمح إلى المساهمة في بناء مستقبل رقمي أكثر تطوراً من خلال تطبيقات ذكية وعملية، وتوظيف الذكاء الاصطناعي في معالجة التحديات الواقعية. أؤمن بأن أفضل الحلول التقنية هي التي تجمع بين الابتكار والبساطة والموثوقية، وتضع احتياجات المستخدم في مقدمة أولوياتها."
        },
        {
          "type": "paragraph",
          "text": "يسعدني التواصل مع الباحثين والمبرمجين والمهتمين بالتقنية والذكاء الاصطناعي، وأرحب بفرص التعاون وتبادل الخبرات في المشاريع التقنية والبحثية."
        }
      ],
      "content_en": [
        {
          "type": "paragraph",
          "text": "I am Mr. Safa Mohammed, a researcher in artificial intelligence and an app developer. I explore modern technologies and use them to build innovative software solutions that serve people, education and business."
        },
        {
          "type": "paragraph",
          "text": "I believe that programming is more than writing code. It is a process of innovation that starts with understanding the problem and ends with a practical solution that makes life easier and creates real value."
        },
        {
          "type": "heading",
          "text": "Fields of interest"
        },
        {
          "type": "list",
          "items": [
            "Artificial intelligence and its applications.",
            "Research and development in modern technologies.",
            "Desktop and web application development.",
            "Educational technologies and smart learning.",
            "Software engineering and databases.",
            "User interface and user experience design.",
            "Digital transformation and business automation."
          ]
        },
        {
          "type": "heading",
          "text": "My software projects"
        },
        {
          "type": "paragraph",
          "text": "I work on several projects, including Teacher Bag for teaching tools and materials, Office Bag for organising documents in offices and print centres, Anki Accounting for financial work, and Iraqi Smart University for smart university education."
        },
        {
          "type": "heading",
          "text": "My technology vision"
        },
        {
          "type": "paragraph",
          "text": "I aim to help build a more advanced digital future through smart, practical applications, and to use artificial intelligence to solve real-world challenges. I believe the best technology solutions combine innovation, simplicity and reliability, and put user needs first."
        },
        {
          "type": "paragraph",
          "text": "I am glad to connect with researchers, developers and people interested in technology and artificial intelligence. I welcome opportunities for cooperation and knowledge exchange in technical and research projects."
        }
      ],
      "date": "2026-12-15",
      "read_time_ar": "3 دقائق قراءة",
      "read_time_en": "3 min read",
      "tags_ar": [
        "نبذة",
        "الذكاء الاصطناعي",
        "تطوير التطبيقات"
      ],
      "tags_en": [
        "About",
        "AI",
        "App Development"
      ],
      "cover_image": "assets/images/posts/about-cover.jpg"
    }
  ];

  var postsGrid = doc.getElementById('postsGrid');
  var postsEmpty = doc.getElementById('postsEmpty');
  var postsStatus = doc.getElementById('postsStatus');
  var postsTagsEl = doc.getElementById('postTags');
  var postsTemplate = doc.getElementById('postCardTemplate');
  var postModal = doc.getElementById('postModal');
  var postSearch = doc.getElementById('postSearch');
  var postSearchClear = doc.getElementById('postSearchClear');
  var postCopyBtn = doc.getElementById('postCopyBtn');
  var postCopyStatus = doc.getElementById('postCopyStatus');
  var postReaderScroll = doc.getElementById('postReaderScroll');
  var postCategoriesEl = doc.getElementById('postCategories');

  var postsState = {
    items: [],
    categoriesRaw: [],
    categoryFilter: null,
    dynamic: false,
    category: 'all',
    query: '',
    tag: 'all',
    visible: [],
    openId: null,
    pushed: false,
    ready: false
  };
  var postLastFocused = null;
  var postCopyTimer = null;

  function postCategoryFor(post) {
    if (!postsState.dynamic || !postsState.categoryFilter) return null;
    if (core.categoryForItem) return core.categoryForItem(post, postsState.categoryFilter.map);
    var live = post.category_id ? postsState.categoryFilter.map[post.category_id] : null;
    return live && !live.hidden ? live : null;
  }

  function normalizePost(raw) {
    if (!raw || !raw.id) return null;

    var post = {
      id: String(raw.id),
      raw: raw,
      date: raw.date || '',
      category_id: String(raw.category_id || '').trim().toLowerCase(),
      cover_image: raw.cover_image || 'assets/images/posts/about-cover.jpg',
      title: function () { return pickLocalized(raw, 'title'); },
      summary: function () { return pickLocalized(raw, 'summary'); },
      readTime: function () { return pickLocalized(raw, 'read_time'); },
      categoryLabel: function () {
        if (!postsState.dynamic) return '';
        var cat = postCategoryFor(post);
        return cat ? categoryLabel(cat) : tr('category.uncategorized');
      },
      tags: function () {
        var tags = raw['tags_' + appLang()] || raw.tags_ar || raw.tags_en;
        return Array.isArray(tags) ? tags : [];
      },
      content: function () {
        var blocks = raw['content_' + appLang()] || raw.content_ar || raw.content_en;
        return Array.isArray(blocks) ? blocks : [];
      }
    };
    return post;
  }

  /* Labels come from the active language; keys come from tags_en so the
     active tag stays valid when the language changes. */
  function postTagPairs(post) {
    var ar = Array.isArray(post.raw.tags_ar) ? post.raw.tags_ar : [];
    var en = Array.isArray(post.raw.tags_en) ? post.raw.tags_en : [];
    var count = Math.max(ar.length, en.length);
    var pairs = [];
    for (var i = 0; i < count; i += 1) {
      var key = en[i] || ar[i] || '';
      if (!key) continue;
      var label = appLang() === 'ar' ? (ar[i] || en[i]) : (en[i] || ar[i]);
      pairs.push({ key: String(key), label: String(label || key) });
    }
    return pairs;
  }

  function formatPostDate(value) {
    var parts = String(value || '').split('-');
    var year = parseInt(parts[0], 10);
    var month = parseInt(parts[1], 10);
    var day = parseInt(parts[2], 10);
    if (!year || !month || !day) return value || '';

    try {
      return new Intl.DateTimeFormat(appLang() === 'ar' ? 'ar-u-nu-latn' : 'en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC'
      }).format(new Date(Date.UTC(year, month - 1, day)));
    } catch (e) {
      return year + '/' + (month < 10 ? '0' + month : String(month)) + '/' + (day < 10 ? '0' + day : String(day));
    }
  }

  function normalizeSearchText(value) {
    return String(value || '').toLowerCase().trim()
      .replace(/[\u064B-\u0652\u0640]/g, '')
      .replace(/[\u0623\u0625\u0622]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647')
      .replace(/\s+/g, ' ');
  }

  function getPostById(id) {
    for (var i = 0; i < postsState.items.length; i += 1) {
      if (postsState.items[i].id === id) return postsState.items[i];
    }
    return null;
  }

  function getVisiblePosts() {
    var query = normalizeSearchText(postsState.query);

    return postsState.items.filter(function (post) {
      if (postsState.dynamic && postsState.categoryFilter) {
        if (core.itemMatchesCategory && !core.itemMatchesCategory(post, postsState.category, postsState.categoryFilter)) return false;
        if (!core.itemMatchesCategory) {
          var cat = postCategoryFor(post);
          if (postsState.category === '__uncategorized__' && cat) return false;
          if (postsState.category !== '__uncategorized__' && (!cat || cat.id !== postsState.category)) return false;
        }
      }
      if (postsState.tag !== 'all') {
        var keys = postTagPairs(post).map(function (pair) { return pair.key; });
        if (keys.indexOf(postsState.tag) === -1) return false;
      }
      if (!query) return true;
      var haystack = normalizeSearchText(post.title() + ' ' + post.summary());
      return haystack.indexOf(query) !== -1;
    });
  }

  function updatePostsStatus() {
    if (!postsStatus) return;
    var count = postsState.visible.length;
    postsStatus.textContent = count === 0 ? tr('posts.empty') : tr('posts.status') + String(count);
  }

  function postTriggerFor(id) {
    var trigger = null;
    Array.prototype.forEach.call(postsGrid ? postsGrid.querySelectorAll('[data-post-id]') : [], function (card) {
      if (card.getAttribute('data-post-id') !== id) return;
      trigger = card.querySelector('.post-card__read');
    });
    return trigger;
  }

  function renderPostCategories() {
    if (!postCategoriesEl) return;
    if (!postsState.dynamic || !postsState.categoryFilter) {
      postCategoriesEl.hidden = true;
      postCategoriesEl.innerHTML = '';
      postsState.category = 'all';
      return;
    }
    postCategoriesEl.hidden = false;
    renderCategoryTabs(
      postCategoriesEl,
      'data-post-category',
      postsState.categoryFilter.tabs,
      postsState.category,
      setPostCategory,
      tr('posts.categories.aria')
    );
  }

  function setPostCategory(key) {
    if (!postsState.categoryFilter || !postsState.categoryFilter.tabs.some(function (tab) { return tab.key === key; })) {
      key = 'all';
    }
    postsState.category = key;
    renderPostCategories();
    renderPostCards();
  }

  function renderPostTags() {
    if (!postsTagsEl) return;

    var tags = [];
    var seen = {};
    postsState.items.forEach(function (post) {
      postTagPairs(post).forEach(function (pair) {
        if (seen[pair.key]) return;
        seen[pair.key] = true;
        tags.push(pair);
      });
    });

    if (postsState.tag !== 'all' && !seen[postsState.tag]) postsState.tag = 'all';

    postsTagsEl.innerHTML = '';

    function addTab(key, label, i18nKey) {
      var button = doc.createElement('button');
      button.type = 'button';
      button.className = 'filter-tab';
      button.setAttribute('data-post-tag', key);
      button.setAttribute('aria-pressed', postsState.tag === key ? 'true' : 'false');

      var span = doc.createElement('span');
      span.textContent = label;
      if (i18nKey) span.setAttribute('data-i18n', i18nKey);
      button.appendChild(span);

      button.addEventListener('click', function () {
        postsState.tag = key;
        Array.prototype.forEach.call(postsTagsEl.querySelectorAll('[data-post-tag]'), function (tab) {
          tab.setAttribute('aria-pressed', tab.getAttribute('data-post-tag') === key ? 'true' : 'false');
        });
        renderPostCards();
      });

      postsTagsEl.appendChild(button);
    }

    addTab('all', tr('posts.filter.all'), 'posts.filter.all');
    tags.forEach(function (pair) { addTab(pair.key, pair.label); });
  }

  function renderPostCards() {
    if (!postsGrid || !postsTemplate || !postsTemplate.content) return;

    postsState.visible = getVisiblePosts();
    postsGrid.innerHTML = '';

    postsState.visible.forEach(function (post) {
      var card = postsTemplate.content.firstElementChild.cloneNode(true);
      card.setAttribute('data-post-id', post.id);

      var media = card.querySelector('.post-card__media');
      var image = card.querySelector('.post-card__media img');
      if (image) {
        image.src = post.cover_image;
        image.alt = post.title();
        applyMediaMetrics(media, image);
      }

      var categoryChip = card.querySelector('.post-card__category');
      if (categoryChip) {
        var categoryText = post.categoryLabel();
        if (categoryText) {
          categoryChip.textContent = categoryText;
          categoryChip.hidden = false;
        } else {
          categoryChip.hidden = true;
        }
      }

      var tagsBox = card.querySelector('.post-card__tags');
      if (tagsBox) {
        postTagPairs(post).forEach(function (pair) {
          var chip = doc.createElement('span');
          chip.className = 'chip post-tag';
          chip.textContent = pair.label;
          tagsBox.appendChild(chip);
        });
      }

      setText(card.querySelector('.post-card__title'), post.title());
      setText(card.querySelector('.post-card__summary'), post.summary());

      var date = card.querySelector('.post-card__date');
      if (date) date.setAttribute('datetime', post.date);
      setText(card.querySelector('.post-card__date-value'), formatPostDate(post.date));
      setText(card.querySelector('.post-card__readtime-value'), post.readTime());

      var read = card.querySelector('.post-card__read');
      if (read) {
        setText(card.querySelector('.post-card__read-label'), tr('posts.read'));
        read.setAttribute('aria-label', tr('posts.read') + ': ' + post.title());
        read.addEventListener('click', function () { openPost(post.id, read); });
      }

      postsGrid.appendChild(card);
    });

    if (postsEmpty) postsEmpty.hidden = postsState.visible.length > 0;
    updatePostsStatus();

    if (postModal && !postModal.hidden && postsState.openId) {
      var refreshedTrigger = postTriggerFor(postsState.openId);
      if (refreshedTrigger) postLastFocused = refreshedTrigger;
    }
  }

  function resetPostCopy() {
    if (postCopyTimer) {
      window.clearTimeout(postCopyTimer);
      postCopyTimer = null;
    }
    if (postCopyBtn) postCopyBtn.classList.remove('is-copied');
    if (postCopyStatus) {
      postCopyStatus.textContent = '';
      postCopyStatus.classList.remove('is-error');
    }
    var label = postCopyBtn ? postCopyBtn.querySelector('.reader__copy-label') : null;
    if (label) label.textContent = tr('posts.modal.copy');
  }

  function fillPostModal(post) {
    if (!postModal || !post) return;

    var categoryChip = doc.getElementById('postModalCategory');
    if (categoryChip) {
      var categoryText = post.categoryLabel();
      if (categoryText) {
        categoryChip.textContent = categoryText;
        categoryChip.hidden = false;
      } else {
        categoryChip.hidden = true;
      }
    }

    var tagsBox = doc.getElementById('postModalTags');
    if (tagsBox) {
      tagsBox.innerHTML = '';
      postTagPairs(post).forEach(function (pair) {
        var chip = doc.createElement('span');
        chip.className = 'chip post-tag';
        chip.textContent = pair.label;
        tagsBox.appendChild(chip);
      });
    }

    setText(doc.getElementById('postModalTitle'), post.title());
    setText(doc.getElementById('postModalSummary'), post.summary());
    setText(doc.getElementById('postModalReadTime'), post.readTime());

    var date = doc.getElementById('postModalDate');
    if (date) {
      date.setAttribute('datetime', post.date);
      date.textContent = formatPostDate(post.date);
    }

    var cover = doc.getElementById('postModalCover');
    if (cover) {
      cover.src = post.cover_image;
      cover.alt = post.title();
      var coverFrame = doc.querySelector('#postModal .reader__cover');
      applyMediaMetrics(coverFrame, cover);
    }

    var body = doc.getElementById('postModalBody');
    if (body) {
      body.innerHTML = '';
      post.content().forEach(function (block) {
        if (!block) return;
        var el;

        if (block.type === 'heading') {
          el = doc.createElement('h3');
          el.textContent = block.text || '';
        } else if (block.type === 'code') {
          el = doc.createElement('pre');
          el.setAttribute('dir', 'ltr');
          var code = doc.createElement('code');
          code.textContent = block.text || '';
          el.appendChild(code);
        } else if (block.type === 'list') {
          el = doc.createElement('ul');
          (Array.isArray(block.items) ? block.items : []).forEach(function (item) {
            var li = doc.createElement('li');
            li.textContent = item;
            el.appendChild(li);
          });
        } else if (block.type === 'quote') {
          el = doc.createElement('blockquote');
          el.textContent = block.text || '';
        } else {
          el = doc.createElement('p');
          el.textContent = block.text || '';
        }

        body.appendChild(el);
      });
      body.hidden = body.children.length === 0;
    }
  }

  function parsePostHash(hash) {
    var match = /^#post=([^&]+)$/.exec(hash || '');
    if (!match) return null;
    try { return decodeURIComponent(match[1]); }
    catch (e) { return match[1]; }
  }

  function openPost(id, trigger, options) {
    options = options || {};
    if (!postModal) return;

    var post = getPostById(id);
    if (!post) return;

    var wasOpen = !postModal.hidden;
    postsState.openId = id;

    if (!wasOpen) postLastFocused = trigger || doc.activeElement;

    fillPostModal(post);
    resetPostCopy();

    if (!wasOpen) {
      postModal.hidden = false;
      root.classList.add('modal-open');
      var closeButton = postModal.querySelector('.modal__close');
      if (closeButton) closeButton.focus();
    } else if (!postModal.contains(doc.activeElement)) {
      var cb = postModal.querySelector('.modal__close');
      if (cb) cb.focus();
    }

    if (postReaderScroll) postReaderScroll.scrollTop = 0;

    var hash = '#post=' + encodeURIComponent(id);
    if (options.fromHistory) {
      postsState.pushed = false;
    } else {
      postsState.pushed = true;
      if (window.history && history.pushState && location.hash !== hash) {
        history.pushState({ portfolioPost: id }, '', hash);
      }
    }
  }

  function closePost(options) {
    options = options || {};
    if (!postModal || postModal.hidden) return;

    var wasPushed = postsState.pushed;

    postModal.hidden = true;
    root.classList.remove('modal-open');
    postsState.openId = null;
    postsState.pushed = false;
    resetPostCopy();

    var returnTo = postLastFocused;
    postLastFocused = null;
    if (returnTo && typeof returnTo.focus === 'function' && doc.contains(returnTo)) returnTo.focus();

    if (options.fromHistory) return;

    if (wasPushed && window.history && history.back) {
      /* Removes the entry we pushed, so Back stays symmetric. */
      history.back();
    } else if (parsePostHash(location.hash) && window.history && history.replaceState) {
      /* Deep-linked entry: clear the hash without adding a history entry. */
      history.replaceState(null, '', location.pathname + location.search);
    }
  }

  function handlePostLocation() {
    if (!postsState.ready) return;

    var id = parsePostHash(location.hash);

    if (id) {
      if (postsState.openId === id) return;
      if (!getPostById(id)) {
        if (window.history && history.replaceState) {
          history.replaceState(null, '', location.pathname + location.search);
        }
        return;
      }
      openPost(id, postTriggerFor(id), { fromHistory: true });
    } else if (postsState.openId) {
      closePost({ fromHistory: true });
    }
  }

  function fallbackCopyText(text) {
    try {
      var area = doc.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-1000px';
      area.style.opacity = '0';
      doc.body.appendChild(area);
      area.select();
      var ok = doc.execCommand('copy');
      doc.body.removeChild(area);
      return !!ok;
    } catch (e) {
      return false;
    }
  }

  function showCopyFeedback(ok) {
    if (postCopyTimer) {
      window.clearTimeout(postCopyTimer);
      postCopyTimer = null;
    }

    var label = postCopyBtn ? postCopyBtn.querySelector('.reader__copy-label') : null;
    if (postCopyBtn) postCopyBtn.classList.toggle('is-copied', ok);
    if (label) label.textContent = ok ? tr('posts.modal.copied') : tr('posts.modal.copy');

    if (postCopyStatus) {
      /* Clear first so screen readers announce the same message again. */
      postCopyStatus.textContent = '';
      postCopyStatus.classList.toggle('is-error', !ok);
      var message = ok ? tr('posts.modal.copyStatus') : tr('posts.modal.copyError');
      window.setTimeout(function () {
        if (postCopyStatus) postCopyStatus.textContent = message;
      }, 40);
    }

    postCopyTimer = window.setTimeout(function () {
      if (postCopyBtn) postCopyBtn.classList.remove('is-copied');
      if (label) label.textContent = tr('posts.modal.copy');
      if (postCopyStatus) {
        postCopyStatus.textContent = '';
        postCopyStatus.classList.remove('is-error');
      }
      postCopyTimer = null;
    }, 3000);
  }

  function copyPostLink() {
    var url = location.href;

    function fallback() {
      showCopyFeedback(fallbackCopyText(url));
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(
        function () { showCopyFeedback(true); },
        fallback
      );
    } else {
      fallback();
    }
  }

  if (postSearch) {
    postSearch.addEventListener('input', function () {
      postsState.query = postSearch.value;
      if (postSearchClear) postSearchClear.hidden = postSearch.value.length === 0;
      renderPostCards();
    });
  }

  if (postSearchClear && postSearch) {
    postSearchClear.addEventListener('click', function () {
      postSearch.value = '';
      postsState.query = '';
      postSearchClear.hidden = true;
      renderPostCards();
      postSearch.focus();
    });
  }

  if (postModal) {
    Array.prototype.forEach.call(postModal.querySelectorAll('[data-post-close]'), function (el) {
      el.addEventListener('click', function () { closePost(); });
    });

    if (postCopyBtn) postCopyBtn.addEventListener('click', copyPostLink);

    doc.addEventListener('keydown', function (event) {
      if (postModal.hidden) return;

      if (event.key === 'Escape' || event.key === 'Esc') {
        event.preventDefault();
        closePost();
        return;
      }

      trapTabKey(event, postModal);
    });

    window.addEventListener('popstate', handlePostLocation);
    window.addEventListener('hashchange', handlePostLocation);
  }

  function rebuildPostCategoryFilter() {
    postsState.categoryFilter = core.buildCategoryFilters
      ? core.buildCategoryFilters(postsState.categoriesRaw, postsState.items, appLang(), {
        allLabel: tr('posts.filter.all'),
        uncategorizedLabel: tr('category.uncategorized')
      })
      : null;
    postsState.dynamic = !!(postsState.categoryFilter && postsState.categoryFilter.dynamic);
  }

  function initPosts(rawItems, rawCategories) {
    postsState.categoriesRaw = Array.isArray(rawCategories) ? rawCategories : [];
    postsState.items = rawItems.map(normalizePost).filter(Boolean);
    postsState.ready = true;
    rebuildPostCategoryFilter();
    if (!postsState.categoryFilter || !postsState.categoryFilter.tabs.some(function (tab) { return tab.key === postsState.category; })) {
      postsState.category = 'all';
    }

    if (postsGrid) postsGrid.setAttribute('aria-busy', 'false');

    renderPostCategories();
    renderPostTags();
    renderPostCards();

    /* Open a shared deep link once the posts are ready. */
    var deepId = parsePostHash(location.hash);
    if (deepId) {
      if (getPostById(deepId)) openPost(deepId, postTriggerFor(deepId), { fromHistory: true });
      else if (window.history && history.replaceState) {
        history.replaceState(null, '', location.pathname + location.search);
      }
    }
  }

  function bootPosts() {
    if (!postsGrid) return;

    if (!window.fetch || window.location.protocol === 'file:') {
      initPosts(POSTS_FALLBACK);
      return;
    }

    window.fetch('data/posts.json', { cache: 'no-cache' })
      .then(function (response) {
        if (!response.ok) throw new Error('posts.json ' + response.status);
        return response.json();
      })
      .then(function (data) {
        var items = Array.isArray(data) ? data : (data && data.items);
        if (!items || !items.length) throw new Error('posts data is empty');
        initPosts(items, data && !Array.isArray(data) ? data.categories : []);
      })
      .catch(function () {
        initPosts(POSTS_FALLBACK);
      });
  }

  doc.addEventListener('languagechange', function () {
    if (!postsState.ready) return;

    var openId = postsState.openId;
    rebuildPostCategoryFilter();
    renderPostCategories();
    renderPostTags();
    renderPostCards();

    if (postModal && !postModal.hidden && openId) {
      var post = getPostById(openId);
      if (post) {
        fillPostModal(post);
        resetPostCopy();
      }
    }
  });

  bootPosts();

  /* =======================================================
     11. Contact: platform links, copy email, quick form
     ======================================================= */

  var SOCIAL_ORDER = ['scholar', 'orcid', 'github', 'linkedin', 'youtube', 'instagram', 'tiktok', 'telegram', 'telegram_channel', 'website'];

  var SOCIAL_ICONS = {
    scholar: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4 2 9l10 5 10-5-10-5Z"></path><path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5"></path></svg>',
    orcid: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-2.1 4.6a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3ZM8.8 9.7h2.1v8.1H8.8V9.7Zm4.3 0h3.1c2.3 0 3.6 1.4 3.6 4s-1.4 4.1-3.6 4.1h-3.1V9.7Zm2 1.7v4.7h1c1.3 0 1.9-.8 1.9-2.4 0-1.5-.6-2.3-1.9-2.3h-1Z"></path></svg>',
    github: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"></path></svg>',
    linkedin: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3zM10 9h3.8v1.7h.05c.53-.95 1.83-1.95 3.77-1.95 4.03 0 4.78 2.5 4.78 5.75V21h-4v-5.6c0-1.34-.03-3.06-1.9-3.06-1.9 0-2.2 1.45-2.2 2.96V21h-4z"></path></svg>',
    youtube: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M21.6 7.2a2.8 2.8 0 0 0-2-2C17.9 4.8 12 4.8 12 4.8s-5.9 0-7.6.4a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2 12a29 29 0 0 0 .4 4.8 2.8 2.8 0 0 0 2 2c1.7.4 7.6.4 7.6.4s5.9 0 7.6-.4a2.8 2.8 0 0 0 2-2A29 29 0 0 0 22 12a29 29 0 0 0-.4-4.8ZM10 15.2V8.8l5.5 3.2Z"></path></svg>',
    instagram: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17" cy="7" r="1" fill="currentColor" stroke="none"></circle></svg>',
    tiktok: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M16.5 3h-2.6v11.2a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9a5.3 5.3 0 1 0 4.4 5.2V8.6a5.6 5.6 0 0 0 3.3 1.1V7.1a3.3 3.3 0 0 1-3.3-3.3Z"></path></svg>',
    telegram: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M21.4 4.3a1 1 0 0 0-1-.2L2.9 11.4c-.8.3-.8 1.4 0 1.7l4.3 1.4 1.7 5.1c.2.7 1.1.9 1.6.4l2.3-2.3 4.4 3.2c.6.4 1.4.1 1.6-.6l3-14.9a1 1 0 0 0-.4-1.1ZM9.1 14.2l8-6.7-6.2 7.4-.2 3.1-1.6-3.8Z"></path></svg>',
    telegram_channel: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M21.4 4.3a1 1 0 0 0-1-.2L2.9 11.4c-.8.3-.8 1.4 0 1.7l4.3 1.4 1.7 5.1c.2.7 1.1.9 1.6.4l2.3-2.3 4.4 3.2c.6.4 1.4.1 1.6-.6l3-14.9a1 1 0 0 0-.4-1.1ZM9.1 14.2l8-6.7-6.2 7.4-.2 3.1-1.6-3.8Z"></path></svg>',
    website: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"></path></svg>',
    facebook: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.6-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H8v3h2.5V21h3Z"></path></svg>',
    x: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M17.6 3h2.9l-6.4 7.3L21.6 21h-5.9l-4.6-6-5.3 6H2.9l6.8-7.8L2.4 3h6l4.2 5.5L17.6 3Zm-1 16.2h1.6L7.5 4.7H5.8l10.8 14.5Z"></path></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.1-.2 0-.4.1-.5l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1.1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2-.1-.1-.2-.2-.4-.3Z"></path></svg>',
    globe: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"></path></svg>',
    link: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1.5 1.5"></path><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1.5-1.5"></path></svg>'
  };

  /** Resolve the single source of truth for profile links (links[] or legacy social). */
  function profileLinks(profile) {
    if (core.resolveLinks) return core.resolveLinks(profile);
    var social = profile && profile.social ? profile.social : {};
    var out = [];
    SOCIAL_ORDER.forEach(function (key, i) {
      if (!social[key]) return;
      out.push({ id: key, platform: key, url: social[key], icon: key, order: i, visible: true });
    });
    return out;
  }

  function linkDisplayLabel(link) {
    if (core.linkLabel) {
      var label = core.linkLabel(link, appLang());
      if (label) return label;
    }
    var i18n = tr('social.' + (link.platform || link.id || ''));
    if (i18n && i18n !== 'social.' + (link.platform || link.id || '')) return i18n;
    return (appLang() === 'en' ? (link.label_en || link.label_ar) : (link.label_ar || link.label_en)) || link.platform || '';
  }

  function linkAnchor(link, className) {
    var anchor = doc.createElement('a');
    var label = linkDisplayLabel(link);
    anchor.className = className;
    anchor.href = link.url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.setAttribute('aria-label', label);
    anchor.setAttribute('title', label);
    anchor.setAttribute('data-link-platform', link.platform || 'custom');
    anchor.setAttribute('data-link-kind', link.kind || 'external');
    var iconKey = link.icon || link.platform || 'website';
    anchor.innerHTML = SOCIAL_ICONS[iconKey] || SOCIAL_ICONS[link.platform] || SOCIAL_ICONS.link;
    return anchor;
  }

  function renderProfileLinks(profile) {
    var links = profileLinks(profile);

    /* Hero: replace static markup so every Studio link (and only visible ones) appears. */
    var heroList = doc.querySelector('.hero .social');
    if (heroList) {
      heroList.innerHTML = '';
      links.forEach(function (link) {
        var item = doc.createElement('li');
        item.appendChild(linkAnchor(link, 'social__link'));
        heroList.appendChild(item);
      });
      heroList.hidden = links.length === 0;
    }

    /* Top navbar: compact strip of the same visible links. */
    var headerList = doc.getElementById('headerSocial');
    if (headerList) {
      headerList.innerHTML = '';
      links.forEach(function (link) {
        headerList.appendChild(linkAnchor(link, 'social__link header__link'));
      });
      headerList.hidden = links.length === 0;
    }

    /* Direct-contact section. */
    var list = doc.getElementById('contactSocial');
    if (list) {
      list.innerHTML = '';
      links.forEach(function (link) {
        var item = doc.createElement('li');
        item.appendChild(linkAnchor(link, 'social__link contact-social__link'));
        list.appendChild(item);
      });
      var section = list.closest ? list.closest('.contact-social') : null;
      if (section) section.hidden = links.length === 0;
    }
  }

  function setContactEndpoint(endpoint) {
    contactEndpoint = typeof endpoint === 'string' ? endpoint.trim() : '';
    var note = doc.getElementById('cfNote');
    if (note) note.hidden = !!contactEndpoint;
  }

  /* ---------- Copy email ---------- */
  var emailCopyBtn = doc.getElementById('emailCopyBtn');
  var emailCopyStatus = doc.getElementById('emailCopyStatus');
  var emailCopyTimer = null;

  function resetEmailCopy() {
    if (emailCopyTimer) {
      window.clearTimeout(emailCopyTimer);
      emailCopyTimer = null;
    }
    if (emailCopyBtn) emailCopyBtn.classList.remove('is-copied');
    if (emailCopyStatus) {
      emailCopyStatus.textContent = '';
      emailCopyStatus.classList.remove('is-error');
    }
    var label = emailCopyBtn ? emailCopyBtn.querySelector('.contact-email__copy-label') : null;
    if (label) label.textContent = tr('contact.copy');
  }

  function showEmailCopyFeedback(ok) {
    if (emailCopyTimer) {
      window.clearTimeout(emailCopyTimer);
      emailCopyTimer = null;
    }

    var label = emailCopyBtn ? emailCopyBtn.querySelector('.contact-email__copy-label') : null;
    if (emailCopyBtn) emailCopyBtn.classList.toggle('is-copied', ok);
    if (label) label.textContent = ok ? tr('contact.copied') : tr('contact.copy');

    if (emailCopyStatus) {
      emailCopyStatus.textContent = '';
      emailCopyStatus.classList.toggle('is-error', !ok);
      var message = ok ? tr('contact.copyStatus') : tr('contact.copyError');
      window.setTimeout(function () {
        if (emailCopyStatus) emailCopyStatus.textContent = message;
      }, 40);
    }

    emailCopyTimer = window.setTimeout(resetEmailCopy, 3000);
  }

  function copyEmail() {
    var email = (profileState.data && profileState.data.email) || '';
    if (!email) {
      showEmailCopyFeedback(false);
      return;
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(
        function () { showEmailCopyFeedback(true); },
        function () { showEmailCopyFeedback(fallbackCopyText(email)); }
      );
    } else {
      showEmailCopyFeedback(fallbackCopyText(email));
    }
  }

  if (emailCopyBtn) emailCopyBtn.addEventListener('click', copyEmail);

  /* ---------- Quick contact form ---------- */
  var contactForm = doc.getElementById('contactForm');
  var cfStatus = doc.getElementById('cfStatus');
  var cfSubmit = doc.getElementById('cfSubmit');
  var contactSending = false;

  var CF_FIELDS = [
    { name: 'name', id: 'cfName', min: 2, message: 'contact.form.nameShort' },
    { name: 'email', id: 'cfEmail', email: true, message: 'contact.form.emailInvalid' },
    { name: 'subject', id: 'cfSubject', min: 3, message: 'contact.form.subjectShort' },
    { name: 'message', id: 'cfMessage', min: 10, message: 'contact.form.messageShort' }
  ];

  function cfInput(field) { return doc.getElementById(field.id); }
  function cfError(field) { return doc.getElementById(field.id + 'Error'); }

  function validateField(field) {
    var input = cfInput(field);
    if (!input) return '';

    var value = input.value.trim();
    var message = '';

    if (!value) {
      message = tr('contact.form.required');
    } else if (field.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      message = tr(field.message);
    } else if (field.min && value.length < field.min) {
      message = tr(field.message);
    }

    var error = cfError(field);
    if (error) error.textContent = message;
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    input.classList.toggle('is-invalid', !!message);

    return message;
  }

  function setFormStatus(message, kind) {
    if (!cfStatus) return;
    cfStatus.textContent = '';
    cfStatus.classList.remove('is-success', 'is-error');
    if (kind) cfStatus.classList.add(kind);
    if (!message) return;

    window.setTimeout(function () {
      if (cfStatus) cfStatus.textContent = message;
    }, 40);
  }

  function setSending(on) {
    contactSending = on;
    if (!cfSubmit) return;
    cfSubmit.disabled = on;
    var label = cfSubmit.querySelector('.contact-form__submit-label');
    if (label) label.textContent = on ? tr('contact.form.sending') : tr('contact.form.submit');
  }

  function buildMailto(values, email) {
    var body = values.message + '\n\n— ' + values.name + '\n' + values.email;
    return 'mailto:' + email +
      '?subject=' + encodeURIComponent(values.subject) +
      '&body=' + encodeURIComponent(body);
  }

  function sendToEndpoint(values) {
    setSending(true);
    setFormStatus('', null);

    window.fetch(contactEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        name: values.name,
        email: values.email,
        subject: values.subject,
        message: values.message,
        _subject: values.subject
      })
    }).then(function (response) {
      if (!response.ok) throw new Error('form ' + response.status);
      setSending(false);
      contactForm.reset();
      CF_FIELDS.forEach(function (field) {
        var input = cfInput(field);
        if (input) {
          input.classList.remove('is-invalid');
          input.removeAttribute('aria-invalid');
        }
        var error = cfError(field);
        if (error) error.textContent = '';
      });
      setFormStatus(tr('contact.form.success'), 'is-success');
    }).catch(function () {
      setSending(false);
      setFormStatus(tr('contact.form.error'), 'is-error');
    });
  }

  if (contactForm) {
    CF_FIELDS.forEach(function (field) {
      var input = cfInput(field);
      if (!input) return;

      input.addEventListener('blur', function () { validateField(field); });
      input.addEventListener('input', function () {
        if (input.getAttribute('aria-invalid') === 'true') validateField(field);
      });
    });

    contactForm.addEventListener('submit', function (event) {
      event.preventDefault();
      if (contactSending) return;

      var values = {};
      var firstInvalid = null;

      CF_FIELDS.forEach(function (field) {
        var input = cfInput(field);
        values[field.name] = input ? input.value.trim() : '';
        if (validateField(field) && !firstInvalid) firstInvalid = input;
      });

      if (firstInvalid) {
        setFormStatus(tr('contact.form.invalid'), 'is-error');
        firstInvalid.focus();
        return;
      }

      var email = (profileState.data && profileState.data.email) || '';

      if (!contactEndpoint) {
        if (!email) {
          setFormStatus(tr('contact.form.error'), 'is-error');
          return;
        }
        window.location.href = buildMailto(values, email);
        setFormStatus(tr('contact.form.mailtoStatus'), 'is-success');
        return;
      }

      sendToEndpoint(values);
    });
  }

  /* ---------- Back to top ---------- */
  var backToTop = doc.getElementById('backToTop');

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });

      var home = doc.getElementById('home');
      if (home) {
        home.setAttribute('tabindex', '-1');
        home.focus({ preventScroll: true });
      }
    });
  }

  /* ---------- Re-render contact text on language change ---------- */
  doc.addEventListener('languagechange', function () {
    if (!profileState.data) return;

    applyProfileTexts();
    renderProfileLinks(profileState.data);
    resetEmailCopy();

    if (cfSubmit && !contactSending) {
      var label = cfSubmit.querySelector('.contact-form__submit-label');
      if (label) label.textContent = tr('contact.form.submit');
    }

    CF_FIELDS.forEach(function (field) {
      var input = cfInput(field);
      if (input && input.getAttribute('aria-invalid') === 'true') validateField(field);
    });
  });

  /* =======================================================
     12. Keep menu labels correct after language change
     ======================================================= */
  doc.addEventListener('languagechange', function () {
    if (!menuToggle || !nav) return;
    var isOpen = nav.classList.contains('is-open');
    var key = isOpen ? 'nav.menuClose' : 'nav.menuOpen';
    menuToggle.setAttribute('data-i18n-aria', key);
    if (window.I18N) {
      menuToggle.setAttribute('aria-label', window.I18N.t(key, window.I18N.getLanguage()));
    }
  });

  /* Offline / file://: hydrate the static markup from the built-in profile. */
  if (profileUseFallback) applyProfile(PROFILE_FALLBACK);

  /* Expose a tiny namespace for future steps (apps/posts rendering) */
  window.Portfolio = {
    version: '1.0.0',
    applyProfile: applyProfile
  };

})();
