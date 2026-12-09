function allowRole(...roles) {
  return (req, res, next) => {
    if (req.user && roles.includes(req.user.role)) return next();

    return res.status(403).send(`Access denied. This page is for: ${roles.join(', ')}.`);
  };
}

module.exports = allowRole;
