export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
export const PATIENT_ORGANS = ["Kidney", "Liver", "Heart", "Lung", "Pancreas"];
export const DONOR_ORGANS = [
  { value: "Kidney", icon: "🫀" },
  { value: "Liver", icon: "🫀" },
  { value: "Lung", icon: "🫁" },
  { value: "Bone Marrow", icon: "🧬" },
  { value: "Eye/Cornea", icon: "👁️" },
];
export const PRIORITIES = ["Critical", "High", "Normal"];
export const GENDERS = ["Male", "Female", "Other"];

export const STATES = [
  "Punjab", "Haryana", "Chandigarh", "Himachal Pradesh", "Delhi", "Uttar Pradesh", "Rajasthan",
  "Maharashtra", "Gujarat", "Karnataka", "Tamil Nadu", "Kerala", "West Bengal", "Telangana",
  "Madhya Pradesh", "Bihar", "Jammu and Kashmir",
];
export const CITIES = [
  "Chandigarh", "Mohali", "Panchkula", "Ludhiana", "Amritsar", "Jalandhar", "Patiala",
  "Delhi", "Gurugram", "Noida", "Shimla", "Jaipur", "Mumbai", "Bengaluru",
];

export const ROLE_META = {
  donor: { label: "Donor", icon: "fa-user", home: "/donor" },
  patient: { label: "Patient", icon: "fa-user-injured", home: "/patient" },
  hospital: { label: "Hospital", icon: "fa-hospital", home: "/hospital" },
};

/** Sidebar links for each role - Sidebar renders these with .map() */
export const NAV_LINKS = {
  patient: [
    { to: "/patient", label: "Dashboard", icon: "fa-gauge-high", end: true },
    { to: "/patient/request/new", label: "Emergency Request", icon: "fa-truck-medical" },
    { to: "/patient/requests", label: "My Requests", icon: "fa-list-check" },
    { to: "/patient/notifications", label: "Notifications", icon: "fa-bell", badge: true },
    { to: "/patient/profile", label: "My Profile", icon: "fa-user" },
  ],
  donor: [
    { to: "/donor", label: "Emergencies Near Me", icon: "fa-heart-pulse", end: true },
    { to: "/donor/donate", label: "Donate to Hospital", icon: "fa-hand-holding-medical" },
    { to: "/donor/donations", label: "My Donations", icon: "fa-clock-rotate-left" },
    { to: "/donor/notifications", label: "Notifications", icon: "fa-bell", badge: true },
    { to: "/donor/profile", label: "My Profile", icon: "fa-user" },
  ],
  hospital: [
    { to: "/hospital", label: "Dashboard", icon: "fa-gauge-high", end: true },
    { to: "/hospital/donor-requests", label: "Donor Requests", icon: "fa-hand-holding-heart" },
    { to: "/hospital/emergencies", label: "Patient Emergencies", icon: "fa-truck-medical" },
    { to: "/hospital/notifications", label: "Notifications", icon: "fa-bell", badge: true },
    { to: "/hospital/profile", label: "Hospital Profile", icon: "fa-hospital" },
  ],
};
