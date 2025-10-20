const jwt = require('jsonwebtoken');

const auth = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Token manquant (unauthorized)' })
    };

    jwt.verify(token, 'croco@2025/sessionfev', (err, user) => {
        console.log("here user", user);
        console.log("here error", err);
        if (err) return res.status(403).json({ message: 'Token invalide' });
        // Add user infos into request 
        req.user = user;
        next();
    });
};

module.exports = auth; 