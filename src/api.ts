// Thin wrapper around fetch for same-origin API calls. On a 401 (session expired
// or never existed), redirects to login instead of letting the caller's catch
// block show a generic "failed to load" error for what is really a login issue.
export const apiFetch = async (input: RequestInfo, init?: RequestInit): Promise<Response> => {
  const res = await fetch(input, init);

  if (res.status === 401) {
    window.location.href = '/auth/login';
    // Navigation is async; stall the caller so it never reaches code that
    // assumes a usable response.
    return new Promise<Response>(() => {});
  }

  return res;
};
