import React, { useState } from 'react';
import { KeyRound, Eye, EyeOff, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { completePartnerSetupServer } from '../../services/storage';
import { User } from '../../types';

interface Props {
  setupToken: string;
  onClose: () => void;
  onSuccess: (user: User) => void;
}

export const SetPasswordModal: React.FC<Props> = ({ setupToken, onClose, onSuccess }) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    const res = await completePartnerSetupServer(setupToken, password);
    setIsSubmitting(false);

    if (res.success && res.user) {
      onSuccess(res.user);
      onClose();
    } else {
      setErrorMsg(res.error || 'Could not activate account.');
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-[#14532D]/45 backdrop-blur-sm animate-modal-in">
      <div className="relative w-full max-w-md glass-panel p-6 text-xs text-[#14532D]">
        <div className="flex items-start justify-between pb-4 border-b border-[#D5E3D8]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#D1FAE5] flex items-center justify-center text-[#166534]">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-medium text-[#166534]">Approved Partner Onboarding</div>
              <h2 className="text-base font-semibold text-[#14532D]">Set Your Account Password</h2>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-[#5E7A68] hover:text-[#14532D] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block font-medium mb-1.5">New Password (min 8 characters)</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
                className="w-full px-3 py-2.5 glass-input text-xs pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5E7A68] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block font-medium mb-1.5">Confirm Password</label>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              className="w-full px-3 py-2.5 glass-input text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 px-4 glass-btn-primary font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isSubmitting ? 'Activating Account...' : 'Activate Partner Account'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
