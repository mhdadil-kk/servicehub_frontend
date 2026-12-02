function hasControlChars(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code < 32 || code === 127) return true;
  }
  return false;
}

/**
 * Validates that a redirect target is a safe internal app path (prevents open redirects).
 */
export function isSafeInternalPath(path: string | null | undefined): path is string {
  if (!path || typeof path !== "string") return false;
  const trimmed = path.trim();
  if (!trimmed.startsWith("/")) return false;
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) return false;
  if (hasControlChars(trimmed)) return false;
  try {
    const parsed = new URL(trimmed, "http://localhost");
    return parsed.origin === "http://localhost" && parsed.pathname.startsWith("/");
  } catch {
    return false;
  }
}

/**
 * Returns the default home path for a given user role.
 */
export function getDefaultRolePath(role?: string): string {
  if (role === "admin") return "/admin";
  if (role === "provider") return "/provider/dashboard";
  return "/user/dashboard";
}

/**
 * Resolves a safe post-auth redirect target compatible with the authenticated user's role.
 */
export function getSafePostAuthPath(
  candidate: string | null | undefined,
  role?: string
): string {
  if (!isSafeInternalPath(candidate)) {
    return getDefaultRolePath(role);
  }

  // Prevent landing on auth pages after login
  const authOnlyPaths = ["/login", "/register", "/verify-otp", "/forgot-password", "/reset-password", "/admin/login"];
  const pathname = candidate.split("?")[0];
  if (authOnlyPaths.includes(pathname)) {
    return getDefaultRolePath(role);
  }

  // Ensure role-restricted paths match the signed-in role
  if ((pathname === "/admin" || pathname.startsWith("/admin/")) && role !== "admin") {
    return getDefaultRolePath(role);
  }
  if ((pathname === "/provider" || pathname.startsWith("/provider/")) && role !== "provider") {
    return getDefaultRolePath(role);
  }
  if ((pathname === "/user" || pathname.startsWith("/user/")) && role !== "user") {
    return getDefaultRolePath(role);
  }

  return candidate;
}

export function buildAuthRedirectUrl(
  authPath: "/login" | "/register",
  returnTo?: string | null
): string {
  if (isSafeInternalPath(returnTo)) {
    return `${authPath}?redirect=${encodeURIComponent(returnTo)}`;
  }
  return authPath;
}
