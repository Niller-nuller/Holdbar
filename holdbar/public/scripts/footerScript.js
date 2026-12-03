const links = [
    { href: '/frontPage', text: 'Forside' },
    { href: '/frigde', text: 'Køleskab' },
    { href: '/meals', text: 'Retter' },
    { href: '/favourites', text: 'Favoritter'}
];

const footer = document.createElement('footer');
const nav = document.createElement('nav');

links.forEach(link => {
    const a = document.createElement('a');
    a.href = link.href;
    a.textContent = link.text;
    if (window.location.pathname === link.href) {
        a.classList.add('active'); // highlights the current page
    }
    nav.appendChild(a);
});

footer.appendChild(nav);
document.body.prepend(footer);