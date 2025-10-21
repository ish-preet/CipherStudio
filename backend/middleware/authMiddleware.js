const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'cipher_secret_key';

exports.authenticateToken = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header) return res.sendStatus(401);
  const token = header.split(' ')[1];
  if (!token) return res.sendStatus(401);
  jwt.verify(token, JWT_SECRET, (err, payload) => {
    if (err) return res.sendStatus(403);
    req.user = payload;
    next();
  });
};
