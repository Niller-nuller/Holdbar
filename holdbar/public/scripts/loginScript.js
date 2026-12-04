const loginFrom = document.getElementById('loginForm');
const message = document.getElementById('message');

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    try{
        const response = await fetch('/api/users/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({email, password})
        });

        const data = await response.json().catch(() => ({}));

        if(!response.ok){
            message.textContent = data.mesage || data.error || 'Login failed'
            return;
        }
        window.location.href = '/frontPage';
    } catch(error){
        await setMessage('Server connection interrupted')
    }
});
document.getElementById('redirectToCreateUser').addEventListener('click', async () => {

   window.location.href = '/newUser';
});

async function setMessage(messageToDisplay){
    const message = document.getElementById('message');
    message.textContent = messageToDisplay;
}