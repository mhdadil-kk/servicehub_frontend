import React, { useState } from "react";
import { Input, Button } from "../../components/Common";
import { useAuth } from "../../hooks/useAuth";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { useGoogleLogin } from "@react-oauth/google";
import { Mail, Lock, LogIn, Eye, EyeOff } from "lucide-react";
import logo from "../../assets/logo.png";
import toast from "react-hot-toast";
import { validateEmail } from "../../utils/validation";
import { buildAuthRedirectUrl, isSafeInternalPath } from "../../utils/authRedirect";

interface FormErrors {
  email?: string;
  password?: string;
}

const Login: React.FC = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const state = location.state as { from?: string; message?: string } | null;
  const rawRedirect = searchParams.get("redirect") || state?.from;
  const redirectTo = isSafeInternalPath(rawRedirect) ? rawRedirect : null;
  const promptMessage = state?.message || (redirectTo ? "Please log in to continue." : undefined);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const { login, googleLogin, loading, error } = useAuth();

  const validate = (): FormErrors => ({
    email: validateEmail(email) ?? undefined,
    password: !password ? "Password is required." : undefined,
  });

  const handleBlur = (field: keyof FormErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const newErrors = validate();
    setErrors((prev) => ({ ...prev, [field]: newErrors[field] }));
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    if (touched.email) {
      setErrors((prev) => ({
        ...prev,
        email: validateEmail(e.target.value) ?? undefined,
      }));
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    if (touched.password) {
      setErrors((prev) => ({
        ...prev,
        password: !e.target.value ? "Password is required." : undefined,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    const newErrors = validate();
    setErrors(newErrors);

    if (Object.values(newErrors).some(Boolean)) {
      return;
    }
    await login(email, password, redirectTo);
  };

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: (response) => googleLogin(response.access_token, undefined, redirectTo),
    onError: () => toast.error("Google Login failed. Please try again."),
  });

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col items-center justify-center p-6 font-sans">
      <div className="flex flex-col items-center mb-8 gap-3">
        <Link to="/" className="w-full h-16 flex items-center justify-center">
          <img src={logo} alt="ServiceHub" className="h-full object-contain" />
        </Link>
        <p className="text-slate-500 text-sm mt-1 font-medium italic">
          Welcome back, please login to your account.
        </p>
      </div>

      <div className="max-w-md w-full card-premium p-10 shadow-xl shadow-slate-200/50">
        {promptMessage && (
          <div className="mb-5 text-xs text-blue-700 font-bold bg-blue-50 border border-blue-100 px-4 py-3 rounded-xl">
            {promptMessage}
          </div>
        )}
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Email */}
          <div>
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={handleEmailChange}
              onBlur={() => handleBlur("email")}
              required
              autoComplete="username"
              icon={<Mail size={18} />}
              error={touched.email ? errors.email : undefined}
            />
          </div>

          {/* Password */}
          <div className="relative">
            <Input
              label="Password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={handlePasswordChange}
              onBlur={() => handleBlur("password")}
              required
              autoComplete="current-password"
              icon={<Lock size={18} />}
              error={touched.password ? errors.password : undefined}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-[34px] text-slate-400 hover:text-slate-600 transition-colors"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
            <div className="flex justify-end mt-1.5">
              <Link
                to="/forgot-password"
                title="Recovery"
                className="text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline transition-all"
              >
                Forgot password?
              </Link>
            </div>
          </div>

          {/* API Error Banner */}
          {error && (
            <div className="text-[11px] text-red-600 font-bold bg-red-50 border-l-4 border-red-500 p-3 flex gap-2 items-center rounded">
              <span>⚠️ {error}</span>
            </div>
          )}

          {/* Remember me */}
          <div className="flex items-center gap-2.5 cursor-pointer group">
            <input
              type="checkbox"
              id="remember"
              checked={rememberMe}
              onChange={() => setRememberMe(!rememberMe)}
              className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600/20 transition-all cursor-pointer"
            />
            <label
              htmlFor="remember"
              className="text-xs font-semibold text-slate-500 group-hover:text-slate-700 transition-colors cursor-pointer select-none"
            >
              Remember me
            </label>
          </div>

          <Button type="submit" loading={loading}>
            <LogIn size={18} />
            <span>Sign In</span>
          </Button>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-[10px] uppercase tracking-widest font-extrabold text-slate-400">
              <span className="px-3 bg-white">OR</span>
            </div>
          </div>

          <Button type="button" variant="google" onClick={() => handleGoogleLogin()}>
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            <span>Continue with Google</span>
          </Button>

          <p className="text-center text-xs font-semibold text-slate-500 pt-2">
            Don't have an account?{" "}
            <Link
              to={buildAuthRedirectUrl("/register", redirectTo)}
              state={redirectTo ? { from: redirectTo, message: promptMessage } : undefined}
              className="text-blue-600 hover:text-blue-700 hover:underline font-bold ml-1 transition-all"
            >
              Register now
            </Link>
          </p>
        </form>
      </div>

      {/* FOOTER LINKS */}
      <div className="mt-12 flex gap-4 text-[11px] font-bold text-slate-400">
        <Link to="/privacy" className="hover:text-slate-600 transition-colors">
          Privacy Policy
        </Link>
        <span>•</span>
        <Link to="/terms" className="hover:text-slate-600 transition-colors">
          Terms of Service
        </Link>
        <span>•</span>
        <Link to="/contact" className="hover:text-slate-600 transition-colors">
          Contact Support
        </Link>
      </div>
    </div>
  );
};

export default Login;
