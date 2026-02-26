import { motion } from "framer-motion";
import { Plus, Map, DollarSign, TrendingUp, Globe, Sparkles, ArrowRight, Compass, ShieldCheck, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { useState, useEffect, useRef, lazy, Suspense, useMemo } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useUserData } from "@/hooks/useUserData";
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
import * as Sentry from "@sentry/react";

gsap.registerPlugin(ScrollTrigger);

const MapComponent = lazy(() => import("@/components/dashboard/MapComponent"));

const sampleTrips = [
  { id: "1", title: "Paris Adventure", image: destParis, destination: "Paris, France", dates: "Mar 15 - 22", budget: "$1,200", status: "upcoming" as const },
  { id: "2", title: "Tokyo Discovery", image: destTokyo, destination: "Tokyo, Japan", dates: "Apr 5 - 15", budget: "$2,500", status: "upcoming" as const },
];

const destinations = [
  { name: "Paris", country: "France", image: destParis, rating: 4.8 },
  { name: "Tokyo", country: "Japan", image: destTokyo, rating: 4.9 },
  { name: "Bali", country: "Indonesia", image: destBali, rating: 4.7 },
  { name: "New York", country: "USA", image: destNyc, rating: 4.6 },
];

const tripLocations = [
  { id: "1", name: "Paris, France", lat: 48.8566, lng: 2.3522, description: "Mar 15–22 · Upcoming" },
  { id: "2", name: "Tokyo, Japan", lat: 35.6762, lng: 139.6503, description: "Apr 5–15 · Upcoming" },
  { id: "3", name: "Bali, Indonesia", lat: -8.4095, lng: 115.1889, description: "Feb 1–10 · Completed" },
  { id: "4", name: "New York, USA", lat: 40.7128, lng: -74.0060, description: "Wishlist" },
];

interface SavedTrip {
  id: string;
  tripName: string;
  destination: string;
  startDate: string;
  endDate: string;
  totalBudget: number;
  createdAt: string;
}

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
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const current = texts[textIndex];
    const timeout = setTimeout(() => {
      if (!isDeleting) {
        setDisplayText(current.slice(0, charIndex + 1));
        if (charIndex + 1 === current.length) {
          setTimeout(() => setIsDeleting(true), pause);
        } else {
          setCharIndex(charIndex + 1);
        }
      } else {
        setDisplayText(current.slice(0, charIndex - 1));
        if (charIndex - 1 === 0) {
          setIsDeleting(false);
          setCharIndex(0);
          setTextIndex((textIndex + 1) % texts.length);
        } else {
          setCharIndex(charIndex - 1);
        }
      }
    }, isDeleting ? speed / 2 : speed);
    return () => clearTimeout(timeout);
  }, [charIndex, isDeleting, textIndex, texts, speed, pause]);

  return displayText;
};

const ErrorButton = () => {
  return (
    <button
      className="mt-4 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-2"
      onClick={() => {
        Sentry.captureMessage("Manual Sentry Test");
        throw new Error('This is your first error!');
      }}
    >
      <ShieldCheck className="w-3 h-3" />
      Test Sentry Trace
    </button>
  );
};

const Index = () => {
  const [userName, setUserName] = useState("Explorer");
  const typedText = useTypingEffect(["Traveler", "Explorer", "Adventurer", "Wanderer"]);
  const [savedTrips] = useUserData<SavedTrip[]>("saved_trips", []);

  // Merge user trips with sample trips for the dashboard
  const allTrips = useMemo(() => {
    const userTrips = savedTrips.map((t: SavedTrip) => ({
      id: `user-${t.id}`,
      title: t.tripName,
      image: destParis, // fallback image
      destination: t.destination,
      dates: formatDateRange(t.startDate, t.endDate),
      budget: t.totalBudget > 0 ? `$${t.totalBudget.toLocaleString()}` : "—",
      status: (new Date(t.startDate) > new Date() ? "upcoming" : "completed") as "upcoming" | "completed",
    }));
    return [...userTrips, ...sampleTrips];
  }, [savedTrips]);

  // Compute dynamic stats based on real + sample trips
  const stats = useMemo(() => {
    const total = allTrips.length + 4; // +4 for sample completed trips
    const upcoming = allTrips.filter(t => t.status === "upcoming").length;
    const totalSpent = savedTrips.reduce((sum: number, t: SavedTrip) => sum + (t.totalBudget || 0), 0) + 4280;
    const cities = new Set(allTrips.map(t => t.destination)).size + 2;
    return [
      { icon: Map, label: "Total Trips", value: total.toString(), numValue: total, change: `+${savedTrips.length} your trips` },
      { icon: Globe, label: "Cities Visited", value: cities.toString(), numValue: cities, change: `${cities} unique` },
      { icon: DollarSign, label: "Total Spent", value: `$${totalSpent.toLocaleString()}`, numValue: totalSpent, prefix: "$", change: totalSpent < 5000 ? "Under budget" : "On track" },
      { icon: TrendingUp, label: "Upcoming", value: upcoming.toString(), numValue: upcoming, change: upcoming > 0 ? "Ready to go" : "Plan one!" },
    ];
  }, [allTrips, savedTrips]);

  const heroRef = useRef<HTMLDivElement>(null);
  const heroContentRef = useRef<HTMLDivElement>(null);
  const heroImageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserName(user.displayName || "Explorer");
      }
    });

    // Parallax effect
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
    <div className="space-y-12 pb-20">
      {/* ── Cinematic Hero ── */}
      <section
        ref={heroRef}
        className="relative h-[450px] rounded-[2.5rem] overflow-hidden flex items-center p-8 md:p-12 lg:p-16 border border-white/5"
      >
        <img
          ref={heroImageRef}
          src={heroImage}
          className="absolute inset-0 w-full h-full object-cover scale-125 brightness-50"
          alt="Dashboard Hero"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent" />

        <div ref={heroContentRef} className="relative z-10 max-w-2xl">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md rounded-full px-4 py-2 mb-6 border border-white/10"
          >
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-xs font-semibold text-white uppercase tracking-wider">Premium Dashboard</span>
          </motion.div>

          <h1 className="font-display text-4xl md:text-6xl text-white mb-6 leading-tight">
            Welcome, <br />
            <span className="text-gradient-gold">{userName || typedText}</span>
            <motion.span
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.5, repeat: Infinity }}
              className="inline-block w-[3px] h-[0.8em] bg-primary ml-2 align-middle"
            />
          </h1>

          <p className="text-lg text-white/60 mb-8 max-w-lg">
            Your next grand adventure is just a click away. Track your journeys,
            discover hidden gems, and manage your budget with absolute elegance.
          </p>

          <ErrorButton />

          <div className="flex flex-wrap gap-4">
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

        {/* Floating Stats Badge */}
        <div className="absolute bottom-8 right-8 z-20 hidden xl:flex gap-4">
          <div className="glass p-4 rounded-2xl flex items-center gap-4 border border-white/10 transition-transform hover:-translate-y-2">
            <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center">
              <Compass className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-[10px] text-white/40 uppercase font-bold tracking-widest">Global Status</p>
              <p className="text-sm font-bold text-white uppercase">Explorer Pro</p>
            </div>
          </div>
          <div className="glass p-4 rounded-2xl flex items-center gap-4 border border-white/10 transition-transform hover:-translate-y-2">
            <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-emerald-500" />
            </div>
            <div>
              <p className="text-[10px] text-white/40 uppercase font-bold tracking-widest">Security</p>
              <p className="text-sm font-bold text-white uppercase">Verified Account</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Key Metrics ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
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
              {allTrips.slice(0, 4).map((trip, i) => (
                <TripCard key={trip.id} {...trip} index={i} />
              ))}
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

            <div className="h-[450px] relative bg-[#020202]">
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

          {/* Trending Gems */}
          <section>
            <div className="flex items-center gap-3 mb-8">
              <Sparkles className="w-6 h-6 text-primary" />
              <h2 className="font-display text-2xl text-white">Trending Gems</h2>
            </div>
            <div className="grid grid-cols-2 gap-6">
              {destinations.map((dest, i) => (
                <DestinationCard key={dest.name} {...dest} index={i} />
              ))}
            </div>
          </section>

        </div>

        {/* Right Column: Dynamic Widgets */}
        <div className="space-y-8 lg:sticky lg:top-8 self-start">
          <QuickActions />
          <div className="glass rounded-[2rem] p-8 border border-white/5 relative overflow-hidden group">
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-[60px] group-hover:bg-primary/20 transition-all duration-700" />
            <WeatherWidget />
          </div>
          <TravelTimeline />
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
