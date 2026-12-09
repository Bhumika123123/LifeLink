import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Input, TextArea } from "../components/ui/FormField";
import Button from "../components/ui/Button";
import Logo from "../components/layout/Logo";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { validateHospital } from "../utils/validators";
import { CITIES } from "../utils/constants";

const EMPTY = {
  hospitalName: "", licenseNumber: "", address: "", city: "", contact: "",
  email: "", password: "", confirmPassword: "", terms: false,
};

const PASSWORD_RULES = [
  { test: (p) => p.length >= 8, text: "8+ characters" },
  { test: (p) => /[A-Z]/.test(p), text: "Uppercase letter" },
  { test: (p) => /[a-z]/.test(p), text: "Lowercase letter" },
  { test: (p) => /[0-9]/.test(p), text: "Number" },
  { test: (p) => /[!@#$%^&*]/.test(p), text: "Special (!@#$%^&*)" },
];

/** Hospital registration (was hospital-register.html). Creates a hospital account + Hospital document. */
export default function HospitalRegister() {
  const { registerHospital } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    // Contact number: keep only digits (max 10) as the user types
    const next = type === "checkbox" ? checked : name === "contact" ? value.replace(/\D/g, "").slice(0, 10) : value;
    setForm((f) => ({ ...f, [name]: next }));
    setErrors((er) => ({ ...er, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validateHospital(form);
    setErrors(found);
    if (Object.keys(found).length) {
      toast.error(Object.values(found)[0]);
      return;
    }
    setSubmitting(true);
    try {
      await registerHospital(form);
      toast.success("Hospital registered successfully!");
      navigate("/hospital", { replace: true });
    } catch (err) {
      setErrors(err.errors || {});
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-blush px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex items-center justify-between">
          <Logo />
          <Link to="/login" className="text-sm font-semibold text-brand-500 hover:underline">Already registered? Login</Link>
        </div>

        <div className="card overflow-hidden shadow-card">
          <div className="bg-navy px-8 py-7 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-300">Hospital Registration</p>
            <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">Register your hospital on LifeLink</h1>
            <p className="mt-1 text-sm text-white/70">Receive donor requests and respond to patient emergencies in one place.</p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5 p-6 sm:p-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <Input label="Hospital Name" name="hospitalName" required icon="fa-hospital" placeholder="e.g. PGI Chandigarh" value={form.hospitalName} onChange={handleChange} error={errors.hospitalName} />
              <Input label="License Number" name="licenseNumber" required icon="fa-id-card" placeholder="Hospital license number" value={form.licenseNumber} onChange={handleChange} error={errors.licenseNumber} />
            </div>
            <TextArea label="Hospital Address" name="address" required rows={2} placeholder="Full address" value={form.address} onChange={handleChange} error={errors.address} />
            <div className="grid gap-5 sm:grid-cols-2">
              <Input label="City" name="city" list="hospital-cities" icon="fa-location-dot" placeholder="City" value={form.city} onChange={handleChange} />
              <datalist id="hospital-cities">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
              <Input label="Contact Number" name="contact" required inputMode="numeric" icon="fa-phone" placeholder="10-digit number" value={form.contact} onChange={handleChange} error={errors.contact} />
            </div>
            <Input label="Official Email" name="email" type="email" required icon="fa-envelope" placeholder="info@hospital.org" value={form.email} onChange={handleChange} error={errors.email} />
            <div className="grid gap-5 sm:grid-cols-2">
              <Input label="Password" name="password" type="password" required icon="fa-lock" placeholder="Create a strong password" value={form.password} onChange={handleChange} error={errors.password} autoComplete="new-password" />
              <Input label="Confirm Password" name="confirmPassword" type="password" required icon="fa-lock" placeholder="Re-enter password" value={form.confirmPassword} onChange={handleChange} error={errors.confirmPassword} autoComplete="new-password" />
            </div>

            {/* Live password checklist - re-renders on every keystroke because it reads state */}
            <ul className="flex flex-wrap gap-2">
              {PASSWORD_RULES.map((rule) => {
                const ok = rule.test(form.password);
                return (
                  <li key={rule.text} className={`rounded-full px-3 py-1 text-xs font-semibold ${ok ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                    <i className={`fa-solid ${ok ? "fa-check" : "fa-circle"} mr-1 text-[10px]`} />
                    {rule.text}
                  </li>
                );
              })}
            </ul>

            <label className="flex items-start gap-3 text-sm text-slate-600">
              <input type="checkbox" name="terms" checked={form.terms} onChange={handleChange} className="mt-0.5 h-4 w-4 accent-brand-500" />
              <span>I confirm these details are accurate and accept the LifeLink Terms &amp; Conditions.</span>
            </label>
            {errors.terms && <p className="-mt-3 text-xs font-medium text-red-600">{errors.terms}</p>}

            <Button type="submit" loading={submitting} className="w-full py-3">
              <i className="fa-solid fa-hospital" /> Register Hospital
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
