let sessionPromise: Promise<boolean> | null = null;
let cachedAuthStatus: boolean | null = null;

/**
 * Deduplicates `/api/auth/session` checks across Navbar and mobile navigation.
 */
export async function checkClientSession(forceRefresh = false): Promise<boolean> {
  if (!forceRefresh && cachedAuthStatus !== null) {
    return cachedAuthStatus;
  }

  if (!forceRefresh && sessionPromise) {
    return sessionPromise;
  }

  sessionPromise = (async () => {
    try {
      const res = await fetch("/api/auth/session");
      if (!res.ok) {
        cachedAuthStatus = false;
        return false;
      }
      const data = (await res.json()) as { authenticated?: boolean };
      const authed = Boolean(data.authenticated);
      cachedAuthStatus = authed;
      return authed;
    } catch {
      return cachedAuthStatus ?? false;
    } finally {
      sessionPromise = null;
    }
  })();

  return sessionPromise;
}

export function invalidateClientSessionCache(): void {
  cachedAuthStatus = null;
  sessionPromise = null;
}
