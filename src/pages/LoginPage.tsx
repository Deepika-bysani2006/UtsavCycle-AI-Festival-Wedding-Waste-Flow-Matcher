import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { useAuth } from '../contexts/AuthContext';
import { RoleSelectModal, type SelectedRole } from '../components/ui/RoleSelectModal';

const GOOGLE_ICON = (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
    <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4"/>
    <path d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z" fill="#34A853"/>
    <path d="M3.964 10.707A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.707V4.961H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.039l3.007-2.332z" fill="#FBBC05"/>
    <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.961L3.964 6.293C4.672 4.166 6.656 3.58 9 3.58z" fill="#EA4335"/>
  </svg>
);

function getFirebaseError(code: string): string {
  const errors: Record<string, string> = {
    'auth/user-not-found': 'No account found with this email.',
    'auth/wrong-password': 'Incorrect password. Please try again.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/too-many-requests': 'Too many failed attempts. Please try again later.',
    'auth/network-request-failed': 'Network error. Check your connection.',
    'auth/popup-closed-by-user': 'Google sign-in popup was closed.',
    'auth/popup-blocked': 'Sign-in popup was blocked by browser. Please enable popups.',
    'auth/unauthorized-domain': 'This domain (utsavai-beta.vercel.app) is not authorized in Firebase. Add it in Firebase Console -> Authentication -> Settings -> Authorized Domains.',
    'auth/operation-not-allowed': 'Google Sign-In is not enabled in Firebase Console. Enable it in Authentication -> Sign-in method.',
    'auth/configuration-not-found': 'Firebase environment variables (VITE_FIREBASE_API_KEY, etc.) are not set in this deployment.',
    'auth/invalid-credential': 'Invalid email or password.',
  };
  return errors[code] || `Authentication error (${code || 'unknown'}). Please check your Firebase settings.`;
}

export default function LoginPage() {
  const { signInWithGoogle, signInWithEmail, signInAsDemoUser } = useAuth();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState<SelectedRole>('ORGANIZER');
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  const targetDashboard = (role: SelectedRole) =>
    role === 'RECOVERY_PARTNER' ? '/partner-dashboard' : '/dashboard';

  async function handleGoogleClick() {
    // Open modal asking user to choose between Event Organizer and Recovery Partner / Supplier
    setShowRoleModal(true);
  }

  async function handleGoogleConfirm(role: SelectedRole) {
    setShowRoleModal(false);
    setError('');
    setGoogleLoading(true);
    try {
      await signInWithGoogle(role);
      navigate(targetDashboard(role), { replace: true });
    } catch (e: any) {
      console.error('Google Sign-In Error:', e);
      setError(getFirebaseError(e?.code || ''));
    } finally {
      setGoogleLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('Please fill in all fields.'); return; }
    setLoading(true);
    try {
      await signInWithEmail(email, password, selectedRole);
      navigate(targetDashboard(selectedRole), { replace: true });
    } catch (e: any) {
      setError(getFirebaseError(e.code));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f8faf5] dark:bg-[#0d1510] flex flex-col transition-colors duration-200">
      {/* Role Selection Modal for Google Sign-In */}
      <RoleSelectModal
        isOpen={showRoleModal}
        onClose={() => setShowRoleModal(false)}
        onConfirm={handleGoogleConfirm}
        loading={googleLoading}
        title="Which login do you want?"
        subtitle="Choose your account type to continue with Google:"
      />

      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2">
          <img src="/utsavcycle-logo.png" alt="UtsavCycle AI" className="w-9 h-9 rounded-full object-cover" />
          <span className="font-bold text-[#1a6b2f] dark:text-green-400 text-sm">UtsavCycle AI</span>
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link to="/signup" className="text-sm text-gray-600 dark:text-gray-400 hover:text-[#1a6b2f] dark:hover:text-green-400 font-medium transition-colors">
            Create account →
          </Link>
        </div>
      </div>

      {/* Form card */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white dark:bg-[#1a2018] rounded-3xl shadow-card-hover dark:shadow-none border border-transparent dark:border-[#2a3828] p-8">
          <div className="text-center mb-6">
            <img src="/utsavcycle-logo.png" alt="" className="w-16 h-16 rounded-full object-cover mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Welcome back</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Sign in to your UtsavCycle AI account</p>
          </div>

          {/* Account Role Selector Tabs */}
          <div className="mb-6">
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2 text-center uppercase tracking-wider">
              Select Your Role
            </label>
            <div className="grid grid-cols-2 gap-2 bg-gray-100 dark:bg-[#151c14] p-1.5 rounded-2xl">
              <button
                type="button"
                onClick={() => setSelectedRole('ORGANIZER')}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  selectedRole === 'ORGANIZER'
                    ? 'bg-white dark:bg-[#1a2018] text-[#1a6b2f] dark:text-green-400 shadow-sm border border-gray-200/50 dark:border-green-800/40'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                <span>🎪</span>
                <span>Event Organizer</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedRole('RECOVERY_PARTNER')}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  selectedRole === 'RECOVERY_PARTNER'
                    ? 'bg-white dark:bg-[#1a2018] text-orange-600 dark:text-orange-400 shadow-sm border border-gray-200/50 dark:border-orange-800/40'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                <span>♻️</span>
                <span>Supplier / Partner</span>
              </button>
            </div>
          </div>

          {/* Google Button */}
          <Button
            variant="outline"
            className="w-full mb-6 border-gray-200 dark:border-[#2a3828] text-gray-700 dark:text-gray-300 hover:border-[#1a6b2f] hover:text-[#1a6b2f]"
            onClick={handleGoogleClick}
            loading={googleLoading}
            icon={!googleLoading ? GOOGLE_ICON : undefined}
          >
            Continue with Google
          </Button>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-100 dark:border-[#2a3828]" />
            </div>
            <div className="relative flex justify-center">
              <span className="px-3 bg-white dark:bg-[#1a2018] text-xs text-gray-400">or sign in with email</span>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 text-sm p-4 rounded-2xl mb-4 border border-red-100 dark:border-red-800/40">
              <div className="flex items-start gap-2.5">
                <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
                <div className="flex-1">
                  <p className="font-medium text-xs leading-relaxed">{error}</p>
                  <button
                    type="button"
                    onClick={async () => {
                      setError('');
                      await signInAsDemoUser(
                        selectedRole === 'RECOVERY_PARTNER' ? 'Demo Recovery Partner' : 'Demo Event Organizer',
                        selectedRole === 'RECOVERY_PARTNER' ? 'partner@utsavcycle.ai' : 'organizer@utsavcycle.ai',
                        selectedRole
                      );
                      navigate(targetDashboard(selectedRole), { replace: true });
                    }}
                    className="mt-2 text-xs font-semibold text-brand-green dark:text-green-400 underline hover:opacity-85 block"
                  >
                    Continue in Demo Mode instead →
                  </button>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email address"
              type="email"
              placeholder={selectedRole === 'RECOVERY_PARTNER' ? 'partner@example.com' : 'organizer@example.com'}
              value={email}
              onChange={e => setEmail(e.target.value)}
              icon={<Mail size={16} />}
            />
            <div className="relative">
              <Input
                label="Password"
                type={showPw ? 'text' : 'password'}
                placeholder="Your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                icon={<Lock size={16} />}
              />
              <button
                type="button"
                className="absolute right-3 bottom-2.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                onClick={() => setShowPw(!showPw)}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <Button type="submit" className="w-full" loading={loading}>
              Sign In as {selectedRole === 'RECOVERY_PARTNER' ? 'Supplier / Partner' : 'Event Organizer'}
            </Button>
          </form>

          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
            Don't have an account?{' '}
            <Link to="/signup" className="text-[#1a6b2f] dark:text-green-400 font-medium hover:underline">Sign up free</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
