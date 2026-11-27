const links = [
    { href: '/frontPage', text: 'Forside' },
    { href: '/frigde', text: 'Køleskab' },
    { href: '/meals', text: 'Retter' }
];

const header = document.createElement('header');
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

header.appendChild(nav);
document.body.prepend(header);