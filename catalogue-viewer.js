// Web catalogue viewer: shows each catalogue page as a light image so the
// catalogue opens instantly on a phone instead of downloading a large PDF.
document.addEventListener('DOMContentLoaded', function () {
    var config = window.CATALOG;
    var links = window.glassmicLinks;
    var wrap = document.getElementById('catPages');
    if (!config || !wrap) return;

    var available = config.volumes.filter(function (v) { return v.available && v.pages; });
    var param = new URLSearchParams(window.location.search).get('vol');
    var vol = available.filter(function (v) { return v.id === param; })[0] ||
        available.filter(function (v) { return v.id === config.defaultVolume; })[0] || available[0];
    if (!vol) return;

    var pageUrl = location.origin + location.pathname + '?vol=' + vol.id;
    document.title = vol.title + ' Catalogue | The Glassmic India';
    document.getElementById('catTitle').textContent = vol.title + ' Catalogue';
    document.getElementById('catDesc').textContent = vol.description + ' · ' + vol.pages + ' pages';

    // Volume switch
    var switcher = document.getElementById('catVolumes');
    available.forEach(function (v) {
        var a = document.createElement('a');
        a.href = 'catalogue.html?vol=' + v.id;
        a.textContent = v.title;
        if (v.id === vol.id) { a.className = 'active'; a.setAttribute('aria-current', 'page'); }
        switcher.appendChild(a);
    });

    // Pages
    var frag = document.createDocumentFragment();
    for (var i = 1; i <= vol.pages; i++) {
        var fig = document.createElement('figure');
        fig.className = 'cat-page';
        fig.setAttribute('data-page', i);
        var img = document.createElement('img');
        img.src = 'assets/catalogue/' + vol.id + '/p' + (i < 10 ? '0' : '') + i + '.webp';
        img.width = vol.pageWidth;
        img.height = vol.pageHeight;
        img.alt = vol.title + ' catalogue, page ' + i;
        img.decoding = 'async';
        img.loading = i <= 2 ? 'eager' : 'lazy';
        fig.appendChild(img);
        frag.appendChild(fig);
    }
    wrap.appendChild(frag);

    // Page counter
    var counter = document.getElementById('pageCounter');
    if ('IntersectionObserver' in window) {
        var hideTimer = null;
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (e.isIntersecting && window.scrollY > 250) {
                    counter.textContent = 'Page ' + e.target.getAttribute('data-page') + ' of ' + vol.pages;
                    counter.hidden = false;
                    counter.classList.add('show');
                    clearTimeout(hideTimer);
                    hideTimer = setTimeout(function () { counter.classList.remove('show'); }, 1600);
                }
            });
        }, { rootMargin: '-45% 0px -45% 0px' });
        wrap.querySelectorAll('.cat-page').forEach(function (f) { io.observe(f); });
    }

    // Action bar
    var request = links ? links.catalogueRequest(vol) : '';
    var dl = document.getElementById('barDownload');
    dl.href = vol.downloadUrl;
    dl.setAttribute('download', 'The-Glassmic-' + vol.label + '-' + vol.year + '.pdf');
    document.getElementById('barSize').textContent = vol.downloadSize || '';
    if (links) {
        document.getElementById('barWhatsapp').href = links.whatsapp(
            "Hi The Glassmic, I'm looking at your " + vol.title + ' catalogue and would like a quotation.');
        document.getElementById('barEmail').href = links.email(
            vol.title + ' catalogue request', request + '\n\nOnline catalogue: ' + pageUrl);
    }

    var shareBtn = document.getElementById('barShare');
    shareBtn.addEventListener('click', function () {
        var data = { title: 'The Glassmic ' + vol.title + ' Catalogue', text: 'Have a look at The Glassmic ' + vol.title + ' catalogue', url: pageUrl };
        if (navigator.share) {
            navigator.share(data).catch(function () { /* cancelled */ });
        } else if (navigator.clipboard) {
            navigator.clipboard.writeText(pageUrl).then(function () { toast('Link copied'); });
        } else {
            window.prompt('Copy this link', pageUrl);
        }
    });

    function toast(msg) {
        var t = document.createElement('div');
        t.className = 'toast';
        t.textContent = msg;
        document.body.appendChild(t);
        setTimeout(function () { t.classList.add('show'); }, 10);
        setTimeout(function () { t.classList.remove('show'); setTimeout(function () { t.remove(); }, 300); }, 1800);
    }
});
