import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import { ConfirmModal } from "../components/ui/Modal";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

/**
 * Shared layout for the patient, donor and hospital areas.
 * Nested routes render inside <Outlet />, so the sidebar and top bar stay mounted
 * while only the page content changes.
 */
export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false); // mobile drawer
  const [confirmLogout, setConfirmLogout] = useState(false);

  const handleLogout = () => {
    logout();
    toast.info("You have been logged out.");
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-brand-50/60 via-white to-white">
      {/* PROP DRILLING DEMO (step 1 of 3): `user` is passed down as a prop */}
      <Sidebar user={user} open={sidebarOpen} onClose={() => setSidebarOpen(false)} onLogout={() => setConfirmLogout(true)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenu={() => setSidebarOpen(true)} />
        <main className="mx-auto w-full max-w-6xl flex-1 animate-fade-up px-4 py-6 sm:px-8 sm:py-8">
          <Outlet />
        </main>
      </div>

      <ConfirmModal
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={handleLogout}
        title="Logout"
        message="Are you sure you want to logout?"
        confirmLabel="Logout"
      />
    </div>
  );
}
