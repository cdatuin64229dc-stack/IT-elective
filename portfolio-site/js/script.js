const navigation = document.querySelector('.site-nav');
const menuButton = navigation.querySelector('.menu-toggle');
const links = document.getElementById('nav-links');
const desktop = window.matchMedia('(min-width: 48rem)');

function setMenuOpen(open) {
    menuButton.setAttribute('aria-expanded', String(open));
    links.hidden = !desktop.matches && !open;
}

// Keep the links visible if JavaScript is unavailable.
function syncNavigation() {
    menuButton.hidden = desktop.matches;
    setMenuOpen(false);
}

syncNavigation();
desktop.addEventListener('change', syncNavigation);

menuButton.addEventListener('click', () => setMenuOpen(links.hidden));

navigation.addEventListener('click', (event) => {
    if (event.target.closest('a')) {
        setMenuOpen(false);
    }
});

navigation.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuButton.focus();
    }
});

// Close the overlay when a tap or keyboard focus leaves the menu.
function closeOutsideMenu(event) {
    if (!navigation.contains(event.target) && menuButton.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
    }
}

document.addEventListener('click', closeOutsideMenu);
document.addEventListener('focusin', closeOutsideMenu);

const sections = [...links.querySelectorAll('a')].map(link => ({
    link,
    section: document.getElementById(link.hash.slice(1))
}));
const homeLink = navigation.querySelector('.monogram');
let currentLink;

function updateCurrentLink() {
    const headerBottom = navigation.getBoundingClientRect().bottom;
    let activeLink = homeLink;
    for (const { link, section } of sections) {
        if (section.getBoundingClientRect().top <= headerBottom + 16) {
            activeLink = link;
        }
    }

    // On tall screens, several anchors can share the same final scroll position.
    if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 1) {
        const selected = sections.find(({ link, section }) =>
            link.hash === location.hash && section.getBoundingClientRect().top >= headerBottom - 1
        );
        activeLink = selected?.link ?? sections[sections.length - 1].link;
    }

    if (currentLink !== activeLink) {
        currentLink?.removeAttribute('aria-current');
        activeLink.setAttribute('aria-current', 'location');
        currentLink = activeLink;
    }
}

updateCurrentLink();
window.addEventListener('scroll', updateCurrentLink, { passive: true });
window.addEventListener('resize', updateCurrentLink);
window.addEventListener('hashchange', updateCurrentLink);

// Content starts visible, even when scripting or animation is unavailable.
if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal');
                reveal.unobserve(entry.target);
            }
        }
    });

    for (const { section } of sections) {
        if (section.getBoundingClientRect().top >= innerHeight) {
            reveal.observe(section);
        }
    }
}
