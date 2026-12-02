import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Globe, Mail, Menu, X } from "lucide-react";
import logo from "../assets/logo.png";
import { useAuthStore } from "../store/useAuthStore";
import { getDefaultRolePath } from "../utils/authRedirect";

interface PublicLayoutProps {
  children: React.ReactNode;
  hideFooter?: boolean;
}

export const PublicNavbar: React.FC = () => {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dashboardPath = getDefaultRolePath(user?.role);

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="sticky top-0 w-full bg-white/90 backdrop-blur-md z-50 border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link to="/" className="flex items-center h-11 shrink-0" onClick={() => setMobileMenuOpen(false)}>
            <img src={logo} alt="ServiceHub" className="h-full object-contain" />
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm font-bold text-slate-500">
            <Link
              to="/browse"
              className={`hover:text-blue-600 transition-colors ${isActive("/browse") ? "text-blue-600" : ""}`}
            >
              Browse Services
            </Link>
            <Link to="/#how-it-works" className="hover:text-blue-600 transition-colors">
              How it Works
            </Link>
            <Link to="/about" className={`hover:text-blue-600 transition-colors ${isActive("/about") ? "text-blue-600" : ""}`}>
              About
            </Link>
            <Link to="/register?role=provider" className="hover:text-blue-600 transition-colors">
              Become a Provider
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
              <Link
                to={dashboardPath}
                className="bg-blue-600 text-white px-6 py-2.5 rounded-full text-sm font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="text-sm font-bold text-slate-600 hover:text-blue-600 px-4">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-blue-600 text-white px-6 py-2.5 rounded-full text-sm font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-slate-100 space-y-3 animate-in fade-in duration-200">
            <Link
              to="/browse"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Browse Services
            </Link>
            <Link
              to="/#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              How it Works
            </Link>
            <Link
              to="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              About
            </Link>
            <Link
              to="/register?role=provider"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Become a Provider
            </Link>
            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
              {isAuthenticated ? (
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center border border-slate-200 text-slate-700 px-5 py-2.5 rounded-xl text-sm font-bold"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export const PublicFooter: React.FC = () => {
  const footerColumns = [
    {
      title: "ServiceHub",
      links: [
        { label: "Browse Services", to: "/browse" },
        { label: "About Us", to: "/about" },
        { label: "Careers", to: "/careers" },
        { label: "Contact", to: "/contact" },
      ],
    },
    {
      title: "Support",
      links: [
        { label: "Help Center", to: "/help" },
        { label: "Safety", to: "/safety" },
        { label: "Terms of Service", to: "/terms" },
        { label: "Privacy Policy", to: "/privacy" },
      ],
    },
    {
      title: "Account & Pros",
      links: [
        { label: "Become a Provider", to: "/register?role=provider" },
        { label: "Provider Dashboard", to: "/provider/dashboard" },
        { label: "My Bookings", to: "/user/bookings" },
        { label: "Customer Dashboard", to: "/user/dashboard" },
      ],
    },
  ];

  return (
    <footer className="pt-20 pb-12 border-t border-slate-100 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-12 mb-16">
          <div>
            <Link to="/" className="h-10 mb-6 inline-flex items-center">
              <img src={logo} alt="ServiceHub" className="h-full object-contain" />
            </Link>
            <p className="text-sm font-medium text-slate-400 leading-relaxed">
              The easiest way to find and book trusted local services in your neighborhood.
            </p>
            <div className="flex gap-4 mt-6">
              <Link
                to="/browse"
                aria-label="Explore ServiceHub Services"
                className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-blue-600 transition-colors border border-slate-100"
              >
                <Globe size={18} />
              </Link>
              <Link
                to="/contact"
                aria-label="Contact ServiceHub"
                className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-blue-600 transition-colors border border-slate-100"
              >
                <Mail size={18} />
              </Link>
            </div>
          </div>

          {footerColumns.map((col) => (
            <div key={col.title}>
              <h4 className="font-black text-slate-900 mb-6 uppercase text-[11px] tracking-widest">
                {col.title}
              </h4>
              <ul className="space-y-4">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm font-bold text-slate-400 hover:text-blue-600 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-8 border-t border-slate-50 flex flex-col md:flex-row justify-between items-center gap-4 text-[11px] font-black text-slate-400 uppercase tracking-widest">
          <p>&copy; {new Date().getFullYear()} ServiceHub. All rights reserved.</p>
          <div className="flex gap-8">
            <Link to="/terms" className="hover:text-slate-600 transition-colors">Terms</Link>
            <Link to="/privacy" className="hover:text-slate-600 transition-colors">Privacy</Link>
            <span>English (IN)</span>
            <span>₹ INR</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children, hideFooter = false }) => {
  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 font-sans">
      <PublicNavbar />
      <div className="flex-1 flex flex-col">{children}</div>
      {!hideFooter && <PublicFooter />}
    </div>
  );
};

export default PublicLayout;
