const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../config/database');

router.get('/', (req, res) => {
  if (req.session.user) {
    return res.redirect('/dashboard');
  }
  res.redirect('/login');
});

router.get('/login', (req, res) => {
  if (req.session.user) {
    return res.redirect('/dashboard');
  }
  res.render('login', { error: null });
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  
  if (/\s/.test(username)) {
    return res.render('login', { error: 'Username tidak boleh mengandung spasi' });
  }
  
  try {
    const [users] = await db.query('SELECT * FROM tb_user WHERE username = ?', [username]);
    
    if (users.length === 0) {
      return res.render('login', { error: 'Username tidak ditemukan' });
    }
    
    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password);
    
    if (!isMatch) {
      return res.render('login', { error: 'Password salah' });
    }
    
    if (!user.status_aktif) {
      return res.render('login', { error: 'Akun tidak aktif' });
    }
    
    req.session.user = {
      id_user: user.id_user,
      nama_lengkap: user.nama_lengkap,
      username: user.username,
      role: user.role
    };
    
    req.session.loginSuccess = true;
    
    res.redirect('/dashboard');
  } catch (error) {
    console.error(error);
    res.render('login', { error: 'Terjadi kesalahan' });
  }
});

router.get('/dashboard', (req, res) => {
  if (!req.session.user) {
    return res.redirect('/login');
  }
  
  const role = req.session.user.role;
  if (role === 'admin') {
    res.redirect('/admin/dashboard');
  } else if (role === 'petugas') {
    res.redirect('/petugas/dashboard');
  } else if (role === 'owner') {
    res.redirect('/owner/dashboard');
  }
});

router.get('/logout', (req, res) => {
  const userName = req.session.user ? req.session.user.nama_lengkap : '';
  req.session.destroy();
  res.render('login', { 
    error: null,
    logoutSuccess: true,
    userName: userName
  });
});

module.exports = router;
