const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { checkRole } = require('../middleware/auth');
const snap = require('../config/midtrans');

router.get('/dashboard', checkRole('petugas'), async (req, res) => {
  try {
    const [areas] = await db.query('SELECT * FROM tb_area_parkir');
    const [transaksi] = await db.query('SELECT COUNT(*) as total FROM tb_transaksi WHERE status = "masuk"');
    
    const loginSuccess = req.session.loginSuccess;
    delete req.session.loginSuccess;
    
    res.render('petugas/dashboard', {
      user: req.session.user,
      areas,
      transaksiAktif: transaksi[0].total,
      loginSuccess: loginSuccess
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error');
  }
});

router.get('/struk', checkRole('petugas'), async (req, res) => {
  try {
    const [areas] = await db.query('SELECT * FROM tb_area_parkir WHERE terisi < kapasitas');
    
    res.render('petugas/struk', { user: req.session.user, areas });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error');
  }
});

router.post('/struk/masuk', checkRole('petugas'), async (req, res) => {
  const { plat_nomor, jenis_kendaraan, warna, pemilik, id_area } = req.body;
  
  try {
    // Cek apakah kendaraan dengan plat nomor ini sedang parkir
    const [cekParkir] = await db.query(
      'SELECT * FROM tb_transaksi WHERE plat_nomor = ? AND status = "masuk"',
      [plat_nomor.toUpperCase()]
    );
    
    if (cekParkir.length > 0) {
      return res.status(400).send(`
        <html>
          <head>
            <title>Error</title>
            <style>
              body { font-family: Arial; display: flex; justify-content: center; align-items: center; height: 100vh; background: #f8f9fa; }
              .error-box { background: white; padding: 40px; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); text-align: center; max-width: 500px; }
              .error-icon { font-size: 64px; margin-bottom: 20px; }
              h2 { color: #dc3545; margin-bottom: 16px; }
              p { color: #6c757d; margin-bottom: 24px; }
              a { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 8px; }
              a:hover { background: #5568d3; }
            </style>
          </head>
          <body>
            <div class="error-box">
              <div class="error-icon">⚠️</div>
              <h2>Kendaraan Sudah Parkir!</h2>
              <p>Plat nomor <strong>${plat_nomor.toUpperCase()}</strong> sedang parkir di area lain.<br>Kendaraan harus keluar terlebih dahulu sebelum bisa masuk lagi.</p>
              <a href="/petugas/struk">← Kembali</a>
            </div>
          </body>
        </html>
      `);
    }
    
    // Cek area
    const [area] = await db.query('SELECT * FROM tb_area_parkir WHERE id_area = ?', [id_area]);
    if (area.length === 0 || area[0].terisi >= area[0].kapasitas) {
      return res.status(400).send(`
        <html>
          <head>
            <title>Error</title>
            <style>
              body { font-family: Arial; display: flex; justify-content: center; align-items: center; height: 100vh; background: #f8f9fa; }
              .error-box { background: white; padding: 40px; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); text-align: center; max-width: 500px; }
              .error-icon { font-size: 64px; margin-bottom: 20px; }
              h2 { color: #dc3545; margin-bottom: 16px; }
              p { color: #6c757d; margin-bottom: 24px; }
              a { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 8px; }
              a:hover { background: #5568d3; }
            </style>
          </head>
          <body>
            <div class="error-box">
              <div class="error-icon">🅿️</div>
              <h2>Area Parkir Penuh!</h2>
              <p>Area parkir yang dipilih sudah penuh.<br>Silakan pilih area lain.</p>
              <a href="/petugas/struk">← Kembali</a>
            </div>
          </body>
        </html>
      `);
    }
    
    // Cek apakah kendaraan sudah terdaftar
    let [kendaraan] = await db.query('SELECT * FROM tb_kendaraan WHERE plat_nomor = ?', [plat_nomor.toUpperCase()]);
    
    let id_kendaraan;
    
    if (kendaraan.length === 0) {
      // Kendaraan baru, insert ke tb_kendaraan
      const [result] = await db.query(
        'INSERT INTO tb_kendaraan (plat_nomor, jenis_kendaraan, warna, pemilik, id_user) VALUES (?, ?, ?, ?, ?)',
        [plat_nomor.toUpperCase(), jenis_kendaraan, warna.toUpperCase(), pemilik || '-', req.session.user.id_user]
      );
      id_kendaraan = result.insertId;
    } else {
      // Kendaraan sudah ada, gunakan id yang ada
      id_kendaraan = kendaraan[0].id_kendaraan;
      
      // Update data kendaraan jika ada perubahan
      await db.query(
        'UPDATE tb_kendaraan SET jenis_kendaraan = ?, warna = ?, pemilik = ? WHERE id_kendaraan = ?',
        [jenis_kendaraan, warna.toUpperCase(), pemilik || '-', id_kendaraan]
      );
    }
    
    // Get tarif
    const [tarif] = await db.query('SELECT * FROM tb_tarif WHERE jenis_kendaraan = ?', [jenis_kendaraan]);
    
    // Insert transaksi
    const waktu_masuk = new Date();
    await db.query(
      'INSERT INTO tb_transaksi (id_kendaraan, plat_nomor, jenis_kendaraan, waktu_masuk, id_tarif, status, id_user, id_area) VALUES (?, ?, ?, ?, ?, "masuk", ?, ?)',
      [id_kendaraan, plat_nomor.toUpperCase(), jenis_kendaraan, waktu_masuk, tarif[0].id_tarif, req.session.user.id_user, id_area]
    );
    
    // Update area terisi
    await db.query('UPDATE tb_area_parkir SET terisi = terisi + 1 WHERE id_area = ?', [id_area]);
    
    // Log aktivitas
    await db.query(
      'INSERT INTO tb_log_aktivitas (id_user, aktivitas, waktu_aktivitas) VALUES (?, ?, ?)',
      [req.session.user.id_user, `Kendaraan ${plat_nomor.toUpperCase()} masuk`, waktu_masuk]
    );
    
    res.redirect('/petugas/transaksi');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error: ' + error.message);
  }
});

router.get('/transaksi', checkRole('petugas'), async (req, res) => {
  try {
    const [transaksi] = await db.query(`
      SELECT t.*, a.nama_area, tar.tarif_per_jam 
      FROM tb_transaksi t 
      LEFT JOIN tb_area_parkir a ON t.id_area = a.id_area
      LEFT JOIN tb_tarif tar ON t.id_tarif = tar.id_tarif
      WHERE t.status = "masuk" 
      ORDER BY t.waktu_masuk DESC
    `);
    
    res.render('petugas/transaksi', { user: req.session.user, transaksi });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error');
  }
});

router.post('/transaksi/keluar/:id', checkRole('petugas'), async (req, res) => {
  const { id } = req.params;
  const { metode_pembayaran } = req.body;
  
  try {
    // Get transaksi
    const [transaksi] = await db.query('SELECT * FROM tb_transaksi WHERE id_parkir = ?', [id]);
    if (transaksi.length === 0) {
      return res.status(400).send('Transaksi tidak ditemukan');
    }
    
    const waktu_keluar = new Date();
    const waktu_masuk = new Date(transaksi[0].waktu_masuk);
    const durasi_ms = waktu_keluar - waktu_masuk;
    const durasi_jam = Math.ceil(durasi_ms / (1000 * 60 * 60));
    
    // Get tarif
    const [tarif] = await db.query('SELECT * FROM tb_tarif WHERE id_tarif = ?', [transaksi[0].id_tarif]);
    const biaya_total = durasi_jam * tarif[0].tarif_per_jam;
    
    // Update transaksi
    await db.query(
      'UPDATE tb_transaksi SET waktu_keluar = ?, durasi_jam = ?, biaya_total = ?, status = "keluar", metode_pembayaran = ? WHERE id_parkir = ?',
      [waktu_keluar, durasi_jam, biaya_total, metode_pembayaran, id]
    );
    
    // Insert pembayaran
    const status_pembayaran = metode_pembayaran === 'cash' ? 'success' : 'success'; // QRIS juga success karena sudah bayar
    const reference_qris = metode_pembayaran === 'qris' ? require('crypto').randomUUID() : null;
    
    await db.query(
      'INSERT INTO tb_pembayaran (id_parkir, metode_pembayaran, jumlah_bayar, status_pembayaran, reference_qris, waktu_pembayaran) VALUES (?, ?, ?, ?, ?, ?)',
      [id, metode_pembayaran, biaya_total, status_pembayaran, reference_qris, waktu_keluar]
    );
    
    // Update area terisi
    await db.query('UPDATE tb_area_parkir SET terisi = terisi - 1 WHERE id_area = ?', [transaksi[0].id_area]);
    
    // Log aktivitas
    await db.query(
      'INSERT INTO tb_log_aktivitas (id_user, aktivitas, waktu_aktivitas) VALUES (?, ?, ?)',
      [req.session.user.id_user, `Kendaraan ${transaksi[0].plat_nomor} keluar`, waktu_keluar]
    );
    
    // Redirect ke halaman sukses dengan data struk
    res.redirect(`/petugas/transaksi/sukses/${id}`);
  } catch (error) {
    console.error(error);
    res.status(500).send('Error: ' + error.message);
  }
});

router.get('/transaksi/sukses/:id', checkRole('petugas'), async (req, res) => {
  const { id } = req.params;
  
  try {
    const [transaksi] = await db.query(`
      SELECT t.*, a.nama_area, tar.tarif_per_jam, p.metode_pembayaran, p.reference_qris
      FROM tb_transaksi t 
      LEFT JOIN tb_area_parkir a ON t.id_area = a.id_area
      LEFT JOIN tb_tarif tar ON t.id_tarif = tar.id_tarif
      LEFT JOIN tb_pembayaran p ON t.id_parkir = p.id_parkir
      WHERE t.id_parkir = ?
    `, [id]);
    
    if (transaksi.length === 0) {
      return res.status(404).send('Transaksi tidak ditemukan');
    }
    
    res.render('petugas/sukses', { user: req.session.user, transaksi: transaksi[0] });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error');
  }
});

router.post('/transaksi/generate-qris/:id', checkRole('petugas'), async (req, res) => {
  const { id } = req.params;
  
  try {
    // Get transaksi
    const [transaksi] = await db.query('SELECT * FROM tb_transaksi WHERE id_parkir = ?', [id]);
    if (transaksi.length === 0) {
      return res.status(400).json({ error: 'Transaksi tidak ditemukan' });
    }
    
    const waktu_keluar = new Date();
    const waktu_masuk = new Date(transaksi[0].waktu_masuk);
    const durasi_ms = waktu_keluar - waktu_masuk;
    const durasi_jam = Math.ceil(durasi_ms / (1000 * 60 * 60));
    
    // Get tarif
    const [tarif] = await db.query('SELECT * FROM tb_tarif WHERE id_tarif = ?', [transaksi[0].id_tarif]);
    const biaya_total = durasi_jam * tarif[0].tarif_per_jam;
    
    // Create Midtrans transaction
    const parameter = {
      transaction_details: {
        order_id: `PARKIR-${id}-${Date.now()}`,
        gross_amount: biaya_total
      },
      item_details: [{
        id: `parkir-${id}`,
        price: biaya_total,
        quantity: 1,
        name: `Parkir ${transaksi[0].plat_nomor} - ${durasi_jam} Jam`
      }],
      customer_details: {
        first_name: req.session.user.nama_lengkap,
        email: 'customer@example.com',
        phone: '08123456789'
      }
    };
    
    const transaction = await snap.createTransaction(parameter);
    
    res.json({
      token: transaction.token,
      redirect_url: transaction.redirect_url
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
