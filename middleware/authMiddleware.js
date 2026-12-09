const crypto = require('node:crypto');

const parseCookies = header => Object.fromEntries((header || '').split(';').filter(Boolean).map(part => {
    const index = part.indexOf('=');
    return [part.slice(0, index).trim(), decodeURIComponent(part.slice(index + 1).trim())];
}));

module.exports = (req, res, next) => {
    const token = parseCookies(req.headers.cookie).school_session;
    if (!token || !process.env.JWT_SECRET) return res.status(401).json({ message: 'Authentication required.' });

    const [payload, signature] = token.split('.');
    const expected = crypto.createHmac('sha256', process.env.JWT_SECRET).update(payload || '').digest('base64url');
    if (!payload || !signature || signature.length !== expected.length ||
        !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
        return res.status(401).json({ message: 'Invalid session.' });
    }

    try {
        const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
        if (!data.exp || data.exp < Date.now()) return res.status(401).json({ message: 'Session expired.' });
        req.user = data;
        next();
    } catch {
        res.status(401).json({ message: 'Invalid session.' });
    }
};
