import React, { useState, useEffect, useCallback } from "react";
import {
  MapPin,
  Star,
  ArrowLeft,
  ShieldCheck,
  MessageCircle,
  Loader2,
  Heart,
  Flag,
  AlertCircle,
} from "lucide-react";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import type { Provider, Review } from "../../types/provider.types";
import { calculateDistanceKm } from "../../types/provider.types";
import { useChat } from "../../hooks/useChat";
import { useProviderProfile } from "../../hooks/useProviderProfile";
import { useServices } from "../../hooks/useServices";
import { useAuthStore } from "../../store/useAuthStore";
import ReportModal from "../../components/shared/ReportModal";
import BookingModal from "../../components/user/BookingModal";
import { getErrorMessage } from "../../utils/errors";
import { buildAuthRedirectUrl } from "../../utils/authRedirect";
import toast from "react-hot-toast";

interface ProviderProfileDetailProps {
  provider?: Provider;
  userCoords?: [number, number] | null;
  onBack?: () => void;
  onBook?: () => void;
  embedded?: boolean;
}

const Stars: React.FC<{ count: number; size?: number }> = ({ count, size = 14 }) => (
  <span className="flex gap-0.5">
    {[1, 2, 3, 4, 5].map((i) => (
      <Star
        key={i}
        size={size}
        className={i <= count ? "fill-amber-400 text-amber-400" : "text-slate-200 fill-slate-200"}
      />
    ))}
  </span>
);

const ProviderProfileDetail: React.FC<ProviderProfileDetailProps> = ({
  provider: propProvider,
  userCoords: propUserCoords = null,
  onBack,
  onBook,
  embedded = false,
}) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const { isAuthenticated, user } = useAuthStore();
  const { fetchProviderById } = useServices();
  const { loadReviews } = useProviderProfile();
  const { getOrCreateDirectConversation } = useChat();

  const routeState = location.state as { from?: string; userCoords?: [number, number] | null } | null;
  const userCoords = propUserCoords ?? routeState?.userCoords ?? null;
  const providerId = propProvider?._id || id || "";

  const [provider, setProvider] = useState<Provider | null>(propProvider || null);
  const [providerLoading, setProviderLoading] = useState<boolean>(!propProvider);
  const [providerError, setProviderError] = useState<string | null>(null);

  const [isChatLoading, setIsChatLoading] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  const loadProviderData = useCallback(async () => {
    if (propProvider) {
      setProvider(propProvider);
      setProviderLoading(false);
      return;
    }
    if (!providerId) {
      setProviderError("Provider ID is missing.");
      setProviderLoading(false);
      return;
    }

    setProviderLoading(true);
    setProviderError(null);
    try {
      const data = await fetchProviderById(providerId);
      setProvider(data);
    } catch (err: unknown) {
      setProviderError(getErrorMessage(err, "Unable to load provider details."));
    } finally {
      setProviderLoading(false);
    }
  }, [propProvider, providerId, fetchProviderById]);

  useEffect(() => {
    loadProviderData();
  }, [loadProviderData]);

  useEffect(() => {
    if (!providerId) return;
    let active = true;
    setReviewsLoading(true);
    loadReviews(providerId)
      .then((data) => {
        if (active) setReviews(data?.reviews || []);
      })
      .catch((err) => {
        console.error("Failed to load reviews", err);
      })
      .finally(() => {
        if (active) setReviewsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [providerId, loadReviews]);

  const redirectToLogin = useCallback(
    (action?: "book" | "chat", message?: string) => {
      const targetPath = action
        ? `/providers/${providerId}?action=${action}`
        : `/providers/${providerId}`;
      toast(message || "Please log in to continue.");
      navigate(buildAuthRedirectUrl("/login", targetPath), {
        state: {
          from: targetPath,
          message: message || "Please log in to continue.",
        },
      });
    },
    [navigate, providerId]
  );

  const handleChat = useCallback(async () => {
    if (!provider) return;
    if (!isAuthenticated) {
      redirectToLogin("chat", "Please log in to message this provider.");
      return;
    }
    if (user?.role !== "user") {
      toast.error("Only customer accounts can initiate booking chats.");
      return;
    }
    if (isChatLoading) return;
    setIsChatLoading(true);
    try {
      const conversation = await getOrCreateDirectConversation(provider.userId._id);
      if (conversation?._id) {
        navigate(`/user/messages?conversationId=${conversation._id}`);
      }
    } catch (error: unknown) {
      console.error(getErrorMessage(error, "Failed to open chat"));
    } finally {
      setIsChatLoading(false);
    }
  }, [provider, isAuthenticated, user?.role, isChatLoading, getOrCreateDirectConversation, navigate, redirectToLogin]);

  const handleBookClick = useCallback(() => {
    if (!provider) return;
    if (!isAuthenticated) {
      redirectToLogin("book", "Please log in to book this service.");
      return;
    }
    if (user?.role !== "user") {
      toast.error("Please sign in with a customer account to book services.");
      return;
    }
    if (onBook) {
      onBook();
    } else {
      setIsBookingModalOpen(true);
    }
  }, [provider, isAuthenticated, user?.role, onBook, redirectToLogin]);

  const handleReportClick = () => {
    if (!isAuthenticated) {
      redirectToLogin(undefined, "Please log in to report a provider.");
      return;
    }
    setIsReportModalOpen(true);
  };

  // Resume intended action after returning from Login / Register
  useEffect(() => {
    if (!provider || !isAuthenticated || user?.role !== "user") return;
    const pendingAction = searchParams.get("action");
    if (!pendingAction) return;

    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("action");
    setSearchParams(nextParams, { replace: true });

    if (pendingAction === "book") {
      setIsBookingModalOpen(true);
    } else if (pendingAction === "chat") {
      handleChat();
    }
  }, [provider, isAuthenticated, user?.role, searchParams, setSearchParams, handleChat]);

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (routeState?.from) {
      navigate(routeState.from);
      return;
    }
    if (provider?.serviceId?._id) {
      navigate(`/browse?category=${encodeURIComponent(provider.serviceId._id)}`);
      return;
    }
    navigate("/browse");
  };

  if (providerLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 py-20">
        <Loader2 size={32} className="animate-spin text-blue-600" />
        <p className="text-sm font-bold text-slate-400">Loading provider profile...</p>
      </div>
    );
  }

  if (providerError || !provider) {
    return (
      <div className="max-w-xl mx-auto px-6 py-20">
        <div className="bg-red-50 rounded-3xl border border-red-100 p-10 text-center space-y-4">
          <AlertCircle size={32} className="text-red-400 mx-auto" />
          <h2 className="text-xl font-black text-slate-900">Provider Not Available</h2>
          <p className="text-sm font-medium text-slate-500">
            {providerError || "We could not find this provider profile."}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={loadProviderData}
              className="bg-red-500 text-white font-black text-xs px-5 py-2.5 rounded-xl hover:bg-red-600 transition-colors"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={handleBack}
              className="bg-white border border-slate-200 text-slate-700 font-black text-xs px-5 py-2.5 rounded-xl hover:bg-slate-50 transition-colors"
            >
              Back to Browse
            </button>
          </div>
        </div>
      </div>
    );
  }

  const providerName = provider.userId?.name || "Service Provider";
  const avatarUrl =
    provider.profilePhoto ||
    provider.userId?.profilePhoto ||
    `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(providerName)}`;
  const hasReviews = (provider.totalReviews ?? 0) > 0 && typeof provider.averageRating === "number" && provider.averageRating > 0;
  const distanceText = calculateDistanceKm(userCoords, provider.location?.coordinates);

  return (
    <div className={`animate-in fade-in slide-in-from-bottom-4 duration-500 ${embedded ? "-m-8" : ""}`}>
      {/* Header bar */}
      <div className="bg-white border-b border-slate-100 px-6 sm:px-8 py-4 flex items-center gap-4 sticky top-0 z-10">
        <button
          type="button"
          onClick={handleBack}
          className="flex items-center gap-2 text-sm font-black text-slate-500 hover:text-blue-600 transition-colors group"
        >
          <div className="w-9 h-9 rounded-xl bg-slate-50 group-hover:bg-blue-50 flex items-center justify-center transition-colors border border-slate-100">
            <ArrowLeft size={16} />
          </div>
          Back to Results
        </button>
        <div className="w-px h-5 bg-slate-100" />
        <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Provider Profile</p>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-10 space-y-10">
        {/* ── Hero Card ── */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-8">
          <div className="flex flex-col sm:flex-row items-start gap-7">
            {/* Avatar */}
            <div className="relative shrink-0">
              <div className="w-28 h-28 rounded-[28px] overflow-hidden border-2 border-slate-100 shadow-md bg-slate-50">
                <img src={avatarUrl} alt={providerName} className="w-full h-full object-cover" />
              </div>
              <div
                title="Approved ServiceHub Provider"
                className="absolute -bottom-2 -right-2 w-8 h-8 bg-emerald-500 rounded-xl flex items-center justify-center border-2 border-white shadow-sm"
              >
                <ShieldCheck size={14} className="text-white" />
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0 space-y-3">
              <div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight leading-tight">
                  {providerName}
                </h1>
                <div className="flex flex-wrap items-center gap-2 mt-1.5">
                  <span className="text-blue-600 font-black text-sm">
                    {provider.serviceId?.name || "Service Provider"}
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-500 text-sm font-semibold flex items-center gap-1">
                    <ShieldCheck size={13} className="text-emerald-500" />
                    Approved ServiceHub Provider
                  </span>
                </div>
                {(provider.address || distanceText) && (
                  <p className="text-xs text-slate-400 font-semibold mt-1 flex items-center gap-1">
                    <MapPin size={12} />
                    {[provider.address, distanceText].filter(Boolean).join(" • ")}
                  </p>
                )}
              </div>

              {/* Stat bar */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-50">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Rating</p>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xl font-black text-slate-900">
                      {hasReviews ? provider.averageRating!.toFixed(1) : "New"}
                    </span>
                    <Star
                      size={16}
                      className={hasReviews ? "fill-amber-400 text-amber-400" : "text-slate-300"}
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 font-bold">
                    {provider.totalReviews || 0} {(provider.totalReviews || 0) === 1 ? "review" : "reviews"}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Hourly Rate</p>
                  <p className="text-xl font-black text-emerald-600">
                    {provider.hourlyRate ? `₹${provider.hourlyRate}` : "On request"}
                  </p>
                  <p className="text-[10px] text-slate-400 font-bold">
                    {provider.hourlyRate ? "per hour" : "discuss in chat"}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Service Area</p>
                  <p className="text-xl font-black text-slate-900">{provider.serviceRadius || 25}</p>
                  <p className="text-[10px] text-slate-400 font-bold">km radius</p>
                </div>
              </div>

              {/* CTAs */}
              <div className="flex gap-4 pt-5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleChat}
                  disabled={isChatLoading}
                  className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-black text-xs py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isChatLoading ? <Loader2 size={15} className="animate-spin" /> : <MessageCircle size={15} />}
                  {isChatLoading ? "Opening..." : "Chat"}
                </button>
                <button
                  type="button"
                  onClick={handleBookClick}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs py-3.5 rounded-xl transition-all shadow-md shadow-blue-100 hover:scale-[1.01] flex items-center justify-center gap-2"
                >
                  Book Service
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── About & Service Category ── */}
        <div className="space-y-4">
          <h2 className="text-lg font-black text-slate-900">
            About {providerName.split(" ")[0] || "Provider"}
          </h2>
          <div className="bg-white rounded-[28px] border border-slate-100 shadow-sm p-8 space-y-5">
            <p className="text-sm font-medium text-slate-600 leading-relaxed">
              {provider.bio || "This provider has not added a bio yet."}
            </p>
            {provider.serviceId?.description && (
              <div className="border-t border-slate-50 pt-5 space-y-1">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Category: {provider.serviceId.name}
                </p>
                <p className="text-sm font-medium text-slate-500 leading-relaxed">
                  {provider.serviceId.description}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ── Public Service Area ── */}
        {(provider.address || provider.serviceRadius) && (
          <div className="space-y-4">
            <h2 className="text-lg font-black text-slate-900">Service Area & Coverage</h2>
            <div className="bg-white rounded-[28px] border border-slate-100 shadow-sm p-6 space-y-3">
              {provider.address && (
                <div className="flex items-start gap-4 p-4 bg-slate-50/60 rounded-2xl">
                  <div className="w-9 h-9 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin size={16} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Public Location</p>
                    <p className="text-sm font-bold text-slate-700 leading-relaxed">{provider.address}</p>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-4 p-4 bg-slate-50/60 rounded-2xl">
                <div className="w-9 h-9 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldCheck size={16} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Coverage Radius</p>
                  <p className="text-sm font-bold text-slate-700 leading-relaxed">
                    Up to {provider.serviceRadius || 25} km around service location
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Reviews ── */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-slate-900">Customer Reviews</h2>
            <span className="text-xs font-black text-slate-400 bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-full">
              {provider.totalReviews || 0} total
            </span>
          </div>

          <div className="space-y-4">
            {reviewsLoading ? (
              <div className="py-8 flex justify-center">
                <Loader2 size={24} className="animate-spin text-blue-600" />
              </div>
            ) : reviews.length === 0 ? (
              <div className="py-8 text-center bg-slate-50 rounded-2xl border border-slate-100">
                <p className="text-slate-500 font-bold text-sm">No reviews yet.</p>
              </div>
            ) : (
              reviews.map((rev) => (
                <div key={rev._id} className="bg-white rounded-[28px] border border-slate-100 shadow-sm p-7 space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-black text-sm shadow-md shadow-blue-100 overflow-hidden">
                        {rev.userId?.profilePhoto ? (
                          <img src={rev.userId.profilePhoto} alt={rev.userId.name} className="w-full h-full object-cover" />
                        ) : (
                          (rev.userId?.name || "U")
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .slice(0, 2)
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900">{rev.userId?.name || "Customer"}</p>
                        <p className="text-[10px] font-bold text-slate-400">
                          {new Date(rev.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <Stars count={rev.rating} />
                  </div>
                  <p className="text-sm font-medium text-slate-600 leading-relaxed italic">
                    "{rev.reviewText}"
                  </p>
                  {rev.likedByProvider && (
                    <div className="mt-2 inline-flex items-center gap-1.5 bg-rose-50 text-rose-600 px-2 py-1 rounded-md">
                      <Heart size={12} className="fill-rose-600" />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Liked by Provider</span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* ── Report Issue ── */}
        <div className="bg-orange-50 border border-orange-100 rounded-[28px] p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-black text-slate-900">Report Provider</h3>
            <p className="text-xs font-semibold text-slate-500">
              Report this provider if there is inappropriate behavior, misleading profile, or fraud.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReportClick}
            className="w-full sm:w-auto bg-orange-100 hover:bg-orange-200 text-orange-600 font-bold text-xs px-6 py-3 rounded-xl flex items-center justify-center gap-2 transition-colors shrink-0"
          >
            <Flag size={15} /> Report Issue
          </button>
        </div>
      </div>

      {isAuthenticated && provider && (
        <>
          <BookingModal
            isOpen={isBookingModalOpen}
            onClose={() => setIsBookingModalOpen(false)}
            provider={provider}
          />
          <ReportModal
            isOpen={isReportModalOpen}
            onClose={() => setIsReportModalOpen(false)}
            reportedId={provider.userId._id}
            reportedName={providerName}
          />
        </>
      )}
    </div>
  );
};

export default ProviderProfileDetail;
