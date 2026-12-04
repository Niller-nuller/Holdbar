document.getElementById('createUserForm').addEventListener('submit', async (e) => {
    e.preventDefault();

const email = document.getElementById('email').value;
const password = document.getElementById('password').value;
try{
        const response = await fetch('/api/users/createuser', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({email, password}),
        });

        if(response.status === 201){
            await removeMessage()
            await removeForm();
            await redirectToLogin()
        }
        else if (response.status === 409) {
            await setMessage('Email already in use')
        } else if (response.status === 400) {
            await setMessage('Please write a proper email address and password with at least 6 characters.')
        } else {
            await setMessage('Something went wrong')
        }

    } catch(error){
        console.error('Cannot find create user', error);
    }
});
async function removeForm() {
    const createUserForm = document.getElementById('createUserForm');
    createUserForm.remove();
}
async function removeMessage() {
    const message = document.getElementById('message');
    message.remove();
}
async function setMessage(textToDisplay){
    const message = document.getElementById('message');
    message.textContent = `${textToDisplay}`
}
async function redirectToLogin() {
    const buttonRedirect = document.createElement('button');
    buttonRedirect.textContent = 'Frem til login';
    buttonRedirect.addEventListener('click', () => {
        window.location.href = '/';
    });
    document.querySelector('.auth-box').appendChild(buttonRedirect);
}
