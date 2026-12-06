import { useState } from 'react';
import { authApi, setStoredToken } from '../../services/authApi.js';
import StreamlifyLogo from '../common/StreamlifyLogo.jsx';
import SvgIcon from '../common/SvgIcon.jsx';

const CARRIERS = [
  { id: 'verizon', label: 'Verizon' },
  { id: 'tmobile', label: 'T-Mobile' },
  { id: 'att', label: 'AT&T' },
  { id: 'mint', label: 'Mint Mobile' },
  { id: 'googlefi', label: 'Google Fi' },
  { id: 'cricket', label: 'Cricket' },
  { id: 'boost', label: 'Boost Mobile' },
  { id: 'metro', label: 'Metro' },
  { id: 'uscellular', label: 'US Cellular' },
];

const LoginScreen = ({ onAuthenticated }) => {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Registration fields
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [carrier, setCarrier] = useState('verizon');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res =
        mode === 'login'
          ? await authApi.login(identifier, password)
          : await authApi.register({ username, displayName, email, phone, carrier, password });

      setStoredToken(res.token);
      onAuthenticated(res.user);
    } catch (err) {
      setError(err?.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Ambient cinematic glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(circle at 20% 20%, rgba(229, 9, 20, 0.16), transparent 45%), radial-gradient(circle at 80% 80%, rgba(251, 113, 133, 0.08), transparent 45%)',
        }}
      />

      <div className="relative z-10 w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <StreamlifyLogo />
          </div>
          <p className="text-xs text-zinc-400">
            One app, every stream. Sign in to access your subscriptions, watchlist, and personalized AI discovery.
          </p>
        </div>

        <div className="rounded-2xl bg-[#121216]/95 backdrop-blur-xl border border-white/10 p-6 sm:p-7 shadow-2xl shadow-black/70 space-y-5">
          {/* Mode Tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#09090b] border border-white/[0.08]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`min-h-[40px] rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                mode === 'login' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`min-h-[40px] rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                mode === 'register' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-xs text-rose-200 flex items-start gap-2"
            >
              <SvgIcon name="alert" className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'login' ? (
              <div className="space-y-1.5">
                <label htmlFor="login-identifier" className="block text-xs font-semibold text-zinc-300">
                  Username or Email
                </label>
                <input
                  id="login-identifier"
                  type="text"
                  required
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="admin or you@streamallfy.app"
                  className="w-full min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 focus:border-white/30 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none"
                />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label htmlFor="reg-username" className="block text-xs font-semibold text-zinc-300">
                      Username
                    </label>
                    <input
                      id="reg-username"
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="jane.doe"
                      className="w-full min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 focus:border-white/30 px-3.5 py-2 text-xs text-white placeholder:text-zinc-500 outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="reg-name" className="block text-xs font-semibold text-zinc-300">
                      Display Name
                    </label>
                    <input
                      id="reg-name"
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Jane Doe"
                      className="w-full min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 focus:border-white/30 px-3.5 py-2 text-xs text-white placeholder:text-zinc-500 outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="reg-email" className="block text-xs font-semibold text-zinc-300">
                    Email Address
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jane.doe@example.com"
                    className="w-full min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 focus:border-white/30 px-3.5 py-2 text-xs text-white placeholder:text-zinc-500 outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label htmlFor="reg-phone" className="block text-xs font-semibold text-zinc-300">
                      Phone (Optional)
                    </label>
                    <input
                      id="reg-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+15551234567"
                      className="w-full min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 focus:border-white/30 px-3.5 py-2 text-xs text-white placeholder:text-zinc-500 outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="reg-carrier" className="block text-xs font-semibold text-zinc-300">
                      Mobile Carrier
                    </label>
                    <select
                      id="reg-carrier"
                      value={carrier}
                      onChange={(e) => setCarrier(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 focus:border-white/30 px-3 py-2 text-xs text-white outline-none"
                    >
                      {CARRIERS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}

            <div className="space-y-1.5">
              <label htmlFor="login-password" className="block text-xs font-semibold text-zinc-300">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={mode === 'register' ? 8 : undefined}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'At least 8 characters' : 'Enter your password'}
                  className="w-full min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 focus:border-white/30 pl-3.5 pr-14 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2 py-1 rounded text-[11px] font-semibold text-zinc-400 hover:text-white cursor-pointer"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[46px] rounded-xl bg-[#e50914] hover:bg-[#f6121d] disabled:opacity-50 text-sm font-bold text-white cursor-pointer transition-colors shadow-lg shadow-[#e50914]/25"
            >
              {loading
                ? mode === 'login'
                  ? 'Signing In...'
                  : 'Creating Account...'
                : mode === 'login'
                ? 'Sign In'
                : 'Create Member Account'}
            </button>
          </form>

          <div className="pt-3 border-t border-white/[0.07] flex items-center gap-2 text-[11px] text-zinc-500">
            <SvgIcon name="shield" className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>
              Protected by Role-Based Access Control (Admin, Moderator, Member) with scrypt password hashing.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
