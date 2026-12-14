/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { motion, AnimatePresence } from 'motion/react';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { User, PickupRequest, DisposalPreference } from './types';
import { getStoredUser, syncRequestsWithSupabase, logoutCitizen, setStoredUser, issueApiSessionToken } from './services/storage';
import { supabase, fetchUserProfileFromSupabase } from './services/supabase';

// Layout
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { MobileBottomNav } from './components/layout/MobileBottomNav';

// Views
import { Hero } from './components/home/Hero';
import { HowItWorks } from './components/home/HowItWorks';
import { AcceptedCategories } from './components/home/AcceptedCategories';
import { RepairVsRecycle } from './components/home/RepairVsRecycle';
import { DataSecuritySection } from './components/home/DataSecuritySection';
import { AboutAndFaq } from './components/home/AboutAndFaq';
import { TrackingView } from './components/tracking/TrackingView';
import { EcoAiAssistant } from './components/assistant/EcoAiAssistant';
import { AiChatWidget } from './components/common/AiChatWidget';
import { CentresDirectory } from './components/centres/CentresDirectory';
import { RewardsCenter } from './components/rewards/RewardsCenter';
import { Marketplace } from './components/marketplace/Marketplace';
import { ImpactAnalytics } from './components/analytics/ImpactAnalytics';
import { DataPrivacyHub } from './components/privacy/DataPrivacyHub';
import { DashboardRouter } from './components/dashboard/DashboardRouter';
import { UserProfilePage } from './components/profile/UserProfilePage';

// Modals
import { PickupRequestModal } from './components/pickup/PickupRequestModal';
import { QrReceiptModal } from './components/common/QrReceiptModal';
import { AuthModal } from './components/auth/AuthModal';
import { AuthPage } from './components/auth/AuthPage';
import { SetPasswordModal } from './components/auth/SetPasswordModal';
import { SupabaseStatusModal } from './components/common/SupabaseStatusModal';

// Real-Time Chain-of-Custody Notifications
import { NotificationToast } from './components/common/NotificationToast';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User>(getStoredUser());
  const [activeTab, setActiveTabState] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('ecycle_active_tab');
      if (saved) return saved;
    } catch {}
    return 'home';
  });
  const setActiveTab = (tab: string) => {
    setActiveTabState(tab);
    try {
      localStorage.setItem('ecycle_active_tab', tab);
    } catch {}
  };
  const [isRestoringSession, setIsRestoringSession] = useState<boolean>(true);
  const [pickupModalOpen, setPickupModalOpen] = useState<boolean>(false);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [supabaseModalOpen, setSupabaseModalOpen] = useState<boolean>(false);
  const [activeReceiptRequest, setActiveReceiptRequest] = useState<PickupRequest | null>(null);
  const [setupToken, setSetupToken] = useState<string | null>(() => {
    try {
      return new URLSearchParams(window.location.search).get('setupToken');
    } catch {
      return null;
    }
  });

  // Deep linking props
  const [trackingLookupId, setTrackingLookupId] = useState<string>('');
  const [prefilledCategory, setPrefilledCategory] = useState<string>('Laptops');
  const [prefilledCentreId, setPrefilledCentreId] = useState<string | undefined>(undefined);
  const [prefilledPreference, setPrefilledPreference] = useState<DisposalPreference>('recycle');

  const handleOpenPickupModal = (pref?: DisposalPreference) => {
    setPrefilledCentreId(undefined);
    setPrefilledPreference(pref || 'recycle');
    setPickupModalOpen(true);
  };

  // Sync state reactively across components & fetch from Supabase
  useEffect(() => {
    let mounted = true;
    syncRequestsWithSupabase().catch(() => {});

    // Restore Supabase session on mount before making any auth decisions
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!mounted) return;
      const stored = getStoredUser();
      const isPrivilegedSession = stored.role === 'admin' || stored.role === 'recycler' || stored.role === 'repair';

      if (session?.user && !isPrivilegedSession) {
        if (session.access_token) {
          await issueApiSessionToken({ supabaseAccessToken: session.access_token });
          syncRequestsWithSupabase().catch(() => {});
        }
        const profile = await fetchUserProfileFromSupabase(session.user.id);
        if (!mounted) return;
        if (profile) {
          setStoredUser(profile);
          setCurrentUser(profile);
        } else if (stored.id !== session.user.id || !stored.isAuthenticatedCitizen) {
          const meta = session.user.user_metadata || {};
          const fallbackUser: User = {
            id: session.user.id,
            name: meta.full_name || meta.name || session.user.email?.split('@')[0] || 'Verified Citizen',
            email: session.user.email || '',
            role: 'citizen',
            phone: meta.phone || '+1 (555) 000-0000',
            address: meta.address || 'Doorstep Pickup Address',
            organization: meta.organization || 'Campus Community',
            ecoPoints: 120,
            carbonSavedKg: 0,
            devicesRecycled: 0,
            isAuthenticatedCitizen: true
          };
          setStoredUser(fallbackUser);
          setCurrentUser(fallbackUser);
        }
      }
      if (mounted) setIsRestoringSession(false);
    }).catch(() => {
      if (mounted) setIsRestoringSession(false);
    });

    // Listen to Supabase Auth state changes safely without clobbering Admin/Partner or tab-switching
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;
      const stored = getStoredUser();
      const isPrivilegedSession = stored.role === 'admin' || stored.role === 'recycler' || stored.role === 'repair';

      if (event === 'SIGNED_OUT') {
        if (!isPrivilegedSession && stored.isAuthenticatedCitizen) {
          setCurrentUser(getStoredUser());
        }
        return;
      }

      if (session?.user && !isPrivilegedSession) {
        if (session.access_token) {
          await issueApiSessionToken({ supabaseAccessToken: session.access_token });
          syncRequestsWithSupabase().catch(() => {});
        }
        if (event === 'SIGNED_IN') {
          const profile = await fetchUserProfileFromSupabase(session.user.id);
          if (!mounted) return;
          if (profile) {
            setStoredUser(profile);
            setCurrentUser(profile);
          } else if (stored.id !== session.user.id || !stored.isAuthenticatedCitizen) {
            const meta = session.user.user_metadata || {};
            const fallbackUser: User = {
              id: session.user.id,
              name: meta.full_name || meta.name || session.user.email?.split('@')[0] || 'Verified Citizen',
              email: session.user.email || '',
              role: 'citizen',
              phone: meta.phone || '+1 (555) 000-0000',
              address: meta.address || 'Doorstep Pickup Address',
              organization: meta.organization || 'Campus Community',
              ecoPoints: 120,
              carbonSavedKg: 0,
              devicesRecycled: 0,
              isAuthenticatedCitizen: true
            };
            setStoredUser(fallbackUser);
            setCurrentUser(fallbackUser);
          }
        }
      }
    });

    const handleStateUpdate = () => {
      setCurrentUser(getStoredUser());
    };
    window.addEventListener('ecycle_state_updated', handleStateUpdate);
    window.addEventListener('storage', handleStateUpdate);
    return () => {
      mounted = false;
      window.removeEventListener('ecycle_state_updated', handleStateUpdate);
      window.removeEventListener('storage', handleStateUpdate);
      authListener?.subscription.unsubscribe();
    };
  }, []);

  // Native Android / Capacitor status bar, splash screen & hardware back button
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    StatusBar.setStyle({ style: Style.Light }).catch(() => {});
    StatusBar.setBackgroundColor({ color: '#F8FAF7' }).catch(() => {});
    SplashScreen.hide().catch(() => {});
  }, []);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let backListener: { remove: () => Promise<void> } | null = null;
    CapApp.addListener('backButton', ({ canGoBack }) => {
      if (pickupModalOpen) {
        setPickupModalOpen(false);
      } else if (authModalOpen) {
        setAuthModalOpen(false);
      } else if (supabaseModalOpen) {
        setSupabaseModalOpen(false);
      } else if (activeReceiptRequest) {
        setActiveReceiptRequest(null);
      } else if (activeTab !== 'home') {
        setActiveTab('home');
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else if (canGoBack) {
        window.history.back();
      } else {
        CapApp.exitApp();
      }
    }).then((listener) => {
      backListener = listener;
    }).catch(() => {});

    return () => {
      backListener?.remove().catch(() => {});
    };
  }, [activeTab, pickupModalOpen, authModalOpen, supabaseModalOpen, activeReceiptRequest]);

  const handleOpenAssistantWithCategory = (cat?: string) => {
    if (cat) setPrefilledCategory(cat);
    setActiveTab('assistant');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPickupWithCategory = (cat?: string) => {
    setPrefilledCategory(cat || 'Laptops');
    setPrefilledCentreId(undefined);
    setPickupModalOpen(true);
  };

  const handleOpenPickupWithCentre = (centreId: string) => {
    setPrefilledCentreId(centreId);
    setPickupModalOpen(true);
  };

  const handleTrackSearch = (id: string) => {
    setTrackingLookupId(id);
    setActiveTab('track');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePickupSuccess = (newRequest: PickupRequest) => {
    setActiveReceiptRequest(newRequest);
    setPickupModalOpen(false);
  };

  return (
    <div className="relative min-h-screen w-full max-w-full overflow-x-hidden liquid-canvas text-[#14532D] flex flex-col font-sans selection:bg-[#D1FAE5] selection:text-[#14532D] box-border">
      {/* Subtle Ambient Luminous Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10" aria-hidden="true">
        <div className="liquid-orb absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#A7C4A0]/35 blur-3xl" />
        <div className="liquid-orb absolute top-1/3 -right-28 w-[28rem] h-[28rem] rounded-full bg-[#D1FAE5]/35 blur-3xl" />
      </div>

      {/* Top Bar Navigation */}
      <Navbar
        currentUser={currentUser}
        onOpenPickupModal={() => { setPrefilledCentreId(undefined); setPickupModalOpen(true); }}
        onOpenAuthModal={() => setAuthModalOpen(true)}
        onOpenSupabaseModal={() => setSupabaseModalOpen(true)}
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-full overflow-x-hidden box-border">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
        
        {/* Tab 1: Home Overview */}
        {activeTab === 'home' && (
          <div>
            <Hero
              onOpenPickupModal={() => handleOpenPickupModal('recycle')}
              onExploreRepair={() => handleOpenPickupModal('repair')}
            />
            <HowItWorks
              onOpenPickupModal={() => handleOpenPickupModal('recycle')}
              onExploreCentres={() => { setActiveTab('centres'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              onOpenTracking={() => { setActiveTab('track'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            />
            <AcceptedCategories
              onSelectCategoryForPickup={handleOpenPickupWithCategory}
              onOpenAssistantWithCategory={handleOpenAssistantWithCategory}
              onOpenPrivacy={() => { setActiveTab('privacy'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            />
            <RepairVsRecycle
              onOpenPickupModal={() => { setPrefilledCentreId(undefined); setPickupModalOpen(true); }}
              onExploreMarketplace={() => { setActiveTab('marketplace'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              onOpenAssistant={() => { setActiveTab('assistant'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            />
            <DataSecuritySection
              onOpenPrivacyHub={() => { setActiveTab('privacy'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            />
            <AboutAndFaq />
          </div>
        )}

        {/* Tab 2: Centres Directory */}
        {activeTab === 'centres' && (
          <CentresDirectory onSelectCentreForPickup={handleOpenPickupWithCentre} />
        )}

        {/* Tab 3: Track E-Waste (Authenticated Personal Tracking) */}
        {activeTab === 'track' && (
          <TrackingView
            currentUser={currentUser}
            initialTrackingId={trackingLookupId}
            onOpenReceipt={(req) => setActiveReceiptRequest(req)}
            onOpenPickupModal={() => { setPrefilledCentreId(undefined); setPickupModalOpen(true); }}
            onOpenAuthModal={() => setAuthModalOpen(true)}
          />
        )}

        {/* Tab 4: EcoAI Assistant */}
        {activeTab === 'assistant' && (
          <EcoAiAssistant
            onOpenPickupModal={handleOpenPickupWithCategory}
            onExploreMarketplace={() => { setActiveTab('marketplace'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            onExploreCentres={() => { setActiveTab('centres'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            onGoToPrivacy={() => { setActiveTab('privacy'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            initialCategory={prefilledCategory}
          />
        )}

        {/* Tab 5: Reuse & Repair Marketplace */}
        {activeTab === 'marketplace' && (
          <Marketplace currentUser={currentUser} />
        )}

        {/* Tab 6: Eco-Rewards & Gamification */}
        {activeTab === 'rewards' && (
          <RewardsCenter
            currentUser={currentUser}
            onOpenPickupModal={() => { setPrefilledCentreId(undefined); setPickupModalOpen(true); }}
          />
        )}

        {/* Tab 7: Data Security & Responsible Disposal */}
        {activeTab === 'sdg' && (
          <DataPrivacyHub />
        )}

        {/* Tab 8: Data Privacy & Safety */}
        {activeTab === 'privacy' && (
          <DataPrivacyHub />
        )}

        {/* Tab 9: Impact Analytics */}
        {activeTab === 'analytics' && (
          <ImpactAnalytics />
        )}

        {/* Tab 10: Role-Based Dashboard */}
        {activeTab === 'dashboard' && (
          isRestoringSession ? (
            <div className="py-20 text-center text-xs text-[#5E7A68]">
              Restoring session...
            </div>
          ) : (
            <DashboardRouter
            currentUser={currentUser}
            onOpenPickupModal={handleOpenPickupModal}
            onViewTracking={handleTrackSearch}
            onOpenReceipt={(req) => setActiveReceiptRequest(req)}
            onGoToRewards={() => { setActiveTab('rewards'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            onOpenAuditReport={() => { setActiveTab('analytics'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            onOpenSupabaseModal={() => setSupabaseModalOpen(true)}
          />
          )
        )}

        {/* Tab 11: Dedicated Authorised Gateway */}
        {activeTab === 'login' && (
          <AuthPage
            currentUser={currentUser}
            onAuthSuccess={(user) => {
              setCurrentUser(user);
              setActiveTab('dashboard');
            }}
            onGoToDashboard={() => {
              setActiveTab('dashboard');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* Tab 12: Citizen Profile & Eco-Points Wallet */}
        {activeTab === 'profile' && (
          <UserProfilePage
            currentUser={currentUser}
            onViewTracking={handleTrackSearch}
            onOpenReceipt={(req) => setActiveReceiptRequest(req)}
            onGoToRewards={() => { setActiveTab('rewards'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            onOpenPickupModal={() => handleOpenPickupModal('recycle')}
            onSignOut={() => {
              logoutCitizen();
              setActiveTab('login');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <Footer
        setActiveTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenPickupModal={() => handleOpenPickupModal('recycle')}
      />

      {/* Mobile App-Style Glass Bottom Bar */}
      <MobileBottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenPickupModal={() => handleOpenPickupModal('recycle')}
        onOpenAuthModal={() => setAuthModalOpen(true)}
        currentUser={currentUser}
      />

      {/* Global Modals */}
      <PickupRequestModal
        currentUser={currentUser}
        isOpen={pickupModalOpen}
        onClose={() => setPickupModalOpen(false)}
        onSuccess={handlePickupSuccess}
        initialCategory={prefilledCategory}
        initialCentreId={prefilledCentreId}
        initialDisposalPreference={prefilledPreference}
      />

      <QrReceiptModal
        request={activeReceiptRequest}
        onClose={() => setActiveReceiptRequest(null)}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={(user) => {
          setCurrentUser(user);
          setActiveTab('dashboard');
        }}
      />

      <SupabaseStatusModal
        isOpen={supabaseModalOpen}
        onClose={() => setSupabaseModalOpen(false)}
      />

      {setupToken && (
        <SetPasswordModal
          setupToken={setupToken}
          onClose={() => {
            setSetupToken(null);
            window.history.replaceState({}, '', window.location.pathname);
          }}
          onSuccess={(user) => {
            setCurrentUser(user);
            setSetupToken(null);
            window.history.replaceState({}, '', window.location.pathname);
            setActiveTab('dashboard');
          }}
        />
      )}

      {/* Real-time Notification Toasts for Every Step */}
      <NotificationToast
        currentUser={currentUser}
        onViewTracking={handleTrackSearch}
      />

      <AiChatWidget />
      <Analytics />

    </div>
  );
}
