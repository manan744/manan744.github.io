// Hamburger menu toggle
document.addEventListener('DOMContentLoaded', function () {
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.querySelector('nav');
    if (!toggle || !nav) return;

    function setOpen(open) {
        nav.classList.toggle('nav-open', open);
        toggle.setAttribute('aria-expanded', String(open));
    }
    toggle.addEventListener('click', function () {
        setOpen(!nav.classList.contains('nav-open'));
    });
    // Close the menu when a link is chosen
    document.querySelectorAll('.nav-links a').forEach(function (link) {
        link.addEventListener('click', function () { setOpen(false); });
    });
});
