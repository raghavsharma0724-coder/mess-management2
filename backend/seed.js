require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User       = require('./models/User');
const Menu       = require('./models/Menu');
const Attendance = require('./models/Attendance');
const Payment    = require('./models/Payment');
const Feedback   = require('./models/Feedback');

const connectDB = require('./config/db');

// ─────────────────────────────────────────
// SEED DATA
// ─────────────────────────────────────────

const admins = [
  { name: 'Raghav Sharma',   email: 'raghav@mess.com',   password: 'Admin@123', role: 'admin', phone: '9876500001', roomNo: 'ADMIN' },
  { name: 'Priya Mehta',     email: 'priya@mess.com',    password: 'Admin@123', role: 'admin', phone: '9876500002', roomNo: 'ADMIN' },
  { name: 'Aakash Singh',    email: 'aakash@mess.com',   password: 'Admin@123', role: 'admin', phone: '9876500003', roomNo: 'ADMIN' },
  { name: 'Sunita Rao',      email: 'sunita@mess.com',   password: 'Admin@123', role: 'admin', phone: '9876500004', roomNo: 'ADMIN' },
  { name: 'Manish Gupta',    email: 'manish@mess.com',   password: 'Admin@123', role: 'admin', phone: '9876500005', roomNo: 'ADMIN' },
];

const students = [
  { name: 'Amit Kumar',      email: 'amit@student.com',   password: 'Student@123', role: 'user', phone: '9876501001', roomNo: 'A-101' },
  { name: 'Neha Verma',      email: 'neha@student.com',   password: 'Student@123', role: 'user', phone: '9876501002', roomNo: 'A-102' },
  { name: 'Rohit Jain',      email: 'rohit@student.com',  password: 'Student@123', role: 'user', phone: '9876501003', roomNo: 'B-201' },
  { name: 'Sneha Patel',     email: 'sneha@student.com',  password: 'Student@123', role: 'user', phone: '9876501004', roomNo: 'B-202' },
  { name: 'Vikas Yadav',     email: 'vikas@student.com',  password: 'Student@123', role: 'user', phone: '9876501005', roomNo: 'C-301' },
];

const menuItems = [
  // Monday
  { day: 'Monday', mealType: 'Breakfast', items: ['Idli', 'Sambar', 'Coconut Chutney'], time: '7:30 AM – 9:00 AM' },
  { day: 'Monday', mealType: 'Lunch',     items: ['Rice', 'Dal Tadka', 'Aloo Matar', 'Salad'], time: '12:30 PM – 2:00 PM' },
  { day: 'Monday', mealType: 'Dinner',    items: ['Chapati', 'Paneer Butter Masala', 'Rice'], time: '7:00 PM – 8:30 PM' },
  // Tuesday
  { day: 'Tuesday', mealType: 'Breakfast', items: ['Poori', 'Potato Curry', 'Pickle'], time: '7:30 AM – 9:00 AM' },
  { day: 'Tuesday', mealType: 'Lunch',     items: ['Fried Rice', 'Mixed Veg Curry', 'Curd'], time: '12:30 PM – 2:00 PM' },
  { day: 'Tuesday', mealType: 'Dinner',    items: ['Chapati', 'Mixed Vegetables', 'Dal'], time: '7:00 PM – 8:30 PM' },
  // Wednesday
  { day: 'Wednesday', mealType: 'Breakfast', items: ['Masala Dosa', 'Coconut Chutney', 'Sambar'], time: '7:30 AM – 9:00 AM' },
  { day: 'Wednesday', mealType: 'Lunch',     items: ['Khichdi', 'Raita', 'Papad', 'Salad'], time: '12:30 PM – 2:00 PM' },
  { day: 'Wednesday', mealType: 'Dinner',    items: ['Rice', 'Dal', 'Veg Curry', 'Chapati'], time: '7:00 PM – 8:30 PM' },
  // Thursday
  { day: 'Thursday', mealType: 'Breakfast', items: ['Poha', 'Tea', 'Banana'], time: '7:30 AM – 9:00 AM' },
  { day: 'Thursday', mealType: 'Lunch',     items: ['Chapati', 'Dal Makhani', 'Paneer Curry'], time: '12:30 PM – 2:00 PM' },
  { day: 'Thursday', mealType: 'Dinner',    items: ['Fried Rice', 'Mixed Veg', 'Soup'], time: '7:00 PM – 8:30 PM' },
  // Friday
  { day: 'Friday', mealType: 'Breakfast', items: ['Upma', 'Coconut Chutney', 'Coffee'], time: '7:30 AM – 9:00 AM' },
  { day: 'Friday', mealType: 'Lunch',     items: ['Rice', 'Dal', 'Vegetable Curry', 'Pickle'], time: '12:30 PM – 2:00 PM' },
  { day: 'Friday', mealType: 'Dinner',    items: ['Chapati', 'Shahi Paneer', 'Jeera Rice'], time: '7:00 PM – 8:30 PM' },
  // Saturday
  { day: 'Saturday', mealType: 'Breakfast', items: ['Aloo Paratha', 'Curd', 'Butter'], time: '7:30 AM – 9:00 AM' },
  { day: 'Saturday', mealType: 'Lunch',     items: ['Vegetable Pulao', 'Raita', 'Papad'], time: '12:30 PM – 2:00 PM' },
  { day: 'Saturday', mealType: 'Dinner',    items: ['Chapati', 'Chole', 'Rice', 'Salad'], time: '7:00 PM – 8:30 PM' },
  // Sunday
  { day: 'Sunday', mealType: 'Breakfast', items: ['Pav Bhaji', 'Butter', 'Tea'], time: '7:30 AM – 9:00 AM' },
  { day: 'Sunday', mealType: 'Lunch',     items: ['Special Biryani', 'Raita', 'Salan'], time: '12:30 PM – 2:00 PM' },
  { day: 'Sunday', mealType: 'Dinner',    items: ['Chapati', 'Dal Makhani', 'Gulab Jamun'], time: '7:00 PM – 8:30 PM' },
];

const months = ['February 2026', 'March 2026', 'April 2026'];
const today = new Date();

// ─────────────────────────────────────────
// MAIN SEED FUNCTION
// ─────────────────────────────────────────

async function seed() {
  await connectDB();
  console.log('\n🌱 Starting database seed...\n');

  // Clear all collections
  await Promise.all([
    User.deleteMany({}),
    Menu.deleteMany({}),
    Attendance.deleteMany({}),
    Payment.deleteMany({}),
    Feedback.deleteMany({}),
  ]);
  console.log('🗑️  Cleared existing data');

  // Create admins
  const createdAdmins = [];
  for (const a of admins) {
    const user = await User.create(a); // pre-save hook hashes password
    createdAdmins.push(user);
  }
  console.log(`✅ Created ${createdAdmins.length} admins`);

  // Create students
  const createdStudents = [];
  for (const s of students) {
    const user = await User.create(s);
    createdStudents.push(user);
  }
  console.log(`✅ Created ${createdStudents.length} students`);

  // Create menu (seeded by first admin)
  const menuWithCreator = menuItems.map(m => ({ ...m, createdBy: createdAdmins[0]._id }));
  await Menu.insertMany(menuWithCreator);
  console.log(`✅ Created ${menuItems.length} menu items`);

  // Create attendance records for each student (past 7 days)
  const meals = ['Breakfast', 'Lunch', 'Dinner'];
  const attendanceDocs = [];
  for (const student of createdStudents) {
    for (let d = 6; d >= 0; d--) {
      const date = new Date(today);
      date.setDate(today.getDate() - d);
      const dateStr = date.toISOString().split('T')[0];
      for (const meal of meals) {
        const attended = Math.random() > 0.25; // 75% chance present
        attendanceDocs.push({
          userId: student._id,
          date: dateStr,
          mealType: meal,
          status: attended ? 'present' : 'absent',
        });
      }
    }
  }
  await Attendance.insertMany(attendanceDocs);
  console.log(`✅ Created ${attendanceDocs.length} attendance records`);

  // Create payment records
  const paymentDocs = [];
  const statuses = ['paid', 'paid', 'pending', 'overdue', 'paid'];
  const methods  = ['upi', 'cash', '', '', 'online'];
  for (let i = 0; i < createdStudents.length; i++) {
    const student = createdStudents[i];
    for (let mi = 0; mi < months.length; mi++) {
      const dueDate = new Date(today);
      dueDate.setMonth(dueDate.getMonth() - (months.length - 1 - mi));
      dueDate.setDate(5);
      const status = mi === months.length - 1 ? statuses[i] : 'paid';
      paymentDocs.push({
        userId: student._id,
        amount: 3000,
        month: months[mi],
        dueDate,
        paidDate: status === 'paid' ? new Date(dueDate.getTime() + 2 * 24 * 60 * 60 * 1000) : null,
        status,
        method: status === 'paid' ? (methods[i] || 'upi') : '',
      });
    }
  }
  await Payment.insertMany(paymentDocs);
  console.log(`✅ Created ${paymentDocs.length} payment records`);

  // Create feedback
  const feedbackMessages = [
    { msg: 'Food was really tasty today! Loved the paneer.', rating: 5, meal: 'Dinner' },
    { msg: 'Breakfast could be more filling. Quantity was less.', rating: 3, meal: 'Breakfast' },
    { msg: 'Lunch was great. Dal makhani was perfect.', rating: 4, meal: 'Lunch' },
    { msg: 'Sunday special biryani was amazing!', rating: 5, meal: 'Lunch' },
    { msg: 'Please add more variety in breakfast options.', rating: 2, meal: 'Breakfast' },
  ];
  const feedbackDocs = createdStudents.map((student, i) => ({
    userId: student._id,
    mealType: feedbackMessages[i].meal,
    rating: feedbackMessages[i].rating,
    message: feedbackMessages[i].msg,
    date: new Date(today.getTime() - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    adminReply: i === 0 ? 'Thank you for your kind feedback!' : '',
  }));
  await Feedback.insertMany(feedbackDocs);
  console.log(`✅ Created ${feedbackDocs.length} feedback entries`);

  // ─── PRINT CREDENTIALS ──────────────────
  console.log('\n' + '═'.repeat(55));
  console.log('  🔑 LOGIN CREDENTIALS');
  console.log('═'.repeat(55));
  console.log('\n  👑 ADMIN ACCOUNTS (password: Admin@123)');
  console.log('─'.repeat(55));
  admins.forEach(a => console.log(`  📧 ${a.email.padEnd(28)} 🏠 ${a.roomNo}`));
  console.log('\n  🎓 STUDENT ACCOUNTS (password: Student@123)');
  console.log('─'.repeat(55));
  students.forEach(s => console.log(`  📧 ${s.email.padEnd(28)} 🏠 ${s.roomNo}`));
  console.log('\n' + '═'.repeat(55));
  console.log('  ✅ Seed complete! Open http://localhost:5173');
  console.log('═'.repeat(55) + '\n');

  process.exit(0);
}

seed().catch(err => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});
