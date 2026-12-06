import React from 'react';
import { Home, MapPin, Plus, Search, LayoutDashboard, LogIn } from 'lucide-react';
import { User } from '../../types';

interface Props {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenPickupModal: () => void;
  onOpenAuthModal: () => void;
  currentUser: User;
}

export const MobileBottomNav: React.FC<Props> = ({
  activeTab,
  setActiveTab,
  onOpenPickupModal,
  onOpenAuthModal,
  currentUser
}) => {
  const isLoggedIn =
    currentUser.role !== 'citizen' || Boolean(currentUser.isAuthenticatedCitizen);

  const navigate = (tab: string) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="lg:hidden fixed bottom-3 left-3 right-3 z-40 glass-panel px-2 py-1.5 flex items-center justify-around shadow-[0_14px_38px_-8px_rgba(22,101,52,0.28)]"
    >
      <button
        onClick={() => navigate('home')}
        className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-xl text-[11px] font-medium transition-all cursor-pointer ${
          activeTab === 'home'
            ? 'text-[#166534] bg-[#D1FAE5]/80 font-semibold'
            : 'text-[#3A5A46] hover:text-[#166534]'
        }`}
      >
        <Home className="w-4 h-4" />
        <span>Home</span>
      </button>

      <button
        onClick={() => navigate('centres')}
        className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-xl text-[11px] font-medium transition-all cursor-pointer ${
          activeTab === 'centres'
            ? 'text-[#166534] bg-[#D1FAE5]/80 font-semibold'
            : 'text-[#3A5A46] hover:text-[#166534]'
        }`}
      >
        <MapPin className="w-4 h-4" />
        <span>Centres</span>
      </button>

      <button
        onClick={onOpenPickupModal}
        aria-label="Schedule Pickup"
        className="flex items-center justify-center w-11 h-11 rounded-2xl glass-btn-primary -mt-4 shrink-0 cursor-pointer"
      >
        <Plus className="w-5 h-5" />
      </button>

      <button
        onClick={() => navigate('track')}
        className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-xl text-[11px] font-medium transition-all cursor-pointer ${
          activeTab === 'track'
            ? 'text-[#166534] bg-[#D1FAE5]/80 font-semibold'
            : 'text-[#3A5A46] hover:text-[#166534]'
        }`}
      >
        <Search className="w-4 h-4" />
        <span>Track</span>
      </button>

      {isLoggedIn ? (
        <button
          onClick={() => navigate('dashboard')}
          className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-xl text-[11px] font-medium transition-all cursor-pointer ${
            activeTab === 'dashboard'
              ? 'text-[#166534] bg-[#D1FAE5]/80 font-semibold'
              : 'text-[#3A5A46] hover:text-[#166534]'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Portal</span>
        </button>
      ) : (
        <button
          onClick={onOpenAuthModal}
          className="flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-xl text-[11px] font-medium text-[#3A5A46] hover:text-[#166534] transition-all cursor-pointer"
        >
          <LogIn className="w-4 h-4" />
          <span>Sign In</span>
        </button>
      )}
    </nav>
  );
};
