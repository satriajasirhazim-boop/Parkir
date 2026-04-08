-- Hapus semua data dummy/testing dari database
-- Jalankan file ini untuk membersihkan data testing

USE parkir;

-- Hapus semua log aktivitas
TRUNCATE TABLE tb_log_aktivitas;

-- Hapus semua pembayaran
TRUNCATE TABLE tb_pembayaran;

-- Hapus semua transaksi
TRUNCATE TABLE tb_transaksi;

-- Hapus semua kendaraan
TRUNCATE TABLE tb_kendaraan;

-- Reset counter terisi di area parkir
UPDATE tb_area_parkir SET terisi = 0;

-- Opsional: Hapus user testing (kecuali admin, petugas1, owner)
-- Uncomment baris di bawah jika ingin hapus user testing
-- DELETE FROM tb_user WHERE id_user NOT IN (1, 2, 4);

-- Reset AUTO_INCREMENT
ALTER TABLE tb_log_aktivitas AUTO_INCREMENT = 1;
ALTER TABLE tb_pembayaran AUTO_INCREMENT = 1;
ALTER TABLE tb_transaksi AUTO_INCREMENT = 1;
ALTER TABLE tb_kendaraan AUTO_INCREMENT = 1;
