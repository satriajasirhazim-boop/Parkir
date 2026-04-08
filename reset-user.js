const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function resetPassword() {
  try {
    // Connect ke database
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'parkir'
    });

    console.log('✅ Connected to database');

    // Hash password baru
    const newPassword = 'admin123';
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password untuk user admin
    await connection.query(
      'UPDATE tb_user SET password = ? WHERE username = ?',
      [hashedPassword, 'admin']
    );

    console.log('\n✅ Password berhasil direset!');
    console.log('\n=== LOGIN INFO ===');
    console.log('Username: admin');
    console.log('Password: admin123');
    console.log('==================\n');

    await connection.end();
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

resetPassword();
