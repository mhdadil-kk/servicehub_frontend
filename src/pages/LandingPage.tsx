import React, { useEffect, useState, useCallback } from "react";
import { Search, Star, Home, Droplet, Zap, Truck, Calendar, Coffee, AlertCircle } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useServices } from "../hooks/useServices";
import type { IService } from "../types/api.types";
import type { Provider } from "../types/provider.types";
import PublicLayout from "../components/PublicLayout";

const getCategoryIcon = (name: string) => {
  const n = name.toLowerCase();
  if (n.includes("clean")) return Home;
  if (n.includes("plumb")) return Droplet;
  if (n.includes("electric")) return Zap;
  if (n.includes("move")) return Truck;
  if (n.includes("water")) return Droplet;
  return Coffee;
};

const getCategoryColor = (index: number) => {
  const colors = [
    "text-blue-500 bg-blue-50",
    "text-indigo-500 bg-indigo-50",
    "text-amber-500 bg-amber-50",
    "text-rose-500 bg-rose-50",
    "text-emerald-500 bg-emerald-50",
    "text-purple-500 bg-purple-50",
  ];
  return colors[index % colors.length];
};

const LandingPage: React.FC = () => {
  const [categories, setCategories] = useState<IService[]>([]);
  const [featuredProviders, setFeaturedProviders] = useState<Provider[]>([]);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const { fetchActiveServices, browseProviders, loading, loadingProviders } = useServices();
  const location = useLocation();

  const loadLandingData = useCallback(async () => {
    try {
      const [catRes, provRes] = await Promise.all([
        fetchActiveServices(),
        browseProviders({ limit: 3, sortBy: "averageRating", sortOrder: "desc" }),
      ]);
      setFetchError(null);
      setCategories(catRes?.slice(0, 8) || []);
      setFeaturedProviders(provRes?.providers || []);
    } catch (error) {
      console.error("Error fetching landing page data:", error);
      setFetchError("Unable to load services and providers right now.");
    }
  }, [fetchActiveServices, browseProviders]);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchActiveServices(),
      browseProviders({ limit: 3, sortBy: "averageRating", sortOrder: "desc" }),
    ])
      .then(([catRes, provRes]) => {
        if (!active) return;
        setFetchError(null);
        setCategories(catRes?.slice(0, 8) || []);
        setFeaturedProviders(provRes?.providers || []);
      })
      .catch((error) => {
        if (!active) return;
        console.error("Error fetching landing page data:", error);
        setFetchError("Unable to load services and providers right now.");
      });
    return () => {
      active = false;
    };
  }, [fetchActiveServices, browseProviders]);

  useEffect(() => {
    if (location.hash) {
      const el = document.querySelector(location.hash);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, [location.hash]);

  const isLoading = loading || loadingProviders;

  return (
    <PublicLayout>
      {/* --- HERO SECTION --- */}
      <section className="relative pt-24 pb-28 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-gradient-to-b from-blue-50/50 to-transparent -z-10" />

        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-6xl font-black text-slate-900 leading-[1.1] tracking-tight">
            Book Trusted Local <span className="text-blue-600">Services</span> Easily
          </h1>
          <p className="mt-6 text-lg text-slate-500 font-medium max-w-2xl mx-auto leading-relaxed">
            Find and compare verified local professionals for home cleaning, plumbing, electrical work, and more in just a few clicks.
          </p>

          <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/browse"
              className="bg-blue-600 text-white px-10 py-4 rounded-full font-black text-base shadow-2xl shadow-blue-200 hover:bg-blue-700 hover:-translate-y-1 transition-all"
            >
              Browse Services
            </Link>
            <Link
              to="/register?role=provider"
              className="bg-white text-slate-900 border-2 border-slate-100 px-10 py-4 rounded-full font-black text-base hover:bg-slate-50 hover:-translate-y-1 transition-all"
            >
              Join as a Professional
            </Link>
          </div>

          {categories.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs font-bold uppercase tracking-widest text-slate-400">
              <span>Popular:</span>
              {categories.slice(0, 3).map((cat) => (
                <Link
                  key={cat._id}
                  to={`/browse?category=${encodeURIComponent(cat._id)}`}
                  className="text-slate-600 hover:text-blue-600 underline underline-offset-4 decoration-slate-200"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* --- POPULAR CATEGORIES --- */}
      <section id="services" className="py-24 bg-slate-50/50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <h2 className="text-3xl font-black text-slate-900">Service Categories</h2>
              <p className="text-slate-500 font-medium mt-1">Select a category to view available professionals</p>
            </div>
            <Link to="/browse" className="text-blue-600 font-black text-sm hover:underline flex items-center gap-1">
              Explore All Categories <span>&rarr;</span>
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white p-8 rounded-3xl border border-slate-100 animate-pulse">
                  <div className="w-16 h-16 bg-slate-100 rounded-2xl mx-auto mb-6"></div>
                  <div className="h-4 bg-slate-100 rounded w-3/4 mx-auto mb-2"></div>
                  <div className="h-3 bg-slate-100 rounded w-1/2 mx-auto"></div>
                </div>
              ))}
            </div>
          ) : fetchError ? (
            <div className="bg-red-50 rounded-3xl border border-red-100 p-8 text-center space-y-3">
              <AlertCircle size={28} className="text-red-400 mx-auto" />
              <p className="font-black text-slate-800">{fetchError}</p>
              <button
                type="button"
                onClick={() => {
                  setFetchError(null);
                  void loadLandingData();
                }}
                className="bg-red-500 text-white font-black text-xs px-5 py-2.5 rounded-xl hover:bg-red-600 transition-colors"
              >
                Retry
              </button>
            </div>
          ) : categories.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-100 p-10 text-center space-y-2">
              <p className="font-black text-slate-700">No service categories available yet.</p>
              <p className="text-xs text-slate-400">Please check back shortly as categories are added.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {categories.map((cat, i) => {
                const Icon = getCategoryIcon(cat.name);
                const colorClass = getCategoryColor(i);
                return (
                  <Link
                    to={`/browse?category=${encodeURIComponent(cat._id)}`}
                    key={cat._id}
                    className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group cursor-pointer text-center block"
                  >
                    <div className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 ${colorClass}`}>
                      <Icon size={28} />
                    </div>
                    <h3 className="font-black text-slate-900 mb-1">{cat.name}</h3>
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">View Providers</p>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* --- FEATURED PROVIDERS --- */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <h2 className="text-3xl font-black text-slate-900">Featured Providers</h2>
              <p className="text-slate-500 font-medium mt-1">Verified professionals currently available on ServiceHub</p>
            </div>
            <Link to="/browse" className="text-blue-600 font-black text-sm hover:underline flex items-center gap-1">
              View All Providers <span>&rarr;</span>
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-[32px] overflow-hidden border border-slate-100 h-96 animate-pulse">
                  <div className="h-56 bg-slate-100"></div>
                  <div className="p-8">
                    <div className="h-4 bg-slate-100 rounded w-1/2 mb-2"></div>
                    <div className="h-4 bg-slate-100 rounded w-1/3"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : fetchError ? (
            <div className="bg-red-50 rounded-3xl border border-red-100 p-8 text-center space-y-3">
              <AlertCircle size={28} className="text-red-400 mx-auto" />
              <p className="font-black text-slate-800">{fetchError}</p>
              <button
                type="button"
                onClick={() => {
                  setFetchError(null);
                  void loadLandingData();
                }}
                className="bg-red-500 text-white font-black text-xs px-5 py-2.5 rounded-xl hover:bg-red-600 transition-colors"
              >
                Retry
              </button>
            </div>
          ) : featuredProviders.length === 0 ? (
            <div className="bg-slate-50 rounded-3xl border border-slate-100 p-10 text-center space-y-2">
              <p className="font-black text-slate-700">No providers available yet.</p>
              <p className="text-xs text-slate-400">Are you a local service professional? Join ServiceHub to list your services.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {featuredProviders.map((p) => {
                const providerName = p.userId?.name || "Provider";
                const avatarUrl =
                  p.profilePhoto ||
                  p.userId?.profilePhoto ||
                  `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(providerName)}`;
                const hasReviews = (p.totalReviews ?? 0) > 0 && typeof p.averageRating === "number" && p.averageRating > 0;

                return (
                  <div key={p._id} className="bg-white rounded-[32px] overflow-hidden border border-slate-100 shadow-sm hover:shadow-2xl transition-all group">
                    <div className="relative h-56 overflow-hidden bg-slate-100">
                      <img
                        src={avatarUrl}
                        alt={providerName}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-1.5 shadow-sm">
                        <Star size={14} className={hasReviews ? "text-amber-500 fill-amber-500" : "text-slate-300"} />
                        <span className="text-[11px] font-black text-slate-900">
                          {hasReviews ? `${p.averageRating!.toFixed(1)} (${p.totalReviews})` : "New"}
                        </span>
                      </div>
                    </div>
                    <div className="p-8">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-xl font-black text-slate-900">{providerName}</h3>
                          <p className="text-sm font-bold text-blue-600">{p.serviceId?.name || "Service Provider"}</p>
                        </div>
                        <div className="w-10 h-10 rounded-full border-2 border-white shadow-md overflow-hidden -mt-12 relative z-10 bg-white">
                          <img src={avatarUrl} alt={providerName} className="w-full h-full object-cover" />
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Starts at</p>
                          <p className="text-2xl font-black text-slate-900">
                            {p.hourlyRate ? (
                              <>
                                ₹{p.hourlyRate}
                                <span className="text-sm text-slate-400">/hr</span>
                              </>
                            ) : (
                              <span className="text-sm text-slate-500">Rate on request</span>
                            )}
                          </p>
                        </div>
                        <Link
                          to={`/providers/${p._id}`}
                          className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold text-xs hover:bg-blue-600 transition-colors"
                        >
                          View Profile
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* --- HOW IT WORKS --- */}
      <section id="how-it-works" className="py-24 bg-slate-50/50">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-black text-slate-900 mb-4">How It Works</h2>
          <p className="text-slate-500 font-medium mb-16 italic">Book your next service in 3 simple steps</p>

          <div className="relative flex flex-col md:flex-row justify-between items-center gap-12 md:gap-4">
            <div className="absolute top-1/2 left-1/4 right-1/4 h-px border-t-2 border-dotted border-slate-200 -z-10 hidden md:block" />

            {[
              { icon: Search, title: "1. Find", desc: "Search for any local service and compare ratings and rates from verified pros." },
              { icon: Calendar, title: "2. Book", desc: "Choose a convenient time slot and book instantly with our secure payment system." },
              { icon: Coffee, title: "3. Relax", desc: "Your professional arrives on time and gets the job done right." },
            ].map((step, i) => (
              <div key={i} className="flex-1 max-w-xs bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                <div className="w-16 h-16 mx-auto bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-6 transition-transform hover:scale-110">
                  <step.icon size={28} />
                </div>
                <h3 className="text-xl font-black text-slate-900 mb-3">{step.title}</h3>
                <p className="text-sm font-medium text-slate-500 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default LandingPage;
