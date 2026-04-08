# Setup Midtrans untuk Pembayaran QRIS

## 1. Daftar Akun Midtrans

1. Kunjungi https://dashboard.midtrans.com/register
2. Daftar akun baru (gunakan email aktif)
3. Verifikasi email Anda

## 2. Dapatkan API Keys

1. Login ke dashboard Midtrans
2. Pilih environment **Sandbox** (untuk testing)
3. Pergi ke **Settings** → **Access Keys**
4. Copy:
   - **Server Key**
   - **Client Key**

## 3. Konfigurasi di Aplikasi

Edit file `.env` dan masukkan API keys:

```env
MIDTRANS_SERVER_KEY=SB-Mid-server-xxxxxxxxxxxxxxxx
MIDTRANS_CLIENT_KEY=SB-Mid-client-xxxxxxxxxxxxxxxx
MIDTRANS_IS_PRODUCTION=false
```

## 4. Install Package Midtrans

```bash
npm install midtrans-client
```

## 5. Testing Pembayaran

Untuk testing di Sandbox, gunakan nomor kartu test:
- **Card Number**: 4811 1111 1111 1114
- **CVV**: 123
- **Exp Date**: 01/25

Atau scan QR Code yang muncul dengan aplikasi e-wallet test.

## 6. Production Mode

Setelah testing berhasil, untuk production:

1. Ganti ke environment **Production** di dashboard
2. Dapatkan Production API Keys
3. Update `.env`:
   ```env
   MIDTRANS_IS_PRODUCTION=true
   ```

## Dokumentasi Lengkap

https://docs.midtrans.com/
