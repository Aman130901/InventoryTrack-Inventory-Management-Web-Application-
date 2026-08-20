import React, { useState } from 'react';
import { 
  Lock, 
  Mail, 
  UserCheck, 
  ArrowRight, 
  ShieldCheck, 
  X,
  AlertCircle,
  LogOut,
  Building,
  KeyRound,
  Eye,
  EyeOff,
  User as UserIcon,
  CheckCircle2
} from './icons';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  auth 
} from '../firebase';
import { BarcodeVisual } from './BarcodeVisual';
import type { UserProfile, UserRole } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile | null;
  onLoginSuccess: (user: UserProfile) => void;
  onSignOut: () => void;
}

const PRESET_DEMO_USERS: {
  role: UserRole;
  name: string;
  email: string;
  facility: string;
  initials: string;
  badgeColor: string;
}[] = [
  {
    role: 'Warehouse Admin',
    name: 'Maya Reyes',
    email: 'maya.reyes@company.com',
    facility: 'Warehouse 01 (Chicago)',
    initials: 'MR',
    badgeColor: 'bg-[#E8A33D] text-[#14213D]',
  },
  {
    role: 'Logistics Manager',
    name: 'Carlos Mendez',
    email: 'carlos.m@company.com',
    facility: 'Regional DC (O\'Hare)',
    initials: 'CM',
    badgeColor: 'bg-sky-600 text-white',
  },
  {
    role: 'Inventory Auditor',
    name: 'Elena Rostova',
    email: 'elena.r@company.com',
    facility: 'Warehouse 02 (Midwest)',
    initials: 'ER',
    badgeColor: 'bg-emerald-700 text-white',
  },
  {
    role: 'Floor Staff',
    name: 'David Chen',
    email: 'david.c@company.com',
    facility: 'Warehouse 01 (Chicago)',
    initials: 'DC',
    badgeColor: 'bg-violet-700 text-white',
  },
];

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onLoginSuccess,
  onSignOut,
}) => {
  const [authMode, setAuthMode] = useState<'signin' | 'signup' | 'google' | 'switch'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<UserRole>('Warehouse Admin');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  // Email/Password Submit
  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter email and password');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');
    try {
      let fbUser;
      if (authMode === 'signin') {
        const res = await signInWithEmailAndPassword(auth, email.trim(), password);
        fbUser = res.user;
      } else {
        const res = await createUserWithEmailAndPassword(auth, email.trim(), password);
        fbUser = res.user;
      }

      const name = displayName.trim() || fbUser.displayName || email.split('@')[0];
      const initials = name.split(' ').filter(Boolean)?.map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'OP';

      onLoginSuccess({
        uid: fbUser.uid,
        email: fbUser.email || email.trim(),
        displayName: name,
        role,
        avatarInitials: initials,
        isDemo: false,
      });
      onClose();
    } catch (err: any) {
      console.warn('Email Auth notice:', err);
      if (err.code === 'auth/email-already-in-use') {
        setErrorMsg('This work email is already registered. Please switch to Sign In.');
      } else if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
        setErrorMsg('Invalid work credentials. Please verify or use 1-Click Demo profiles.');
      } else {
        setErrorMsg(err.message || 'Authentication error. You may use the 1-Click Demo Profiles.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Quick 1-Click Demo Role Sign-In
  const handleDemoSignIn = (presetRole: UserRole, presetName: string, presetEmail: string, initials: string) => {
    onLoginSuccess({
      uid: `demo-${presetName.toLowerCase().replace(/\s+/g, '-')}`,
      email: presetEmail,
      displayName: presetName,
      role: presetRole,
      avatarInitials: initials,
      isDemo: true,
    });
    onClose();
  };

  const handleExplicitSignOut = async () => {
    onSignOut();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade">
      <div className="bg-white border border-[#E7E5DE] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden text-xs">
        {/* Header with Barcode Signature */}
        <div className="bg-[#14213D] text-white p-6 relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <BarcodeVisual code="INV-AUTH" height={18} color="#E8A33D" />
              <span className="font-display font-bold text-sm tracking-tight text-white">
                Inventory<span className="text-[#E8A33D]">Track</span>
              </span>
            </div>
            <button 
              onClick={onClose}
              className="text-[#8A93A3] hover:text-white p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <h2 className="font-display text-xl font-bold text-white mt-2">
            {currentUser ? 'Operator Profile & Switch Session' : (authMode === 'signin' ? 'Operator Sign In' : 'Register Operator')}
          </h2>
          <p className="text-xs text-[#B9C0D2] mt-1">
            Real-time Firestore warehouse terminal authentication
          </p>
        </div>

        <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Active User Card (if logged in) */}
          {currentUser && (
            <div className="bg-[#FAFAF7] border border-[#E7E5DE] rounded-xl p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#E8A33D] text-[#14213D] flex items-center justify-center font-bold text-sm flex-shrink-0">
                  {currentUser.avatarInitials}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-[#14213D]">{currentUser.displayName}</span>
                    <span className="text-[10px] font-semibold px-2 py-0.2 rounded-full bg-[#14213D] text-white">
                      {currentUser.role}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#5B6472] mt-0.5">
                    {currentUser.email} {currentUser.isDemo ? '• Demo Profile' : '• Verified Session'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleExplicitSignOut}
                className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}

          {/* Mode Selector Tabs */}
          <div className="flex items-center gap-1 p-1 bg-[#F2F2EE] rounded-xl">
            <button
              type="button"
              onClick={() => { setAuthMode('signin'); setErrorMsg(''); }}
              className={`flex-1 py-1.5 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                authMode === 'signin' ? 'bg-white text-[#14213D] shadow-xs' : 'text-[#5B6472]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode('signup'); setErrorMsg(''); }}
              className={`flex-1 py-1.5 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                authMode === 'signup' ? 'bg-white text-[#14213D] shadow-xs' : 'text-[#5B6472]'
              }`}
            >
              Register
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode('switch'); setErrorMsg(''); }}
              className={`flex-1 py-1.5 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                authMode === 'switch' ? 'bg-white text-[#E8A33D] shadow-xs' : 'text-[#5B6472]'
              }`}
            >
              Quick Demo Roles
            </button>
          </div>

                    {errorMsg && (
            <div className="bg-[#FBE8E8] border border-[#C53030]/30 text-[#C53030] p-2.5 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span className="text-[11.5px] leading-tight">{errorMsg}</span>
            </div>
          )}

          {authMode !== 'switch' && (
            <form onSubmit={handleEmailAuth} className="space-y-3">
              {authMode === 'signup' && (
                <div>
                  <label className="block font-semibold text-[#5B6472] mb-1">Full Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Maya Reyes"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAFAF7] border border-[#E7E5DE] rounded-lg text-[#14213D] focus:outline-none focus:border-[#14213D]"
                  />
                </div>
              )}

              <div>
                <label className="block font-semibold text-[#5B6472] mb-1">Work Email</label>
                <input
                  type="email"
                  required
                  placeholder="operator@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAFAF7] border border-[#E7E5DE] rounded-lg text-[#14213D] focus:outline-none focus:border-[#14213D]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-[#5B6472]">Password</label>
                  {authMode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => {
                        setEmail('maya.reyes@company.com');
                        setPassword('warehouse2026');
                      }}
                      className="text-[10.5px] text-[#95661C] hover:underline cursor-pointer"
                    >
                      Fill Demo
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-2 pr-8 bg-[#FAFAF7] border border-[#E7E5DE] rounded-lg text-[#14213D] focus:outline-none focus:border-[#14213D]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8A93A3] hover:text-[#14213D]"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {authMode === 'signup' && (
                <div>
                  <label className="block font-semibold text-[#5B6472] mb-1">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 bg-[#FAFAF7] border border-[#E7E5DE] rounded-lg text-[#14213D] focus:outline-none focus:border-[#14213D]"
                  >
                    <option value="Warehouse Admin">Warehouse Admin</option>
                    <option value="Logistics Manager">Logistics Manager</option>
                    <option value="Inventory Auditor">Inventory Auditor</option>
                    <option value="Floor Staff">Floor Staff</option>
                  </select>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 bg-[#14213D] hover:bg-[#1D2E52] disabled:opacity-50 text-white font-bold rounded-xl transition-colors cursor-pointer"
              >
                {isLoading ? 'Authenticating...' : authMode === 'signin' ? 'Sign In' : 'Create Account'}
              </button>
            </form>
          )}

          {/* Quick 1-Click Demo Profiles Tab */}
          {authMode === 'switch' && (
            <div className="space-y-2 pt-1">
              <div className="text-[11px] font-semibold text-[#5B6472] mb-2 flex items-center justify-between">
                <span>Instant 1-Click Switch:</span>
                <span className="font-mono text-[#E8A33D] font-bold">Role Selector</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {PRESET_DEMO_USERS?.map((demo) => (
                  <button
                    key={demo.email}
                    type="button"
                    onClick={() => handleDemoSignIn(demo.role, demo.name, demo.email, demo.initials)}
                    className="p-2.5 text-left bg-[#FAFAF7] hover:bg-[#FCF1DD] border border-[#E7E5DE] hover:border-[#E8A33D]/50 rounded-xl transition-all cursor-pointer group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] ${demo.badgeColor}`}>
                          {demo.initials}
                        </div>
                        <span className="text-[9.5px] font-mono text-[#8A93A3]">{demo.facility}</span>
                      </div>
                      <div className="font-bold text-[#14213D] group-hover:text-[#95661C]">{demo.name}</div>
                      <div className="text-[10px] text-[#5B6472]">{demo.role}</div>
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
