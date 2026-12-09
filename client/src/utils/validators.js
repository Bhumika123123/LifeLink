// Client-side validation - the same rules as the original LifeLink scripts.
// The server repeats these checks, so the client is just for instant feedback.

export const isEmail = (v = "") => /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(v.trim());
export const isPhone = (v = "") => /^[0-9]{10}$/.test(v.trim());
export const isPincode = (v = "") => /^[0-9]{6}$/.test(v.trim());
export const isBloodPressure = (v = "") => /^\d{2,3}\/\d{2,3}$/.test(v.trim());

export function strongPasswordError(password = "") {
  if (password.length < 8) return "Password must contain at least 8 characters.";
  if (!/[A-Z]/.test(password)) return "Password must contain at least one uppercase letter.";
  if (!/[a-z]/.test(password)) return "Password must contain at least one lowercase letter.";
  if (!/[0-9]/.test(password)) return "Password must contain at least one number.";
  if (!/[!@#$%^&*]/.test(password)) return "Password must contain at least one special character (!@#$%^&*).";
  return "";
}

/** Signup (donor / patient) */
export function validateSignup({ name, email, password, confirmPassword }) {
  const e = {};
  if (!name.trim()) e.name = "Please enter your name";
  if (!isEmail(email)) e.email = "Please enter a valid email address";
  if (password.length < 6) e.password = "Password must contain at least 6 characters";
  if (password !== confirmPassword) e.confirmPassword = "Passwords do not match";
  return e;
}

/** Login */
export function validateLogin({ email, password }) {
  const e = {};
  if (!email.trim()) e.email = "Please enter your email";
  else if (!isEmail(email)) e.email = "Please enter a valid email address";
  if (!password) e.password = "Please enter your password";
  return e;
}

/** Hospital registration */
export function validateHospital(f) {
  const e = {};
  if (!f.hospitalName.trim()) e.hospitalName = "Hospital name is required.";
  if (!f.licenseNumber.trim()) e.licenseNumber = "License number is required.";
  if (!f.address.trim()) e.address = "Hospital address is required.";
  if (!isPhone(f.contact)) e.contact = "Enter a valid 10-digit contact number.";
  if (!isEmail(f.email)) e.email = "Enter a valid email address.";
  const pw = strongPasswordError(f.password);
  if (pw) e.password = pw;
  if (f.password !== f.confirmPassword) e.confirmPassword = "Passwords do not match.";
  if (!f.terms) e.terms = "Please accept the Terms & Conditions.";
  return e;
}

/** Patient emergency request */
export function validateEmergency(f) {
  const e = {};
  if (f.type === "blood") {
    if (!f.bloodGroup) e.bloodGroup = "Please select a blood group.";
    if (!f.units || Number(f.units) < 1) e.units = "Enter required units (minimum 1).";
  } else if (!f.organ) {
    e.organ = "Please select the required organ.";
  }
  if (!f.hospitalName.trim()) e.hospitalName = "Please enter the hospital name.";
  if (!f.location.trim()) e.location = "Please enter the location.";
  if (!f.priority) e.priority = "Please select the emergency priority.";
  if (!isPhone(f.contact)) e.contact = "Enter a valid 10-digit contact number.";
  if (!f.description.trim()) e.description = "Please describe the emergency.";
  return e;
}

/** Donor -> hospital donation form (mirrors donor-requests.js) */
export function validateDonation(f) {
  const e = {};
  const isBlood = f.donationType === "Blood";

  if (!f.donorName.trim()) e.donorName = "Donor name is required.";
  else if (!/^[A-Za-z ]+$/.test(f.donorName.trim())) e.donorName = "Name should contain only letters.";

  if (!f.age) e.age = "Age is required.";
  else if (Number(f.age) < 18) e.age = "Donor must be at least 18 years old.";
  else if (Number(f.age) > 100) e.age = "Please enter a valid age.";

  if (!f.gender) e.gender = "Please select a gender.";
  if (!f.bloodGroup) e.bloodGroup = "Please select a blood group.";
  if (!f.phone) e.phone = "Contact number is required.";
  else if (!isPhone(f.phone)) e.phone = "Contact number must contain exactly 10 digits.";
  if (!f.email) e.email = "Email is required.";
  else if (!isEmail(f.email)) e.email = "Enter a valid email address.";
  if (!f.city.trim()) e.city = "City is required.";
  if (!f.state.trim()) e.state = "State is required.";
  if (!f.pincode) e.pincode = "Pincode is required.";
  else if (!isPincode(f.pincode)) e.pincode = "Pincode must contain exactly 6 digits.";

  if (!f.donationType) e.donationType = "Please select a donation type.";
  if (isBlood) {
    if (!f.bloodGroupDetail) e.bloodGroupDetail = "Please select a blood group.";
    if (!f.requiredUnits) e.requiredUnits = "Please enter required units.";
    else if (Number(f.requiredUnits) < 1) e.requiredUnits = "Required units must be at least 1.";
    if (!f.preferredDonationDate) e.preferredDonationDate = "Preferred donation date is required.";
  } else if (f.donationType) {
    if (!f.selectedOrgan) e.selectedOrgan = "Please select an organ or tissue.";
    if (!f.organCity.trim()) e.organCity = "City/Location is required.";
  }

  if (!f.hospitalId) e.hospitalId = "Please select a hospital.";

  if (!f.weight) e.weight = "Weight is required.";
  else if (Number(f.weight) <= 0) e.weight = "Enter a valid weight.";
  if (!f.hemoglobin) e.hemoglobin = "Hemoglobin is required.";
  else if (Number(f.hemoglobin) <= 0) e.hemoglobin = "Enter a valid hemoglobin value.";
  if (!f.bloodPressure) e.bloodPressure = "Blood pressure is required.";
  else if (!isBloodPressure(f.bloodPressure)) e.bloodPressure = "Enter blood pressure like 120/80.";
  if (!f.chronicDisease) e.chronicDisease = "Please select an option.";
  if (!f.medication) e.medication = "Please select an option.";
  if (!f.smoker) e.smoker = "Please select an option.";
  return e;
}
