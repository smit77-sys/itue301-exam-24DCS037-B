require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const SEED_DOCTORS = [
  {
    name: 'Dr. Aarav Mehta',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Sharma',
    specialization: 'Dermatology',
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Verma',
    specialization: 'Orthopedics',
    consultationFee: 1000,
    isAvailable: true,
  },
  {
    name: 'Dr. Sneha Nair',
    specialization: 'Pediatrics',
    consultationFee: 500,
    isAvailable: false,
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    await Doctor.deleteMany({});
    const doctors = await Doctor.insertMany(SEED_DOCTORS);
    console.log(`Seeded ${doctors.length} doctors (including 1 unavailable).`);

    const doctorEmail = 'doctor@medislot.com';
    const existingDoctorUser = await User.findOne({ email: doctorEmail });
    if (!existingDoctorUser) {
      const hashedPassword = await bcrypt.hash('Doctor@123', 10);
      await User.create({
        name: 'Dr. Aarav Mehta',
        email: doctorEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'doctor',
      });
      console.log('Seeded doctor account: doctor@medislot.com / Doctor@123');
    } else {
      console.log('Doctor account already exists.');
    }

    const patientEmail = 'patient@medislot.com';
    const existingPatient = await User.findOne({ email: patientEmail });
    if (!existingPatient) {
      const hashedPassword = await bcrypt.hash('Patient@123', 10);
      await User.create({
        name: 'Riya Patel',
        email: patientEmail,
        password: hashedPassword,
        phone: '9123456789',
        role: 'patient',
      });
      console.log('Seeded patient account: patient@medislot.com / Patient@123');
    } else {
      console.log('Patient account already exists.');
    }

    await mongoose.disconnect();
    console.log('Seeding complete.');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exit(1);
  }
}

seed();
