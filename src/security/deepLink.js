export const ALLOWED_AUTH_REDIRECT_ORIGINS = [
  'streamallfy://auth/callback',
  'https://app.streamallfy.tv/auth/callback',
  'streamlify://auth/callback',
  'https://app.streamlify.tv/auth/callback',
  'http://localhost:5173/auth/callback',
];

export function isAuthorizedMobileAuthRedirect(redirectUri) {
  if (!redirectUri || typeof redirectUri !== 'string') return false;
  const trimmed = redirectUri.trim();
  return ALLOWED_AUTH_REDIRECT_ORIGINS.some((prefix) => trimmed.startsWith(prefix));
}

export function parseStreamlifyDeepLink(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return { valid: false, reason: 'Empty URL' };
  }
  const trimmed = rawUrl.trim();
  try {
    let routePath = '';
    let queryParams = new URLSearchParams();

    if (trimmed.startsWith('streamallfy://') || trimmed.startsWith('streamlify://')) {
      const schemeLen = trimmed.startsWith('streamallfy://') ? 'streamallfy://'.length : 'streamlify://'.length;
      const withoutScheme = trimmed.slice(schemeLen);
      const [pathPart, queryPart] = withoutScheme.split('?');
      routePath = `/${pathPart.replace(/^\/+/, '')}`;
      if (queryPart) queryParams = new URLSearchParams(queryPart);
    } else {
      const parsed = new URL(trimmed);
      if (
        parsed.hostname !== 'app.streamallfy.tv' &&
        parsed.hostname !== 'app.streamlify.tv' &&
        parsed.hostname !== 'localhost'
      ) {
        return { valid: false, reason: `Untrusted deep link host: ${parsed.hostname}` };
      }
      routePath = parsed.pathname;
      queryParams = parsed.searchParams;
    }

    if (routePath.startsWith('/auth/callback')) {
      const hasTokenOrCode = Boolean(
        queryParams.get('code') || queryParams.get('access_token') || queryParams.get('type')
      );
      return {
        valid: true,
        action: 'AUTH_CALLBACK',
        routePath,
        hasTokenOrCode,
        summary: hasTokenOrCode
          ? 'Validated mobile OAuth/magic-link callback payload and restored session.'
          : 'Validated mobile auth callback URI structure (awaiting one-time PKCE code).',
      };
    }

    if (routePath.startsWith('/title/')) {
      const titleId = decodeURIComponent(routePath.slice('/title/'.length));
      if (!titleId) return { valid: false, reason: 'Missing title ID in deep link' };
      return {
        valid: true,
        action: 'OPEN_TITLE',
        titleId,
        summary: `Deep-linked directly to Title Detail record: ${titleId}`,
      };
    }

    if (routePath.startsWith('/watch/')) {
      const parts = routePath.slice('/watch/'.length).split('/');
      const providerId = parts[0];
      const titleId = decodeURIComponent(parts.slice(1).join('/'));
      if (!providerId || !titleId) {
        return { valid: false, reason: 'Expected /watch/:providerId/:titleId format' };
      }
      return {
        valid: true,
        action: 'WATCH_PROVIDER',
        providerId,
        titleId,
        summary: `Deep-linked to external provider handoff (${providerId}) for ${titleId}`,
      };
    }

    if (routePath.startsWith('/delete-account')) {
      return {
        valid: true,
        action: 'DELETE_ACCOUNT',
        summary: 'Opened App Store / Google Play compliant Account Deletion flow.',
      };
    }

    return { valid: false, reason: `Unrecognized Streamallfy deep link route: ${routePath}` };
  } catch (err) {
    return { valid: false, reason: err?.message || 'Malformed URI' };
  }
}
