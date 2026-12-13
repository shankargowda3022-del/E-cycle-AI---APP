import React, { useState } from 'react';
import {
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  AlertCircle,
  Truck,
  Wrench,
  X,
  Mail,
  ArrowRight
} from 'lucide-react';
import { loginPartnerServer } from '../../services/storage';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  targetRole: 'recycler' | 'repair';
  onSuccess: () => void;
  onRequestPartnerApply: () => void;
}

export const PartnerChallengeModal: React.FC<Props> = ({
  isOpen,
  onClose,
  targetRole,
  onSuccess,
  onRequestPartnerApply
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  if (!isOpen) return null;

  const isRecycler = targetRole === 'recycler';
  const roleTitle = isRecycler ? 'Recycler Portal' : 'Repairer Portal';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim() || !password.trim()) {
      setErrorMessage('Please enter your Shop Login ID (or email) and password.');
      return;
    }

    setIsVerifying(true);
    const res = await loginPartnerServer(targetRole, email, password);
    setIsVerifying(false);

    if (res.success) {
      onSuccess();
      onClose();
    } else {
      setErrorMessage(
        res.error || 'Access denied. Partner accounts require administrator approval before login.'
      );
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start sm:items-center justify-center p-3 sm:p-4 bg-[#14532D]/40 backdrop-blur-sm animate-modal-in overflow-y-auto">
      <div className="relative w-full max-w-md my-auto glass-panel p-5 sm:p-6 text-xs text-[#14532D] flex flex-col box-border min-w-0">
        <div className="flex items-start justify-between pb-4 border-b border-[#D5E3D8]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#D1FAE5]/70 border border-[#166534]/20 flex items-center justify-center text-[#166534] shrink-0">
              {isRecycler ? <Truck className="w-5 h-5" /> : <Wrench className="w-5 h-5" />}
            </div>
            <div>
              <span className="text-[11px] font-medium text-[#166534]">
                Approved Partner Access
              </span>
              <h2 className="text-base font-semibold text-[#14532D] mt-0.5">
                {roleTitle} Sign In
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
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-[#14532D] font-medium mb-1.5">
              Shop Login ID or Email <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5E7A68]" />
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isRecycler ? 'REC-2026-XXXX or partner@organization.org' : 'REP-2026-XXXX or workshop@organization.org'}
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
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
            className="w-full py-2.5 px-4 glass-btn-primary font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{isVerifying ? 'Signing in...' : `Sign In to ${roleTitle}`}</span>
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-[#D5E3D8] flex items-center justify-between text-xs">
          <span className="text-[#5E7A68]">New partner organization?</span>
          <button
            type="button"
            onClick={onRequestPartnerApply}
            className="font-semibold text-[#166534] hover:text-[#10B981] inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Request Account Access</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
