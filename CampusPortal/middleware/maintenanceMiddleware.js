const path = require('path');

const maintenanceMode = true;

function maintenanceMiddleware(req, res, next) {
  if (!maintenanceMode) return next();

  return res.status(503).sendFile(path.join(__dirname, '..', 'public', 'maintenance.html'));
}

module.exports = maintenanceMiddleware;
