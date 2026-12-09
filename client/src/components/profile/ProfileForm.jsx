import { useState } from "react";
import { Input, Select, TextArea } from "../ui/FormField";
import Button from "../ui/Button";
import { userApi } from "../../api/services";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { BLOOD_GROUPS, CITIES, GENDERS, STATES } from "../../utils/constants";
import { isPhone, isPincode } from "../../utils/validators";

/** Edit-profile form. Which fields appear depends on the role (conditional rendering). */
export default function ProfileForm({ onDone }) {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const h = user.hospital || {};
  const [form, setForm] = useState({
    name: user.name || "",
    phone: user.phone || "",
    age: user.age ?? "",
    gender: user.gender || "",
    bloodGroup: user.bloodGroup || "",
    address: user.address || "",
    city: user.city || "",
    state: user.state || "",
    pincode: user.pincode || "",
    emergencyContact: user.emergencyContact || "",
    emergencyRelation: user.emergencyRelation || "",
    medicalCondition: user.medicalCondition || "",
    organRequirement: user.organRequirement || "",
    hospitalName: h.hospitalName || "",
    contact: h.contact || "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const isHospital = user.role === "hospital";

  const handleChange = (e) => {
    const { name, value } = e.target;
    const digitsOnly = ["phone", "emergencyContact", "contact"].includes(name) ? value.replace(/\D/g, "").slice(0, 10) : name === "pincode" ? value.replace(/\D/g, "").slice(0, 6) : value;
    setForm((f) => ({ ...f, [name]: digitsOnly }));
    setErrors((er) => ({ ...er, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!isHospital && !form.name.trim()) found.name = "Name is required.";
    if (isHospital && !form.hospitalName.trim()) found.hospitalName = "Hospital name is required.";
    if (form.phone && !isPhone(form.phone)) found.phone = "Phone number must contain exactly 10 digits.";
    if (isHospital && !isPhone(form.contact)) found.contact = "Enter a valid 10-digit contact number.";
    if (form.pincode && !isPincode(form.pincode)) found.pincode = "Pincode must contain exactly 6 digits.";
    if (form.age && (Number(form.age) < 1 || Number(form.age) > 120)) found.age = "Enter a valid age.";
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      const payload = { ...form, age: form.age === "" ? "" : Number(form.age) };
      if (isHospital) payload.phone = form.contact;
      const { user: updated, message } = await userApi.updateProfile(payload);
      setUser(updated);
      toast.success(message);
      onDone?.();
    } catch (err) {
      setErrors(err.errors || {});
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {isHospital ? (
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Hospital Name" name="hospitalName" required value={form.hospitalName} onChange={handleChange} error={errors.hospitalName} />
          <Input label="Contact Number" name="contact" required inputMode="numeric" value={form.contact} onChange={handleChange} error={errors.contact} />
          <div className="sm:col-span-2"><TextArea label="Address" name="address" rows={2} value={form.address} onChange={handleChange} /></div>
          <Input label="City" name="city" list="profile-cities" value={form.city} onChange={handleChange} />
        </div>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <Input label="Full Name" name="name" required value={form.name} onChange={handleChange} error={errors.name} />
            <Input label="Phone Number" name="phone" inputMode="numeric" placeholder="10-digit number" value={form.phone} onChange={handleChange} error={errors.phone} />
            <Input label="Age" name="age" type="number" min="1" value={form.age} onChange={handleChange} error={errors.age} />
            <Select label="Gender" name="gender" options={GENDERS} placeholder="Select gender" value={form.gender} onChange={handleChange} />
            <Select label="Blood Group" name="bloodGroup" options={BLOOD_GROUPS} placeholder="Select blood group" value={form.bloodGroup} onChange={handleChange} hint={user.role === "donor" ? "Used to match you with compatible patients" : undefined} />
            <Input label="Pincode" name="pincode" inputMode="numeric" value={form.pincode} onChange={handleChange} error={errors.pincode} />
            <Input label="City" name="city" list="profile-cities" value={form.city} onChange={handleChange} hint={user.role === "donor" ? "Emergencies in your city are shown first" : undefined} />
            <Input label="State" name="state" list="profile-states" value={form.state} onChange={handleChange} />
            <Input label="Address" name="address" value={form.address} onChange={handleChange} />
          </div>

          {user.role === "patient" && (
            <div className="grid gap-5 border-t border-slate-100 pt-6 sm:grid-cols-2">
              <Input label="Emergency Contact" name="emergencyContact" inputMode="numeric" value={form.emergencyContact} onChange={handleChange} />
              <Input label="Relationship" name="emergencyRelation" placeholder="e.g. Parent" value={form.emergencyRelation} onChange={handleChange} />
              <Input label="Medical Condition" name="medicalCondition" value={form.medicalCondition} onChange={handleChange} />
              <Input label="Organ Requirement" name="organRequirement" placeholder="None" value={form.organRequirement} onChange={handleChange} />
            </div>
          )}
        </>
      )}
      <datalist id="profile-cities">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
      <datalist id="profile-states">{STATES.map((s) => <option key={s} value={s} />)}</datalist>

      <div className="flex justify-end gap-3">
        <button type="button" className="btn-ghost" onClick={onDone}>Cancel</button>
        <Button type="submit" loading={saving} icon="fa-floppy-disk">Save Changes</Button>
      </div>
    </form>
  );
}
