import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  AlertCircle,
  Truck,
  Wrench,
  Mail,
  MapPin,
  Phone,
  User as UserIcon,
  Building2,
  FileText
} from 'lucide-react';
import { submitPartnerApplicationServer } from '../../services/storage';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  targetRole?: 'recycler' | 'repair';
  onPartnerApprovedLaunch?: (role: 'recycler' | 'repair') => void;
  onOpenAdminChallenge?: () => void;
}

export const PartnerApplicationModal: React.FC<Props> = ({
  isOpen,
  onClose,
  targetRole = 'recycler'
}) => {
  const [requestedRole, setRequestedRole] = useState<'recycler' | 'repair'>(targetRole);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [address, setAddress] = useState('');
  const [details, setDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!fullName.trim() || !email.trim() || !phone.trim() || !organization.trim() || !address.trim()) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    setIsSubmitting(true);
    const res = await submitPartnerApplicationServer({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      requestedRole,
      organization: organization.trim(),
      address: address.trim(),
      details: details.trim()
    });
    setIsSubmitting(false);

    if (res.success && res.application) {
      setSubmittedId(res.application.id);
    } else {
      setErrorMessage(res.error || 'Could not submit application.');
    }
  };

  const handleResetAndClose = () => {
    setSubmittedId(null);
    setFullName('');
    setEmail('');
    setPhone('');
    setOrganization('');
    setAddress('');
    setDetails('');
    setErrorMessage('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start sm:items-center justify-center p-3 sm:p-4 bg-[#14532D]/40 backdrop-blur-sm animate-modal-in overflow-y-auto">
      <div className="relative w-full max-w-lg my-auto glass-panel p-5 sm:p-6 text-xs text-[#14532D] max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between pb-4 border-b border-[#D5E3D8]">
          <div>
            <span className="text-[11px] font-medium text-[#166534]">Partner Access Request</span>
            <h2 className="text-lg font-semibold text-[#14532D] mt-0.5">
              Request Recycler or Repairer Account
            </h2>
          </div>
          <button
            onClick={handleResetAndClose}
            className="p-1.5 text-[#5E7A68] hover:text-[#14532D] rounded-lg hover:bg-white/70 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submittedId ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#D1FAE5] flex items-center justify-center mx-auto text-[#166534]">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-[#14532D]">Application Submitted</h3>
              <p className="text-xs text-[#5E7A68] max-w-sm mx-auto leading-relaxed">
                Your application (<span className="font-mono font-semibold text-[#14532D]">{submittedId}</span>) is now <strong>PENDING</strong> administrator review. Once approved, you will receive a secure link to set your own password.
              </p>
            </div>
            <button
              onClick={handleResetAndClose}
              className="px-5 py-2.5 glass-btn-primary text-xs font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div>
              <label className="block text-[#14532D] font-medium mb-1.5">Requested Role</label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setRequestedRole('recycler')}
                  className={`p-3 rounded-xl border text-left flex items-center gap-2.5 cursor-pointer transition-all ${
                    requestedRole === 'recycler'
                      ? 'bg-[#D1FAE5]/60 border-[#166534] text-[#14532D] font-semibold'
                      : 'bg-white/70 border-[#D5E3D8] text-[#5E7A68]'
                  }`}
                >
                  <Truck className="w-4 h-4 text-[#166534]" />
                  <span>Recycler</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRequestedRole('repair')}
                  className={`p-3 rounded-xl border text-left flex items-center gap-2.5 cursor-pointer transition-all ${
                    requestedRole === 'repair'
                      ? 'bg-[#D1FAE5]/60 border-[#166534] text-[#14532D] font-semibold'
                      : 'bg-white/70 border-[#D5E3D8] text-[#5E7A68]'
                  }`}
                >
                  <Wrench className="w-4 h-4 text-[#166534]" />
                  <span>Repairer</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[#14532D] font-medium mb-1">Full Name *</label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#5E7A68]" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full name"
                    className="w-full pl-8 pr-3 py-2 glass-input text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#14532D] font-medium mb-1">Email *</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#5E7A68]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contact@organization.org"
                    className="w-full pl-8 pr-3 py-2 glass-input text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[#14532D] font-medium mb-1">Phone Number *</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#5E7A68]" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="w-full pl-8 pr-3 py-2 glass-input text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#14532D] font-medium mb-1">Organization / Business *</label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#5E7A68]" />
                  <input
                    type="text"
                    required
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="Facility or shop name"
                    className="w-full pl-8 pr-3 py-2 glass-input text-xs"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[#14532D] font-medium mb-1">Address *</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#5E7A68]" />
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street address and city"
                  className="w-full pl-8 pr-3 py-2 glass-input text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#14532D] font-medium mb-1">Relevant Details</label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 w-3.5 h-3.5 text-[#5E7A68]" />
                <textarea
                  rows={3}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Supported device categories, service capacity, or certifications..."
                  className="w-full pl-8 pr-3 py-2 glass-input text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 glass-btn-primary font-semibold cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? 'Submitting Application...' : 'Submit Account Request'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
