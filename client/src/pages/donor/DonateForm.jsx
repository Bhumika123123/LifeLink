import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Card from "../../components/ui/Card";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import { Input, Select, TextArea } from "../../components/ui/FormField";
import useApi from "../../hooks/useApi";
import { donationApi, hospitalApi } from "../../api/services";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { BLOOD_GROUPS, CITIES, DONOR_ORGANS, GENDERS, STATES } from "../../utils/constants";
import { validateDonation } from "../../utils/validators";

const YES_NO = ["Yes", "No"];

/** Section wrapper - reused four times below (component reusability). */
function FormSection({ icon, title, children }) {
  return (
    <Card className="p-6 sm:p-8">
      <h2 className="mb-6 flex items-center gap-3 text-lg font-bold">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-xl">{icon}</span>
        {title}
      </h2>
      {children}
    </Card>
  );
}

/**
 * "Generate a Donation Request" (was donor-requests.html / donor-requests.js).
 * Same fields and validation rules - but the data now goes to POST /api/donations
 * and the hospital list comes from MongoDB instead of being hard-coded.
 */
export default function DonateForm() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams(); // ?hospital=...&emergency=...&type=... when coming from an emergency
  const { data: hospitals, loading: hospitalsLoading } = useApi(() => hospitalApi.list(), [], { initialData: [] });

  const initialType = params.get("type") && (params.get("type") === "Blood" || DONOR_ORGANS.some((o) => o.value === params.get("type"))) ? params.get("type") : "Blood";

  const [form, setForm] = useState({
    donorName: user.name || "",
    age: user.age || "",
    gender: user.gender || "",
    bloodGroup: user.bloodGroup || "",
    phone: user.phone || "",
    email: user.email || "",
    city: user.city || "",
    state: user.state || "",
    pincode: user.pincode || "",
    donationType: initialType,
    bloodGroupDetail: user.bloodGroup || "",
    requiredUnits: "1",
    preferredDonationDate: "",
    selectedOrgan: initialType === "Blood" ? "" : initialType,
    organCity: user.city || "",
    additionalInfo: "",
    hospitalId: params.get("hospital") || "",
    weight: "",
    hemoglobin: "",
    bloodPressure: "",
    chronicDisease: "",
    medication: "",
    allergies: "",
    smoker: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const isBlood = form.donationType === "Blood";

  // Side effect: picking an organ type keeps "selectedOrgan" in sync (same as updateDonationPanels()).
  useEffect(() => {
    if (!isBlood) setForm((f) => ({ ...f, selectedOrgan: f.donationType, organCity: f.organCity || f.city }));
  }, [form.donationType, isBlood]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    let v = value;
    if (name === "phone") v = value.replace(/\D/g, "").slice(0, 10);
    if (name === "pincode") v = value.replace(/\D/g, "").slice(0, 6);
    setForm((f) => {
      const next = { ...f, [name]: v };
      if (name === "bloodGroup" && !f.bloodGroupDetail) next.bloodGroupDetail = v; // blood group sync
      return next;
    });
    if (errors[name]) setErrors((er) => ({ ...er, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validateDonation(form);
    setErrors(found);
    if (Object.keys(found).length) {
      toast.error("Please fix the highlighted fields.");
      const first = document.querySelector(`[name="${Object.keys(found)[0]}"]`);
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      first?.focus?.();
      return;
    }
    setSubmitting(true);
    try {
      const { message } = await donationApi.create({ ...form, emergencyRequestId: params.get("emergency") || undefined });
      toast.success(message);
      navigate("/donor/donations?tab=donations");
    } catch (err) {
      setErrors(err.errors || {});
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <>
      <PageHeader
        title="Generate a Donation Request"
        subtitle="Help save a life by sending your donation request to a nearby hospital."
        actions={<Link to="/donor/donations" className="btn-ghost"><i className="fa-solid fa-clock-rotate-left" /> My donations</Link>}
      />

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <FormSection icon="👤" title="Donor Information">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <Input label="Donor Full Name" name="donorName" required placeholder="Enter your full name" value={form.donorName} onChange={handleChange} error={errors.donorName} />
            <Input label="Age" name="age" type="number" min="18" required placeholder="Enter age" value={form.age} onChange={handleChange} error={errors.age} />
            <Select label="Gender" name="gender" required options={GENDERS} placeholder="Select Gender" value={form.gender} onChange={handleChange} error={errors.gender} />
            <Select label="Blood Group" name="bloodGroup" required options={BLOOD_GROUPS} placeholder="Select Blood Group" value={form.bloodGroup} onChange={handleChange} error={errors.bloodGroup} />
            <Input label="Contact Number" name="phone" type="tel" inputMode="numeric" required placeholder="10-digit contact number" value={form.phone} onChange={handleChange} error={errors.phone} />
            <Input label="Email" name="email" type="email" required placeholder="Enter email address" value={form.email} onChange={handleChange} error={errors.email} />
            <Input label="City" name="city" list="city-list" required placeholder="Start typing your city" value={form.city} onChange={handleChange} error={errors.city} autoComplete="off" />
            <Input label="State" name="state" list="state-list" required placeholder="Start typing your state" value={form.state} onChange={handleChange} error={errors.state} autoComplete="off" />
            <Input label="Pincode" name="pincode" inputMode="numeric" required placeholder="6-digit pincode" value={form.pincode} onChange={handleChange} error={errors.pincode} />
            <datalist id="city-list">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
            <datalist id="state-list">{STATES.map((s) => <option key={s} value={s} />)}</datalist>
          </div>
        </FormSection>

        <FormSection icon="❤️" title="Donation Type">
          <p className="label">What would you like to donate? <span className="text-brand-500">*</span></p>
          <div className="grid gap-4 lg:grid-cols-[1fr_2fr]">
            <label className={`flex cursor-pointer items-center gap-4 rounded-2xl border-2 p-5 transition ${isBlood ? "border-brand-500 bg-brand-50" : "border-slate-200 hover:border-brand-300"}`}>
              <input type="radio" name="donationType" value="Blood" checked={isBlood} onChange={handleChange} className="sr-only" />
              <span className="text-4xl">🩸</span>
              <span>
                <span className="block font-semibold text-navy">Blood Donation</span>
                <span className="text-xs text-slate-500">Donate blood to help patients in urgent need.</span>
              </span>
            </label>
            <div className="rounded-2xl border-2 border-slate-200 p-4">
              <p className="mb-3 text-sm font-semibold text-navy">Organ / Tissue Donation</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {DONOR_ORGANS.map((o) => (
                  <label key={o.value} className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 p-3 text-center text-xs font-semibold transition ${form.donationType === o.value ? "border-brand-500 bg-brand-50 text-brand-600" : "border-slate-100 text-slate-600 hover:border-brand-200"}`}>
                    <input type="radio" name="donationType" value={o.value} checked={form.donationType === o.value} onChange={handleChange} className="sr-only" />
                    <span className="text-2xl">{o.icon}</span>
                    {o.value}
                  </label>
                ))}
              </div>
            </div>
          </div>
          {!isBlood && <p className="mt-3 text-xs text-slate-500"><i className="fa-solid fa-circle-info mr-1" />Organ and tissue donation is subject to medical evaluation and applicable eligibility requirements.</p>}
        </FormSection>

        <FormSection icon="📋" title="Donation Details">
          {isBlood ? (
            <div className="grid gap-5 sm:grid-cols-3">
              <Select label="Blood Group" name="bloodGroupDetail" required options={BLOOD_GROUPS} placeholder="Select Blood Group" value={form.bloodGroupDetail} onChange={handleChange} error={errors.bloodGroupDetail} />
              <Input label="Units" name="requiredUnits" type="number" min="1" required placeholder="Minimum 1" value={form.requiredUnits} onChange={handleChange} error={errors.requiredUnits} />
              <Input label="Preferred Donation Date" name="preferredDonationDate" type="date" min={today} required value={form.preferredDonationDate} onChange={handleChange} error={errors.preferredDonationDate} />
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              <Select label="Selected Organ/Tissue" name="selectedOrgan" required options={DONOR_ORGANS.map((o) => o.value)} placeholder="Select Organ/Tissue" value={form.selectedOrgan} onChange={handleChange} error={errors.selectedOrgan} />
              <Input label="City/Location" name="organCity" required placeholder="City where you can donate" value={form.organCity} onChange={handleChange} error={errors.organCity} />
              <div className="sm:col-span-2">
                <TextArea label="Additional Information" name="additionalInfo" rows={3} placeholder="Share any helpful non-medical details for the hospital" value={form.additionalInfo} onChange={handleChange} />
              </div>
            </div>
          )}
          <div className="mt-5">
            <Select
              label="Select Hospital"
              name="hospitalId"
              required
              placeholder={hospitalsLoading ? "Loading hospitals..." : hospitals.length ? "Select a hospital" : "No hospitals registered yet"}
              options={hospitals.map((h) => ({ value: h._id, label: `${h.hospitalName}${h.city ? ` - ${h.city}` : ""}` }))}
              value={form.hospitalId}
              onChange={handleChange}
              error={errors.hospitalId}
            />
          </div>
        </FormSection>

        <FormSection icon="✚" title="Health Information">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Input label="Weight (kg)" name="weight" type="number" min="1" step="0.1" required placeholder="Enter weight" value={form.weight} onChange={handleChange} error={errors.weight} />
            <Input label="Hemoglobin (g/dL)" name="hemoglobin" type="number" min="0" step="0.1" required placeholder="Enter hemoglobin" value={form.hemoglobin} onChange={handleChange} error={errors.hemoglobin} />
            <Input label="Blood Pressure" name="bloodPressure" required placeholder="e.g. 120/80" value={form.bloodPressure} onChange={handleChange} error={errors.bloodPressure} />
            <Input label="Any Allergies?" name="allergies" placeholder="Enter if any" value={form.allergies} onChange={handleChange} />
            <Select label="Any Chronic Disease?" name="chronicDisease" required options={YES_NO} value={form.chronicDisease} onChange={handleChange} error={errors.chronicDisease} />
            <Select label="Currently on Medication?" name="medication" required options={YES_NO} value={form.medication} onChange={handleChange} error={errors.medication} />
            <Select label="Smoker?" name="smoker" required options={YES_NO} value={form.smoker} onChange={handleChange} error={errors.smoker} />
          </div>
        </FormSection>

        <div className="flex justify-end">
          <Button type="submit" loading={submitting} className="w-full px-8 py-3.5 text-base sm:w-auto" icon="fa-paper-plane">
            Generate Donation Request
          </Button>
        </div>
      </form>
    </>
  );
}
