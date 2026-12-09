import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import RoleSelector from "./RoleSelector";
import { Input } from "../ui/FormField";
import Button from "../ui/Button";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { validateLogin } from "../../utils/validators";
import { ROLE_META } from "../../utils/constants";

/** "Welcome Back" side of the flip card. */
export default function LoginForm({ onSwitch }) {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [role, setRole] = useState("donor");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validateLogin({ email, password });
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      const user = await login({ email, password, role });
      toast.success("Login successful!");
      // Role-based navigation: go back to the page they tried to open, or their own dashboard.
      const from = location.state?.from?.pathname;
      const target = from && from.startsWith(ROLE_META[user.role].home) ? from : ROLE_META[user.role].home;
      navigate(target, { replace: true });
    } catch (err) {
      toast.error(err.message);
      if (err.message?.toLowerCase().includes("password")) setErrors({ password: err.message });
      else setErrors({ email: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h2 className="text-3xl font-bold">Welcome Back! ❤️</h2>
      <p className="mt-1 text-sm text-slate-500">Login to continue helping save lives.</p>

      <p className="mb-3 mt-6 text-sm font-semibold text-navy">Login As</p>
      <RoleSelector value={role} onChange={setRole} />

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-3.5">
        <Input
          name="loginEmail"
          type="email"
          icon="fa-envelope"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setErrors({}); }}
          error={errors.email}
          autoComplete="email"
        />
        <div className="relative">
          <Input
            name="loginPassword"
            type={showPassword ? "text" : "password"}
            icon="fa-lock"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setErrors({}); }}
            error={errors.password}
            autoComplete="current-password"
            className="pr-11"
          />
          {/* Password show / hide toggle from the original log.js */}
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            className="absolute right-3 top-[22px] -translate-y-1/2 p-1 text-slate-400 hover:text-brand-500"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            <i className={`fa-solid ${showPassword ? "fa-eye-slash" : "fa-eye"}`} />
          </button>
        </div>
        <Button type="submit" loading={submitting} className="w-full py-3">
          <i className="fa-solid fa-right-to-bracket" /> Login as {ROLE_META[role].label}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-500">
        New to LifeLink?{" "}
        <button type="button" onClick={onSwitch} className="font-semibold text-brand-500 hover:underline">Create an account</button>
      </p>
    </div>
  );
}
