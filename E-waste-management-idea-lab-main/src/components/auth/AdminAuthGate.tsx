import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Terminal,
  LogOut
} from 'lucide-react';
import { loginAdminServer } from '../../services/storage';

interface Props {
  onUnlockSuccess: () => void;
  onCancel: () => void;
}

export const AdminAuthGate: React.FC<Props> = ({ onUnlockSuccess, onCancel }) => {
  const [adminId, setAdminId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!adminId.trim() || !adminPassword.trim()) {
      setErrorMessage('Please enter both your Administrator ID and password.');
      return;
    }

    setIsVerifying(true);
    const res = await loginAdminServer(adminId, adminPassword);
    setIsVerifying(false);

    if (res.success) {
      setSuccessMessage('Administrator session verified.');
      setTimeout(() => onUnlockSuccess(), 350);
    } else {
      setErrorMessage(res.error || 'Access denied: invalid Administrator ID or password.');
    }
  };

  return (
    <div className="max-w-md mx-auto my-8 p-6 sm:p-8 glass-panel text-xs text-[#14532D]">
      <div className="text-center space-y-3 pb-6 border-b border-[#D5E3D8]">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-[#166534] flex items-center justify-center text-white shadow-sm">
          <Lock className="w-6 h-6" />
        </div>

        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#166534]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
            <span>Private Administrator Access</span>
          </div>
          <h2 className="text-xl font-semibold tracking-tight text-[#14532D]">
            Administrator Sign In
          </h2>
          <p className="text-[#5E7A68] text-xs max-w-sm mx-auto leading-relaxed">
            Enter your server-configured administrator ID and password to access governance controls.
          </p>
        </div>
      </div>

      {errorMessage && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-800 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1 leading-relaxed">{errorMessage}</div>
        </div>
      )}

      {successMessage && (
        <div className="mt-4 p-3 bg-[#D1FAE5]/45 border border-[#166534]/35 rounded-xl text-[#14532D] flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" />
          <div className="flex-1 leading-relaxed">{successMessage}</div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block text-[#14532D] font-medium mb-1.5">
            Administrator ID <span className="text-red-600">*</span>
          </label>
          <div className="relative">
            <Terminal className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5E7A68]" />
            <input
              type="text"
              required
              value={adminId}
              onChange={(e) => setAdminId(e.target.value)}
              placeholder="admin@ecycle-ai.org"
              className="w-full pl-9 pr-3 py-2.5 glass-input text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-[#14532D] font-medium mb-1.5">
            Password <span className="text-red-600">*</span>
          </label>
          <div className="relative">
            <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5E7A68]" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              placeholder="Enter administrator password"
              className="w-full pl-9 pr-10 py-2.5 glass-input text-xs"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5E7A68] hover:text-[#14532D] cursor-pointer"
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="pt-2 flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 glass-btn-secondary font-medium flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>

          <button
            type="submit"
            disabled={isVerifying}
            className="flex-1 py-2.5 px-4 glass-btn-primary font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <span>{isVerifying ? 'Verifying...' : 'Sign In as Admin'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
