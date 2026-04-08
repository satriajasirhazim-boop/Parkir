const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { checkRole } = require('../middleware/auth');

router.get('/dashboard', checkRole('owner'), async (req, res) => {
  try {
    const [totalPendapatan] = await db.query('SELECT SUM(biaya_total) as total FROM tb_transaksi WHERE status = "keluar"');
    const [totalTransaksi] = await db.query('SELECT COUNT(*) as total FROM tb_transaksi WHERE status = "keluar"');
    const [transaksiHariIni] = await db.query('SELECT COUNT(*) as total FROM tb_transaksi WHERE DATE(waktu_masuk) = CURDATE()');
    
    const loginSuccess = req.session.loginSuccess;
    delete req.session.loginSuccess;
    
    res.render('owner/dashboard', {
      user: req.session.user,
      stats: {
        pendapatan: totalPendapatan[0].total || 0,
        transaksi: totalTransaksi[0].total,
        hariIni: transaksiHariIni[0].total
      },
      loginSuccess: loginSuccess
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error');
  }
});

router.get('/rekap', checkRole('owner'), async (req, res) => {
  try {
    const { tanggal_mulai, tanggal_selesai } = req.query;
    
    let query = `
      SELECT t.*, a.nama_area, u.nama_lengkap, tar.tarif_per_jam
      FROM tb_transaksi t
      LEFT JOIN tb_area_parkir a ON t.id_area = a.id_area
      LEFT JOIN tb_user u ON t.id_user = u.id_user
      LEFT JOIN tb_tarif tar ON t.id_tarif = tar.id_tarif
      WHERE t.status = "keluar"
    `;
    
    const params = [];
    
    if (tanggal_mulai && tanggal_selesai) {
      query += ' AND DATE(t.waktu_masuk) BETWEEN ? AND ?';
      params.push(tanggal_mulai, tanggal_selesai);
    }
    
    query += ' ORDER BY t.waktu_keluar DESC';
    
    const [transaksi] = await db.query(query, params);
    
    const totalPendapatan = transaksi.reduce((sum, t) => sum + parseFloat(t.biaya_total || 0), 0);
    
    res.render('owner/rekap', {
      user: req.session.user,
      transaksi,
      totalPendapatan,
      filter: { tanggal_mulai, tanggal_selesai }
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error');
  }
});

router.get('/log', checkRole('owner'), async (req, res) => {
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
    
    res.render('owner/log', { 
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
