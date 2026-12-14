import React, { useState, useEffect, useRef } from 'react';
import { User, UserRole, UserNotification } from '../../types';
import {
  switchUserRole,
  isAdminAuthenticated,
  isPartnerSessionActive,
  getUserNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  logoutCitizen
} from '../../services/storage';
import {
  Menu,
  X,
  Recycle,
  ShieldCheck,
  Award,
  ChevronDown,
  Check,
  Database,
  Lock,
  Bell,
  CheckCircle2,
  UserCheck,
  LogIn,
  LogOut
} from 'lucide-react';
import { AdminChallengeModal } from '../auth/AdminChallengeModal';
import { PartnerChallengeModal } from '../auth/PartnerChallengeModal';
import { PartnerApplicationModal } from '../partner/PartnerApplicationModal';

interface Props {
  currentUser: User;
  onOpenPickupModal: () => void;
  onOpenAuthModal: () => void;
  onOpenSupabaseModal?: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<Props> = ({
  currentUser,
  onOpenPickupModal,
  onOpenAuthModal,
  onOpenSupabaseModal,
  activeTab,
  setActiveTab
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [moreNavOpen, setMoreNavOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [adminChallengeModalOpen, setAdminChallengeModalOpen] = useState(false);
  const [partnerChallengeOpen, setPartnerChallengeOpen] = useState(false);
  const [partnerModalOpen, setPartnerModalOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [targetPartnerRole, setTargetPartnerRole] = useState<'recycler' | 'repair'>('recycler');

  const headerRef = useRef<HTMLElement>(null);

  const [notifications, setNotifications] = useState<UserNotification[]>(() => getUserNotifications(currentUser.id));
  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const refresh = () => setNotifications(getUserNotifications(currentUser.id));
    refresh();
    window.addEventListener('ecycle_state_updated', refresh);
    const interval = setInterval(refresh, 3000);
    return () => {
      window.removeEventListener('ecycle_state_updated', refresh);
      clearInterval(interval);
    };
  }, [currentUser.id]);

  useEffect(() => {
    const closeAll = () => {
      setRoleDropdownOpen(false);
      setMoreNavOpen(false);
      setNotifDropdownOpen(false);
      setUserMenuOpen(false);
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        closeAll();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAll();
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const isLoggedIn =
    currentUser.role !== 'citizen' || Boolean(currentUser.isAuthenticatedCitizen);

  const roles: { role: UserRole; label: string; desc: string }[] = [
    { role: 'citizen', label: 'Citizen View', desc: 'Personal Pickup & Tracking' },
    { role: 'recycler', label: 'Recycler View', desc: 'Partner Clearance Required' },
    { role: 'repair', label: 'Repair Technician', desc: 'Diagnostics Lab Clearance' },
    { role: 'admin', label: 'Admin View (Secured)', desc: 'Operations Director' }
  ];

  const handleRoleSelect = (roleKey: UserRole) => {
    if (roleKey === 'admin') {
      if (!isAdminAuthenticated()) {
        setRoleDropdownOpen(false);
        setAdminChallengeModalOpen(true);
        return;
      }
      switchUserRole('admin');
      setActiveTab('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setRoleDropdownOpen(false);
      return;
    }
    if (roleKey === 'recycler' || roleKey === 'repair') {
      if (!isPartnerSessionActive(roleKey)) {
        setTargetPartnerRole(roleKey);
        setRoleDropdownOpen(false);
        setPartnerChallengeOpen(true);
        return;
      }
      switchUserRole(roleKey);
      setActiveTab('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setRoleDropdownOpen(false);
      return;
    }
    switchUserRole('citizen');
    setActiveTab('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setRoleDropdownOpen(false);
  };

  const primaryLinks = [
    { id: 'home', label: 'Overview' },
    { id: 'centres', label: 'Centres' },
    { id: 'track', label: 'Track' },
    { id: 'marketplace', label: 'Marketplace' },
    { id: 'rewards', label: 'Rewards' },
    { id: 'dashboard', label: 'Dashboard' }
  ];

  const closeMenus = () => {
    setMoreNavOpen(false);
    setRoleDropdownOpen(false);
    setNotifDropdownOpen(false);
    setUserMenuOpen(false);
  };

  return (
    <>
      <header
        ref={headerRef}
        className="sticky top-0 z-40 w-full px-3 sm:px-6 pt-2.5 sm:pt-3 pointer-events-none"
      >
        <div className="pointer-events-auto max-w-7xl mx-auto apple-glass-nav rounded-2xl flex items-center justify-between gap-2 sm:gap-4 px-3 sm:px-5 h-15">
          {/* Zone 1: Brand Mark */}
          <button
            onClick={() => {
              closeMenus();
              setActiveTab('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 group focus:outline-none cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#166534] to-[#10B981] flex items-center justify-center text-white shadow-[0_6px_16px_-4px_rgba(22,101,52,0.45)] group-hover:scale-105 transition-transform">
              <Recycle className="w-4.5 h-4.5" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[15px] font-semibold tracking-tight text-[#14532D]">E-Cycle</span>
              <span className="text-[11px] font-mono font-semibold text-[#166534] uppercase tracking-wider">AI</span>
            </div>
          </button>

          {/* Zone 2: Frosted Pill Navigation */}
          <nav className="hidden lg:flex items-center gap-1 p-1 rounded-xl bg-white/45 border border-white/70 backdrop-blur-md" aria-label="Primary">
            {primaryLinks.map((link) => {
              const isActive = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => {
                    closeMenus();
                    setActiveTab(link.id);
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-[13px] whitespace-nowrap transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'text-white font-semibold bg-gradient-to-r from-[#10B981] to-[#166534] shadow-[0_4px_12px_-3px_rgba(16,185,129,0.45),inset_0_1px_0_rgba(255,255,255,0.4)]'
                      : 'text-[#3A5A46] font-medium hover:text-[#14532D] hover:bg-white/75'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}

            {/* More Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  const next = !moreNavOpen;
                  closeMenus();
                  setMoreNavOpen(next);
                }}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-[13px] transition-all cursor-pointer ${
                  activeTab === 'assistant' || activeTab === 'privacy' || activeTab === 'analytics' || activeTab === 'login'
                    ? 'text-[#166534] font-semibold bg-[#D1FAE5]/80'
                    : 'text-[#3A5A46] font-medium hover:text-[#166534] hover:bg-white/80'
                }`}
              >
                <span>More</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${moreNavOpen ? 'rotate-180' : ''}`} />
              </button>

              {moreNavOpen && (
                <div className="absolute left-0 mt-2.5 w-56 glass-panel p-1.5 z-50 text-[13px]">
                  <button
                    onClick={() => { setActiveTab('assistant'); setMoreNavOpen(false); }}
                    className={`w-full px-3.5 py-2 rounded-xl text-left hover:bg-[#D1FAE5]/60 flex items-center justify-between cursor-pointer transition-colors ${activeTab === 'assistant' ? 'text-[#166534] font-semibold bg-[#D1FAE5]/40' : 'text-[#14532D]'}`}
                  >
                    <span>EcoAI Diagnostics</span>
                  </button>
                  <button
                    onClick={() => { setActiveTab('analytics'); setMoreNavOpen(false); }}
                    className={`w-full px-3.5 py-2 rounded-xl text-left hover:bg-[#D1FAE5]/60 flex items-center justify-between cursor-pointer transition-colors ${activeTab === 'analytics' ? 'text-[#166534] font-semibold bg-[#D1FAE5]/40' : 'text-[#14532D]'}`}
                  >
                    <span>Impact Analytics</span>
                  </button>
                  <button
                    onClick={() => { setActiveTab('privacy'); setMoreNavOpen(false); }}
                    className={`w-full px-3.5 py-2 rounded-xl text-left hover:bg-[#D1FAE5]/60 flex items-center justify-between cursor-pointer transition-colors ${activeTab === 'privacy' ? 'text-[#166534] font-semibold bg-[#D1FAE5]/40' : 'text-[#14532D]'}`}
                  >
                    <span>Data Privacy Hub</span>
                  </button>
                  <div className="my-1 border-t border-[#D5E3D8]/70" />
                  <button
                    onClick={() => { setActiveTab('login'); setMoreNavOpen(false); }}
                    className={`w-full px-3.5 py-2 rounded-xl text-left hover:bg-[#D1FAE5]/60 flex items-center justify-between cursor-pointer transition-colors ${activeTab === 'login' ? 'text-[#166534] font-semibold' : 'text-[#10B981] font-medium'}`}
                  >
                    <span>Citizen Sign In</span>
                  </button>
                </div>
              )}
            </div>
          </nav>

          {/* Zone 3: Actions Cluster */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 min-w-0">
            {/* Citizen Account Status / Sign In */}
            {currentUser.role === 'citizen' ? (
              currentUser.isAuthenticatedCitizen ? (
                <div className="relative">
                  <button
                    onClick={() => {
                      const next = !userMenuOpen;
                      closeMenus();
                      setUserMenuOpen(next);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 glass-btn-secondary text-xs font-medium whitespace-nowrap cursor-pointer"
                    title={`Signed in as ${currentUser.name}`}
                  >
                    <UserCheck className="w-3.5 h-3.5 text-[#166534]" />
                    <span className="max-w-[90px] sm:max-w-[120px] truncate">{currentUser.name}</span>
                    <ChevronDown className="w-3 h-3 text-[#5E7A68]" />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2.5 w-56 glass-panel p-3.5 z-50 text-xs space-y-2">
                      <div className="pb-2 border-b border-[#D5E3D8]/70">
                        <div className="font-semibold text-[#14532D] truncate">{currentUser.name}</div>
                        <div className="text-[11px] text-[#5E7A68] truncate">{currentUser.email}</div>
                        <div className="mt-1 text-[11px] font-mono text-[#166534] font-semibold tabular-nums">
                          {currentUser.ecoPoints} Eco-Points
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setUserMenuOpen(false);
                          setActiveTab('profile');
                        }}
                        className="w-full text-left py-1 text-[#166534] font-medium hover:text-[#10B981] cursor-pointer flex items-center justify-between"
                      >
                        <span>Profile &amp; Wallet</span>
                        <span className="text-[10px] font-mono text-[#5E7A68] tabular-nums">{currentUser.ecoPoints} PTS</span>
                      </button>
                      <button
                        onClick={() => {
                          setUserMenuOpen(false);
                          setActiveTab('dashboard');
                        }}
                        className="w-full text-left py-1 text-[#3A5A46] hover:text-[#166534] cursor-pointer"
                      >
                        Recycle Dashboard
                      </button>
                      <button
                        onClick={() => {
                          setUserMenuOpen(false);
                          logoutCitizen();
                          setActiveTab('login');
                        }}
                        className="w-full text-left py-1 text-[#E11D48] hover:text-[#BE123C] font-medium cursor-pointer border-t border-[#D5E3D8]/70 pt-2 flex items-center gap-1.5"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Log Out</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={onOpenAuthModal}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 glass-btn-secondary text-xs font-medium cursor-pointer whitespace-nowrap"
                  title="Citizen Login or Register"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#166534]" />
                  <span>Sign In</span>
                </button>
              )
            ) : null}

            {/* Portal Switcher (Desktop/Tablet) */}
            <div className="relative hidden sm:block">
              <button
                onClick={() => {
                  const next = !roleDropdownOpen;
                  closeMenus();
                  setRoleDropdownOpen(next);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 glass-btn-secondary text-xs font-medium whitespace-nowrap cursor-pointer"
                title="Portal clearance & views"
              >
                <span className="hidden xl:inline text-[#5E7A68]">Portal:</span>
                <span className="text-[#166534] font-semibold capitalize">{currentUser.role}</span>
                <ChevronDown className="w-3 h-3 text-[#5E7A68]" />
              </button>

              {roleDropdownOpen && (
                <div className="absolute right-0 mt-2.5 w-64 max-w-[calc(100vw-2rem)] glass-panel py-2 z-50 text-xs">
                  <div className="px-3.5 py-1.5 border-b border-[#D5E3D8]/70 text-[10px] uppercase tracking-wider font-mono text-[#5E7A68]">
                    Switch Portal View
                  </div>
                  {roles.map(r => (
                    <button
                      key={r.role}
                      onClick={() => handleRoleSelect(r.role)}
                      className="w-full px-3.5 py-2 text-left hover:bg-[#D1FAE5]/50 flex items-start justify-between gap-2 transition-colors cursor-pointer"
                    >
                      <div>
                        <div className="font-medium text-[#14532D] flex items-center gap-1.5">
                          <span>{r.label}</span>
                          {r.role === 'admin' && <Lock className="w-3 h-3 text-[#10B981]" />}
                        </div>
                        <div className="text-[11px] text-[#5E7A68] truncate">{r.desc}</div>
                      </div>
                      {currentUser.role === r.role && (
                        <Check className="w-3.5 h-3.5 text-[#166534] mt-0.5 shrink-0" />
                      )}
                    </button>
                  ))}
                  <div className="pt-2 mt-1 border-t border-[#D5E3D8]/70 px-3.5">
                    <button
                      onClick={() => {
                        setRoleDropdownOpen(false);
                        setActiveTab('login');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="w-full text-left py-1 text-[11px] text-[#166534] font-medium hover:underline flex items-center justify-between cursor-pointer"
                    >
                      <span>Citizen Sign In &amp; Register</span>
                      <span>→</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Real-time Notifications Bell (Authenticated Users Only) */}
            {isLoggedIn && (
              <div className="relative">
                <button
                  onClick={() => {
                    const next = !notifDropdownOpen;
                    closeMenus();
                    setNotifDropdownOpen(next);
                  }}
                  className="relative p-2 glass-btn-secondary text-[#3A5A46] hover:text-[#166534] cursor-pointer"
                  title="Live Updates"
                  aria-label="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 bg-gradient-to-r from-[#166534] to-[#10B981] text-white font-semibold font-mono text-[9px] rounded-full flex items-center justify-center tabular-nums shadow-sm">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifDropdownOpen && (
                  <div className="absolute right-0 mt-2.5 w-80 sm:w-96 max-w-[calc(100vw-2rem)] glass-panel p-3.5 z-50 text-xs">
                    <div className="flex items-center justify-between pb-2.5 border-b border-[#D5E3D8]/70">
                      <div className="flex items-center gap-2 font-semibold text-[#14532D]">
                        <span>Custody Updates</span>
                        {unreadCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-[#D1FAE5] text-[#166534] font-medium">
                            {unreadCount} new
                          </span>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <button
                          onClick={() => markAllNotificationsAsRead(currentUser.id)}
                          className="text-[11px] text-[#166534] hover:underline font-medium cursor-pointer"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="divide-y divide-[#D5E3D8]/50 max-h-72 overflow-y-auto mt-1">
                      {notifications.length > 0 ? (
                        notifications.slice(0, 6).map(n => (
                          <div
                            key={n.id}
                            onClick={() => {
                              markNotificationAsRead(n.id);
                              setNotifications(getUserNotifications(currentUser.id));
                              if (n.requestId) {
                                setNotifDropdownOpen(false);
                                setActiveTab('track');
                              }
                            }}
                            className={`py-2.5 px-2 rounded-xl flex items-start gap-2.5 transition-colors cursor-pointer hover:bg-[#D1FAE5]/40 ${
                              !n.read ? 'bg-[#D1FAE5]/30' : ''
                            }`}
                          >
                            <div className="p-1.5 rounded-lg bg-[#D1FAE5] text-[#166534] shrink-0 mt-0.5">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-medium text-[#14532D] text-xs truncate">{n.title}</span>
                                {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] shrink-0" />}
                              </div>
                              <div className="text-[#3A5A46] text-[11px] mt-0.5 line-clamp-2">{n.message}</div>
                              <div className="flex items-center justify-between mt-1 text-[10px] font-mono">
                                <span className="text-[#5E7A68] tabular-nums">{n.timestamp}</span>
                                {n.requestId && (
                                  <span className="text-[#166534] font-medium hover:underline">Track →</span>
                                )}
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="py-6 text-center text-xs text-[#5E7A68]">
                          No recent notifications
                        </div>
                      )}
                    </div>

                    <div className="pt-2.5 mt-1 border-t border-[#D5E3D8]/70 flex justify-between text-[11px]">
                      <button
                        onClick={() => {
                          setNotifDropdownOpen(false);
                          setActiveTab('dashboard');
                        }}
                        className="text-[#166534] font-medium hover:underline cursor-pointer"
                      >
                        View all in Dashboard →
                      </button>
                      <button
                        onClick={() => setNotifDropdownOpen(false)}
                        className="text-[#5E7A68] hover:text-[#14532D] cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Supabase Cloud Connection Button (Admin Only) */}
            {onOpenSupabaseModal && currentUser.role === 'admin' && isAdminAuthenticated() && (
              <button
                onClick={onOpenSupabaseModal}
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 glass-btn-secondary text-xs font-mono text-[#166534] whitespace-nowrap cursor-pointer"
                title="Supabase Database Status & Setup (Admin Clearance Only)"
              >
                <Database className="w-3.5 h-3.5 text-[#10B981]" />
                <span className="hidden xl:inline">Cloud DB</span>
              </button>
            )}

            {/* Eco-Points Compact Readout (Authenticated Users Only) */}
            {isLoggedIn && (
              <button
                onClick={() => setActiveTab('rewards')}
                className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-[#D1FAE5]/70 hover:bg-[#D5E3D8]/80 border border-[#A7C4A0] rounded-xl text-xs font-medium text-[#14532D] transition-colors whitespace-nowrap cursor-pointer"
                title="View Eco-Rewards"
              >
                <Award className="w-3.5 h-3.5 text-[#10B981]" />
                <span className="tabular-nums font-mono font-semibold">{currentUser.ecoPoints}</span>
                <span className="text-[10px] text-[#5E7A68]">pts</span>
              </button>
            )}

            {/* Primary Action Button */}
            <button
              onClick={onOpenPickupModal}
              className="px-3 sm:px-4 py-2 text-xs font-semibold glass-btn-primary whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer"
            >
              <span className="hidden sm:inline">Recycle Device</span>
              <span className="sm:hidden">Recycle</span>
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-[#14532D] hover:text-[#166534] lg:hidden rounded-xl hover:bg-[#D1FAE5]/60 focus:outline-none cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="pointer-events-auto lg:hidden mt-2 max-w-7xl mx-auto apple-glass-nav rounded-2xl px-4 pt-3 pb-6 space-y-1 text-sm">
            {[
              { id: 'home', label: 'Overview' },
              { id: 'centres', label: 'Collection Centres' },
              { id: 'track', label: 'Personal Tracking' },
              { id: 'assistant', label: 'EcoAI Diagnostics' },
              { id: 'marketplace', label: 'Marketplace' },
              { id: 'rewards', label: isLoggedIn ? `Eco-Rewards (${currentUser.ecoPoints} pts)` : 'Eco-Rewards' },
              { id: 'analytics', label: 'Impact Analytics' },
              { id: 'privacy', label: 'Data Privacy Hub' },
              { id: 'dashboard', label: `Dashboard (${currentUser.role.toUpperCase()})` }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left py-2.5 px-3 rounded-xl font-medium transition-colors ${
                  activeTab === item.id
                    ? 'bg-gradient-to-r from-[#166534] to-[#10B981] text-white font-semibold'
                    : 'text-[#3A5A46] hover:bg-[#D1FAE5]/50 hover:text-[#14532D]'
                }`}
              >
                {item.label}
              </button>
            ))}

            <button
              onClick={() => { setActiveTab('login'); setMobileMenuOpen(false); }}
              className="w-full text-left py-2.5 px-3 rounded-xl text-[#166534] font-medium hover:bg-[#D1FAE5]/50 flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-[#10B981]" />
              <span>Citizen Sign In &amp; Register</span>
            </button>

            {onOpenSupabaseModal && currentUser.role === 'admin' && isAdminAuthenticated() && (
              <button
                onClick={() => { onOpenSupabaseModal(); setMobileMenuOpen(false); }}
                className="w-full text-left py-2.5 px-3 rounded-xl text-[#166534] font-mono text-xs font-medium hover:bg-[#D1FAE5]/50 flex items-center gap-2"
              >
                <Database className="w-4 h-4 text-[#10B981]" />
                <span>Supabase Cloud Database (Admin Only)</span>
              </button>
            )}

            <div className="pt-3 mt-2 border-t border-[#D5E3D8]/70 px-3 space-y-2">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#5E7A68]">
                Switch Portal View
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {roles.map(r => (
                  <button
                    key={r.role}
                    onClick={() => {
                      handleRoleSelect(r.role);
                      setMobileMenuOpen(false);
                    }}
                    className={`px-2.5 py-2 rounded-xl text-xs font-medium text-left border transition-colors cursor-pointer ${
                      currentUser.role === r.role
                        ? 'bg-gradient-to-r from-[#166534] to-[#10B981] text-white border-transparent'
                        : 'bg-white text-[#14532D] border-[#D5E3D8]'
                    }`}
                  >
                    {r.label.replace(' View', '').replace(' (Secured)', '')}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 mt-2 border-t border-[#D5E3D8]/70 flex items-center justify-between px-3">
              {currentUser.role === 'citizen' && currentUser.isAuthenticatedCitizen ? (
                <>
                  <span className="text-xs text-[#14532D] font-medium">Signed in: {currentUser.name}</span>
                  <button
                    onClick={() => {
                      logoutCitizen();
                      setMobileMenuOpen(false);
                      setActiveTab('login');
                    }}
                    className="text-xs text-[#E11D48] hover:underline flex items-center gap-1 cursor-pointer font-medium"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log Out</span>
                  </button>
                </>
              ) : (
                <>
                  <span className="text-xs text-[#5E7A68]">Guest session</span>
                  <button
                    onClick={() => {
                      onOpenAuthModal();
                      setMobileMenuOpen(false);
                    }}
                    className="text-xs text-[#166534] hover:underline flex items-center gap-1 font-medium cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Sign In / Register</span>
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Admin Security Challenge Modal */}
      <AdminChallengeModal
        isOpen={adminChallengeModalOpen}
        onClose={() => setAdminChallengeModalOpen(false)}
        onSuccess={() => {
          setActiveTab('dashboard');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Partner Authentication Challenge Modal */}
      <PartnerChallengeModal
        isOpen={partnerChallengeOpen}
        onClose={() => setPartnerChallengeOpen(false)}
        targetRole={targetPartnerRole}
        onSuccess={() => {
          switchUserRole(targetPartnerRole);
          setActiveTab('dashboard');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onRequestPartnerApply={() => {
          setPartnerChallengeOpen(false);
          setPartnerModalOpen(true);
        }}
      />

      {/* Partner Application to Admin Modal */}
      <PartnerApplicationModal
        isOpen={partnerModalOpen}
        onClose={() => setPartnerModalOpen(false)}
        targetRole={targetPartnerRole}
        onPartnerApprovedLaunch={() => {
          setActiveTab('dashboard');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAdminChallenge={() => {
          setAdminChallengeModalOpen(true);
        }}
      />
    </>
  );
};
