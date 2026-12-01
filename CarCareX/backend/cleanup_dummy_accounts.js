const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

const DUMMY_EMAILS = [
  'rahim_1791831638019@test.com',
  'karim_1791831638019@test.com',
  'admin_1791831638019@test.com'
];

async function cleanup() {
  const dbUri = 'mongodb://127.0.0.1:27017/carcarex';
  console.log('Connecting to database:', dbUri);
  await mongoose.connect(dbUri);

  const db = mongoose.connection.db;

  // 1. Locate dummy users by exact email
  const dummyUsers = await db.collection('users').find({
    email: { $in: DUMMY_EMAILS }
  }).toArray();

  console.log(`Found ${dummyUsers.length} dummy user(s) matching target emails.`);
  const dummyUserIds = dummyUsers.map(u => u._id);
  console.log('Dummy User IDs:', dummyUserIds);

  if (dummyUserIds.length === 0) {
    console.log('No dummy users found to clean. Database is already clean.');
    await mongoose.disconnect();
    return;
  }

  // 2. Locate dependent records strictly attributable to dummy accounts
  const dummyVehicles = await db.collection('vehicles').find({
    owner: { $in: dummyUserIds }
  }).toArray();

  const dummyAppointments = await db.collection('appointments').find({
    owner: { $in: dummyUserIds }
  }).toArray();

  const dummyMessages = await db.collection('messages').find({
    $or: [
      { ownerId: { $in: dummyUserIds } },
      { senderId: { $in: dummyUserIds } }
    ]
  }).toArray();

  // 3. Create recoverable backup
  const backupData = {
    timestamp: new Date().toISOString(),
    dummyUsers,
    dummyVehicles,
    dummyAppointments,
    dummyMessages
  };

  const backupFilePath = path.join(__dirname, 'backup_removed_dummy_accounts.json');
  fs.writeFileSync(backupFilePath, JSON.stringify(backupData, null, 2), 'utf8');
  console.log(`Backup saved safely to: ${backupFilePath}`);
  console.log(`Backup contents: ${dummyUsers.length} users, ${dummyVehicles.length} vehicles, ${dummyAppointments.length} appointments, ${dummyMessages.length} messages.`);

  // 4. Perform targeted safe deletion
  if (dummyVehicles.length > 0) {
    const vRes = await db.collection('vehicles').deleteMany({
      _id: { $in: dummyVehicles.map(v => v._id) }
    });
    console.log(`Deleted ${vRes.deletedCount} dummy vehicle(s).`);
  }

  if (dummyAppointments.length > 0) {
    const aRes = await db.collection('appointments').deleteMany({
      _id: { $in: dummyAppointments.map(a => a._id) }
    });
    console.log(`Deleted ${aRes.deletedCount} dummy appointment(s).`);
  }

  if (dummyMessages.length > 0) {
    const mRes = await db.collection('messages').deleteMany({
      _id: { $in: dummyMessages.map(m => m._id) }
    });
    console.log(`Deleted ${mRes.deletedCount} dummy message(s).`);
  }

  const uRes = await db.collection('users').deleteMany({
    _id: { $in: dummyUserIds }
  });
  console.log(`Deleted ${uRes.deletedCount} dummy user(s).`);

  // 5. Verify remaining real accounts
  const remainingUsers = await db.collection('users').find({}, { projection: { password: 0 } }).toArray();
  console.log('\n--- REMAINING USERS IN DATABASE ---');
  console.log(remainingUsers.map(u => ({ id: u._id, name: u.name, email: u.email, role: u.role })));

  const remainingVehicles = await db.collection('vehicles').countDocuments();
  const remainingAppointments = await db.collection('appointments').countDocuments();
  const remainingMessages = await db.collection('messages').countDocuments();
  console.log(`Remaining counts -> Vehicles: ${remainingVehicles}, Appointments: ${remainingAppointments}, Messages: ${remainingMessages}`);

  await mongoose.disconnect();
  console.log('\nCleanup completed successfully.');
}

cleanup().catch(err => {
  console.error('Cleanup failed:', err);
  process.exit(1);
});
