const bcrypt = require('bcryptjs');


const passwords = [
  { name: 'admin', password: 'admin123' },
  { name: 'petugas', password: 'petugas123' },
  { name: 'owner', password: 'owner123' }
];

console.log('\n=== GENERATED PASSWORD HASHES ===\n');

passwords.forEach(async (item) => {
  const hash = await bcrypt.hash(item.password, 10);
  console.log(`${item.name}:`);
  console.log(`  Username: ${item.name}`);
  console.log(`  Password: ${item.password}`);
  console.log(`  Hash: ${hash}`);
  console.log('');
});

console.log('\nCopy hash di atas untuk update database!\n');
