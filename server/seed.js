/**
 * Optional demo data: `npm run seed`
 * Creates the four hospitals the original donor form listed, plus one demo donor and patient.
 * It only ADDS accounts that don't exist yet - it never deletes or overwrites your data.
 */
import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import User from "./models/User.js";
import Hospital from "./models/Hospital.js";

const HOSPITALS = [
  { hospitalName: "PGI Chandigarh", licenseNumber: "PB-PGI-1001", address: "Sector 12, Chandigarh", city: "Chandigarh", contact: "1722746018", email: "pgi@lifelink.demo" },
  { hospitalName: "Fortis Hospital", licenseNumber: "PB-FOR-1002", address: "Sector 62, Phase VIII, Mohali", city: "Mohali", contact: "1724692222", email: "fortis@lifelink.demo" },
  { hospitalName: "Max Hospital", licenseNumber: "PB-MAX-1003", address: "Phase 6, Mohali", city: "Mohali", contact: "1726652000", email: "max@lifelink.demo" },
  { hospitalName: "Government Hospital Mohali", licenseNumber: "PB-GOV-1004", address: "Phase 6, Mohali", city: "Mohali", contact: "1722225555", email: "govtmohali@lifelink.demo" },
];

const HOSPITAL_PASSWORD = "Hospital@123";

async function seed() {
  await connectDB();

  for (const h of HOSPITALS) {
    if (await User.findOne({ email: h.email })) {
      console.log(`• ${h.hospitalName} already exists - skipped`);
      continue;
    }
    const user = await User.create({ name: h.hospitalName, email: h.email, password: HOSPITAL_PASSWORD, role: "hospital", phone: h.contact, address: h.address, city: h.city });
    const hospital = await Hospital.create({ ...h, user: user._id });
    user.hospital = hospital._id;
    await user.save();
    console.log(`✓ Hospital ${h.hospitalName} (${h.email} / ${HOSPITAL_PASSWORD})`);
  }

  const people = [
    { name: "Aman Donor", email: "donor@lifelink.demo", password: "donor123", role: "donor", bloodGroup: "O-", phone: "9876500001", city: "Chandigarh", state: "Punjab", age: 26, gender: "Male" },
    { name: "Harman Verma", email: "patient@lifelink.demo", password: "patient123", role: "patient", bloodGroup: "O+", phone: "9876543210", city: "Chandigarh", state: "Punjab", age: 21, gender: "Female", emergencyContact: "9876512345", emergencyRelation: "Parent" },
  ];
  for (const p of people) {
    if (await User.findOne({ email: p.email })) {
      console.log(`• ${p.email} already exists - skipped`);
      continue;
    }
    await User.create(p);
    console.log(`✓ ${p.role} ${p.email} / ${p.password}`);
  }

  await mongoose.disconnect();
  console.log("Done.");
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
