import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, Link } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import VerifyOtp from "./pages/auth/VerifyOtp";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminProviders from "./pages/admin/AdminProviders";
import AdminServices from "./pages/admin/AdminServices";
import AdminProviderDetail from "./pages/admin/AdminProviderDetail";
import UserDashboard from "./pages/user/UserDashboard";
import BrowseServices from "./pages/user/BrowseServices";
import ProviderProfileDetail from "./pages/user/ProviderProfileDetail";
import ProviderDashboard from "./pages/provider/ProviderDashboard";
import DashboardLayout from "./components/DashboardLayout";
import AdminLayout from "./components/AdminLayout";
import PublicLayout from "./components/PublicLayout";
import { useAuthStore } from "./store/useAuthStore";
import { buildAuthRedirectUrl, getDefaultRolePath, getSafePostAuthPath } from "./utils/authRedirect";

import ProviderOnboarding from "./pages/provider/ProviderOnboarding";
import ProviderProfile from "./pages/provider/ProviderProfile";
import ProviderAvailability from "./pages/provider/ProviderAvailability";
import UserProfile from "./pages/user/UserProfile";
import AddressBook from "./pages/user/AddressBook";
import MyBookings from "./pages/user/MyBookings";
import ProviderBookings from "./pages/provider/ProviderBookings";
import ProviderBookingDetail from "./pages/provider/ProviderBookingDetail";
import UserBookingDetail from "./pages/user/UserBookingDetail";
import UserWallet from "./pages/user/UserWallet";
import ProviderWallet from "./pages/provider/ProviderWallet";
import ChatPage from "./pages/ChatPage";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentCancel from "./pages/PaymentCancel";
import MyReports from "./pages/common/MyReports";
import AdminReports from "./pages/admin/AdminReports";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminBookingDetail from "./pages/admin/AdminBookingDetail";
import AdminRevenue from "./pages/admin/AdminRevenue";
import LandingPage from "./pages/LandingPage";
import InfoPage from "./pages/InfoPage";

const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) => {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    const isAdminPath = location.pathname.startsWith("/admin");
    const returnTo = `${location.pathname}${location.search}`;
    return (
      <Navigate
        to={isAdminPath ? "/admin/login" : buildAuthRedirectUrl("/login", returnTo)}
        state={{ from: returnTo, message: "Please log in to continue." }}
        replace
      />
    );
  }

  if (allowedRoles && (!user?.role || !allowedRoles.includes(user.role))) {
    return <Navigate to={user?.role ? getDefaultRolePath(user.role) : "/login"} replace />;
  }

  if (user?.role === "admin") {
    return <AdminLayout>{children}</AdminLayout>;
  }

  return <DashboardLayout>{children}</DashboardLayout>;
};

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();

  if (isAuthenticated) {
    const params = new URLSearchParams(location.search);
    const state = location.state as { from?: string } | null;
    const rawRedirect = params.get("redirect") || state?.from;
    const target = getSafePostAuthPath(rawRedirect, user?.role);
    return <Navigate to={target} replace />;
  }
  return <>{children}</>;
};

const AdaptivePublicBrowseLayout: React.FC<{
  hideFooter?: boolean;
  children: (embedded: boolean) => React.ReactNode;
}> = ({ hideFooter = false, children }) => {
  const { isAuthenticated, user } = useAuthStore();
  if (isAuthenticated && user?.role === "user") {
    return <DashboardLayout>{children(true)}</DashboardLayout>;
  }
  return <PublicLayout hideFooter={hideFooter}>{children(false)}</PublicLayout>;
};

const ServicesAliasRedirect: React.FC = () => {
  const location = useLocation();
  return <Navigate to={`/browse${location.search}`} replace />;
};

const UserBrowseRoute: React.FC = () => {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated || user?.role !== "user") {
    return <Navigate to={`/browse${location.search}`} replace />;
  }
  return (
    <DashboardLayout>
      <BrowseServices embedded={true} />
    </DashboardLayout>
  );
};

const NotFoundPage: React.FC = () => (
  <PublicLayout>
    <div className="flex-1 flex flex-col items-center justify-center px-6 py-24 text-center space-y-5">
      <h1 className="text-4xl font-black text-slate-900">Page Not Found</h1>
      <p className="text-sm font-medium text-slate-500 max-w-md">
        The page you requested does not exist or may have moved.
      </p>
      <div className="flex gap-3">
        <Link to="/" className="bg-blue-600 text-white px-6 py-3 rounded-full text-xs font-black hover:bg-blue-700">
          Go Home
        </Link>
        <Link to="/browse" className="bg-slate-100 text-slate-800 px-6 py-3 rounded-full text-xs font-black hover:bg-slate-200">
          Browse Services
        </Link>
      </div>
    </div>
  </PublicLayout>
);

const App: React.FC = () => {
  return (
    <>
      <Toaster position="top-right" />
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />

          {/* Public Browsing & Provider Profiles */}
          <Route
            path="/browse"
            element={
              <AdaptivePublicBrowseLayout hideFooter>
                {(embedded) => <BrowseServices embedded={embedded} />}
              </AdaptivePublicBrowseLayout>
            }
          />
          <Route
            path="/categories/:categoryId"
            element={
              <AdaptivePublicBrowseLayout hideFooter>
                {(embedded) => <BrowseServices embedded={embedded} />}
              </AdaptivePublicBrowseLayout>
            }
          />
          <Route path="/services" element={<ServicesAliasRedirect />} />
          <Route
            path="/providers/:id"
            element={
              <AdaptivePublicBrowseLayout>
                {(embedded) => <ProviderProfileDetail embedded={embedded} />}
              </AdaptivePublicBrowseLayout>
            }
          />

          {/* Public Informational & Legal Pages */}
          <Route path="/about" element={<InfoPage page="about" />} />
          <Route path="/careers" element={<InfoPage page="careers" />} />
          <Route path="/blog" element={<InfoPage page="blog" />} />
          <Route path="/contact" element={<InfoPage page="contact" />} />
          <Route path="/help" element={<InfoPage page="help" />} />
          <Route path="/safety" element={<InfoPage page="safety" />} />
          <Route path="/terms" element={<InfoPage page="terms" />} />
          <Route path="/privacy" element={<InfoPage page="privacy" />} />

          {/* Auth Routes */}
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Signup /></PublicRoute>} />
          <Route path="/verify-otp" element={<PublicRoute><VerifyOtp /></PublicRoute>} />
          <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
          <Route path="/reset-password" element={<PublicRoute><ResetPassword /></PublicRoute>} />
          
          <Route path="/admin/login" element={<PublicRoute><AdminLogin /></PublicRoute>} />
          <Route path="/admin" element={<ProtectedRoute allowedRoles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute allowedRoles={["admin"]}><AdminUsers /></ProtectedRoute>} />
          <Route path="/admin/providers" element={<ProtectedRoute allowedRoles={["admin"]}><AdminProviders /></ProtectedRoute>} />
          <Route path="/admin/providers/:id" element={<ProtectedRoute allowedRoles={["admin"]}><AdminProviderDetail /></ProtectedRoute>} />
          <Route path="/admin/services" element={<ProtectedRoute allowedRoles={["admin"]}><AdminServices /></ProtectedRoute>} />
          <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={["admin"]}><AdminReports /></ProtectedRoute>} />
          <Route path="/admin/bookings" element={<ProtectedRoute allowedRoles={["admin"]}><AdminBookings /></ProtectedRoute>} />
          <Route path="/admin/bookings/:id" element={<ProtectedRoute allowedRoles={["admin"]}><AdminBookingDetail /></ProtectedRoute>} />
          <Route path="/admin/revenue" element={<ProtectedRoute allowedRoles={["admin"]}><AdminRevenue /></ProtectedRoute>} />
          
          <Route path="/provider/onboarding" element={<ProtectedRoute allowedRoles={["provider"]}><ProviderOnboarding /></ProtectedRoute>} />
          
          <Route path="/provider" element={<Navigate to="/provider/dashboard" replace />} />
          <Route path="/provider/dashboard" element={<ProtectedRoute allowedRoles={["provider"]}><ProviderDashboard /></ProtectedRoute>} />
          <Route path="/provider/bookings" element={<ProtectedRoute allowedRoles={["provider"]}><ProviderBookings /></ProtectedRoute>} />
          <Route path="/provider/bookings/:id" element={<ProtectedRoute allowedRoles={["provider"]}><ProviderBookingDetail /></ProtectedRoute>} />
          <Route path="/provider/profile" element={<ProtectedRoute allowedRoles={["provider"]}><ProviderProfile /></ProtectedRoute>} />
          <Route path="/provider/availability" element={<ProtectedRoute allowedRoles={["provider"]}><ProviderAvailability /></ProtectedRoute>} />
          <Route path="/provider/wallet" element={<ProtectedRoute allowedRoles={["provider"]}><ProviderWallet /></ProtectedRoute>} />
          <Route path="/provider/messages" element={<ProtectedRoute allowedRoles={["provider"]}><ChatPage /></ProtectedRoute>} />
          <Route path="/provider/reports" element={<ProtectedRoute allowedRoles={["provider"]}><MyReports /></ProtectedRoute>} />
          
          <Route path="/user" element={<Navigate to="/user/dashboard" replace />} />
          <Route path="/user/dashboard" element={<ProtectedRoute allowedRoles={["user"]}><UserDashboard /></ProtectedRoute>} />
          <Route path="/user/browse" element={<UserBrowseRoute />} />
          <Route path="/user/bookings" element={<ProtectedRoute allowedRoles={["user"]}><MyBookings /></ProtectedRoute>} />
          <Route path="/user/bookings/:id" element={<ProtectedRoute allowedRoles={["user"]}><UserBookingDetail /></ProtectedRoute>} />
          <Route path="/user/wallet" element={<ProtectedRoute allowedRoles={["user"]}><UserWallet /></ProtectedRoute>} />
          <Route path="/user/profile" element={<ProtectedRoute allowedRoles={["user"]}><UserProfile /></ProtectedRoute>} />
          <Route path="/user/addresses" element={<ProtectedRoute allowedRoles={["user"]}><AddressBook /></ProtectedRoute>} />
          <Route path="/user/messages" element={<ProtectedRoute allowedRoles={["user"]}><ChatPage /></ProtectedRoute>} />
          <Route path="/user/reports" element={<ProtectedRoute allowedRoles={["user"]}><MyReports /></ProtectedRoute>} />

          <Route path="/payment-success" element={<ProtectedRoute allowedRoles={["user"]}><PaymentSuccess /></ProtectedRoute>} />
          <Route path="/payment-cancel" element={<ProtectedRoute allowedRoles={["user"]}><PaymentCancel /></ProtectedRoute>} />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Router>
    </>
  );
};

export default App;
