/**
 * FSTail Solutions — shared i18n
 * Loads data/i18n.json, applies translated content and attributes, and manages EN/ES toggle + localStorage.
 */
(function () {
  const STORAGE_KEY = 'fstail_lang';
  let dict = null;
  const requestedLang = new URLSearchParams(window.location.search).get('lang');
  const storedLang = localStorage.getItem(STORAGE_KEY);
  let lang = requestedLang === 'es' || requestedLang === 'en'
    ? requestedLang
    : (storedLang === 'es' || storedLang === 'en' ? storedLang : 'en');

  function basePath() {
    // pages/* → ../  |  root → ./
    const path = window.location.pathname || '';
    if (path.includes('/pages/')) return '../';
    return './';
  }

  function resolve(key) {
    if (!dict || !key) return null;
    const parts = key.split('.');
    let cur = dict;
    for (const p of parts) {
      if (cur == null) return null;
      cur = cur[p];
    }
    return cur;
  }

  function t(keyOrObj) {
    if (keyOrObj == null) return '';
    if (typeof keyOrObj === 'object' && (keyOrObj.en != null || keyOrObj.es != null)) {
      return keyOrObj[lang] || keyOrObj.en || '';
    }
    const val = resolve(String(keyOrObj));
    if (val == null) return '';
    if (typeof val === 'object') return val[lang] || val.en || '';
    return String(val);
  }

  function updateLanguageUrls() {
    if (!document.documentElement.hasAttribute('data-i18n-title')) return;

    const canonical = document.querySelector('link[rel="canonical"]');
    let canonicalBase = new URL(window.location.href);
    if (canonical) {
      try {
        canonicalBase = new URL(canonical.href);
        const canonicalFile = canonicalBase.pathname.split('/').filter(Boolean).pop();
        const currentFile = window.location.pathname.split('/').filter(Boolean).pop();
        const canonicalIsHome = !canonicalFile || !/\.html$/i.test(canonicalFile) || /index\.html$/i.test(canonicalFile);
        const currentIsHome = !currentFile || !/\.html$/i.test(currentFile) || /index\.html$/i.test(currentFile);
        if (canonicalBase.origin !== window.location.origin
          && (canonicalIsHome !== currentIsHome || (!canonicalIsHome && canonicalFile !== currentFile))) return;
      } catch (error) {
        console.warn('[i18n] Invalid canonical URL', error);
        return;
      }
    }

    function pageUrl(language) {
      const url = new URL(canonicalBase.href);
      url.pathname = url.pathname.replace(/index\.html$/i, '');
      url.search = '';
      url.hash = '';
      if (language === 'es') url.searchParams.set('lang', 'es');
      return url.href;
    }

    const currentUrl = pageUrl(lang);
    if (canonical) {
      canonical.href = currentUrl;
    } else {
      const link = document.createElement('link');
      link.rel = 'canonical';
      link.href = currentUrl;
      document.head.appendChild(link);
    }
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.content = currentUrl;

    [['en', 'en'], ['es', 'es'], ['x-default', 'en']].forEach(([locale, language]) => {
      let alternate = document.querySelector(`link[rel="alternate"][hreflang="${locale}"]`);
      if (!alternate) {
        alternate = document.createElement('link');
        alternate.rel = 'alternate';
        alternate.hreflang = locale;
        document.head.appendChild(alternate);
      }
      alternate.href = pageUrl(language);
    });

    const browserUrl = new URL(window.location.href);
    browserUrl.pathname = browserUrl.pathname.replace(/index\.html$/i, '');
    browserUrl.searchParams.delete('lang');
    if (lang === 'es') browserUrl.searchParams.set('lang', 'es');
    if (browserUrl.href !== window.location.href) {
      window.history.replaceState(null, '', browserUrl.href);
    }
  }

  function apply() {
    if (!dict) return;
    document.documentElement.lang = lang;

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const text = t(el.getAttribute('data-i18n'));
      if (text) el.textContent = text;
    });

    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const html = t(el.getAttribute('data-i18n-html'));
      if (html) el.innerHTML = html;
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const text = t(el.getAttribute('data-i18n-placeholder'));
      if (text) el.setAttribute('placeholder', text);
    });

    document.querySelectorAll('[data-i18n-alt]').forEach(el => {
      const text = t(el.getAttribute('data-i18n-alt'));
      if (text) el.setAttribute('alt', text);
    });

    document.querySelectorAll('[data-i18n-content]').forEach(el => {
      const text = t(el.getAttribute('data-i18n-content'));
      if (text) el.setAttribute('content', text);
    });

    document.querySelectorAll('[data-i18n-aria]').forEach(el => {
      const text = t(el.getAttribute('data-i18n-aria'));
      if (text) el.setAttribute('aria-label', text);
    });

    // document title
    const titleKey = document.documentElement.getAttribute('data-i18n-title');
    if (titleKey) {
      const title = t(titleKey);
      if (title) document.title = title;
    }
    updateLanguageUrls();

    // toggle buttons
    document.querySelectorAll('.lang-toggle button').forEach(btn => {
      const isActive = btn.getAttribute('data-lang') === lang;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    document.dispatchEvent(new CustomEvent('fstail:langchange', { detail: { lang } }));
  }

  function setLang(next) {
    if ((next !== 'en' && next !== 'es') || next === lang) return;
    lang = next;
    localStorage.setItem(STORAGE_KEY, lang);
    apply();
  }

  function bindToggles() {
    document.querySelectorAll('.lang-toggle button').forEach(btn => {
      btn.addEventListener('click', () => setLang(btn.getAttribute('data-lang')));
    });
  }

  function init() {
    bindToggles();
    const url = basePath() + 'data/i18n.json?v=6';
    fetch(url)
      .then(r => {
        if (!r.ok) throw new Error('i18n load failed: ' + r.status);
        return r.json();
      })
      .then(json => {
        dict = json;
        apply();
      })
      .catch(err => console.warn('[i18n]', err));
  }

  window.FSTailI18n = {
    t,
    getLang: () => lang,
    setLang,
    apply,
    onReady: (fn) => {
      if (dict) fn();
      else document.addEventListener('fstail:langchange', fn, { once: true });
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
