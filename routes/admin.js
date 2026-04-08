const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../config/database');
const { checkRole } = require('../middleware/auth');

router.get('/dashboard', checkRole('admin'), async (req, res) => {
  try {
    const [users] = await db.query('SELECT COUNT(*) as total FROM tb_user');
    const [areas] = await db.query('SELECT COUNT(*) as total FROM tb_area_parkir');
    const [kendaraan] = await db.query('SELECT COUNT(*) as total FROM tb_kendaraan');
    const [transaksi] = await db.query('SELECT COUNT(*) as total FROM tb_transaksi WHERE status = "masuk"');
    
    const loginSuccess = req.session.loginSuccess;
    delete req.session.loginSuccess;
    
    res.render('admin/dashboard', {
      user: req.session.user,
      stats: {
        users: users[0].total,
        areas: areas[0].total,
        kendaraan: kendaraan[0].total,
        transaksi: transaksi[0].total
      },
      loginSuccess: loginSuccess
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error');
  }
});

router.get('/users', checkRole('admin'), async (req, res) => {
  try {
    const [users] = await db.query('SELECT * FROM tb_user ORDER BY id_user DESC');
    
    const successMessage = req.session.successMessage;
    const errorMessage = req.session.errorMessage;
    delete req.session.successMessage;
    delete req.session.errorMessage;
    
    res.render('admin/users', { 
      user: req.session.user, 
      users,
      successMessage,
      errorMessage
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error');
  }
});

router.post('/users/add', checkRole('admin'), async (req, res) => {
  const { nama_lengkap, username, password, role } = req.body;
  
  if (/\s/.test(username)) {
    req.session.errorMessage = 'Username tidak boleh mengandung spasi!';
    return res.redirect('/admin/users');
  }
  
  const hashedPassword = await bcrypt.hash(password, 10);
  
  try {
    await db.query(
      'INSERT INTO tb_user (nama_lengkap, username, password, role, status_aktif) VALUES (?, ?, ?, ?, 1)',
      [nama_lengkap, username, hashedPassword, role]
    );
    req.session.successMessage = 'User berhasil ditambahkan!';
    res.redirect('/admin/users');
  } catch (error) {
    console.error(error);
    req.session.errorMessage = 'Gagal menambahkan user: ' + error.message;
    res.redirect('/admin/users');
  }
});

router.post('/users/edit/:id', checkRole('admin'), async (req, res) => {
  const { id } = req.params;
  const { nama_lengkap, username, role, status_aktif } = req.body;
  
  if (/\s/.test(username)) {
    req.session.errorMessage = 'Username tidak boleh mengandung spasi!';
    return res.redirect('/admin/users');
  }
  
  try {
    await db.query(
      'UPDATE tb_user SET nama_lengkap = ?, username = ?, role = ?, status_aktif = ? WHERE id_user = ?',
      [nama_lengkap, username, role, status_aktif, id]
    );
    req.session.successMessage = 'User berhasil diupdate!';
    res.redirect('/admin/users');
  } catch (error) {
    console.error(error);
    req.session.errorMessage = 'Gagal mengupdate user: ' + error.message;
    res.redirect('/admin/users');
  }
});

router.post('/users/delete/:id', checkRole('admin'), async (req, res) => {
  const { id } = req.params;
  
  try {
    await db.query('DELETE FROM tb_user WHERE id_user = ?', [id]);
    req.session.successMessage = 'User berhasil dihapus!';
    res.redirect('/admin/users');
  } catch (error) {
    console.error(error);
    req.session.errorMessage = 'Gagal menghapus user: ' + error.message;
    res.redirect('/admin/users');
  }
});

router.get('/tarif', checkRole('admin'), async (req, res) => {
  try {
    const [tarif] = await db.query('SELECT * FROM tb_tarif ORDER BY id_tarif ASC');
    
    const successMessage = req.session.successMessage;
    const errorMessage = req.session.errorMessage;
    delete req.session.successMessage;
    delete req.session.errorMessage;
    
    res.render('admin/tarif', { 
      user: req.session.user, 
      tarif,
      successMessage,
      errorMessage
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error');
  }
});

router.post('/tarif/add', checkRole('admin'), async (req, res) => {
  const { jenis_kendaraan, tarif_per_jam } = req.body;
  
  try {
    await db.query('INSERT INTO tb_tarif (jenis_kendaraan, tarif_per_jam) VALUES (?, ?)', [jenis_kendaraan, tarif_per_jam]);
    req.session.successMessage = 'Tarif berhasil ditambahkan!';
    res.redirect('/admin/tarif');
  } catch (error) {
    console.error(error);
    req.session.errorMessage = 'Gagal menambahkan tarif: ' + error.message;
    res.redirect('/admin/tarif');
  }
});

router.post('/tarif/edit/:id', checkRole('admin'), async (req, res) => {
  const { id } = req.params;
  const { tarif_per_jam } = req.body;
  
  try {
    await db.query('UPDATE tb_tarif SET tarif_per_jam = ? WHERE id_tarif = ?', [tarif_per_jam, id]);
    req.session.successMessage = 'Tarif berhasil diupdate!';
    res.redirect('/admin/tarif');
  } catch (error) {
    console.error(error);
    req.session.errorMessage = 'Gagal mengupdate tarif: ' + error.message;
    res.redirect('/admin/tarif');
  }
});

router.post('/tarif/delete/:id', checkRole('admin'), async (req, res) => {
  const { id } = req.params;
  
  try {
    await db.query('DELETE FROM tb_tarif WHERE id_tarif = ?', [id]);
    req.session.successMessage = 'Tarif berhasil dihapus!';
    res.redirect('/admin/tarif');
  } catch (error) {
    console.error(error);
    req.session.errorMessage = 'Gagal menghapus tarif: ' + error.message;
    res.redirect('/admin/tarif');
  }
});

router.get('/area', checkRole('admin'), async (req, res) => {
  try {
    const [areas] = await db.query('SELECT * FROM tb_area_parkir');
    
    const successMessage = req.session.successMessage;
    const errorMessage = req.session.errorMessage;
    delete req.session.successMessage;
    delete req.session.errorMessage;
    
    res.render('admin/area', { 
      user: req.session.user, 
      areas,
      successMessage,
      errorMessage
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error');
  }
});

router.post('/area/add', checkRole('admin'), async (req, res) => {
  const { nama_area, kapasitas } = req.body;
  
  try {
    await db.query('INSERT INTO tb_area_parkir (nama_area, kapasitas, terisi) VALUES (?, ?, 0)', [nama_area, kapasitas]);
    req.session.successMessage = 'Area parkir berhasil ditambahkan!';
    res.redirect('/admin/area');
  } catch (error) {
    console.error(error);
    req.session.errorMessage = 'Gagal menambahkan area: ' + error.message;
    res.redirect('/admin/area');
  }
});

router.post('/area/edit/:id', checkRole('admin'), async (req, res) => {
  const { id } = req.params;
  const { nama_area, kapasitas } = req.body;
  
  try {
    await db.query('UPDATE tb_area_parkir SET nama_area = ?, kapasitas = ? WHERE id_area = ?', [nama_area, kapasitas, id]);
    req.session.successMessage = 'Area parkir berhasil diupdate!';
    res.redirect('/admin/area');
  } catch (error) {
    console.error(error);
    req.session.errorMessage = 'Gagal mengupdate area: ' + error.message;
    res.redirect('/admin/area');
  }
});

router.post('/area/delete/:id', checkRole('admin'), async (req, res) => {
  const { id } = req.params;
  
  try {
    await db.query('DELETE FROM tb_area_parkir WHERE id_area = ?', [id]);
    req.session.successMessage = 'Area parkir berhasil dihapus!';
    res.redirect('/admin/area');
  } catch (error) {
    console.error(error);
    req.session.errorMessage = 'Gagal menghapus area: ' + error.message;
    res.redirect('/admin/area');
  }
});

router.get('/kendaraan', checkRole('admin'), async (req, res) => {
  try {
    const [kendaraan] = await db.query('SELECT k.*, u.nama_lengkap FROM tb_kendaraan k LEFT JOIN tb_user u ON k.id_user = u.id_user ORDER BY k.id_kendaraan DESC');
    
    const successMessage = req.session.successMessage;
    const errorMessage = req.session.errorMessage;
    delete req.session.successMessage;
    delete req.session.errorMessage;
    
    res.render('admin/kendaraan', { 
      user: req.session.user, 
      kendaraan,
      successMessage,
      errorMessage
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error');
  }
});

router.post('/kendaraan/add', checkRole('admin'), async (req, res) => {
  const { plat_nomor, jenis_kendaraan, warna, pemilik } = req.body;
  
  try {
    await db.query(
      'INSERT INTO tb_kendaraan (plat_nomor, jenis_kendaraan, warna, pemilik, id_user) VALUES (?, ?, ?, ?, ?)',
      [plat_nomor, jenis_kendaraan, warna, pemilik, req.session.user.id_user]
    );
    req.session.successMessage = 'Kendaraan berhasil ditambahkan!';
    res.redirect('/admin/kendaraan');
  } catch (error) {
    console.error(error);
    req.session.errorMessage = 'Gagal menambahkan kendaraan: ' + error.message;
    res.redirect('/admin/kendaraan');
  }
});

router.post('/kendaraan/delete/:id', checkRole('admin'), async (req, res) => {
  const { id } = req.params;
  
  try {
    await db.query('DELETE FROM tb_kendaraan WHERE id_kendaraan = ?', [id]);
    req.session.successMessage = 'Kendaraan berhasil dihapus!';
    res.redirect('/admin/kendaraan');
  } catch (error) {
    console.error(error);
    req.session.errorMessage = 'Gagal menghapus kendaraan: ' + error.message;
    res.redirect('/admin/kendaraan');
  }
});

router.get('/log', checkRole('admin'), async (req, res) => {
  try {
    const { tanggal_mulai, tanggal_selesai, jenis } = req.query;
    
    let query = `
      SELECT l.*, u.nama_lengkap, u.role,
             t.plat_nomor, t.biaya_total, t.metode_pembayaran, t.status as status_transaksi
      FROM tb_log_aktivitas l 
      LEFT JOIN tb_user u ON l.id_user = u.id_user
      LEFT JOIN tb_transaksi t ON (
        l.aktivitas LIKE CONCAT('%', t.plat_nomor, '%')
      )
      WHERE 1=1
    `;
    
    const params = [];
    
    if (tanggal_mulai && tanggal_selesai) {
      query += ' AND DATE(l.waktu_aktivitas) BETWEEN ? AND ?';
      params.push(tanggal_mulai, tanggal_selesai);
    }
    
    if (jenis) {
      if (jenis === 'masuk') {
        query += ' AND l.aktivitas LIKE "%masuk%"';
      } else if (jenis === 'keluar') {
        query += ' AND l.aktivitas LIKE "%keluar%"';
      }
    }
    
    query += ' ORDER BY l.waktu_aktivitas DESC LIMIT 200';
    
    const [logs] = await db.query(query, params);
    
    // Hitung total pendapatan dari log yang ditampilkan
    const totalPendapatan = logs.reduce((sum, log) => {
      if (log.biaya_total && log.status_transaksi === 'keluar') {
        return sum + parseFloat(log.biaya_total);
      }
      return sum;
    }, 0);
    
    res.render('admin/log', { 
      user: req.session.user, 
      logs,
      filter: { 
        tanggal_mulai: tanggal_mulai || '', 
        tanggal_selesai: tanggal_selesai || '', 
        jenis: jenis || '' 
      },
      totalPendapatan
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error');
  }
});

module.exports = router;
