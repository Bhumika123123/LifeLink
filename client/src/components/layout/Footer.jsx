import { Link } from "react-router-dom";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="bg-navy text-white/70">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 md:grid-cols-3 lg:px-8">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm">Connecting donors, patients, and hospitals for a better tomorrow.</p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold text-white">Get involved</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/register" className="hover:text-white">Become a donor</Link></li>
            <li><Link to="/register" className="hover:text-white">Request help as a patient</Link></li>
            <li><Link to="/register/hospital" className="hover:text-white">Register your hospital</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold text-white">Emergency?</h4>
          <p className="text-sm">Log in as a patient and raise an emergency request — matching donors are notified instantly.</p>
        </div>
      </div>
      <p className="border-t border-white/10 py-5 text-center text-xs">© {new Date().getFullYear()} LifeLink. All rights reserved. ❤️</p>
    </footer>
  );
}
