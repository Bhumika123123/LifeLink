import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import RoleSelector from "./RoleSelector";
import { Input } from "../ui/FormField";
import Button from "../ui/Button";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { validateSignup } from "../../utils/validators";
import { ROLE_META } from "../../utils/constants";

const EMPTY = { name: "", email: "", password: "", confirmPassword: "" };

/** "Create Account" side of the flip card. */
export default function SignupForm({ onSwitch }) {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  // Multiple state variables: role, form values, errors, submitting flag.
  const [role, setRole] = useState("donor");
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // One handler for every input - reads the synthetic event's target name/value.
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // stop the browser's full-page form submit
    const found = validateSignup(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      const user = await register({ name: form.name, email: form.email, password: form.password, role });
      toast.success(`Welcome to LifeLink, ${user.name.split(" ")[0]}! ❤️`);
      navigate(ROLE_META[user.role].home, { replace: true });
    } catch (err) {
      setErrors(err.errors || {});
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h2 className="text-3xl font-bold">Welcome! ❤️</h2>
      <p className="mt-1 text-sm text-slate-500">Create your account and start saving lives.</p>

      <p className="mb-3 mt-6 text-sm font-semibold text-navy">Register As</p>
      <RoleSelector value={role} onChange={setRole} />

      {/* Conditional rendering: hospitals have their own, longer registration form */}
      {role === "hospital" ? (
        <div className="mt-6 rounded-2xl bg-brand-50 p-5 text-sm text-slate-600">
          <p className="font-semibold text-navy"><i className="fa-solid fa-hospital mr-2 text-brand-500" />Registering a hospital?</p>
          <p className="mt-1">Hospitals need a license number, address and contact details so donors can trust them.</p>
          <Link to="/register/hospital" className="btn-primary mt-4 w-full">Continue to Hospital Registration <i className="fa-solid fa-arrow-right" /></Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-3.5">
          <Input name="name" icon="fa-user" placeholder="Enter your name" value={form.name} onChange={handleChange} error={errors.name} autoComplete="name" />
          <Input name="email" type="email" icon="fa-envelope" placeholder="Enter your email" value={form.email} onChange={handleChange} error={errors.email} autoComplete="email" />
          <Input name="password" type="password" icon="fa-lock" placeholder="Create password (min 6 characters)" value={form.password} onChange={handleChange} error={errors.password} autoComplete="new-password" />
          <Input name="confirmPassword" type="password" icon="fa-lock" placeholder="Confirm password" value={form.confirmPassword} onChange={handleChange} error={errors.confirmPassword} autoComplete="new-password" />
          <Button type="submit" loading={submitting} className="w-full py-3">❤️ Create Account</Button>
        </form>
      )}

      <p className="mt-5 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <button type="button" onClick={onSwitch} className="font-semibold text-brand-500 hover:underline">Login</button>
      </p>
    </div>
  );
}
