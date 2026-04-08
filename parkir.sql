SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET time_zone = "+00:00";

--
-- Table structure for table `tb_area_parkir`
--

CREATE TABLE `tb_area_parkir` (
  `id_area` int(11) NOT NULL AUTO_INCREMENT,
  `nama_area` varchar(50) DEFAULT NULL,
  `kapasitas` int(5) DEFAULT NULL,
  `terisi` int(5) DEFAULT 0,
  PRIMARY KEY (`id_area`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `tb_area_parkir` (`nama_area`, `kapasitas`, `terisi`) VALUES
('Area A - Motor', 100, 0),
('Area B - Mobil', 50, 0),
('Area C - Motor', 80, 0);

CREATE TABLE `tb_kendaraan` (
  `id_kendaraan` int(11) NOT NULL AUTO_INCREMENT,
  `plat_nomor` varchar(15) UNIQUE,
  `jenis_kendaraan` varchar(20),
  `warna` varchar(20),
  `pemilik` varchar(50),
  `id_user` int(11),
  `created_at` timestamp DEFAULT current_timestamp(),
  PRIMARY KEY (`id_kendaraan`),
  FOREIGN KEY (`id_user`) REFERENCES `tb_user`(`id_user`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `tb_log_aktivitas` (
  `id_log` int(11) NOT NULL AUTO_INCREMENT,
  `id_user` int(11),
  `aktivitas` varchar(100),
  `waktu_aktivitas` datetime,
  PRIMARY KEY (`id_log`),
  FOREIGN KEY (`id_user`) REFERENCES `tb_user`(`id_user`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `tb_pembayaran` (
  `id_pembayaran` int(11) NOT NULL AUTO_INCREMENT,
  `id_parkir` int(11),
  `metode_pembayaran` enum('cash','qris'),
  `jumlah_bayar` decimal(10,0),
  `status_pembayaran` enum('pending','success','failed') DEFAULT 'pending',
  `reference_qris` varchar(100),
  `waktu_pembayaran` datetime,
  PRIMARY KEY (`id_pembayaran`),
  FOREIGN KEY (`id_parkir`) REFERENCES `tb_transaksi`(`id_parkir`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `tb_tarif` (
  `id_tarif` int(11) NOT NULL AUTO_INCREMENT,
  `jenis_kendaraan` enum('motor','mobil','lainnya'),
  `tarif_per_jam` decimal(10,0),
  PRIMARY KEY (`id_tarif`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `tb_tarif` (`jenis_kendaraan`, `tarif_per_jam`) VALUES
('motor', 2000),
('mobil', 3000),
('lainnya', 2500);

CREATE TABLE `tb_transaksi` (
  `id_parkir` int(11) NOT NULL AUTO_INCREMENT,
  `id_kendaraan` int(11),
  `plat_nomor` varchar(15),
  `jenis_kendaraan` varchar(20),
  `waktu_masuk` datetime,
  `waktu_keluar` datetime,
  `durasi_jam` int(5),
  `biaya_total` decimal(10,0),
  `id_tarif` int(11),
  `status` enum('masuk','keluar') DEFAULT 'masuk',
  `metode_pembayaran` enum('cash','qris'),
  `id_user` int(11),
  `id_area` int(11),
  `created_at` timestamp DEFAULT current_timestamp(),
  PRIMARY KEY (`id_parkir`),
  FOREIGN KEY (`id_user`) REFERENCES `tb_user`(`id_user`),
  FOREIGN KEY (`id_area`) REFERENCES `tb_area_parkir`(`id_area`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `tb_user` (
  `id_user` int(11) NOT NULL AUTO_INCREMENT,
  `nama_lengkap` varchar(50),
  `username` varchar(50),
  `password` varchar(100),
  `role` enum('admin','petugas','owner'),
  `status_aktif` tinyint(1) DEFAULT 1,
  PRIMARY KEY (`id_user`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `tb_user` (`nama_lengkap`, `username`, `password`, `role`, `status_aktif`) VALUES
('Admin Parkir', 'admin', '$2a$10$sHMbGgr8R9u20NSU0Tmyi.gunbhEc8nqujSCq1cY7Spz2R8ZxNo96', 'admin', 1),
('Petugas 1', 'petugas1', '$2a$10$IEvVjuLkjc1g01u7npwpSekq7.u3u8fKa.3wgGzkCsS8isBTM/emu', 'petugas', 1),
('Owner Parkir', 'owner', '$2a$10$1NOzEHgErEgfG8SRjoZqnOl8HsK3GKh9.Ew9SLdudj6gcFTc7.bli', 'owner', 1);
