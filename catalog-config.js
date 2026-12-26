// Single source of truth for catalogue volumes and contact details.
// To launch a new volume: run tools/build_catalogue.py on its PDF, add an
// entry here (newest first) and update defaultVolume.
window.GLASSMIC_CONTACT = {
    phone: '+91 98373 45999',
    tel: '+919837345999',
    whatsapp: '919837345999',
    email: 'glassmicindia@gmail.com'
};

// Visitor statistics. Paste the ID from analytics.google.com (Admin → Data
// streams → Measurement ID, looks like G-XXXXXXXXXX). Leave empty to turn off.
// cloudflareToken is an optional alternative (Cloudflare Web Analytics).
window.GLASSMIC_ANALYTICS = {
    googleId: '',
    cloudflareToken: ''
};

// Upcoming exhibition. Shown automatically until the last day closes, then
// hidden. To announce the next show, replace this block (or set it to null).
window.GLASSMIC_EVENT = {
    id: 'mumbai-feb-2027',
    city: 'Mumbai',
    name: '',            // exhibition name, e.g. 'Gifts World Expo' (optional)
    hall: 'Hall 3',
    stall: 'J-56',
    venue: 'Bombay Exhibition Centre, Goregaon (East), Mumbai',
    dates: '26–28 Feb 2027',
    days: [
        { label: 'Fri, 26 Feb', hours: '10 am – 6 pm', start: '2027-02-26T10:00:00+05:30', end: '2027-02-26T18:00:00+05:30' },
        { label: 'Sat, 27 Feb', hours: '10 am – 6 pm', start: '2027-02-27T10:00:00+05:30', end: '2027-02-27T18:00:00+05:30' },
        { label: 'Sun, 28 Feb', hours: '10 am – 5 pm', start: '2027-02-28T10:00:00+05:30', end: '2027-02-28T17:00:00+05:30' }
    ],
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Bombay+Exhibition+Centre+Goregaon+East+Mumbai',
    calendarUrl: 'assets/events/glassmic-mumbai-feb-2027.ics'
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
