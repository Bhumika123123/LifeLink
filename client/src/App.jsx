// Role-based routing configuration for LifeLink application
import { Route, Routes } from "react-router-dom";
import PublicLayout from "./layouts/PublicLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import ProtectedRoute, { GuestRoute, RoleRedirect } from "./routes/ProtectedRoute";

import Home from "./pages/Home";
import Auth from "./pages/Auth";
import HospitalRegister from "./pages/HospitalRegister";
import NotFound from "./pages/NotFound";

import PatientDashboard from "./pages/patient/PatientDashboard";
import NewEmergency from "./pages/patient/NewEmergency";
import MyRequests from "./pages/patient/MyRequests";

import DonorDashboard from "./pages/donor/DonorDashboard";
import DonateForm from "./pages/donor/DonateForm";
import MyDonations from "./pages/donor/MyDonations";

import HospitalDashboard from "./pages/hospital/HospitalDashboard";
import DonorRequests from "./pages/hospital/DonorRequests";
import HospitalEmergencies from "./pages/hospital/HospitalEmergencies";

import EmergencyDetails from "./pages/shared/EmergencyDetails";
import Profile from "./pages/shared/Profile";
import Notifications from "./pages/shared/Notifications";

/**
 * All client-side routes.
 *  - Layout routes (no path) wrap pages in a shared layout via <Outlet />
 *  - <ProtectedRoute roles={[...]}> guards a whole branch by login + role
 *  - ":id" segments are route parameters read with useParams()
 */
export default function App() {
  return (
    <Routes>
      {/* Public site */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
      </Route>

      {/* Auth pages - only for logged-out users */}
      <Route element={<GuestRoute />}>
        <Route path="/register" element={<Auth mode="register" />} />
        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/register/hospital" element={<HospitalRegister />} />
      </Route>

      <Route path="/dashboard" element={<RoleRedirect />} />

      {/* Patient area (nested routes inside DashboardLayout) */}
      <Route element={<ProtectedRoute roles={["patient"]} />}>
        <Route path="/patient" element={<DashboardLayout />}>
          <Route index element={<PatientDashboard />} />
          <Route path="request/new" element={<NewEmergency />} />
          <Route path="requests" element={<MyRequests />} />
          <Route path="requests/:id" element={<EmergencyDetails />} />
          <Route path="profile" element={<Profile />} />
          <Route path="notifications" element={<Notifications />} />
        </Route>
      </Route>

      {/* Donor area */}
      <Route element={<ProtectedRoute roles={["donor"]} />}>
        <Route path="/donor" element={<DashboardLayout />}>
          <Route index element={<DonorDashboard />} />
          <Route path="emergencies/:id" element={<EmergencyDetails />} />
          <Route path="donate" element={<DonateForm />} />
          <Route path="donations" element={<MyDonations />} />
          <Route path="profile" element={<Profile />} />
          <Route path="notifications" element={<Notifications />} />
        </Route>
      </Route>

      {/* Hospital area */}
      <Route element={<ProtectedRoute roles={["hospital"]} />}>
        <Route path="/hospital" element={<DashboardLayout />}>
          <Route index element={<HospitalDashboard />} />
          <Route path="donor-requests" element={<DonorRequests />} />
          <Route path="emergencies" element={<HospitalEmergencies />} />
          <Route path="emergencies/:id" element={<EmergencyDetails />} />
          <Route path="profile" element={<Profile />} />
          <Route path="notifications" element={<Notifications />} />
        </Route>
      </Route>

      <Route element={<PublicLayout />}>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
