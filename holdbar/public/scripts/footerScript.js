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

const settings = document.createElement('div');
settings.className = 'settings';

const cogButton = document.createElement('button');
cogButton.type = 'button';
cogButton.className = 'cog-button';
cogButton.textContent = '⚙';
cogButton.setAttribute('aria-label', 'Indstillinger');

const menu = document.createElement('div');
menu.className = 'settings-menu';
menu.hidden = true;

const logoutButton = document.createElement('button');
logoutButton.type = 'button';
logoutButton.textContent = 'Logout';

logoutButton.addEventListener('click', async () => {
    try {
        await fetch('/api/users/logout', {method: 'POST'});
    } catch (error) {
        console.error('Logout failed', error);
    }
    window.location.href = '/';
});

cogButton.addEventListener('click', (event) => {
    event.stopPropagation();
    menu.hidden = !menu.hidden;
});

document.addEventListener('click', () => {
    menu.hidden = true;
})

menu.appendChild(logoutButton);
settings.append(cogButton, menu);

footer.append(nav, settings);
document.body.prepend(footer);
