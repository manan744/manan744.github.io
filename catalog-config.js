// Single source of truth for catalogue volumes and contact details.
// To launch a new volume: run tools/build_catalogue.py on its PDF, add an
// entry here (newest first) and update defaultVolume.
window.GLASSMIC_CONTACT = {
    phone: '+91 98373 45999',
    tel: '+919837345999',
    whatsapp: '919837345999',
    email: 'glassmicindia@gmail.com'
};

window.CATALOG = {
    // Volume shown by default on the homepage and in the catalogue viewer.
    defaultVolume: 'vol3',

    volumes: [
        {
            id: 'vol3',
            label: 'Vol-3',
            year: '2026',
            title: 'Vol-3 · 2026',
            available: true,
            pages: 52,
            pageWidth: 1080,
            pageHeight: 1920,
            viewUrl: 'catalogue.html?vol=vol3',
            downloadUrl: 'assets/catalogue/the-glassmic-vol3.pdf',
            downloadSize: '12 MB',
            fullUrl: 'https://github.com/manan744/manan744.github.io/releases/download/v2.0.0/the.glassmic.VOLUME.3.pdf',
            fullSize: '190 MB',
            description: 'Neer, Divine Diwali and Navrang collections',
            collectionNames: ['Neer', 'Divine Diwali', 'Navrang']
        },
        {
            id: 'vol2',
            label: 'Vol-2',
            year: '2025',
            title: 'Vol-2 · 2025',
            available: true,
            pages: 37,
            pageWidth: 1080,
            pageHeight: 1920,
            viewUrl: 'catalogue.html?vol=vol2',
            downloadUrl: 'assets/catalogue/the-glassmic-vol2.pdf',
            downloadSize: '8 MB',
            fullUrl: 'https://github.com/manan744/manan744.github.io/releases/download/v1.0.0/the.glassmic.pdf.5.pdf',
            fullSize: '170 MB',
            description: 'Neer, Akaar, Navrang and Bandhan collections',
            collectionNames: ['Neer', 'Akaar', 'Navrang', 'Bandhan']
        }
    ]
};

// Pre-filled WhatsApp / email links shared by every page.
window.glassmicLinks = {
    whatsapp: function (message) {
        return 'https://wa.me/' + window.GLASSMIC_CONTACT.whatsapp + '?text=' + encodeURIComponent(message);
    },
    email: function (subject, body) {
        return 'mailto:' + window.GLASSMIC_CONTACT.email +
            '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    },
    catalogueRequest: function (v) {
        return 'Hi The Glassmic, please send me the ' + v.title + ' catalogue.';
    }
};
