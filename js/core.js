/* =========================================================
   core.js — shared public data normalizers
   Pure helpers used by the public site (and Node tests) for:
   - unified profile links (links[] with legacy social fallback)
   - categories (sorting, labels, visibility, counts, filters)
   - app releases (latest by version data, older versions newest→oldest)
   - shared image metrics / orientation classification
   Exposed as window.PortfolioCore (and module.exports in Node).
   ES5 syntax — no build step, no dependencies.
   ========================================================= */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.PortfolioCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var URL_RE = /^https?:\/\/\S+$/i;
  var SLUG_RE = /^[a-z0-9][a-z0-9_-]*$/;
  var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

  function trim(value) {
    return typeof value === 'string' ? value.trim() : '';
  }

  function uniqueStrings(value) {
    var list = Array.isArray(value) ? value : [];
    var out = [];
    for (var i = 0; i < list.length; i += 1) {
      var item = trim(list[i]);
      if (item && out.indexOf(item) === -1) out.push(item);
    }
    return out;
  }

  function safeUrl(value) {
    var text = trim(value);
    return text && URL_RE.test(text) && text.length <= 2048 ? text : '';
  }

  function pickLang(ar, en, lang) {
    return lang === 'en' ? (trim(en) || trim(ar)) : (trim(ar) || trim(en));
  }

  /* =======================================================
     Versions & releases
     ======================================================= */

  function versionKey(value) {
    return trim(value).toLowerCase().replace(/^v/, '');
  }

  /** Mirrors the backend's version_sort_key (numeric segments; release > pre-release). */
  function versionSortKey(value) {
    var text = trim(value).toLowerCase();
    if (text.charAt(0) === 'v') text = text.slice(1);
    var match = /^([^-+]*)(?:([-+])(.+))?$/.exec(text) || [];
    var core = match[1] || '';
    var suffix = match[3] || '';
    var parts = core.split('.').slice(0, 4);
    var numbers = [];
    for (var i = 0; i < parts.length; i += 1) {
      var n = parseInt(parts[i], 10);
      numbers.push(isFinite(n) ? n : 0);
    }
    while (numbers.length < 4) numbers.push(0);
    return { numbers: numbers, stable: suffix ? 0 : 1, suffix: suffix };
  }

  /** Returns <0 when a < b, 0 when equal, >0 when a > b. */
  function compareVersions(a, b) {
    var ka = versionSortKey(a);
    var kb = versionSortKey(b);
    for (var i = 0; i < 4; i += 1) {
      if (ka.numbers[i] !== kb.numbers[i]) return ka.numbers[i] - kb.numbers[i];
    }
    if (ka.stable !== kb.stable) return ka.stable - kb.stable;
    if (ka.suffix < kb.suffix) return -1;
    if (ka.suffix > kb.suffix) return 1;
    return 0;
  }

  /** Sanitize an older-versions array: valid entries only, newest → oldest, unique. */
  function normalizeVersions(raw) {
    if (!Array.isArray(raw)) return [];
    var out = [];
    var seen = {};
    for (var i = 0; i < raw.length; i += 1) {
      var row = raw[i];
      if (!row || typeof row !== 'object') continue;
      var version = trim(row.version);
      var url = safeUrl(row.url);
      if (!version || !url) continue;
      var key = versionKey(version);
      if (!key || seen[key]) continue;
      seen[key] = true;
      var date = trim(row.date);
      if (date && !DATE_RE.test(date)) date = '';
      out.push({
        version: version,
        date: date,
        url: url,
        notes: trim(row.notes)
      });
    }
    out.sort(function (a, b) {
      var diff = compareVersions(b.version, a.version);
      if (diff !== 0) return diff;
      return String(b.date || '').localeCompare(String(a.date || ''));
    });
    return out;
  }

  /**
   * Resolve an app's main release and older versions from its stored fields.
   * The latest version by version data (not insertion order) is always main;
   * all remaining entries with a valid download URL are returned newest→oldest.
   */
  function resolveReleases(raw) {
    var app = raw && typeof raw === 'object' ? raw : {};
    var mainVersion = trim(app.version);
    var mainUrl = safeUrl(app.download_url);
    var older = normalizeVersions(app.versions);
    if (!older.length) {
      return {
        version: mainVersion,
        download_url: mainUrl,
        older: [],
        has_versions: false
      };
    }

    var entries = [];
    var seen = {};
    if (mainVersion || mainUrl) {
      if (mainUrl) {
        entries.push({ version: mainVersion || older[0].version, date: '', url: mainUrl, notes: '', main: true });
        if (mainVersion) seen[versionKey(mainVersion)] = true;
      }
    }
    for (var i = 0; i < older.length; i += 1) {
      var entry = older[i];
      var key = versionKey(entry.version);
      if (seen[key]) continue;
      seen[key] = true;
      entries.push({
        version: entry.version,
        date: entry.date || '',
        url: entry.url,
        notes: entry.notes || '',
        main: false
      });
    }
    if (!entries.length) {
      return { version: mainVersion, download_url: mainUrl, older: [], has_versions: false };
    }
    entries.sort(function (a, b) {
      var diff = compareVersions(b.version, a.version);
      if (diff !== 0) return diff;
      return String(b.date || '').localeCompare(String(a.date || ''));
    });
    var latest = entries[0];
    var rest = [];
    for (var j = 1; j < entries.length; j += 1) {
      rest.push({
        version: entries[j].version,
        date: entries[j].date || '',
        url: entries[j].url,
        notes: entries[j].notes || ''
      });
    }
    return {
      version: latest.version,
      download_url: latest.url,
      older: rest,
      has_versions: rest.length > 0
    };
  }

  /* =======================================================
     Categories
     ======================================================= */

  function normalizeCategories(raw) {
    if (!Array.isArray(raw)) return [];
    var out = [];
    var seen = {};
    for (var i = 0; i < raw.length; i += 1) {
      var row = raw[i];
      if (!row || typeof row !== 'object') continue;
      var id = trim(row.id).toLowerCase();
      if (!id || !SLUG_RE.test(id) || seen[id]) continue;
      seen[id] = true;
      var order = Number(row.order);
      out.push({
        id: id,
        name_ar: trim(row.name_ar) || id,
        name_en: trim(row.name_en) || trim(row.name_ar) || id,
        description_ar: trim(row.description_ar),
        description_en: trim(row.description_en),
        image: typeof row.image === 'string' ? row.image.trim() : '',
        icon: trim(row.icon).toLowerCase(),
        order: isFinite(order) ? Math.max(0, Math.trunc(order)) : i,
        hidden: row.hidden === true,
        show_empty: row.show_empty === true,
        _index: i
      });
    }
    out.sort(function (a, b) {
      if (a.order !== b.order) return a.order - b.order;
      return a._index - b._index;
    });
    return out;
  }

  function categoryMap(categories) {
    var map = {};
    for (var i = 0; i < categories.length; i += 1) map[categories[i].id] = categories[i];
    return map;
  }

  function categoryName(category, lang) {
    if (!category) return '';
    return pickLang(category.name_ar, category.name_en, lang);
  }

  function categoryDescription(category, lang) {
    if (!category) return '';
    return pickLang(category.description_ar, category.description_en, lang);
  }

  /**
   * Build public category filters for one page.
   * - dynamic=true only when the doc has at least one valid category.
   * - Hidden categories are never offered as tabs (items stay reachable in All).
   * - Empty categories appear only when show_empty=true.
   * - An "__uncategorized__" tab appears when some items have no visible category.
   */
  function buildCategoryFilters(rawCategories, items, lang, options) {
    options = options || {};
    var allLabel = options.allLabel || (lang === 'en' ? 'All' : 'الكل');
    var uncategorizedLabel = options.uncategorizedLabel || (lang === 'en' ? 'Uncategorized' : 'غير مصنف');
    var categories = normalizeCategories(rawCategories);
    var list = Array.isArray(items) ? items : [];
    var dynamic = categories.length > 0;
    var map = categoryMap(categories);
    var counts = {};
    var uncategorized = 0;

    for (var i = 0; i < list.length; i += 1) {
      var item = list[i] || {};
      var cid = trim(item.category_id).toLowerCase();
      var cat = cid ? map[cid] : null;
      if (cat && !cat.hidden) counts[cid] = (counts[cid] || 0) + 1;
      else uncategorized += 1;
    }

    var tabs = [{ key: 'all', label: allLabel, count: list.length, kind: 'all' }];
    if (dynamic) {
      for (var j = 0; j < categories.length; j += 1) {
        var c = categories[j];
        if (c.hidden) continue;
        var count = counts[c.id] || 0;
        if (count === 0 && !c.show_empty) continue;
        tabs.push({
          key: c.id,
          label: categoryName(c, lang),
          description: categoryDescription(c, lang),
          image: c.image,
          icon: c.icon,
          count: count,
          kind: 'category',
          category: c
        });
      }
      if (uncategorized > 0) {
        tabs.push({ key: '__uncategorized__', label: uncategorizedLabel, count: uncategorized, kind: 'uncategorized' });
      }
    }
    return {
      dynamic: dynamic,
      categories: categories,
      map: map,
      counts: counts,
      uncategorized: uncategorized,
      tabs: tabs
    };
  }

  /** Resolve the visible category assigned to an item (hidden/missing → null). */
  function categoryForItem(item, map) {
    if (!item || !map) return null;
    var cid = trim(item.category_id).toLowerCase();
    if (!cid) return null;
    var cat = map[cid];
    return cat && !cat.hidden ? cat : null;
  }

  /** Does an item belong to the active category filter key? */
  function itemMatchesCategory(item, key, filter) {
    if (!key || key === 'all') return true;
    if (!filter || !filter.dynamic) return true;
    var cat = categoryForItem(item, filter.map);
    if (key === '__uncategorized__') return !cat;
    return !!cat && cat.id === key;
  }

  /* =======================================================
     Unified profile links
     ======================================================= */

  var PLATFORM_LABELS = {
    github: { ar: 'GitHub', en: 'GitHub' },
    scholar: { ar: 'Google Scholar', en: 'Google Scholar' },
    linkedin: { ar: 'LinkedIn', en: 'LinkedIn' },
    orcid: { ar: 'ORCID', en: 'ORCID' },
    youtube: { ar: 'YouTube', en: 'YouTube' },
    instagram: { ar: 'Instagram', en: 'Instagram' },
    tiktok: { ar: 'TikTok', en: 'TikTok' },
    telegram: { ar: 'Telegram', en: 'Telegram' },
    telegram_channel: { ar: 'قناة صُنّاع للأعمال البرمجية', en: "Suna'a Software Channel" },
    website: { ar: 'الموقع الشخصي', en: 'Personal website' },
    facebook: { ar: 'Facebook', en: 'Facebook' },
    x: { ar: 'منصة X', en: 'X (Twitter)' },
    whatsapp: { ar: 'واتساب', en: 'WhatsApp' },
    custom: { ar: 'رابط خارجي', en: 'External link' }
  };

  var SOCIAL_ORDER = [
    'scholar', 'orcid', 'github', 'linkedin', 'youtube',
    'instagram', 'tiktok', 'telegram', 'telegram_channel', 'website'
  ];

  function platformDefaultLabel(platform, lang) {
    var info = PLATFORM_LABELS[platform];
    if (!info) return platform;
    return lang === 'en' ? info.en : info.ar;
  }

  function linkLabel(link, lang) {
    if (!link) return '';
    var label = pickLang(link.label_ar, link.label_en, lang);
    return label || platformDefaultLabel(link.platform, lang) || link.id || '';
  }

  function linksFromSocial(social) {
    var data = social && typeof social === 'object' ? social : {};
    var keys = SOCIAL_ORDER.slice();
    for (var extra in data) {
      if (Object.prototype.hasOwnProperty.call(data, extra) && keys.indexOf(extra) === -1) keys.push(extra);
    }
    var out = [];
    var order = 0;
    for (var i = 0; i < keys.length; i += 1) {
      var key = keys[i];
      var url = safeUrl(data[key]);
      if (!url) continue;
      var known = Object.prototype.hasOwnProperty.call(PLATFORM_LABELS, key);
      out.push({
        id: key,
        platform: known ? key : 'custom',
        label_ar: known ? PLATFORM_LABELS[key].ar : key,
        label_en: known ? PLATFORM_LABELS[key].en : key,
        url: url,
        kind: key === 'website' ? 'personal' : (known ? 'social' : 'external'),
        icon: known ? key : 'link',
        order: order,
        visible: true
      });
      order += 1;
    }
    return out;
  }

  /**
   * Resolve visible profile links once. When profile.links is a non-empty array
   * it is the single source of truth; otherwise derive from legacy profile.social.
   */
  function resolveLinks(profile) {
    var doc = profile && typeof profile === 'object' ? profile : {};
    if (Array.isArray(doc.links) && doc.links.length) {
      var out = [];
      var ids = {};
      for (var i = 0; i < doc.links.length; i += 1) {
        var row = doc.links[i];
        if (!row || typeof row !== 'object') continue;
        if (row.visible === false) continue;
        var url = safeUrl(row.url);
        if (!url) continue;
        var platform = trim(row.platform).toLowerCase() || 'custom';
        var id = trim(row.id).toLowerCase() || platform;
        if (ids[id]) {
          var base = id;
          var n = 2;
          while (ids[base + '-' + n]) n += 1;
          id = base + '-' + n;
        }
        ids[id] = true;
        var order = Number(row.order);
        out.push({
          id: id,
          platform: platform,
          label_ar: trim(row.label_ar) || platformDefaultLabel(platform, 'ar'),
          label_en: trim(row.label_en) || trim(row.label_ar) || platformDefaultLabel(platform, 'en'),
          url: url,
          kind: trim(row.kind).toLowerCase() || 'external',
          icon: trim(row.icon).toLowerCase() || (platform === 'custom' ? 'link' : platform),
          order: isFinite(order) ? order : i,
          visible: true,
          _index: i
        });
      }
      out.sort(function (a, b) {
        if (a.order !== b.order) return a.order - b.order;
        return a._index - b._index;
      });
      return out;
    }
    return linksFromSocial(doc.social);
  }

  /* =======================================================
     Image metrics (shared with studio/images.py and admin)
     ======================================================= */

  function imageOrientation(width, height) {
    var w = Number(width) || 0;
    var h = Number(height) || 0;
    if (!w || !h || w < 0 || h < 0) return 'unknown';
    var ratio = w / h;
    if (Math.abs(ratio - 1) <= 0.05) return 'square';
    return ratio > 1 ? 'landscape' : 'portrait';
  }

  function aspectClass(width, height) {
    var orientation = imageOrientation(width, height);
    if (orientation === 'square') return 'is-square';
    if (orientation === 'portrait') return 'is-portrait';
    return 'is-landscape';
  }

  function ratioText(width, height) {
    var w = Number(width) || 0;
    var h = Number(height) || 0;
    if (!w || !h) return '?';
    var ratio = w / h;
    if (Math.abs(ratio - 1) <= 0.03) return '1:1';
    if (Math.abs(ratio - 4 / 3) <= 0.06) return '4:3';
    if (Math.abs(ratio - 3 / 2) <= 0.06) return '3:2';
    if (Math.abs(ratio - 16 / 10) <= 0.06) return '16:10';
    if (Math.abs(ratio - 16 / 9) <= 0.06) return '16:9';
    if (Math.abs(ratio - 4 / 5) <= 0.06) return '4:5';
    if (Math.abs(ratio - 2 / 3) <= 0.06) return '2:3';
    if (Math.abs(ratio - 3 / 4) <= 0.06) return '3:4';
    if (Math.abs(ratio - 9 / 16) <= 0.06) return '9:16';
    return ratio > 1 ? ratio.toFixed(2) + ':1' : '1:' + (1 / ratio).toFixed(2);
  }

  function imageMetrics(width, height) {
    var w = Math.max(0, Math.round(Number(width) || 0));
    var h = Math.max(0, Math.round(Number(height) || 0));
    var orientation = imageOrientation(w, h);
    return {
      width: w,
      height: h,
      orientation: orientation,
      aspect: w && h ? w / h : 0,
      aspect_class: aspectClass(w, h),
      ratio_text: ratioText(w, h)
    };
  }

  /**
   * Record natural metrics on a media frame/image once pixels are available.
   * Never changes width/height styles — CSS uses data-orientation to preserve
   * the natural aspect ratio (no crop/stretch).
   */
  function applyImageMetrics(frame, img) {
    if (!frame || !img) return null;
    if (img.__portfolioMetricsBound) {
      if (img.complete && img.naturalWidth && img.__portfolioMetricsUpdate) img.__portfolioMetricsUpdate();
      return { update: img.__portfolioMetricsUpdate };
    }
    function update() {
      var w = img.naturalWidth || 0;
      var h = img.naturalHeight || 0;
      if (!w || !h) {
        frame.removeAttribute('data-orientation');
        frame.removeAttribute('data-aspect');
        frame.removeAttribute('data-ratio');
        frame.removeAttribute('data-natural');
        frame.classList.remove('is-landscape', 'is-portrait', 'is-square', 'is-media-error');
        return;
      }
      var m = imageMetrics(w, h);
      frame.setAttribute('data-orientation', m.orientation);
      frame.setAttribute('data-aspect', m.aspect_class.replace('is-', ''));
      frame.setAttribute('data-ratio', m.ratio_text);
      frame.setAttribute('data-natural', w + 'x' + h);
      frame.style.setProperty('--media-ratio', String(m.aspect));
      frame.classList.remove('is-landscape', 'is-portrait', 'is-square', 'is-media-error');
      frame.classList.add(m.aspect_class);
      img.setAttribute('data-orientation', m.orientation);
      img.setAttribute('data-ratio', m.ratio_text);
    }
    img.__portfolioMetricsBound = true;
    img.__portfolioMetricsUpdate = update;
    img.addEventListener('load', update);
    img.addEventListener('error', function () {
      frame.setAttribute('data-orientation', 'unknown');
      frame.removeAttribute('data-ratio');
      frame.classList.remove('is-landscape', 'is-portrait', 'is-square');
      frame.classList.add('is-media-error');
    });
    if (img.complete && img.naturalWidth) update();
    return { update: update };
  }

  return {
    versionKey: versionKey,
    versionSortKey: versionSortKey,
    compareVersions: compareVersions,
    normalizeVersions: normalizeVersions,
    resolveReleases: resolveReleases,
    normalizeCategories: normalizeCategories,
    categoryMap: categoryMap,
    categoryName: categoryName,
    categoryDescription: categoryDescription,
    buildCategoryFilters: buildCategoryFilters,
    categoryForItem: categoryForItem,
    itemMatchesCategory: itemMatchesCategory,
    PLATFORM_LABELS: PLATFORM_LABELS,
    SOCIAL_ORDER: SOCIAL_ORDER,
    platformDefaultLabel: platformDefaultLabel,
    linkLabel: linkLabel,
    linksFromSocial: linksFromSocial,
    resolveLinks: resolveLinks,
    safeUrl: safeUrl,
    pickLang: pickLang,
    imageOrientation: imageOrientation,
    aspectClass: aspectClass,
    ratioText: ratioText,
    imageMetrics: imageMetrics,
    applyImageMetrics: applyImageMetrics
  };
});
