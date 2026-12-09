import { useState } from "react";
import Card from "../../components/ui/Card";
import PageHeader from "../../components/ui/PageHeader";
import DetailGrid from "../../components/ui/DetailGrid";
import Button from "../../components/ui/Button";
import AvatarUpload from "../../components/profile/AvatarUpload";
import ProfileForm from "../../components/profile/ProfileForm";
import { useAuth } from "../../context/AuthContext";
import { ROLE_META } from "../../utils/constants";
import { formatDate } from "../../utils/format";

function InfoSection({ title, icon, items }) {
  return (
    <Card className="p-6">
      <h3 className="mb-5 flex items-center gap-2 text-base font-bold"><i className={`fa-solid ${icon} text-brand-500`} />{title}</h3>
      <DetailGrid items={items} cols="sm:grid-cols-2" />
    </Card>
  );
}

/** One profile page for all roles (was patient-profile.html). */
export default function Profile() {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const h = user.hospital || {};

  return (
    <>
      <PageHeader title={user.role === "hospital" ? "Hospital Profile" : "My Profile"} subtitle="View and manage your personal information." />

      <Card className="mb-6 overflow-hidden">
        <div className="h-28 bg-brand-gradient sm:h-32" />
        <div className="flex flex-col items-center gap-4 px-6 pb-6 sm:flex-row sm:items-end sm:gap-6">
          <div className="-mt-16"><AvatarUpload /></div>
          <div className="flex-1 text-center sm:text-left">
            <h2 className="text-2xl font-bold">{user.name}</h2>
            <p className="text-sm text-slate-500">
              <i className={`fa-solid ${ROLE_META[user.role].icon} mr-1 text-brand-500`} />
              Registered LifeLink {ROLE_META[user.role].label} · since {formatDate(user.createdAt)}
            </p>
          </div>
          {!editing && <Button variant="outline" icon="fa-pen" onClick={() => setEditing(true)}>Edit Profile</Button>}
        </div>
      </Card>

      {editing ? (
        <Card className="p-6 sm:p-8">
          <h3 className="mb-6 text-lg font-bold">✏️ Edit Profile</h3>
          <ProfileForm onDone={() => setEditing(false)} />
        </Card>
      ) : user.role === "hospital" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <InfoSection title="Hospital Information" icon="fa-hospital" items={[
            { label: "Hospital Name", value: h.hospitalName },
            { label: "License Number", value: h.licenseNumber },
            { label: "Official Email", value: h.email },
            { label: "Contact", value: h.contact },
          ]} />
          <InfoSection title="Location" icon="fa-location-dot" items={[
            { label: "Address", value: h.address },
            { label: "City", value: h.city },
          ]} />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <InfoSection title="Personal Information" icon="fa-user" items={[
            { label: "Full Name", value: user.name },
            { label: "Email Address", value: user.email },
            { label: "Phone Number", value: user.phone },
            { label: "Age", value: user.age },
            { label: "Gender", value: user.gender },
            { label: "Blood Group", value: user.bloodGroup },
          ]} />
          <InfoSection title="Contact Information" icon="fa-address-book" items={[
            { label: "Address", value: user.address },
            { label: "City", value: user.city },
            { label: "State", value: user.state },
            { label: "Pincode", value: user.pincode },
            { label: "Emergency Contact", value: user.emergencyContact, hidden: user.role !== "patient" },
            { label: "Relationship", value: user.emergencyRelation, hidden: user.role !== "patient" },
          ]} />
          {user.role === "patient" && (
            <InfoSection title="Medical Information" icon="fa-notes-medical" items={[
              { label: "Medical Condition", value: user.medicalCondition || "Not specified" },
              { label: "Organ Requirement", value: user.organRequirement || "None" },
            ]} />
          )}
          {user.role === "donor" && (
            <InfoSection title="Donor Status" icon="fa-heart-pulse" items={[
              { label: "Availability", value: user.isAvailable ? "Available for emergencies" : "Not available" },
              { label: "Blood Group", value: user.bloodGroup || "Add it to get matched" },
            ]} />
          )}
        </div>
      )}
    </>
  );
}
