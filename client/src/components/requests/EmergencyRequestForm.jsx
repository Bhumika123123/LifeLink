import { useState } from "react";
import { Input, Select, TextArea } from "../ui/FormField";
import Button from "../ui/Button";
import useApi from "../../hooks/useApi";
import { emergencyApi, hospitalApi } from "../../api/services";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { BLOOD_GROUPS, PATIENT_ORGANS, PRIORITIES } from "../../utils/constants";
import { validateEmergency } from "../../utils/validators";

const TYPES = [
  { value: "blood", icon: "🩸", title: "Blood", text: "Whole blood or components" },
  { value: "organ", icon: "🫀", title: "Organ", text: "Kidney, liver, heart, lung..." },
];

/**
 * Patient emergency request form (blood / organ).
 * Controlled form: every field lives in `form` state.
 * Hospitals come from GET /api/hospitals; typing a name that isn't registered is still allowed.
 */
export default function EmergencyRequestForm({ onCreated, onCancel }) {
  const { user } = useAuth();
  const toast = useToast();
  const { data: hospitals = [], loading: hospitalsLoading } = useApi(() => hospitalApi.list(), [], { initialData: [] });

  const [form, setForm] = useState({
    type: "blood",
    bloodGroup: "",
    units: "1",
    organ: "",
    medicalRequirement: "",
    hospitalName: "",
    location: user.city || "",
    priority: "",
    contact: user.phone || "",
    description: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const update = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: "" }));
  };
  const handleChange = (e) => update(e.target.name, e.target.name === "contact" ? e.target.value.replace(/\D/g, "").slice(0, 10) : e.target.value);

  // When the patient picks a registered hospital, fill in its city as the location.
  const handleHospital = (e) => {
    const name = e.target.value;
    update("hospitalName", name);
    const match = hospitals.find((h) => h.hospitalName.toLowerCase() === name.toLowerCase());
    if (match?.city && !form.location) update("location", match.city);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validateEmergency(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    const match = hospitals.find((h) => h.hospitalName.toLowerCase() === form.hospitalName.trim().toLowerCase());
    setSubmitting(true);
    try {
      const { request, matchedDonors } = await emergencyApi.create({ ...form, hospitalId: match?._id });
      toast.success(
        `${form.type === "blood" ? "Blood" : "Organ"} emergency request created! ${matchedDonors} matching donor${matchedDonors === 1 ? "" : "s"} notified.`
      );
      onCreated?.(request);
    } catch (err) {
      setErrors(err.errors || {});
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const linked = hospitals.some((h) => h.hospitalName.toLowerCase() === form.hospitalName.trim().toLowerCase());

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Blood / organ toggle */}
      <div>
        <p className="label">What do you need? <span className="text-brand-500">*</span></p>
        <div className="grid grid-cols-2 gap-3">
          {TYPES.map((t) => (
            <button
              type="button"
              key={t.value}
              onClick={() => update("type", t.value)}
              className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition ${
                form.type === t.value ? "border-brand-500 bg-brand-50 shadow-md shadow-brand-500/10" : "border-slate-200 hover:border-brand-300"
              }`}
            >
              <span className="text-3xl">{t.icon}</span>
              <span>
                <span className="block font-semibold text-navy">{t.title}</span>
                <span className="hidden text-xs text-slate-500 sm:block">{t.text}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Conditional rendering of the type-specific fields */}
      {form.type === "blood" ? (
        <div className="grid gap-5 sm:grid-cols-2">
          <Select label="Blood Group" name="bloodGroup" required options={BLOOD_GROUPS} placeholder="Select blood group" value={form.bloodGroup} onChange={handleChange} error={errors.bloodGroup} />
          <Input label="Units Required" name="units" type="number" min="1" max="20" required value={form.units} onChange={handleChange} error={errors.units} />
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          <Select label="Organ Required" name="organ" required options={PATIENT_ORGANS} placeholder="Select organ" value={form.organ} onChange={handleChange} error={errors.organ} />
          <Input label="Medical Requirement" name="medicalRequirement" placeholder="e.g. tissue typing done, HLA match needed" value={form.medicalRequirement} onChange={handleChange} />
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Input
            label="Hospital"
            name="hospitalName"
            required
            list="registered-hospitals"
            icon="fa-hospital"
            placeholder={hospitalsLoading ? "Loading hospitals..." : "Select or type hospital name"}
            value={form.hospitalName}
            onChange={handleHospital}
            error={errors.hospitalName}
            autoComplete="off"
          />
          <datalist id="registered-hospitals">
            {hospitals.map((h) => <option key={h._id} value={h.hospitalName}>{h.city}</option>)}
          </datalist>
          {form.hospitalName && !errors.hospitalName && (
            <p className={`mt-1 text-xs ${linked ? "text-emerald-600" : "text-amber-600"}`}>
              <i className={`fa-solid ${linked ? "fa-link" : "fa-circle-info"} mr-1`} />
              {linked ? "Registered on LifeLink - the hospital will be notified." : "Not registered on LifeLink - donors will still see your request."}
            </p>
          )}
        </div>
        <Input label="Location" name="location" required icon="fa-location-dot" placeholder="City / area" value={form.location} onChange={handleChange} error={errors.location} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Select label="Emergency Priority" name="priority" required options={PRIORITIES} placeholder="Select priority" value={form.priority} onChange={handleChange} error={errors.priority} />
        <Input label="Contact Number" name="contact" required inputMode="numeric" icon="fa-phone" placeholder="10-digit number" value={form.contact} onChange={handleChange} error={errors.contact} />
      </div>

      <TextArea label="Describe the emergency" name="description" required placeholder="Patient condition, timeline, anything donors should know" value={form.description} onChange={handleChange} error={errors.description} />

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        {onCancel && <button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button>}
        <Button type="submit" loading={submitting} icon="fa-truck-medical">Submit Emergency Request</Button>
      </div>
    </form>
  );
}
