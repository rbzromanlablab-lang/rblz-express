const express = require('express');
const adminRoutes = require('./routes/adminRoutes');
const studentRoutes = require('./routes/studentRoutes');
const teacherRoutes = require('./routes/teacherRoutes');
const staffRoutes = require('./routes/staffRoutes');
const maintenanceMiddleware = require('./middleware/maintenanceMiddleware');

const app = express();
const PORT = process.env.PORT || 3000;

app.use((req, res, next) => {
  req.user = { role: String(req.query.role || '').toLowerCase() };
  next();
});

app.use(maintenanceMiddleware);

app.get('/', (req, res) => {
  res.type('html').send(`
    <h1>Campus Portal</h1>
    <ul>
      <li><a href="/admin/dashboard?role=admin">Admin dashboard</a></li>
      <li><a href="/student/dashboard?role=student">Student dashboard</a></li>
      <li><a href="/teacher/dashboard?role=teacher">Teacher dashboard</a></li>
      <li><a href="/staff/dashboard?role=staff">Non-Teaching Staff dashboard</a></li>
    </ul>`);
});
app.use('/admin', adminRoutes);
app.use('/student', studentRoutes);
app.use('/teacher', teacherRoutes);
app.use('/staff', staffRoutes);

app.use((req, res) => res.status(404).send('Page not found.'));
app.listen(PORT, () => console.log(`Campus Portal is running at http://localhost:${PORT}`));
