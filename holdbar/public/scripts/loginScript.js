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
        const data = await response.json();
        if(!response.ok){
            await setMessage(data.message)
            return;
        }
        window.location.href = '/frontPage';
    } catch(error){
        await setMessage('Server connection interrupted')
    }
});
document.getElementById('loginForm').addEventListener('click', async () => {

   window.location.href = '/newUser';
});

async function setMessage(messageToDisplay){
    const message = document.getElementById('message');
    message.textContent = messageToDisplay;
}