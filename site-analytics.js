// Load only on the public homepage, never in previews or embedded figures.
(() => {
  const websiteId = 'bd81f2a2-c97e-4036-9854-254c1d1b125c';
  const domain = 'xuwenzhang-math.github.io';
  if (location.hostname !== domain || !location.pathname.startsWith('/Homepage/') ||
      window.top !== window || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;

  // Merge the two home URLs. Keep only the source origin for referrals.
  window.prepareHomepageStats = (type, payload) => {
    payload.url = location.pathname.replace(/\/index\.html$/, '/');
    if (payload.referrer) {
      try {
        const ref = new URL(payload.referrer);
        payload.referrer = /^https?:$/.test(ref.protocol) ? ref.origin : '';
      } catch {
        payload.referrer = '';
      }
    }
    return payload;
  };

  const tracker = document.createElement('script');
  tracker.src = 'https://cloud.umami.is/script.js';
  tracker.async = true;
  tracker.referrerPolicy = 'origin';
  Object.assign(tracker.dataset, {
    websiteId, domains: domain, excludeSearch: 'true', excludeHash: 'true',
    doNotTrack: 'true', beforeSend: 'prepareHomepageStats'
  });
  document.head.appendChild(tracker);

  // Only use public article IDs and site-defined slugs as event labels.
  function resourceName(link) {
    const {hostname, pathname} = link;
    const topic = link.closest('.talk-topic');
    if (topic && link.closest('.slide-toolbar')) return 'Slides ' + topic.id;
    const note = link.closest('.notes-items li[id]');
    if (note) return 'Notes ' + note.id;
    if (hostname === 'hal.science' && pathname === '/hal-05770836') return 'Notes Willmore HAL';
    if (hostname === 'sites.google.com' && pathname.endsWith('/functions-of-bounded-variation-sets-of-finite-perimeter')) {
      return 'Notes bv-teaching-notes';
    }
    if (!link.closest('.pubs, .talk-papers, #ref-wz25')) return;
    const preprint = hostname === 'arxiv.org' ? pathname.match(/^\/abs\/(\d{4}\.\d{4,5})/) :
      hostname === 'doi.org' && pathname.match(/^\/10\.48550\/arxiv\.(\d{4}\.\d{4,5})/i);
    if (preprint) return 'arXiv ' + preprint[1];
    if (hostname === 'doi.org' || hostname === 'londmathsoc.onlinelibrary.wiley.com') {
      return 'Journal ' + pathname.replace(/^\/(doi\/)?/, '');
    }
  }

  // Never block a link or change how a PDF opens if analytics is unavailable.
  function recordClick(event) {
    if (event.defaultPrevented || typeof window.umami?.track !== 'function') return;
    const link = event.target.closest('a[href]');
    if (link) {
      const name = resourceName(link);
      if (name) window.umami.track(name);
    } else if (event.target.closest('.talk-topic > summary')) {
      const topic = event.target.closest('.talk-topic');
      if (!topic.open) window.umami.track('Talk ' + topic.id);
    }
  }
  document.addEventListener('click', recordClick, {passive: true});
  document.addEventListener('auxclick', event => {
    if (event.button === 1 && event.target.closest('a[href]')) recordClick(event);
  }, {passive: true});
})();
