const loginForm = document.getElementById('loginForm');
const loginMessage = document.getElementById('loginMessage');

loginForm.addEventListener('submit', event => {
    event.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!email || !password) {
        loginMessage.textContent = 'Enter your email address and password.';
        return;
    }

    if (password.length < 8) {
        loginMessage.textContent = 'Your password must contain at least 8 characters.';
        return;
    }

    loginMessage.textContent = 'Authentication has not been configured yet.';
});
