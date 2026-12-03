export function inspectFrontendSecretSecurity(key) {
  if (!key || typeof key !== 'string') return { safe: false, reason: 'Missing key' };
  const trimmed = key.trim();
  if (/^sk-(proj-|svcacct-|admin-)?[A-Za-z0-9_-]{12,}/.test(trimmed)) {
    return {
      safe: false,
      reason: 'Blocked OpenAI API Secret Key (sk-...). Store OPENAI_API_KEY only in server-side Edge Function secrets.',
    };
  }
  if (trimmed.startsWith('sb_secret_')) {
    return {
      safe: false,
      reason: 'Blocked Supabase Secret Key (sb_secret_). Only public anon keys are permitted in the browser.',
    };
  }
  const parts = trimmed.split('.');
  if (parts.length === 3) {
    try {
      const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
      if (payload?.role === 'service_role') {
        return {
          safe: false,
          reason: 'Blocked privileged service_role JWT. Use only the public anon key in frontend config.',
        };
      }
    } catch {
      // Non-JWT publishable key format
    }
  }
  return { safe: true };
}
