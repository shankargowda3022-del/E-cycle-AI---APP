import React, { useState } from 'react';
import {
  X,
  Lock,
  Terminal,
  KeyRound,
  Eye,
  EyeOff,
  AlertCircle
} from 'lucide-react';
import { loginAdminServer } from '../../services/storage';
import { User } from '../../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (adminUser: User) => void;
}

export const AdminChallengeModal: React.FC<Props> = ({ isOpen, onClose, onSuccess }) => {
  const [adminId, setAdminId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!adminId.trim() || !adminPassword.trim()) {
      setErrorMessage('Please enter both Administrator ID and Password.');
      return;
    }

    setIsVerifying(true);
    const res = await loginAdminServer(adminId, adminPassword);
    setIsVerifying(false);

    if (res.success && res.user) {
      onSuccess(res.user);
      onClose();
    } else {
      setErrorMessage(res.error || 'Access denied: invalid Administrator ID or Password.');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start sm:items-center justify-center p-3 sm:p-4 bg-[#14532D]/40 backdrop-blur-sm animate-modal-in overflow-y-auto">
      <div className="relative w-full max-w-md my-auto glass-panel p-5 sm:p-6 text-xs text-[#14532D] flex flex-col box-border min-w-0">
        <div className="flex items-start justify-between pb-4 border-b border-[#D5E3D8]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#D1FAE5]/70 border border-[#166534]/20 flex items-center justify-center text-[#14532D] shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-medium text-[#166534]">
                Private Governance
              </span>
              <h2 className="text-base font-semibold text-[#14532D] mt-0.5">
                Administrator Sign In
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-[#5E7A68] hover:text-[#14532D] rounded-lg hover:bg-white/70 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorMessage && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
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
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isVerifying}
            className="w-full py-2.5 px-4 glass-btn-primary font-semibold cursor-pointer disabled:opacity-60"
          >
            {isVerifying ? 'Verifying...' : 'Sign In as Admin'}
          </button>
        </form>
      </div>
    </div>
  );
};
