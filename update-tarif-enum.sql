-- Update struktur tabel tb_tarif
-- Ubah jenis_kendaraan dari ENUM ke VARCHAR agar bisa input bebas

USE parkir;

ALTER TABLE tb_tarif MODIFY jenis_kendaraan VARCHAR(50);
