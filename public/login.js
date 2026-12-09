const loginForm = document.getElementById('loginForm');
const loginMessage = document.getElementById('loginMessage');

loginForm.addEventListener('submit', async event => {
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

    loginMessage.textContent = 'Signing in...';
    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({ email, password })
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Unable to sign in.');
        window.location.href = '/students';
    } catch (error) {
        loginMessage.textContent = error.message;
    }
});
