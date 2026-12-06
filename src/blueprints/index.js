export const CAPACITOR_CONFIG_BLUEPRINT = `// capacitor.config.ts (Capacitor 8 — iOS 15+ & Android API 36 / Android 16 Target)
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'tv.streamallfy.app',
  appName: 'Streamallfy',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    iosScheme: 'https',
    allowNavigation: ['app.streamallfy.tv', '*.supabase.co'],
  },
  plugins: {
    SplashScreen: { launchShowDuration: 1500, backgroundColor: '#09090b' },
    StatusBar: { style: 'DARK', backgroundColor: '#09090b' },
  },
};

export default config;`;

export const ENV_PRODUCTION_TEMPLATE = `# .env.production (Frontend Build Variables — Public Keys ONLY)
VITE_APP_ENV=production
VITE_PUBLIC_APP_URL=https://app.streamallfy.tv
VITE_MOBILE_REDIRECT_URI=streamallfy://auth/callback
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_ANON_KEY

# SERVER-SIDE EDGE FUNCTION SECRETS ONLY (NEVER PREFIX WITH VITE_)
# SUPABASE_SERVICE_ROLE_KEY=...
# TMDB_READ_ACCESS_TOKEN=...
# OPENAI_API_KEY=...`;

export const DELETE_ACCOUNT_EDGE_FN = `// supabase/functions/delete-account/index.ts
// Satisfies Apple App Store Guideline 5.1.1(v) & Google Play User Data Policy
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

Deno.serve(async (req) => {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });

  const userClient = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_ANON_KEY')!,
    { global: { headers: { Authorization: authHeader } } }
  );
  const { data: { user }, error: userErr } = await userClient.auth.getUser();
  if (userErr || !user) return new Response(JSON.stringify({ error: 'Invalid session' }), { status: 401 });

  const adminClient = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  );

  await adminClient.from('watchlist_items').delete().eq('user_id', user.id);
  await adminClient.from('watchlist_collections').delete().eq('user_id', user.id);
  await adminClient.from('subscription_records').delete().eq('user_id', user.id);
  await adminClient.from('user_streaming_providers').delete().eq('user_id', user.id);
  await adminClient.from('user_favorite_genres').delete().eq('user_id', user.id);
  await adminClient.from('user_preferences').delete().eq('user_id', user.id);
  await adminClient.from('profiles').delete().eq('id', user.id);

  const { error: deleteErr } = await adminClient.auth.admin.deleteUser(user.id);
  if (deleteErr) return new Response(JSON.stringify({ error: deleteErr.message }), { status: 500 });

  return new Response(JSON.stringify({ deleted: true, user_id: user.id }), {
    headers: { 'Content-Type': 'application/json' },
  });
});`;
