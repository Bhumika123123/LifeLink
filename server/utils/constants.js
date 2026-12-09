// Shared constants - the same values the original LifeLink forms used.

export const ROLES = ["donor", "patient", "hospital"];

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

// Patients could request Kidney/Liver/Heart/Lung/Pancreas; donors could offer Kidney/Liver/Lung/Bone Marrow/Eye-Cornea.
export const ORGANS = ["Kidney", "Liver", "Heart", "Lung", "Pancreas", "Bone Marrow", "Eye/Cornea"];

// Same options as the original emergency request form
export const PRIORITIES = ["Normal", "High", "Critical"];

// Patient emergency request lifecycle
export const EMERGENCY_STATUSES = ["Pending", "Accepted", "Completed", "Cancelled"];

// Donor -> hospital donation request lifecycle
export const DONATION_STATUSES = ["Pending", "Accepted", "Rejected"];

/**
 * Blood compatibility used for donor matching.
 * Key = recipient (patient) blood group, value = donor groups that can give to them.
 */
export const COMPATIBLE_DONORS = {
  "O-": ["O-"],
  "O+": ["O-", "O+"],
  "A-": ["O-", "A-"],
  "A+": ["O-", "O+", "A-", "A+"],
  "B-": ["O-", "B-"],
  "B+": ["O-", "O+", "B-", "B+"],
  "AB-": ["O-", "A-", "B-", "AB-"],
  "AB+": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
};

/** Recipient groups that a donor with `donorGroup` can give blood to. */
export function recipientsFor(donorGroup) {
  return Object.keys(COMPATIBLE_DONORS).filter((recipient) =>
    COMPATIBLE_DONORS[recipient].includes(donorGroup)
  );
}
