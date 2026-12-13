import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { User, PickupRequest, UserNotification } from '../../types';
import {
  getPickupRequests,
  cancelPickupRequest,
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  syncRequestsWithSupabase,
  formatRequestDateTime
} from '../../services/storage';
import { DeviceImageModal } from '../common/DeviceImageModal';
import {
  Recycle,
  Award,
  Clock,
  FileText,
  CheckCircle2,
  ChevronRight,
  MapPin,
  Wrench,
  ShieldCheck,
  TrendingUp,
  Bell,
  Truck,
  Check,
  CheckCheck,
  Image as ImageIcon,
  ZoomIn,
  Leaf,
  PackageCheck
} from 'lucide-react';

interface Props {
  currentUser: User;
  onOpenPickupModal: (preference?: 'recycle' | 'repair') => void;
  onViewTracking: (trackingId: string) => void;
  onOpenReceipt: (req: PickupRequest) => void;
  onGoToRewards: () => void;
  onOpenAssistant?: () => void;
  onExploreMarketplace?: () => void;
  onExploreCentres?: () => void;
  onOpenPrivacy?: () => void;
  onOpenAnalytics?: () => void;
}

export const CitizenDashboard: React.FC<Props> = ({
  currentUser,
  onOpenPickupModal,
  onViewTracking,
  onOpenReceipt,
  onGoToRewards,
  onOpenAssistant = () => {},
  onExploreMarketplace = () => {},
  onExploreCentres = () => {},
  onOpenPrivacy = () => {},
  onOpenAnalytics = () => {}
}) => {
  const [requests, setRequests] = useState<PickupRequest[]>(() =>
    getPickupRequests().filter(r => r.userId === currentUser.id)
  );
  const [notifications, setNotifications] = useState<UserNotification[]>(() =>
    getUserNotifications(currentUser.id)
  );
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showAllNotifications, setShowAllNotifications] = useState(false);
  const [previewReq, setPreviewReq] = useState<PickupRequest | null>(null);

  useEffect(() => {
    const refreshData = () => {
      setRequests(getPickupRequests().filter(r => r.userId === currentUser.id));
      setNotifications(getUserNotifications(currentUser.id));
    };

    window.addEventListener('ecycle_state_updated', refreshData);
    syncRequestsWithSupabase().then(() => refreshData()).catch(() => {});

    const pollInterval = setInterval(() => {
      syncRequestsWithSupabase().then(() => refreshData()).catch(() => {});
    }, 4000);

    return () => {
      window.removeEventListener('ecycle_state_updated', refreshData);
      clearInterval(pollInterval);
    };
  }, [currentUser.id]);

  const pendingRequests = requests.filter(r => r.status !== 'completed' && r.status !== 'cancelled');
  const completedRequests = requests.filter(r => r.status === 'completed');

  const displayedRequests = requests.filter(r => {
    if (filterStatus === 'all') return true;
    if (filterStatus === 'active') return r.status !== 'completed' && r.status !== 'cancelled';
    if (filterStatus === 'completed') return r.status === 'completed';
    return true;
  });

  const handleCancel = (id: string) => {
    if (window.confirm('Cancel this pending pickup request?')) {
      cancelPickupRequest(id, 'Cancelled from citizen dashboard');
    }
  };

  const isSignedInCitizen = Boolean(currentUser.isAuthenticatedCitizen);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Welcome Hero Panel — Apple Liquid Glass */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="relative overflow-hidden p-6 sm:p-8 apple-glass-hero flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#166534]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
            <span>{isSignedInCitizen ? 'Verified Citizen' : 'Guest Session'}</span>
            {currentUser.organization && (
              <>
                <span className="text-[#A7C4A0]" aria-hidden="true">·</span>
                <span className="text-[#3A5A46]">{currentUser.organization}</span>
              </>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-semibold text-[#14532D] tracking-[-0.025em]">
            Welcome back, {currentUser.name}
          </h1>

          <p className="text-xs sm:text-[13px] text-[#3A5A46]">
            {isSignedInCitizen
              ? `${currentUser.address || 'Campus Resident'}`
              : 'Sign in or schedule a pickup to track your electronic devices.'}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 flex-wrap">
          <button
            onClick={() => onOpenPickupModal('recycle')}
            className="px-5 py-2.5 glass-btn-primary text-xs sm:text-[13px] font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Recycle className="w-4 h-4" />
            <span>Recycle E-Waste</span>
          </button>

          <button
            onClick={() => onOpenPickupModal('repair')}
            className="px-5 py-2.5 glass-btn-secondary text-xs sm:text-[13px] font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Wrench className="w-4 h-4 text-[#10B981]" />
            <span>Book Repair Service</span>
          </button>
        </div>
      </motion.div>

      {/* 4 Statistics Cards — Translucent Frosted Glass */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 sm:p-6 apple-glass-stat flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#3A5A46]">Devices Recycled</span>
            <div className="w-8 h-8 rounded-xl bg-[#D1FAE5]/70 border border-white/90 flex items-center justify-center text-[#166534]">
              <PackageCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-semibold text-[#14532D] tracking-tight tabular-nums">
              {currentUser.devicesRecycled} <span className="text-sm font-normal text-[#5E7A68]">units</span>
            </div>
            <div className="text-xs text-[#5E7A68] mt-1">Completed handovers</div>
          </div>
        </div>

        <div className="p-5 sm:p-6 apple-glass-stat flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#3A5A46]">Eco-Points Balance</span>
            <div className="w-8 h-8 rounded-xl bg-[#CCFBF1]/80 border border-white/90 flex items-center justify-center text-[#10B981]">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-semibold text-[#166534] tracking-tight tabular-nums">
              {currentUser.ecoPoints} <span className="text-sm font-normal text-[#5E7A68]">pts</span>
            </div>
            <button
              onClick={onGoToRewards}
              className="text-xs text-[#166534] font-medium mt-1 hover:text-[#10B981] transition-colors cursor-pointer inline-flex items-center gap-0.5"
            >
              <span>Redeem rewards</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 apple-glass-stat flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#3A5A46]">Avoided Lifecycle CO2</span>
            <div className="w-8 h-8 rounded-xl bg-[#D1FAE5]/70 border border-white/90 flex items-center justify-center text-[#166534]">
              <Leaf className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-semibold text-[#14532D] tracking-tight tabular-nums">
              {currentUser.carbonSavedKg} <span className="text-sm font-normal text-[#5E7A68]">kg CO2e</span>
            </div>
            <button
              onClick={onOpenAnalytics}
              className="text-xs text-[#166534] font-medium mt-1 hover:text-[#10B981] transition-colors cursor-pointer inline-flex items-center gap-0.5"
            >
              <span>View environmental impact</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 apple-glass-stat flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#3A5A46]">Active Pickups</span>
            <div className="w-8 h-8 rounded-xl bg-[#CCFBF1]/80 border border-white/90 flex items-center justify-center text-[#10B981]">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-semibold text-[#14532D] tracking-tight tabular-nums">
              {pendingRequests.length} <span className="text-sm font-normal text-[#5E7A68]">active</span>
            </div>
            <div className="text-xs text-[#5E7A68] mt-1">Pickup tracking active</div>
          </div>
        </div>
      </div>

      {/* Pickup Updates */}
      <div className="p-5 sm:p-6 glass-panel space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#D5E3D8]/70 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#D1FAE5]/70 border border-white/90 flex items-center justify-center text-[#166534]">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#14532D] flex items-center gap-2">
                <span>Pickup Updates</span>
                {notifications.some(n => !n.read) && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] bg-[#D1FAE5] text-[#166534] font-medium tabular-nums">
                    {notifications.filter(n => !n.read).length} new
                  </span>
                )}
              </h2>
              <p className="text-xs text-[#5E7A68]">
                Status updates as your devices move through collection and processing
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {notifications.some(n => !n.read) && (
              <button
                onClick={() => markAllNotificationsAsRead(currentUser.id)}
                className="text-xs text-[#166534] font-medium hover:underline flex items-center gap-1 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark all read</span>
              </button>
            )}
            {notifications.length > 3 && (
              <button
                onClick={() => setShowAllNotifications(!showAllNotifications)}
                className="px-3 py-1.5 glass-btn-secondary text-xs font-medium cursor-pointer"
              >
                {showAllNotifications ? 'Show Recent' : `View All (${notifications.length})`}
              </button>
            )}
          </div>
        </div>

        {notifications.length > 0 ? (
          <div className="divide-y divide-[#D5E3D8]/60 text-xs">
            {(showAllNotifications ? notifications : notifications.slice(0, 3)).map((notif) => (
              <div
                key={notif.id}
                className={`py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 transition-colors ${
                  !notif.read ? 'bg-[#D1FAE5]/30 px-3 rounded-xl' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="p-1.5 rounded-lg shrink-0 mt-0.5 bg-white/80 border border-white text-[#166534]">
                    {notif.type === 'completed' ? <CheckCircle2 className="w-4 h-4" /> : <Truck className="w-4 h-4" />}
                  </div>
                  <div>
                    <div className="font-semibold text-[#14532D] flex items-center gap-2 flex-wrap">
                      <span>{notif.title}</span>
                      {notif.type && (
                        <span className="text-[11px] text-[#10B981] font-medium">
                          · {notif.type === 'assigned'
                            ? 'Accepted'
                            : notif.type === 'scheduled'
                            ? 'Scheduled'
                            : notif.type === 'collected'
                            ? 'Collected'
                            : notif.type === 'processing'
                            ? 'Processing'
                            : notif.type === 'completed'
                            ? 'Completed'
                            : notif.type}
                        </span>
                      )}
                    </div>
                    <div className="text-[#3A5A46] text-xs mt-0.5 leading-relaxed">
                      {notif.message}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                  <span className="text-[11px] font-mono text-[#5E7A68] whitespace-nowrap tabular-nums">
                    {notif.timestamp}
                  </span>
                  {notif.requestId && (
                    <button
                      onClick={() => onViewTracking(notif.requestId!)}
                      className="text-xs text-[#166534] font-semibold hover:text-[#10B981] flex items-center gap-0.5 cursor-pointer"
                    >
                      <span>Track</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {!notif.read && (
                    <button
                      onClick={() => markNotificationAsRead(notif.id)}
                      className="p-1 hover:bg-white/70 rounded text-[#5E7A68] hover:text-[#14532D] cursor-pointer"
                      title="Mark as read"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-5 text-center text-xs text-[#5E7A68]">
            No updates yet. Schedule a pickup to receive status updates here.
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="p-5 sm:p-6 glass-panel space-y-3">
        <div className="flex items-center justify-between text-xs text-[#5E7A68]">
          <span className="font-semibold text-[#14532D] text-sm">Quick Actions</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          <button
            onClick={onOpenAssistant}
            className="p-4 apple-glass-stat text-left flex flex-col justify-between cursor-pointer group"
          >
            <Recycle className="w-4 h-4 text-[#10B981] mb-2.5 group-hover:scale-105 transition-transform" />
            <span className="font-semibold text-[#14532D]">Device Triage</span>
            <span className="text-[11px] text-[#5E7A68] mt-0.5">Check repairability</span>
          </button>

          <button
            onClick={onExploreCentres}
            className="p-4 apple-glass-stat text-left flex flex-col justify-between cursor-pointer group"
          >
            <MapPin className="w-4 h-4 text-[#166534] mb-2.5 group-hover:scale-105 transition-transform" />
            <span className="font-semibold text-[#14532D]">Drop-Off Centres</span>
            <span className="text-[11px] text-[#5E7A68] mt-0.5">Find locations</span>
          </button>

          <button
            onClick={onExploreMarketplace}
            className="p-4 apple-glass-stat text-left flex flex-col justify-between cursor-pointer group"
          >
            <Wrench className="w-4 h-4 text-[#10B981] mb-2.5 group-hover:scale-105 transition-transform" />
            <span className="font-semibold text-[#14532D]">Marketplace</span>
            <span className="text-[11px] text-[#5E7A68] mt-0.5">Reuse &amp; parts</span>
          </button>

          <button
            onClick={onGoToRewards}
            className="p-4 apple-glass-stat text-left flex flex-col justify-between cursor-pointer group"
          >
            <Award className="w-4 h-4 text-[#166534] mb-2.5 group-hover:scale-105 transition-transform" />
            <span className="font-semibold text-[#14532D]">Rewards</span>
            <span className="text-[11px] text-[#5E7A68] mt-0.5">Redeem points</span>
          </button>

          <button
            onClick={onOpenPrivacy}
            className="p-4 apple-glass-stat text-left flex flex-col justify-between cursor-pointer group"
          >
            <ShieldCheck className="w-4 h-4 text-[#10B981] mb-2.5 group-hover:scale-105 transition-transform" />
            <span className="font-semibold text-[#14532D]">Data Privacy</span>
            <span className="text-[11px] text-[#5E7A68] mt-0.5">Wiping guide</span>
          </button>

          <button
            onClick={onOpenAnalytics}
            className="p-4 apple-glass-stat text-left flex flex-col justify-between cursor-pointer group"
          >
            <TrendingUp className="w-4 h-4 text-[#166534] mb-2.5 group-hover:scale-105 transition-transform" />
            <span className="font-semibold text-[#14532D]">Impact Summary</span>
            <span className="text-[11px] text-[#5E7A68] mt-0.5">View metrics</span>
          </button>
        </div>
      </div>

      {/* Pickup Requests List */}
      <div className="glass-panel overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-[#D5E3D8]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#14532D]">Your Pickup Requests</h2>
            <p className="text-xs text-[#5E7A68] mt-0.5">
              Review submitted devices, view pickup status, or cancel pending collections
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-white/60 border border-white/90 rounded-xl text-xs font-medium backdrop-blur-md">
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                filterStatus === 'all'
                  ? 'bg-gradient-to-r from-[#10B981] to-[#166534] text-white font-semibold shadow-xs'
                  : 'text-[#5E7A68] hover:text-[#14532D]'
              }`}
            >
              All ({requests.length})
            </button>
            <button
              onClick={() => setFilterStatus('active')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                filterStatus === 'active'
                  ? 'bg-gradient-to-r from-[#10B981] to-[#166534] text-white font-semibold shadow-xs'
                  : 'text-[#5E7A68] hover:text-[#14532D]'
              }`}
            >
              Active ({pendingRequests.length})
            </button>
            <button
              onClick={() => setFilterStatus('completed')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                filterStatus === 'completed'
                  ? 'bg-gradient-to-r from-[#10B981] to-[#166534] text-white font-semibold shadow-xs'
                  : 'text-[#5E7A68] hover:text-[#14532D]'
              }`}
            >
              Completed ({completedRequests.length})
            </button>
          </div>
        </div>

        {displayedRequests.length > 0 ? (
          <div className="divide-y divide-[#D5E3D8]/60 text-xs">
            {displayedRequests.map((req) => {
              const uploadedPhoto = req.deviceImage || req.aiDiagnosis?.imageUrl;
              return (
                <div
                  key={req.id}
                  className="p-5 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-white/45 transition-colors"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    {uploadedPhoto && (
                      <button
                        type="button"
                        onClick={() => setPreviewReq(req)}
                        className="group relative w-16 h-16 rounded-xl overflow-hidden border border-white bg-white/70 shrink-0 cursor-pointer shadow-xs"
                        title="Inspect uploaded device photo"
                      >
                        <img
                          src={uploadedPhoto}
                          alt={`${req.brand} ${req.model}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute inset-0 bg-[#14532D]/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                          <ZoomIn className="w-3.5 h-3.5" />
                        </span>
                      </button>
                    )}

                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap text-xs text-[#5E7A68]">
                        <span className="font-mono font-semibold text-[#14532D]">{req.id}</span>
                        <span aria-hidden="true">·</span>
                        <span className={`font-medium capitalize ${
                          req.status === 'completed'
                            ? 'text-[#166534]'
                            : req.status === 'cancelled'
                            ? 'text-red-600'
                            : 'text-[#10B981]'
                        }`}>
                          {req.status.replace('_', ' ')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#3A5A46]">
                          {req.disposalPreference === 'repair' || req.disposalPreference === 'refurbish'
                            ? 'Repair Request'
                            : 'Recycle Request'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-mono text-[#5E7A68] tabular-nums">
                          <Clock className="w-3 h-3 text-[#10B981]" />
                          {formatRequestDateTime(req.submittedAt || req.createdAt)}
                        </span>
                      </div>

                      <div className="font-semibold text-[#14532D] text-sm">
                        {req.quantity}x {req.brand} {req.model}
                      </div>

                      <div className="text-[#5E7A68] text-xs tabular-nums">
                        {req.preferredDate} ({req.timeSlot}) · {req.pickupType === 'centre_dropoff' ? `Drop-off at ${req.centreName || 'Collection Centre'}` : 'Doorstep Pickup'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    {uploadedPhoto && (
                      <button
                        type="button"
                        onClick={() => setPreviewReq(req)}
                        className="px-3 py-1.5 glass-btn-secondary text-xs font-medium flex items-center gap-1 cursor-pointer"
                      >
                        <ImageIcon className="w-3.5 h-3.5 text-[#166534]" />
                        <span>Photo</span>
                      </button>
                    )}

                    <button
                      onClick={() => onViewTracking(req.id)}
                      className="px-3.5 py-1.5 glass-btn-primary text-xs font-medium flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <span>View Status</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => onOpenReceipt(req)}
                      className="p-2 glass-btn-secondary cursor-pointer"
                      title="View QR Receipt"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#166534]" />
                    </button>

                    {(req.status === 'submitted' || req.status === 'verified') && (
                      <button
                        onClick={() => handleCancel(req.id)}
                        className="px-3 py-1.5 glass-btn-secondary hover:text-red-700 text-xs cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-12 text-center">
            <Recycle className="w-8 h-8 text-[#10B981] mx-auto mb-2.5" />
            <h3 className="text-sm font-semibold text-[#14532D]">No pickup requests yet</h3>
            <p className="text-xs text-[#5E7A68] mt-1">
              Schedule an electronic waste pickup or repair request to track it here.
            </p>
            <button
              onClick={() => onOpenPickupModal('recycle')}
              className="mt-4 px-4 py-2 glass-btn-primary text-xs font-semibold cursor-pointer"
            >
              Schedule Pickup
            </button>
          </div>
        )}
      </div>

      {/* Recent Activity (derived from real requests only) */}
      {requests.length > 0 && (
        <div className="p-5 sm:p-6 glass-panel">
          <h3 className="text-sm font-semibold text-[#14532D] mb-3">Recent Activity</h3>
          <div className="space-y-3">
            {requests.slice(0, 3).map((req) => (
              <div key={req.id} className="flex items-center justify-between py-2 border-b border-[#D5E3D8]/60 last:border-0 text-xs">
                <div className="flex items-center gap-3">
                  <div className="p-1.5 bg-white/80 rounded-lg border border-white text-[#166534]">
                    {req.status === 'completed' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Truck className="w-3.5 h-3.5" />}
                  </div>
                  <span className="text-[#14532D]">
                    {req.quantity}x {req.brand} {req.model} — {req.status.replace('_', ' ')}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-[#5E7A68] tabular-nums">
                  {formatRequestDateTime(req.submittedAt || req.createdAt)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <DeviceImageModal
        isOpen={Boolean(previewReq)}
        onClose={() => setPreviewReq(null)}
        imageUrl={previewReq?.deviceImage || previewReq?.aiDiagnosis?.imageUrl}
        imageName={previewReq?.deviceImageName}
        title={previewReq ? `${previewReq.quantity}x ${previewReq.brand} ${previewReq.model}` : undefined}
        requestId={previewReq?.id}
        submittedAt={previewReq?.submittedAt || previewReq?.createdAt}
        citizenName={previewReq?.userName}
      />
    </div>
  );
};
