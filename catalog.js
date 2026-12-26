// Catalogue chooser modal + homepage volume toggle.
// Reads window.CATALOG (catalog-config.js must load first).
document.addEventListener('DOMContentLoaded', function () {
    var config = window.CATALOG;
    if (!config || !config.volumes) return;

    // "Visible" volumes appear in the UI; only "available" ones have working PDFs.
    var visibleVolumes = config.volumes.filter(function (v) { return v.available || v.comingSoon; });
    var lastTrigger = null;

    /* ---------- Chooser modal ---------- */

    function buildChooser() {
        if (document.getElementById('catalogChooser')) return document.getElementById('catalogChooser');

        var overlay = document.createElement('div');
        overlay.id = 'catalogChooser';
        overlay.className = 'modal-overlay';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-labelledby', 'catalogChooserTitle');

        var rows = visibleVolumes.map(function (v) {
            var sub = v.description ? '<span>' + v.description + '</span>' : '';
            var note = v.sizeNote ? '<small>' + v.sizeNote + '</small>' : '';
            if (!v.available) {
                return '<div class="volume-row is-unavailable">' +
                    '<div class="volume-info"><strong>' + v.title + '</strong>' + sub + note + '</div>' +
                    '<span class="coming-soon">Coming soon</span>' +
                    '</div>';
            }
            var links = window.glassmicLinks;
            var view = v.viewUrl
                ? '<a class="cta-button primary" href="' + v.viewUrl + '">View online</a>'
                : '';
            var download = v.downloadUrl
                ? '<a class="cta-button secondary" href="' + v.downloadUrl + '" download>Download PDF' +
                  (v.downloadSize ? ' · ' + v.downloadSize : '') + '</a>'
                : '';
            var extra = links
                ? '<div class="volume-extra">Get it sent to you: ' +
                  '<a href="' + links.whatsapp(links.catalogueRequest(v)) + '" target="_blank" rel="noopener">WhatsApp</a> · ' +
                  '<a href="' + links.email(v.title + ' catalogue request', links.catalogueRequest(v)) + '">Email</a>' +
                  (v.fullUrl ? ' · <a href="' + v.fullUrl + '" rel="noopener">Print quality (' + v.fullSize + ')</a>' : '') +
                  '</div>'
                : '';
            var pages = v.pages ? '<small>' + v.pages + ' pages · opens instantly, no download needed</small>' : note;
            return '<div class="volume-row">' +
                '<div class="volume-info"><strong>' + v.title + '</strong>' + sub + pages + '</div>' +
                '<div class="volume-actions">' + view + download + '</div>' + extra +
                '</div>';
        }).join('');

        overlay.innerHTML =
            '<div class="glass-card modal-content catalog-chooser">' +
            '<button class="modal-close" aria-label="Close">&times;</button>' +
            '<div class="modal-body">' +
            '<h3 id="catalogChooserTitle">Our Catalogue</h3>' +
            '<p>View it right here, download a light PDF, or have it sent to you.</p>' +
            '<div class="volume-list">' + rows + '</div>' +
            '</div></div>';

        document.body.appendChild(overlay);

        overlay.querySelector('.modal-close').addEventListener('click', closeChooser);
        overlay.addEventListener('click', function (e) {
            if (e.target === overlay) closeChooser();
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && overlay.classList.contains('active')) closeChooser();
        });
        // Light focus containment: pull focus back if it tabs out of the modal.
        document.addEventListener('focusin', function (e) {
            if (overlay.classList.contains('active') && !overlay.contains(e.target)) {
                overlay.querySelector('.modal-close').focus();
            }
        });

        return overlay;
    }

    function openChooser(trigger) {
        var overlay = buildChooser();
        lastTrigger = trigger || null;
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        overlay.querySelector('.modal-close').focus();
    }

    function closeChooser() {
        var overlay = document.getElementById('catalogChooser');
        if (!overlay) return;
        overlay.classList.remove('active');
        document.body.style.overflow = '';
        if (lastTrigger && lastTrigger.focus) lastTrigger.focus();
        lastTrigger = null;
    }

    var triggers = document.querySelectorAll('[data-catalog-open]');
    triggers.forEach(function (el) {
        el.setAttribute('aria-haspopup', 'dialog');
    });
    document.addEventListener('click', function (e) {
        var trigger = e.target.closest ? e.target.closest('[data-catalog-open]') : null;
        if (trigger) {
            e.preventDefault();
            openChooser(trigger);
        }
    });

    /* ---------- Homepage volume toggle ---------- */

    var grids = document.querySelectorAll('[data-volume-grid]');
    if (!grids.length) return;

    // Only visible volumes that have a grid on this page.
    var toggleVolumes = visibleVolumes.filter(function (v) {
        return document.querySelector('[data-volume-grid="' + v.id + '"]');
    });
    if (toggleVolumes.length < 2) return;

    var STORAGE_KEY = 'glassmic.volume';

    function isValid(id) {
        return toggleVolumes.some(function (v) { return v.id === id; });
    }

    // Coming-soon volumes can be viewed by tap or ?vol= link, but are never
    // a landing default and never remembered across visits.
    function isAvailable(id) {
        return toggleVolumes.some(function (v) { return v.id === id && v.available; });
    }

    function storedVolume() {
        try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
    }

    function resolveVolume() {
        var param = new URLSearchParams(window.location.search).get('vol');
        if (param && isValid(param)) return param;
        var stored = storedVolume();
        if (stored && isAvailable(stored)) return stored;
        if (isAvailable(config.defaultVolume)) return config.defaultVolume;
        var firstAvailable = toggleVolumes.filter(function (v) { return v.available; })[0];
        return (firstAvailable || toggleVolumes[0]).id;
    }

    var toggle = document.createElement('div');
    toggle.className = 'volume-toggle';
    toggle.setAttribute('role', 'tablist');
    toggle.setAttribute('aria-label', 'Catalogue volume');
    toggleVolumes.forEach(function (v) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('role', 'tab');
        btn.setAttribute('data-volume', v.id);
        btn.textContent = v.title;
        btn.addEventListener('click', function () { applyVolume(v.id, true); });
        toggle.appendChild(btn);
    });

    var header = document.querySelector('#collections .section-header');
    (header || grids[0].parentNode).appendChild(toggle);

    function applyVolume(id, persist) {
        grids.forEach(function (grid) {
            grid.hidden = grid.getAttribute('data-volume-grid') !== id;
        });
        toggle.querySelectorAll('[role="tab"]').forEach(function (btn) {
            btn.setAttribute('aria-selected', String(btn.getAttribute('data-volume') === id));
        });
        if (persist && isAvailable(id)) {
            try { localStorage.setItem(STORAGE_KEY, id); } catch (e) { /* private mode */ }
        }
        var url = new URL(window.location.href);
        url.searchParams.set('vol', id);
        history.replaceState(null, '', url);
    }

    applyVolume(resolveVolume(), false);
});
