import React, { useState } from 'react';
import { 
  AlertCircle,
  CheckCircle2
} from './icons';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  auth
} from '../firebase';
import type { UserProfile, UserRole } from '../types';

interface AuthPageProps {
  onLoginSuccess: (user: UserProfile) => void;
  initialMode?: 'signin' | 'signup';
}

const PRESET_DEMO_USERS: {
  role: UserRole;
  name: string;
  email: string;
  facility: string;
  initials: string;
  badgeColor: string;
  description: string;
}[] = [
  {
    role: 'Warehouse Admin',
    name: 'Maya Reyes',
    email: 'maya.reyes@company.com',
    facility: 'Warehouse 01 (Chicago Central)',
    initials: 'MR',
    badgeColor: 'bg-[#E8A33D] text-[#14213D]',
    description: 'Full administrative access: catalog, inventory adjustments, purchase orders & settings.',
  },
  {
    role: 'Logistics Manager',
    name: 'Carlos Mendez',
    email: 'carlos.m@company.com',
    facility: 'Regional DC (O\'Hare Cargo Hub)',
    initials: 'CM',
    badgeColor: 'bg-sky-600 text-white',
    description: 'Manages supplier relations, inbound freight, purchase orders & receiving operations.',
  },
  {
    role: 'Inventory Auditor',
    name: 'Elena Rostova',
    email: 'elena.r@company.com',
    facility: 'Warehouse 02 (Midwest)',
    initials: 'ER',
    badgeColor: 'bg-emerald-700 text-white',
    description: 'Oversees cycle counting, stock reconciliations, valuation reports & margin audits.',
  },
  {
    role: 'Floor Staff',
    name: 'David Chen',
    email: 'david.c@company.com',
    facility: 'Warehouse 01 (Chicago Central)',
    initials: 'DC',
    badgeColor: 'bg-violet-700 text-white',
    description: 'Dock intake, optical barcode scanning, bin location verification & pallet movements.',
  },
];

export const AuthPage: React.FC<AuthPageProps> = ({
  onLoginSuccess,
  initialMode = 'signin',
}) => {
  const [authTab, setAuthTab] = useState<'signin' | 'signup' | 'demo'>(initialMode === 'signin' ? 'signin' : 'signup');
  
  // Sign In Form State
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Register Form State
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('Warehouse Admin');
  const [regFacility, setRegFacility] = useState('Warehouse 01 (Chicago Central)');
  const [showRegPassword, setShowRegPassword] = useState(false);

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Handle Sign In with Email & Password
  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signInEmail.trim() || !signInPassword.trim()) {
      setErrorMsg('Please enter both work email and password.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await signInWithEmailAndPassword(auth, signInEmail.trim(), signInPassword);
      const fbUser = res.user;
      const displayName = fbUser.displayName || signInEmail.split('@')[0] || 'Operator';
      const initials = displayName
        .split(' ')
        .filter(Boolean)
        ?.map(n => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase() || 'OP';

      const userProfile: UserProfile = {
        uid: fbUser.uid,
        email: fbUser.email || signInEmail.trim(),
        displayName: displayName.charAt(0).toUpperCase() + displayName.slice(1),
        role: 'Warehouse Admin',
        avatarInitials: initials,
        avatarUrl: fbUser.photoURL || undefined,
        isDemo: false,
      };

      setSuccessMsg(`Authenticated successfully. Launching terminal...`);
      setTimeout(() => {
        onLoginSuccess(userProfile);
      }, 400);
    } catch (err: any) {
      console.warn('Email Sign In notice:', err);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
        setErrorMsg('Invalid work email or password. If you are a new operator, click "Create Account" or use 1-Click Demo.');
      } else if (err.code === 'auth/invalid-email') {
        setErrorMsg('Please enter a valid work email address format.');
      } else if (err.code === 'auth/too-many-requests') {
        setErrorMsg('Too many failed attempts. Please wait a few moments or use 1-Click Demo.');
      } else {
        // Fallback for sandboxed iframe environments
        setErrorMsg(err.message || 'Authentication error. You can also sign in instantly using the Demo Profiles below.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Account Registration
  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regEmail.trim() || !regPassword.trim()) {
      setErrorMsg('Please enter all required fields.');
      return;
    }
    if (regPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setErrorMsg('Passwords do not match. Please verify.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await createUserWithEmailAndPassword(auth, regEmail.trim(), regPassword);
      const fbUser = res.user;
      const displayName = regName.trim() || regEmail.split('@')[0] || 'Operator';
      const initials = displayName
        .split(' ')
        .filter(Boolean)
        ?.map(n => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase() || 'OP';

      const userProfile: UserProfile = {
        uid: fbUser.uid,
        email: fbUser.email || regEmail.trim(),
        displayName,
        role: regRole,
        avatarInitials: initials,
        isDemo: false,
      };

      setSuccessMsg(`Operator account created for ${displayName}! Initializing dashboard...`);
      setTimeout(() => {
        onLoginSuccess(userProfile);
      }, 500);
    } catch (err: any) {
      console.warn('Registration notice:', err);
      if (err.code === 'auth/email-already-in-use') {
        setErrorMsg('This work email is already registered. Please switch to the Sign In tab.');
      } else if (err.code === 'auth/weak-password') {
        setErrorMsg('Password is too weak. Please use at least 6 characters.');
      } else if (err.code === 'auth/invalid-email') {
        setErrorMsg('Please enter a valid email address format.');
      } else {
        setErrorMsg(err.message || 'Could not complete registration. You can sign in instantly with Demo profiles.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // 1-Click Instant Demo Login
  const handleSelectDemoUser = (demo: typeof PRESET_DEMO_USERS[0]) => {
    const userProfile: UserProfile = {
      uid: `demo-${demo.name.toLowerCase().replace(/\s+/g, '-')}`,
      email: demo.email,
      displayName: demo.name,
      role: demo.role,
      avatarInitials: demo.initials,
      isDemo: true,
    };
    onLoginSuccess(userProfile);
  };

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-white font-sans text-sm select-none">
      {/* Left Side (Dark Navy) */}
      <div className="w-full md:w-1/2 bg-[#1A2538] flex flex-col justify-center p-12 sm:p-16 xl:p-32 relative overflow-hidden min-h-[40vh] md:min-h-screen">
        <div className="max-w-md mx-auto w-full">
          {/* Top Graphic */}
          <div className="flex items-end gap-[4px] mb-8 h-8">
            <div className="w-[3px] h-5 bg-[#E8A33D] rounded-[1px]"></div>
            <div className="w-[3px] h-3 bg-[#E8A33D] rounded-[1px]"></div>
            <div className="w-[3px] h-7 bg-[#E8A33D] rounded-[1px]"></div>
            <div className="w-[3px] h-3 bg-[#E8A33D] rounded-[1px]"></div>
            <div className="w-[3px] h-7 bg-[#E8A33D] rounded-[1px]"></div>
            <div className="w-[3px] h-5 bg-[#E8A33D] rounded-[1px]"></div>
            <div className="w-[3px] h-3 bg-[#E8A33D] rounded-[1px]"></div>
          </div>
          
          <h1 className="text-[34px] xl:text-[40px] font-bold text-white leading-[1.15] mb-6 tracking-tight">
            Every item, scanned,<br />counted, accounted<br />for.
          </h1>
          
          <p className="text-[#8A93A3] text-[13px] leading-relaxed max-w-[340px] mb-12">
            InventoryTrack keeps stock levels, purchase orders, and suppliers in one ledger — so nothing gets lost between the shelf and the sale.
          </p>

          {/* Faded Graphic */}
          <div className="flex items-end gap-[3px] opacity-[0.25] h-5">
            <div className="w-[2px] h-3 bg-white rounded-[1px]"></div>
            <div className="w-[2px] h-2 bg-white rounded-[1px]"></div>
            <div className="w-[2px] h-4 bg-white rounded-[1px]"></div>
            <div className="w-[2px] h-2 bg-white rounded-[1px]"></div>
            <div className="w-[2px] h-4 bg-white rounded-[1px]"></div>
            <div className="w-[2px] h-3 bg-white rounded-[1px]"></div>
            <div className="w-[2px] h-2 bg-white rounded-[1px]"></div>
          </div>
        </div>
      </div>

      {/* Right Side (Form) */}
      <div className="w-full md:w-1/2 bg-white flex flex-col justify-center px-8 sm:px-16 xl:px-32 py-12 relative overflow-y-auto">
        <div className="max-w-sm w-full mx-auto">
          
                    {/* Navigation Tabs */}
          <div className="absolute top-6 right-8 flex items-center gap-4 text-[13px] font-medium">
            <button
              type="button"
              onClick={() => { setAuthTab('signin'); setErrorMsg(''); }}
              className={`transition-colors cursor-pointer ${authTab === 'signin' ? 'text-[#1A2538] font-bold' : 'text-[#6B7280] hover:text-[#1A2538]'}`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setAuthTab('signup'); setErrorMsg(''); }}
              className={`transition-colors cursor-pointer ${authTab === 'signup' ? 'text-[#1A2538] font-bold' : 'text-[#6B7280] hover:text-[#1A2538]'}`}
            >
              Register
            </button>
            <button
              type="button"
              onClick={() => { setAuthTab('demo'); setErrorMsg(''); }}
              className={`transition-colors cursor-pointer ${authTab === 'demo' ? 'text-[#1A2538] font-bold' : 'text-[#6B7280] hover:text-[#1A2538]'}`}
            >
              1-Click Demo
            </button>
          </div>

          {/* Notifications */}
          {errorMsg && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-600 p-3 rounded-lg flex items-start gap-2.5 text-xs">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div className="font-medium">{errorMsg}</div>
            </div>
          )}
          {successMsg && (
            <div className="mb-6 bg-green-50 border border-green-200 text-green-700 p-3 rounded-lg flex items-center gap-2.5 text-xs">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span className="font-semibold">{successMsg}</span>
            </div>
          )}

          {/* TAB 1: SIGN IN */}
          {authTab === 'signin' && (
            <form onSubmit={handleEmailSignIn}>
              <h2 className="text-[22px] font-bold text-[#111827] mb-1 tracking-tight">Sign in</h2>
              <p className="text-[#6B7280] text-[13px] mb-8">Welcome back. Enter your details to continue.</p>

              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-[#4B5563] mb-1.5 tracking-wide">
                    Work email
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="you@company.com"
                    value={signInEmail}
                    onChange={(e) => setSignInEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#E5E7EB] rounded-md text-[#111827] text-[13px] focus:outline-none focus:ring-1 focus:ring-[#1A2538] focus:border-[#1A2538] transition-colors shadow-sm"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#4B5563] mb-1.5 tracking-wide">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={signInPassword}
                    onChange={(e) => setSignInPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#E5E7EB] rounded-md text-[#111827] text-[13px] focus:outline-none focus:ring-1 focus:ring-[#1A2538] focus:border-[#1A2538] transition-colors tracking-widest shadow-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 mt-6 bg-[#1A2538] hover:bg-[#111827] disabled:opacity-50 text-white font-semibold rounded-md text-[13px] transition-colors cursor-pointer shadow-sm"
              >
                {isLoading ? 'Signing in...' : 'Sign in'}
              </button>

              <div className="mt-6 text-center text-xs text-[#6B7280]">
                Forgot password? <button type="button" className="text-[#1A2538] font-semibold hover:underline cursor-pointer">Reset it</button>
              </div>
            </form>
          )}

          {/* TAB 2: REGISTER */}
          {authTab === 'signup' && (
            <form onSubmit={handleEmailSignUp}>
              <h2 className="text-[22px] font-bold text-[#111827] mb-1 tracking-tight">Register</h2>
              <p className="text-[#6B7280] text-[13px] mb-8">Create an operator account to access the ledger.</p>

              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-[#4B5563] mb-1.5 tracking-wide">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Jordan Smith"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#E5E7EB] rounded-md text-[#111827] text-[13px] focus:outline-none focus:ring-1 focus:ring-[#1A2538] focus:border-[#1A2538] transition-colors shadow-sm"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#4B5563] mb-1.5 tracking-wide">
                    Work email
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="you@company.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#E5E7EB] rounded-md text-[#111827] text-[13px] focus:outline-none focus:ring-1 focus:ring-[#1A2538] focus:border-[#1A2538] transition-colors shadow-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#4B5563] mb-1.5 tracking-wide">Role</label>
                    <select
                      value={regRole}
                      onChange={(e) => setRegRole(e.target.value as UserRole)}
                      className="w-full px-2 py-2 border border-[#D1D5DB] rounded-lg text-[#111827] text-xs focus:outline-none focus:border-[#1A2538]"
                    >
                      <option value="Warehouse Admin">Admin</option>
                      <option value="Logistics Manager">Manager</option>
                      <option value="Inventory Auditor">Auditor</option>
                      <option value="Floor Staff">Floor Staff</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#4B5563] mb-1.5 tracking-wide">Facility</label>
                    <select
                      value={regFacility}
                      onChange={(e) => setRegFacility(e.target.value)}
                      className="w-full px-2 py-2 border border-[#D1D5DB] rounded-lg text-[#111827] text-xs focus:outline-none focus:border-[#1A2538]"
                    >
                      <option value="Warehouse 01 (Chicago Central)">WH-01</option>
                      <option value="Warehouse 02 (Midwest)">WH-02</option>
                      <option value="Regional DC (O'Hare Cargo Hub)">Reg-DC</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#4B5563] mb-1.5 tracking-wide">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="••••••••"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#E5E7EB] rounded-md text-[#111827] text-[13px] focus:outline-none focus:ring-1 focus:ring-[#1A2538] focus:border-[#1A2538] transition-colors tracking-widest shadow-sm"
                  />
                </div>
                
                <div>
                  <label className="block text-[11px] font-bold text-[#4B5563] mb-1.5 tracking-wide">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="••••••••"
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#E5E7EB] rounded-md text-[#111827] text-[13px] focus:outline-none focus:ring-1 focus:ring-[#1A2538] focus:border-[#1A2538] transition-colors tracking-widest shadow-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 mt-6 bg-[#1A2538] hover:bg-[#111827] disabled:opacity-50 text-white font-semibold rounded-md text-[13px] transition-colors cursor-pointer shadow-sm"
              >
                {isLoading ? 'Registering...' : 'Register Account'}
              </button>
            </form>
          )}

          {/* TAB 3: DEMO PROFILES */}
          {authTab === 'demo' && (
            <div>
              <h2 className="text-[22px] font-bold text-[#111827] mb-1 tracking-tight">Demo Access</h2>
              <p className="text-[#6B7280] text-xs mb-6">Select a pre-configured role to enter instantly.</p>

              <div className="space-y-3">
                {PRESET_DEMO_USERS?.map((demo) => (
                  <button
                    key={demo.email}
                    type="button"
                    onClick={() => handleSelectDemoUser(demo)}
                    className="w-full p-4 text-left border border-[#E5E7EB] hover:border-[#1A2538] rounded-xl transition-all cursor-pointer group flex items-start gap-4"
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${demo.badgeColor}`}>
                      {demo.initials}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-bold text-gray-900 group-hover:text-[#1A2538]">{demo.name}</span>
                        <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">
                          {demo.role}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 mb-1">{demo.facility}</div>
                      <p className="text-[11px] text-gray-400 line-clamp-1">{demo.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
