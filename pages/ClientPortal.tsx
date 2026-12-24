import React, { useState } from 'react';
import {
  getFirebaseAuthErrorMessage,
  useAuth,
} from '../src/contexts/AuthContext';
import type { PortalCollection, UserProfile } from '../types';

type LoginMode = 'signin' | 'reset';

interface ModulePlaceholder {
  collection: PortalCollection;
  title: string;
  description: string;
  icon: string;
}

const ADMIN_MODULES: ModulePlaceholder[] = [
  {
    collection: 'clients',
    title: 'Clients Directory',
    description: 'Manage invited client accounts and company profiles.',
    icon: 'fa-building',
  },
  {
    collection: 'projects',
    title: 'Projects Overview',
    description: 'Track active client engagements and project status.',
    icon: 'fa-folder-open',
  },
  {
    collection: 'tasks',
    title: 'Task Queue',
    description: 'Assign, prioritize, and oversee deliverables across clients.',
    icon: 'fa-tasks',
  },
  {
    collection: 'documents',
    title: 'Documents',
    description: 'Organize shared deliverables, briefs, and files.',
    icon: 'fa-file-alt',
  },
  {
    collection: 'invoices',
    title: 'Invoices & Billing',
    description: 'Review client billing records and invoice status.',
    icon: 'fa-file-invoice-dollar',
  },
];

const getDisplayLabel = (profile: UserProfile | null, fallbackEmail?: string | null): string => {
  if (profile?.displayName) return profile.displayName;
  if (profile?.email) return profile.email;
  if (fallbackEmail) return fallbackEmail;
  return profile?.role === 'admin' ? 'Owner' : 'Client';
};

const PortalCardShell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-[80vh] flex items-center justify-center px-4 py-16 bg-black">
    <div className="glass p-10 rounded-[2.5rem] w-full max-w-md border border-white/10 shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-[#ab7e31]"></div>
      {children}
    </div>
  </div>
);

const BrandHeader: React.FC<{ subtitle: string }> = ({ subtitle }) => (
  <div className="text-center mb-8">
    <span className="text-2xl font-black logo-font text-white tracking-tighter uppercase">
      BLACK<span className="text-[#ab7e31]">STAR</span> VA
    </span>
    <p className="text-gray-500 text-xs mt-2 uppercase tracking-widest font-bold">
      {subtitle}
    </p>
  </div>
);

const StagePlaceholderBadge: React.FC<{ label?: string }> = ({
  label = 'Not Connected Yet',
}) => (
  <span className="inline-flex items-center px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-[#ab7e31]/15 text-[#ab7e31] border border-[#ab7e31]/30">
    {label}
  </span>
);

const AdminDashboard: React.FC<{
  profile: UserProfile;
  authEmail: string | null;
  onSignOut: () => Promise<void>;
  isSigningOut: boolean;
}> = ({ profile, authEmail, onSignOut, isSigningOut }) => {
  const displayLabel = getDisplayLabel(profile, authEmail);

  return (
    <div className="py-12 animate-fade-in pb-32 bg-black min-h-screen">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-[#ab7e31]/20 text-[#ab7e31] border border-[#ab7e31]/30">
                Owner / Admin
              </span>
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">
                Stage 1 Connected
              </span>
            </div>
            <h1 className="text-3xl font-black logo-font text-white">
              Welcome back, {displayLabel}
            </h1>
            <p className="text-gray-500 font-light mt-1">
              Black Star VA Owner Portal — live Firestore modules are pending Stage 2 approval.
            </p>
          </div>
          <div className="flex space-x-2">
            <button
              type="button"
              onClick={onSignOut}
              disabled={isSigningOut}
              className="bg-red-500/10 text-red-400 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-red-500/20 border border-red-500/20 transition-all disabled:opacity-50"
            >
              {isSigningOut ? 'Signing Out...' : 'Sign Out'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="glass p-8 rounded-3xl border border-white/5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <h3 className="text-xl font-black logo-font text-white flex items-center uppercase tracking-widest">
                  <i className="fas fa-shield-alt text-[#ab7e31] mr-3"></i>
                  Portal Modules
                </h3>
                <StagePlaceholderBadge label="Placeholder — Stage 2" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {ADMIN_MODULES.map((mod) => (
                  <div
                    key={mod.collection}
                    className="p-6 bg-white/5 rounded-2xl border border-white/5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 rounded-xl bg-[#ab7e31]/15 text-[#ab7e31] border border-[#ab7e31]/30 flex items-center justify-center">
                          <i className={`fas ${mod.icon} text-sm`}></i>
                        </div>
                        <span className="text-[9px] font-black uppercase tracking-widest text-gray-500">
                          {mod.collection}
                        </span>
                      </div>
                      <h4 className="text-white font-bold text-sm mb-1">{mod.title}</h4>
                      <p className="text-gray-500 text-xs font-light leading-relaxed">
                        {mod.description}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-white/5 text-[10px] font-black uppercase tracking-widest text-gray-600">
                      Live data not connected yet
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div className="glass p-8 rounded-3xl border border-[#ab7e31]/30 bg-[#ab7e31]/5 relative overflow-hidden">
              <div className="absolute -bottom-4 -right-4 opacity-5 transform rotate-12 pointer-events-none">
                <i className="fas fa-user-shield text-9xl text-white"></i>
              </div>
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-6 relative z-10">
                Verified Account
              </h3>
              <div className="space-y-4 text-xs relative z-10">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">
                    Email
                  </p>
                  <p className="text-white font-bold break-all">
                    {profile.email ?? authEmail ?? 'Unavailable'}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">
                    Role
                  </p>
                  <p className="text-[#ab7e31] font-black uppercase tracking-widest">
                    {profile.role}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">
                    Profile Document
                  </p>
                  <p className="text-gray-300 font-mono text-[11px] break-all">
                    users/{profile.uid}
                  </p>
                </div>
              </div>
            </div>

            <div className="glass p-8 rounded-3xl border border-white/5">
              <h3 className="text-xs font-black text-gray-500 uppercase tracking-[0.3em] mb-4">
                Stage 1 Status
              </h3>
              <ul className="space-y-3 text-xs text-gray-400 font-light">
                <li className="flex items-start gap-3">
                  <i className="fas fa-check text-[#ab7e31] mt-0.5"></i>
                  <span>Firebase Email/Password authentication active</span>
                </li>
                <li className="flex items-start gap-3">
                  <i className="fas fa-check text-[#ab7e31] mt-0.5"></i>
                  <span>Session persistence enabled across refreshes</span>
                </li>
                <li className="flex items-start gap-3">
                  <i className="fas fa-check text-[#ab7e31] mt-0.5"></i>
                  <span>Firestore profile lookup verified at users/&#123;uid&#125;</span>
                </li>
                <li className="flex items-start gap-3">
                  <i className="fas fa-clock text-gray-600 mt-0.5"></i>
                  <span>
                    Live client, project, task, document, and invoice data pending Stage 2
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ClientDashboard: React.FC<{
  profile: UserProfile;
  authEmail: string | null;
  onSignOut: () => Promise<void>;
  isSigningOut: boolean;
}> = ({ profile, authEmail, onSignOut, isSigningOut }) => {
  const displayLabel = getDisplayLabel(profile, authEmail);

  return (
    <div className="py-12 animate-fade-in pb-32 bg-black min-h-screen">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-white/10 text-white border border-white/15">
                Client Account
              </span>
              {profile.companyName && (
                <span className="text-[10px] font-black uppercase tracking-widest text-[#ab7e31]">
                  {profile.companyName}
                </span>
              )}
            </div>
            <h1 className="text-3xl font-black logo-font text-white">
              Welcome back, {displayLabel}
            </h1>
            <p className="text-gray-500 font-light mt-1">
              Your authenticated client portal is active. Live workspace data will be connected in Stage 2.
            </p>
          </div>
          <div className="flex space-x-2">
            <button
              type="button"
              onClick={onSignOut}
              disabled={isSigningOut}
              className="bg-red-500/10 text-red-400 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-red-500/20 border border-red-500/20 transition-all disabled:opacity-50"
            >
              {isSigningOut ? 'Signing Out...' : 'Sign Out'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="glass p-8 rounded-3xl border border-white/5">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
                <h3 className="text-xl font-black logo-font text-white flex items-center uppercase tracking-widest">
                  <i className="fas fa-tasks text-[#ab7e31] mr-3"></i> Active Tasks
                </h3>
                <StagePlaceholderBadge />
              </div>
              <div className="py-12 text-center border border-dashed border-white/10 rounded-2xl bg-white/[0.02] px-4">
                <i className="fas fa-inbox text-3xl text-gray-700 mb-3 block"></i>
                <p className="text-sm text-gray-400 font-medium">
                  Task records are not connected yet.
                </p>
                <p className="text-xs text-gray-600 mt-1 font-light">
                  Your live tasks from the <span className="text-gray-400">tasks</span> collection will appear here once Stage 2 is enabled.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="glass p-8 rounded-3xl border border-white/5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-black text-gray-500 uppercase tracking-[0.3em]">
                    Projects
                  </h3>
                  <StagePlaceholderBadge label="Stage 2" />
                </div>
                <p className="text-sm text-gray-400 font-light leading-relaxed">
                  Project milestones and utilization metrics are not yet connected to live data.
                </p>
              </div>

              <div className="glass p-8 rounded-3xl border border-white/5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-black text-gray-500 uppercase tracking-[0.3em]">
                    Documents
                  </h3>
                  <StagePlaceholderBadge label="Stage 2" />
                </div>
                <p className="text-sm text-gray-400 font-light leading-relaxed">
                  Shared client documents will appear here once the documents collection is connected.
                </p>
              </div>
            </div>

            <div className="glass p-8 rounded-3xl border border-white/5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <h3 className="text-xl font-black logo-font text-white uppercase tracking-widest flex items-center">
                  <i className="fas fa-star-half-stroke text-[#ab7e31] mr-3"></i>
                  Feedback
                </h3>
                <StagePlaceholderBadge />
              </div>
              <p className="text-gray-500 text-sm font-light">
                Feedback submission is disabled during Stage 1 authentication setup.
              </p>
            </div>
          </div>

          <div className="space-y-8">
            <div className="glass p-8 rounded-3xl border border-white/5">
              <h3 className="text-xs font-black text-gray-500 uppercase tracking-[0.3em] mb-6">
                Account Details
              </h3>
              <div className="space-y-4 text-xs">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">
                    Signed In As
                  </p>
                  <p className="text-white font-bold break-all">
                    {profile.email ?? authEmail ?? 'Unavailable'}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">
                    Portal Role
                  </p>
                  <p className="text-[#ab7e31] font-black uppercase tracking-widest">
                    {profile.role}
                  </p>
                </div>
              </div>
            </div>

            <div className="glass p-8 rounded-3xl border border-[#ab7e31]/30 bg-[#ab7e31]/5 relative overflow-hidden">
              <div className="absolute -bottom-4 -right-4 opacity-5 transform rotate-12 pointer-events-none">
                <i className="fas fa-file-invoice-dollar text-9xl text-white"></i>
              </div>
              <div className="flex items-center justify-between gap-2 mb-4 relative z-10">
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em]">
                  Invoices &amp; Billing
                </h3>
                <StagePlaceholderBadge label="Stage 2" />
              </div>
              <p className="text-sm text-gray-400 font-light leading-relaxed relative z-10">
                Billing details and invoices are not connected yet. No payment actions are active in Stage 1.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ClientPortal: React.FC = () => {
  const {
    user,
    profile,
    role,
    authStatus,
    accessDeniedReason,
    diagnostic,
    signIn,
    sendPasswordReset,
    logout,
    refreshProfile,
  } = useAuth();

  const [loginMode, setLoginMode] = useState<LoginMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setResetSuccess(null);

    if (!email.trim() || !password) {
      setFormError('Please enter both your email address and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await signIn(email, password);
      setPassword('');
    } catch (error) {
      setFormError(getFirebaseAuthErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setResetSuccess(null);

    if (!email.trim()) {
      setFormError('Please enter your email address to receive a reset link.');
      return;
    }

    setIsSubmitting(true);
    try {
      await sendPasswordReset(email);
      setResetSuccess(
        'If an account exists for that email address, a password reset link has been sent.'
      );
    } catch (error) {
      setFormError(getFirebaseAuthErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    setFormError(null);
    setResetSuccess(null);
    setIsSigningOut(true);
    try {
      await logout();
      setLoginMode('signin');
    } catch {
      setFormError('Unable to sign out right now. Please try again.');
    } finally {
      setIsSigningOut(false);
    }
  };

  const handleRetryVerification = async () => {
    setIsRetrying(true);
    try {
      await refreshProfile();
    } finally {
      setIsRetrying(false);
    }
  };

  const switchMode = (nextMode: LoginMode) => {
    setLoginMode(nextMode);
    setFormError(null);
    setResetSuccess(null);
  };

  if (authStatus === 'loading') {
    return (
      <PortalCardShell>
        <BrandHeader subtitle="Client Portal Access" />
        <div className="py-10 flex flex-col items-center text-center space-y-4">
          <div className="w-10 h-10 border-2 border-[#ab7e31] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
            Verifying Portal Session...
          </p>
        </div>
      </PortalCardShell>
    );
  }

  if (authStatus === 'access_denied') {
    return (
      <PortalCardShell>
        <BrandHeader subtitle="Access Denied" />
        <div className="text-center space-y-6">
          <div className="w-14 h-14 bg-red-500/10 border border-red-500/30 rounded-full flex items-center justify-center mx-auto">
            <i className="fas fa-lock text-red-400 text-xl"></i>
          </div>
          <div className="space-y-2">
            <h2 className="text-lg font-black logo-font text-white uppercase tracking-wider">
              Portal Access Denied
            </h2>
            <p className="text-sm text-gray-400 font-light leading-relaxed">
              {accessDeniedReason ??
                'Your account does not currently have permission to access this portal.'}
            </p>
          </div>
          {user?.email && (
            <div className="p-3 rounded-xl bg-black/60 border border-white/10 text-xs text-gray-400 break-all">
              Signed in as <span className="text-white font-semibold">{user.email}</span>
            </div>
          )}
          <div className="p-4 rounded-xl bg-black/60 border border-[#ab7e31]/25 text-left text-[11px] space-y-2">
            <p className="text-[9px] font-black uppercase tracking-widest text-[#ab7e31]">
              Snapshot Diagnostic (Temporary)
            </p>
            <div className="flex justify-between gap-3">
              <span className="text-gray-500 font-bold text-[10px]">
                snapshot.exists():
              </span>
              <span className="text-gray-200 font-mono">
                {diagnostic?.snapshotExists === null || diagnostic?.snapshotExists === undefined
                  ? 'N/A'
                  : String(diagnostic.snapshotExists)}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-gray-500 font-bold text-[10px]">
                snapshot.ref.path:
              </span>
              <span className="text-gray-200 font-mono break-all text-right">
                {diagnostic?.snapshotRefPath ?? 'N/A'}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-gray-500 font-bold text-[10px]">
                snapshot.metadata.fromCache:
              </span>
              <span className="text-gray-200 font-mono">
                {diagnostic?.fromCache === null || diagnostic?.fromCache === undefined
                  ? 'N/A'
                  : String(diagnostic.fromCache)}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-gray-500 font-bold text-[10px]">
                snapshot.data() exists:
              </span>
              <span className="text-gray-200 font-mono">
                {diagnostic?.hasData === null || diagnostic?.hasData === undefined
                  ? 'N/A'
                  : String(diagnostic.hasData)}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-gray-500 font-bold text-[10px]">
                typeof snapshot.data()?.role:
              </span>
              <span className="text-gray-200 font-mono">
                {diagnostic?.roleType ?? 'N/A'}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-gray-500 font-bold text-[10px]">
                snapshot.data()?.role === &apos;admin&apos;:
              </span>
              <span className="text-gray-200 font-mono">
                {diagnostic?.isRoleAdmin === null || diagnostic?.isRoleAdmin === undefined
                  ? 'N/A'
                  : String(diagnostic.isRoleAdmin)}
              </span>
            </div>
            {diagnostic?.errorCode && (
              <div className="flex justify-between gap-3 pt-2 border-t border-white/10">
                <span className="text-red-400 font-bold text-[10px]">
                  read error code:
                </span>
                <span className="text-red-300 font-mono">
                  {diagnostic.errorCode}
                </span>
              </div>
            )}
            {/* TEMPORARY DIAGNOSTIC — remove after resolving owner profile lookup issue. */}
            <div className="pt-3 mt-2 border-t border-[#ab7e31]/25 space-y-2">
              <p className="text-[9px] font-black uppercase tracking-widest text-[#ab7e31]">
                Users Collection Check (Temporary)
              </p>
              <div className="flex justify-between gap-3">
                <span className="text-gray-500 font-bold text-[10px]">
                  users query succeeded:
                </span>
                <span className="text-gray-200 font-mono">
                  {diagnostic?.collectionQuerySucceeded === null ||
                  diagnostic?.collectionQuerySucceeded === undefined
                    ? 'N/A'
                    : String(diagnostic.collectionQuerySucceeded)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-gray-500 font-bold text-[10px]">
                  documents returned:
                </span>
                <span className="text-gray-200 font-mono">
                  {diagnostic?.collectionDocCount === null ||
                  diagnostic?.collectionDocCount === undefined
                    ? 'N/A'
                    : String(diagnostic.collectionDocCount)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-gray-500 font-bold text-[10px]">
                  exact UID doc ID match:
                </span>
                <span className="text-gray-200 font-mono">
                  {diagnostic?.collectionExactUidMatch === null ||
                  diagnostic?.collectionExactUidMatch === undefined
                    ? 'N/A'
                    : String(diagnostic.collectionExactUidMatch)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-gray-500 font-bold text-[10px]">
                  matching doc role === &apos;admin&apos;:
                </span>
                <span className="text-gray-200 font-mono">
                  {diagnostic?.collectionMatchIsAdmin === null ||
                  diagnostic?.collectionMatchIsAdmin === undefined
                    ? 'N/A'
                    : String(diagnostic.collectionMatchIsAdmin)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-gray-500 font-bold text-[10px]">
                  same project &amp; db instance:
                </span>
                <span className="text-gray-200 font-mono">
                  {diagnostic?.sameFirestoreInstance === null ||
                  diagnostic?.sameFirestoreInstance === undefined
                    ? 'N/A'
                    : String(diagnostic.sameFirestoreInstance)}
                </span>
              </div>
              {diagnostic?.collectionErrorCode && (
                <div className="flex justify-between gap-3 pt-1">
                  <span className="text-red-400 font-bold text-[10px]">
                    query error code:
                  </span>
                  <span className="text-red-300 font-mono">
                    {diagnostic.collectionErrorCode}
                  </span>
                </div>
              )}
            </div>
            {/* TEMPORARY DIAGNOSTIC — remove after resolving owner profile lookup issue. */}
            <div className="pt-3 mt-2 border-t border-[#ab7e31]/25 space-y-2">
              <p className="text-[9px] font-black uppercase tracking-widest text-[#ab7e31]">
                Document ID Query Check (Temporary)
              </p>
              <div className="flex justify-between gap-3">
                <span className="text-gray-500 font-bold text-[10px]">
                  query succeeded:
                </span>
                <span className="text-gray-200 font-mono">
                  {diagnostic?.docIdQuerySucceeded === null ||
                  diagnostic?.docIdQuerySucceeded === undefined
                    ? 'N/A'
                    : String(diagnostic.docIdQuerySucceeded)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-gray-500 font-bold text-[10px]">
                  matching docs returned:
                </span>
                <span className="text-gray-200 font-mono">
                  {diagnostic?.docIdQueryDocCount === null ||
                  diagnostic?.docIdQueryDocCount === undefined
                    ? 'N/A'
                    : String(diagnostic.docIdQueryDocCount)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-gray-500 font-bold text-[10px]">
                  matching doc found:
                </span>
                <span className="text-gray-200 font-mono">
                  {diagnostic?.docIdQueryMatchFound === null ||
                  diagnostic?.docIdQueryMatchFound === undefined
                    ? 'N/A'
                    : String(diagnostic.docIdQueryMatchFound)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-gray-500 font-bold text-[10px]">
                  matching doc role === &apos;admin&apos;:
                </span>
                <span className="text-gray-200 font-mono">
                  {diagnostic?.docIdQueryMatchIsAdmin === null ||
                  diagnostic?.docIdQueryMatchIsAdmin === undefined
                    ? 'N/A'
                    : String(diagnostic.docIdQueryMatchIsAdmin)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-gray-500 font-bold text-[10px]">
                  error code:
                </span>
                <span
                  className={`font-mono ${
                    diagnostic?.docIdQueryErrorCode
                      ? 'text-red-300'
                      : 'text-gray-200'
                  }`}
                >
                  {diagnostic?.docIdQueryErrorCode ?? 'none'}
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={handleRetryVerification}
              disabled={isRetrying}
              className="w-full py-3.5 glass text-white font-black uppercase tracking-widest text-xs rounded-xl border border-white/10 hover:bg-white/5 transition-all disabled:opacity-50"
            >
              {isRetrying ? 'Checking...' : 'Retry Profile Check'}
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={isSigningOut}
              className="w-full py-3.5 bg-red-500/10 text-red-400 border border-red-500/20 font-black uppercase tracking-widest text-xs rounded-xl hover:bg-red-500/20 transition-all disabled:opacity-50"
            >
              {isSigningOut ? 'Signing Out...' : 'Sign Out'}
            </button>
          </div>
        </div>
      </PortalCardShell>
    );
  }

  if (authStatus === 'authenticated' && profile) {
    if (role === 'admin') {
      return (
        <AdminDashboard
          profile={profile}
          authEmail={user?.email ?? null}
          onSignOut={handleSignOut}
          isSigningOut={isSigningOut}
        />
      );
    }

    if (role === 'client') {
      return (
        <ClientDashboard
          profile={profile}
          authEmail={user?.email ?? null}
          onSignOut={handleSignOut}
          isSigningOut={isSigningOut}
        />
      );
    }
  }

  return (
    <PortalCardShell>
      <BrandHeader
        subtitle={
          loginMode === 'signin' ? 'Client Portal Access' : 'Reset Password'
        }
      />

      {formError && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs leading-relaxed flex items-start gap-3"
        >
          <i className="fas fa-exclamation-circle text-red-400 mt-0.5 shrink-0"></i>
          <span>{formError}</span>
        </div>
      )}

      {resetSuccess && (
        <div
          role="status"
          className="mb-6 p-4 rounded-xl bg-[#ab7e31]/10 border border-[#ab7e31]/30 text-[#e8c67e] text-xs leading-relaxed flex items-start gap-3"
        >
          <i className="fas fa-check-circle text-[#ab7e31] mt-0.5 shrink-0"></i>
          <span>{resetSuccess}</span>
        </div>
      )}

      {loginMode === 'signin' ? (
        <form onSubmit={handleSignInSubmit} className="space-y-6" noValidate>
          <div>
            <label
              htmlFor="portal-email"
              className="block text-gray-400 text-xs font-bold uppercase tracking-widest mb-2"
            >
              Email Address
            </label>
            <input
              id="portal-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              required
              disabled={isSubmitting}
              className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-gray-700 focus:outline-none focus:border-[#ab7e31]/50 disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="portal-password"
              className="block text-gray-400 text-xs font-bold uppercase tracking-widest mb-2"
            >
              Password
            </label>
            <input
              id="portal-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              disabled={isSubmitting}
              className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-gray-700 focus:outline-none focus:border-[#ab7e31]/50 disabled:opacity-60"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-white text-black font-black uppercase tracking-widest py-4 rounded-xl hover:bg-[#ab7e31] transition-all shadow-lg disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-3"
          >
            {isSubmitting && (
              <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
            )}
            <span>{isSubmitting ? 'Signing In...' : 'Sign In'}</span>
          </button>

          <div className="text-center space-y-3">
            <button
              type="button"
              onClick={() => switchMode('reset')}
              className="text-xs text-gray-500 hover:text-[#ab7e31] underline transition-colors"
            >
              Forgot Password?
            </button>
            <p className="text-[11px] text-gray-600 font-light">
              Invitation-only portal. Contact Black Star VA if you need access.
            </p>
          </div>
        </form>
      ) : (
        <form
          onSubmit={handlePasswordResetSubmit}
          className="space-y-6"
          noValidate
        >
          <p className="text-xs text-gray-400 font-light leading-relaxed text-center">
            Enter your account email address and we&apos;ll send you a secure
            password reset link.
          </p>

          <div>
            <label
              htmlFor="reset-email"
              className="block text-gray-400 text-xs font-bold uppercase tracking-widest mb-2"
            >
              Email Address
            </label>
            <input
              id="reset-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              required
              disabled={isSubmitting}
              className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-gray-700 focus:outline-none focus:border-[#ab7e31]/50 disabled:opacity-60"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-[#ab7e31] text-black font-black uppercase tracking-widest py-4 rounded-xl hover:bg-white transition-all shadow-lg disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-3"
          >
            {isSubmitting && (
              <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
            )}
            <span>
              {isSubmitting ? 'Sending Link...' : 'Send Reset Link'}
            </span>
          </button>

          <div className="text-center">
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className="text-xs text-gray-500 hover:text-[#ab7e31] underline transition-colors"
            >
              Back to Sign In
            </button>
          </div>
        </form>
      )}
    </PortalCardShell>
  );
};

export default ClientPortal;
