const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

const app = express();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static('public'));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 3600000 }
}));

const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const petugasRoutes = require('./routes/petugas');
const ownerRoutes = require('./routes/owner');

app.use('/', authRoutes);
app.use('/admin', adminRoutes);
app.use('/petugas', petugasRoutes);
app.use('/owner', ownerRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
