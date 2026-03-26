import { motion } from "framer-motion";
import { Plus, Map, DollarSign, TrendingUp, Globe, Sparkles, ArrowRight, Compass, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { useState, useEffect, useRef, lazy, Suspense, useMemo, useCallback } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useTrips, useFavorites } from "@/hooks/useUserData";
import { type ApiTrip } from "@/lib/api";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import StatCard from "@/components/dashboard/StatCard";
import TripCard from "@/components/dashboard/TripCard";
import DestinationCard from "@/components/dashboard/DestinationCard";
import WeatherWidget from "@/components/dashboard/WeatherWidget";
import QuickActions from "@/components/dashboard/QuickActions";
import TravelTimeline from "@/components/dashboard/TravelTimeline";
import heroImage from "@/assets/hero-travel.jpg";
import destParis from "@/assets/dest-paris.jpg";
import destTokyo from "@/assets/dest-tokyo.jpg";
import destBali from "@/assets/dest-bali.jpg";
import destNyc from "@/assets/dest-nyc.jpg";

gsap.registerPlugin(ScrollTrigger);

const MapComponent = lazy(() => import("@/components/dashboard/MapComponent"));



const destinations = [
  { name: "Paris", country: "France", image: destParis, rating: 4.8 },
  { name: "Tokyo", country: "Japan", image: destTokyo, rating: 4.9 },
  { name: "Bali", country: "Indonesia", image: destBali, rating: 4.7 },
  { name: "New York", country: "USA", image: destNyc, rating: 4.6 },
];

const formatDateRange = (start: string, end: string) => {
  if (!start || !end) return "TBD";
  const s = new Date(start);
  const e = new Date(end);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${months[s.getMonth()]} ${s.getDate()} - ${months[e.getMonth()]} ${e.getDate()}`;
};

const useTypingEffect = (texts: string[], speed = 80, pause = 2000) => {
  const [displayText, setDisplayText] = useState("");
  const [textIndex, setTextIndex] = useState(0);
  const [charVal, setCharVal] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const current = texts[textIndex];
    const timeout = setTimeout(() => {
      if (!isDeleting) {
        setDisplayText(current.slice(0, charVal + 1));
        if (charVal + 1 === current.length) {
          setTimeout(() => setIsDeleting(true), pause);
        } else {
          setCharVal(charVal + 1);
        }
      } else {
        setDisplayText(current.slice(0, charVal - 1));
        if (charVal - 1 === 0) {
          setIsDeleting(false);
          setCharVal(0);
          setTextIndex((textIndex + 1) % texts.length);
        } else {
          setCharVal(charVal - 1);
        }
      }
    }, isDeleting ? speed / 2 : speed);
    return () => clearTimeout(timeout);
  }, [charVal, isDeleting, textIndex, texts, speed, pause]);

  return displayText;
};

const Index = () => {
  const [userName, setUserName] = useState("Explorer");
  const typedText = useTypingEffect(["Traveler", "Explorer", "Adventurer", "Wanderer"]);
  const { trips } = useTrips();
  const { favorites } = useFavorites();

  // Small lookup for common cities to show on map
  const cityCoords: Record<string, { lat: number, lng: number }> = useMemo(() => ({
    "Paris": { lat: 48.8566, lng: 2.3522 },
    "Tokyo": { lat: 35.6762, lng: 139.6503 },
    "Bali": { lat: -8.4095, lng: 115.1889 },
    "New York": { lat: 40.7128, lng: -74.0060 },
    "Rome": { lat: 41.9028, lng: 12.4964 },
    "London": { lat: 51.5074, lng: -0.1278 },
    "Dubai": { lat: 25.2048, lng: 55.2708 },
    "Singapore": { lat: 1.3521, lng: 103.8198 },
  }), []);

  const getCoords = useCallback((dest: string) => {
    const key = Object.keys(cityCoords).find(k => dest.toLowerCase().includes(k.toLowerCase()));
    if (key) return cityCoords[key];

    // Deterministic "random" based on name string for purity
    let hash = 0;
    for (let i = 0; i < dest.length; i++) {
      hash = dest.charCodeAt(i) + ((hash << 5) - hash);
    }
    const lat = 20 + (Math.abs(hash % 40));
    const lng = 10 + (Math.abs((hash / 10) % 80));
    return { lat, lng };
  }, [cityCoords]);

  const allTrips = useMemo(() => {
    const realTrips = trips.map((t: ApiTrip) => ({
      id: t.id,
      title: t.tripName,
      image: `https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80&sig=${t.id}`,
      destination: t.destination,
      dates: formatDateRange(t.startDate, t.endDate),
      budget: `$${(t.totalBudget || 0).toLocaleString()}`,
      status: (new Date(t.startDate) > new Date() ? "upcoming" : "completed") as "upcoming" | "completed",
    }));

    return realTrips;
  }, [trips]);

  const tripLocations = useMemo(() => {
    return trips.map((t: ApiTrip) => ({
      id: t.id,
      name: t.destination,
      ...getCoords(t.destination),
      description: `${formatDateRange(t.startDate, t.endDate)} · ${new Date(t.startDate) > new Date() ? "Upcoming" : "Completed"}`
    }));
  }, [trips, getCoords]);

  const stats = useMemo(() => {
    const total = trips.length;
    const upcomingCount = trips.filter((t: ApiTrip) => new Date(t.startDate) > new Date()).length;
    const totalS = trips.reduce((sum: number, t: ApiTrip) => sum + (t.totalBudget || 0), 0);
    const citiesCount = new Set(trips.map((t: ApiTrip) => t.destination)).size;

    return [
      { icon: Map, label: "Total Trips", value: total.toString(), numValue: total, change: total > 0 ? `+${total} your odysseys` : "Ready to start" },
      { icon: Globe, label: "Cities Visited", value: citiesCount.toString(), numValue: citiesCount, change: citiesCount > 0 ? "Global footprint" : "World awaits" },
      { icon: DollarSign, label: "Total Investment", value: `$${totalS.toLocaleString()}`, numValue: totalS, prefix: "$", change: totalS > 0 ? "Capital committed" : "Planning stage" },
      { icon: TrendingUp, label: "Active Expeditions", value: upcomingCount.toString(), numValue: upcomingCount, change: upcomingCount > 0 ? "Ready for transit" : "In standby" },
    ];
  }, [trips]);

  const heroRef = useRef<HTMLDivElement>(null);
  const heroContentRef = useRef<HTMLDivElement>(null);
  const heroImageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserName(user.displayName || "Explorer");
      }
    });

    if (heroRef.current && heroImageRef.current && heroContentRef.current) {
      gsap.to(heroImageRef.current, {
        yPercent: 30,
        ease: "none",
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true
        }
      });

      gsap.to(heroContentRef.current, {
        yPercent: -20,
        opacity: 0.8,
        ease: "none",
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true
        }
      });
    }

    return () => {
      unsubscribe();
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, []);

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-24 md:pb-20 px-3 sm:px-4 md:px-6">
      {/* ── Cinematic Hero ── */}
      <section
        ref={heroRef}
        className="relative min-h-[380px] md:h-[450px] rounded-[2.5rem] overflow-hidden flex items-center p-6 md:p-12 lg:p-16 border border-white/5"
      >
        <img loading="lazy"
          ref={heroImageRef}
          src={heroImage}
          className="absolute inset-0 w-full h-full object-cover scale-125 brightness-50"
          alt="Dashboard Hero"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent" />

        <div ref={heroContentRef} className="relative z-10 w-full flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md rounded-full px-4 py-2 mb-6 border border-white/10"
          >
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-xs font-semibold text-white uppercase tracking-wider">AURYX</span>
          </motion.div>

          <h1 className="font-display text-3xl sm:text-5xl md:text-6xl text-white mb-6 leading-tight">
            Welcome, <br />
            <span className="text-gradient-gold">{userName || typedText}</span>
            <motion.span
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.5, repeat: Infinity }}
              className="inline-block w-[3px] h-[0.8em] bg-primary ml-2 align-middle"
            />
          </h1>

          <p className="text-lg text-white/60 mb-8 max-w-2xl mx-auto">
            Your next grand adventure is just a click away. Track your journeys,
            discover hidden gems, and manage your budget with absolute elegance.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/dashboard/create-trip"
              className="group relative flex items-center gap-2 bg-primary text-black px-8 py-4 rounded-2xl font-bold transition-all hover:scale-105 gold-glow"
            >
              <Plus className="w-5 h-5" />
              New Journey
            </Link>
            <Link
              to="/dashboard/explore"
              className="flex items-center gap-2 bg-white/5 backdrop-blur-md border border-white/10 text-white px-8 py-4 rounded-2xl font-bold hover:bg-white/10 transition-all"
            >
              Explore World
              <Globe className="w-5 h-5 text-white/40" />
            </Link>
          </div>
        </div>


      </section>

      {/* ── Key Metrics ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i: number) => (
          <StatCard key={stat.label} {...stat} index={i} />
        ))}
      </div>

      {/* ── Main Dashboard Hub ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left Column: Interactive Elements */}
        <div className="lg:col-span-2 space-y-12">

          {/* Upcoming Trips with Premium Cards */}
          <section>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="font-display text-2xl text-white">Your Adventures</h2>
                <p className="text-sm text-white/40">Manage your upcoming and past trips</p>
              </div>
              <Link to="/dashboard/trips" className="bg-white/5 hover:bg-white/10 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 border border-white/5">
                View All Trips <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {allTrips.length > 0 ? (
                allTrips.slice(0, 4).map((trip, i: number) => (
                  <TripCard key={trip.id} {...trip} index={i} />
                ))
              ) : (
                <div className="col-span-full glass rounded-[2rem] p-12 text-center border border-white/5 space-y-6">
                  <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto border border-primary/20">
                    <Compass className="w-10 h-10 text-primary animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-xl font-display text-white mb-2">No Adventures Yet</h3>
                    <p className="text-white/40 max-w-sm mx-auto">Your travel history is currently a blank canvas. Start your odyssey by creating your first trip.</p>
                  </div>
                  <Link
                    to="/dashboard/create-trip"
                    className="inline-flex items-center gap-2 bg-primary text-black px-8 py-3 rounded-xl font-bold hover:scale-105 transition-all gold-glow"
                  >
                    <Plus className="w-5 h-5" />
                    Create Your First Trip
                  </Link>
                </div>
              )}
            </div>
          </section>

          {/* Interactive World Map Section */}
          <section className="glass rounded-[2rem] overflow-hidden border border-white/5">
            <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                  <MapPin className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h2 className="font-display text-xl text-white">Global Footprint</h2>
                  <p className="text-sm text-white/40 italic">Where you've left your mark</p>
                </div>
              </div>
              <div className="hidden sm:flex gap-6">
                <div className="text-right">
                  <p className="text-[10px] text-white/40 uppercase font-bold tracking-widest leading-none">Status</p>
                  <p className="text-sm font-bold text-emerald-500 uppercase">Live</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-white/40 uppercase font-bold tracking-widest leading-none">Zoom</p>
                  <p className="text-sm font-bold text-white uppercase">Dynamic</p>
                </div>
              </div>
            </div>

            <div className="h-[300px] md:h-[450px] relative bg-[#020202]">
              <Suspense fallback={
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
                </div>
              }>
                <MapComponent locations={tripLocations} className="w-full h-full" />
              </Suspense>
            </div>

            <div className="p-6 bg-white/[0.01] flex flex-wrap gap-4 items-center">
              <span className="text-xs text-white/40 font-bold uppercase tracking-widest mr-4">Pinned Destinations:</span>
              {tripLocations.map((loc) => (
                <div key={loc.id} className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/5 text-[11px] text-white/80 hover:bg-white/10 transition-colors cursor-default">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                  {loc.name}
                </div>
              ))}
            </div>
          </section>

          {/* Trending Gems (Now showing real favorites if any) */}
          {favorites.size > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-8">
                <Sparkles className="w-6 h-6 text-primary" />
                <h2 className="font-display text-2xl text-white">Your Favorites</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {Array.from(favorites).slice(0, 4).map((fav, i) => (
                  <DestinationCard key={fav} name={fav} country="Saved Location" image={`https://loremflickr.com/800/600/${encodeURIComponent(fav)},travel/all`} rating={4.8} index={i} />
                ))}
              </div>
            </section>
          )}

          {favorites.size === 0 && trips.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-8">
                <Globe className="w-6 h-6 text-primary" />
                <h2 className="font-display text-2xl text-white">Discover</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 opacity-60 grayscale-[0.3]">
                {destinations.map((dest, i) => (
                  <DestinationCard key={dest.name} {...dest} index={i} />
                ))}
              </div>
            </section>
          )}

        </div>

        {/* Right Column: Dynamic Widgets */}
        <div className="space-y-8 lg:sticky lg:top-8 self-start">
          <QuickActions />
          {trips.length > 0 && (
            <>
              <div className="glass rounded-[2rem] p-8 border border-white/5 relative overflow-hidden group">
                <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-[60px] group-hover:bg-primary/20 transition-all duration-700" />
                <WeatherWidget />
              </div>
              <TravelTimeline />
            </>
          )}
          <div className="glass rounded-[2rem] p-8 border border-white/5 bg-gradient-to-br from-primary/5 to-transparent">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-display text-lg text-white">Pro Tip</h3>
            </div>
            <p className="text-sm text-white/60 leading-relaxed mb-4">
              Did you know booking your next flight on a Tuesday can save you up to 15%? Explore the budget tab for more insights.
            </p>
            <Link to="/dashboard/budget" className="text-xs text-primary font-bold uppercase tracking-widest hover:underline flex items-center gap-1">
              Go to Budget Intelligence <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Index;
