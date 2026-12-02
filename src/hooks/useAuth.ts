import { useState } from "react";
import { authService } from "../api/auth.service";
import { useAuthStore } from "../store/useAuthStore";
import { useNavigate } from "react-router-dom";
import type { ApiResponse, AuthResponse, SignupData, ResetPasswordData } from "../types/api.types";
import { getSafePostAuthPath } from "../utils/authRedirect";

export const useAuth = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setUser, setTokens, logout: clearStore } = useAuthStore();
  const navigate = useNavigate();

  const handleAuthSuccess = (response: ApiResponse<AuthResponse>, redirectTo?: string | null) => {
    if (response.data) {
      setUser(response.data.user);
      setTokens(response.data.accessToken, response.data.refreshToken);
      const target = getSafePostAuthPath(redirectTo, response.data.user.role);
      navigate(target, { replace: true });
    }
  };

  const login = async (email: string, password: string, redirectTo?: string | null) => {
    setLoading(true);
    setError(null);
    try {
      const response = await authService.login(email, password);
      handleAuthSuccess(response, redirectTo);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  const signup = async (userData: SignupData, redirectTo?: string | null) => {
    setLoading(true);
    setError(null);
    try {
      await authService.signup(userData);
      navigate("/verify-otp", { state: { email: userData.email, redirectTo } });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (email: string, otp: string, redirectTo?: string | null) => {
    setLoading(true);
    setError(null);
    try {
      const response = await authService.verifyOtp(email, otp);
      handleAuthSuccess(response, redirectTo);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  const forgotPassword = async (email: string) => {
    setLoading(true);
    setError(null);
    try {
      await authService.forgotPassword(email);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (data: ResetPasswordData) => {
    setLoading(true);
    setError(null);
    try {
      await authService.resetPassword(data);
      navigate("/login", { state: { message: "Password reset successful!" } });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    const { user } = useAuthStore.getState();
    const isAdmin = user?.role === "admin";
    clearStore();
    if (isAdmin) {
      navigate("/admin/login");
    } else {
      navigate("/login");
    }
  };

  const googleLogin = async (token: string, role?: string, redirectTo?: string | null) => {
    setLoading(true);
    setError(null);
    try {
      const response = await authService.googleLogin(token, role);
      handleAuthSuccess(response, redirectTo);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (data: { name?: string; phone?: string; profilePhoto?: string; }) => {
    setLoading(true);
    setError(null);
    try {
      const response = await authService.updateProfile(data);
      if (response.data?.user) {
        setUser(response.data.user);
      }
      return response;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { login, signup, verifyOtp, forgotPassword, resetPassword, googleLogin, logout, updateProfile, loading, error };
};
