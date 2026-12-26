// Visitor statistics + the business actions that matter: WhatsApp taps,
// calls, emails, catalogue downloads, shares and quotation requests.
// Does nothing until an ID is set in catalog-config.js (GLASSMIC_ANALYTICS).
(function () {
    var cfg = window.GLASSMIC_ANALYTICS || {};
    var gid = cfg.googleId;

    if (gid) {
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () { window.dataLayer.push(arguments); };
        window.gtag('js', new Date());
        window.gtag('config', gid);
        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(gid);
        document.head.appendChild(s);
    }
    if (cfg.cloudflareToken) {
        var c = document.createElement('script');
        c.defer = true;
        c.src = 'https://static.cloudflareinsights.com/beacon.min.js';
        c.setAttribute('data-cf-beacon', JSON.stringify({ token: cfg.cloudflareToken }));
        document.head.appendChild(c);
    }

    function track(name, params) {
        if (gid && window.gtag) window.gtag('event', name, params || {});
    }
    window.glassmicTrack = track;

    var page = location.pathname.replace(/^\//, '') || 'index.html';

    document.addEventListener('click', function (e) {
        var el = e.target.closest ? e.target.closest('a, button') : null;
        if (!el) return;
        var href = el.getAttribute('href') || '';
        var where = { page: page, label: (el.textContent || '').trim().slice(0, 60) };
        if (href.indexOf('https://wa.me/') === 0) track('whatsapp_click', where);
        else if (href.indexOf('tel:') === 0) track('call_click', where);
        else if (href.indexOf('mailto:') === 0) track('email_click', where);
        else if (/\.pdf(\?|$)/i.test(href)) track('catalogue_download', { page: page, file: href.split('/').pop() });
        else if (/\.ics(\?|$)/i.test(href)) track('add_to_calendar', where);
        else if (href.indexOf('google.com/maps') !== -1) track('directions_click', where);
        else if (el.matches('.add-inquiry, .lb-add')) track('add_to_inquiry', where);
        else if (el.matches('#barShare, .lb-share')) track('share', where);
        else if (el.matches('[data-catalog-open]')) track('catalogue_options_open', where);
    }, true);

    document.addEventListener('submit', function (e) {
        if (e.target && e.target.id === 'leadForm') track('generate_lead', { page: page, form: 'quotation' });
    }, true);
})();
