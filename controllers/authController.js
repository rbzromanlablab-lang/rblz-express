const crypto = require('node:crypto');
const LoginLog = require('../models/LoginLog');

const getCredentials = () => ({
    email: (process.env.ADMIN_EMAIL || '').trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD || ''
});

const signToken = email => {
    const payload = Buffer.from(JSON.stringify({ email, exp: Date.now() + 8 * 60 * 60 * 1000 })).toString('base64url');
    const signature = crypto.createHmac('sha256', process.env.JWT_SECRET).update(payload).digest('base64url');
    return `${payload}.${signature}`;
};

exports.login = async (req, res) => {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const credentials = getCredentials();

    if (!credentials.email || !credentials.password || !process.env.JWT_SECRET) {
        return res.status(503).json({ message: 'Login is not configured on the server.' });
    }

    const validPassword = password.length === credentials.password.length &&
        crypto.timingSafeEqual(Buffer.from(password), Buffer.from(credentials.password));

    if (email !== credentials.email || !validPassword) {
        return res.status(401).json({ message: 'Invalid email or password.' });
    }

    try {
        await LoginLog.create({
            email,
            ipAddress: req.headers['x-forwarded-for']?.split(',')[0].trim() || req.ip || 'unknown',
            userAgent: req.get('user-agent') || 'unknown'
        });
    } catch (error) {
        // A logging failure should not prevent a valid user from signing in.
        console.error('Login audit log failed:', error.message);
    }

    res.cookie('school_session', signToken(email), {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 8 * 60 * 60 * 1000
    });
    res.status(200).json({ message: 'Login successful.' });
};

exports.logout = (req, res) => {
    res.clearCookie('school_session');
    res.status(200).json({ message: 'Logged out.' });
};
