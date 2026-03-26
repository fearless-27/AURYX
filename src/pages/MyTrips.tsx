import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useTrips } from "@/hooks/useUserData";
import TripCard from "@/components/dashboard/TripCard";
import LocationSearch from "@/components/ui/LocationSearch";
import { Trash2 } from "lucide-react";
const filters = ["All", "Upcoming", "Completed"] as const;

import { motion, AnimatePresence } from "framer-motion";
import { Grid3X3, List, Plus, Map, Calendar, Bookmark, MapPin } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

/* Helper to format date range */
const formatDateRange = (start: string, end: string) => {
  if (!start || !end) return "TBD";
  const s = new Date(start);
  const e = new Date(end);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${months[s.getMonth()]} ${s.getDate()} - ${months[e.getMonth()]} ${e.getDate()}`;
};



const MyTrips = () => {
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const { trips, removeTrip, isLoading } = useTrips();

  // Get actual user trips
  const allTrips = useMemo(() => {
    return trips.map((t) => ({
      id: t.id,
      title: t.tripName,
      image: `https://loremflickr.com/800/600/${encodeURIComponent(t.destination.split(',')[0])},travel/all`,
      destination: t.destination,
      dates: formatDateRange(t.startDate, t.endDate),
      budget: t.totalBudget > 0 ? `$${t.totalBudget.toLocaleString()}` : "—",
      status: (new Date(t.startDate) > new Date() ? "upcoming" : "completed") as "upcoming" | "completed",
    }));
  }, [trips]);

  const filtered = allTrips.filter((trip) => {
    const matchFilter = activeFilter === "All" || trip.status === activeFilter.toLowerCase();
    const matchSearch = trip.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.destination.toLowerCase().includes(searchQuery.toLowerCase());
    return matchFilter && matchSearch;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-24 md:pb-20 px-3 sm:px-4 md:px-6">

      {/* ── Premium Journeys Header ── */}
      <section className="relative h-[200px] md:h-[300px] rounded-[2.5rem] overflow-hidden flex items-end p-8 md:p-12 border border-white/5 bg-gradient-to-br from-primary/10 via-black to-black">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 pointer-events-none" />
        <div className="absolute top-1/2 right-0 w-[40%] h-full bg-primary/5 blur-[100px] rounded-full translate-x-1/2 -translate-y-1/2" />

        <div className="relative z-10 w-full mb-4 flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 bg-white/5 backdrop-blur-md rounded-full px-4 py-1.5 mb-6 border border-white/10"
          >
            <Map className="w-3.5 h-3.5 text-primary" />
            <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Mission Archives</span>
          </motion.div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 w-full max-w-5xl">
            <div className="text-left">
              <h1 className="font-display text-4xl md:text-5xl text-white mb-2">
                My <span className="text-gradient-gold italic">Journeys</span>
              </h1>
              <p className="text-white/40 max-w-xl text-sm leading-relaxed">
                A curated chronicle of your global explorations. From historical landmarks to modern marvels.
              </p>
            </div>

            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="shrink-0">
              <Link
                to="/dashboard/create-trip"
                className="group relative flex items-center gap-2 bg-primary text-black px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all gold-glow"
              >
                <Plus className="w-4 h-4" /> New Expedition
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Search & Filter Management ── */}
      <div className="flex flex-col lg:flex-row gap-8 items-center px-4">
        {/* Search Architecture */}
        <div className="relative flex-1 w-full group">
          <LocationSearch
            onSelect={(loc: { display_name: string }) => setSearchQuery(loc.display_name)}
            placeholder="Locate any global monument or city..."
            initialValue={searchQuery}
          />
        </div>

        <div className="flex flex-wrap gap-4 md:gap-6 items-center w-full lg:w-auto">
          <div className="flex overflow-x-auto no-scrollbar max-w-[calc(100vw-2rem)] md:max-w-none p-1.5 bg-white/[0.03] backdrop-blur-xl rounded-full border border-white/5">
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`px-4 md:px-8 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-all duration-300 whitespace-nowrap ${activeFilter === f
                  ? "bg-[#fab428] text-black shadow-[0_0_20px_rgba(250,180,40,0.4)]"
                  : "text-white/40 hover:text-white"
                  }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="flex p-1.5 bg-white/[0.03] backdrop-blur-xl rounded-full border border-white/5 h-[52px]">
            <button
              onClick={() => setViewMode("grid")}
              className={`w-12 h-full rounded-full transition-all flex items-center justify-center touch-target ${viewMode === "grid" ? "bg-white/10 text-white shadow-inner" : "text-white/20 hover:text-white/40"}`}
              aria-label="Grid view"
              title="Grid View"
            >
              <Grid3X3 className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`w-12 h-full rounded-full transition-all flex items-center justify-center touch-target ${viewMode === "list" ? "bg-white/10 text-white shadow-inner" : "text-white/20 hover:text-white/40"}`}
              aria-label="List view"
              title="List View"
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Trip Archive Display ── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={viewMode + activeFilter + (isLoading ? "loading" : "loaded")}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -30 }}
          className={viewMode === "grid"
            ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            : "space-y-4"
          }
        >
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              viewMode === "grid" ? (
                <div key={i} className="glass rounded-xl overflow-hidden h-[340px] flex flex-col">
                  <Skeleton className="h-44 w-full" />
                  <div className="p-4 space-y-4 flex-1">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <div className="pt-4 border-t border-white/5 flex justify-between">
                      <Skeleton className="h-4 w-1/4" />
                      <Skeleton className="h-4 w-1/4" />
                    </div>
                  </div>
                </div>
              ) : (
                <div key={i} className="glass flex items-center gap-6 p-4 rounded-[1.5rem] border border-white/5">
                  <Skeleton className="w-24 h-20 rounded-xl shrink-0" />
                  <div className="flex-1 space-y-3">
                    <Skeleton className="h-6 w-1/2" />
                    <Skeleton className="h-4 w-1/3" />
                  </div>
                  <Skeleton className="w-24 h-12 rounded-xl" />
                </div>
              )
            ))
          ) : (
            filtered.map((trip, i) =>
              viewMode === "grid" ? (
                <TripCard key={trip.id} {...trip} index={i} onDelete={removeTrip} />
              ) : (
                <motion.div
                  key={trip.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link
                    to={`/dashboard/trips/${trip.id}`}
                    className="glass flex items-center gap-4 md:gap-6 p-3 md:p-4 rounded-[1.5rem] border border-white/5 transition-all hover:bg-white/[0.05] group"
                  >
                    <div className="w-24 h-20 rounded-xl overflow-hidden shrink-0 border border-white/10">
                      <img loading="lazy" src={trip.image} alt={trip.title} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-display font-black text-lg text-white group-hover:text-primary transition-colors truncate">{trip.title}</h3>
                        <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${trip.status === "upcoming" ? "bg-primary/20 text-primary border border-primary/20" : "bg-white/5 text-white/40 border border-white/5"}`}>
                          {trip.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-white/40 font-bold uppercase tracking-widest">
                        <div className="flex items-center gap-1.5"><MapPin className="w-3 h-3" /> {trip.destination}</div>
                        <div className="flex items-center gap-1.5"><Calendar className="w-3 h-3" /> {trip.dates}</div>
                      </div>
                    </div>

                    <div className="hidden sm:block text-right px-2 md:px-4">
                      <p className="text-[9px] md:text-[10px] text-white/20 uppercase font-black tracking-widest mb-1">Budget Allocation</p>
                      <p className="font-display text-lg md:text-xl text-primary">{trip.budget}</p>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.1, color: "#ef4444" }}
                      whileTap={{ scale: 0.9 }}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (window.confirm(`Delete expedition to ${trip.destination}?`)) {
                          removeTrip(trip.id);
                        }
                      }}
                      className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 text-white/20 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </motion.button>
                  </Link>
                </motion.div>
              )
            )
          )}
        </motion.div>
      </AnimatePresence >

      {/* ── Empty State ── */}
      {
        filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-32 space-y-6 border border-white/5 rounded-[3rem] bg-white/[0.01]"
          >
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center border border-white/10 border-dashed animate-pulse">
              <Bookmark className="w-8 h-8 text-white/10" />
            </div>
            <div className="text-center">
              <h3 className="font-display text-xl text-white mb-2">No Chronicles Found</h3>
              <p className="text-sm text-white/40 max-w-md px-8 text-center">Your discovery history is currently empty or doesn't match the current search criteria.</p>
            </div>
            <Link to="/dashboard/create-trip" className="flex items-center gap-2 text-xs font-black text-primary uppercase tracking-widest hover:underline">
              Initiate Your First Journey <Plus className="w-4 h-4" />
            </Link>
          </motion.div>
        )
      }
    </div >
  );
};

export default MyTrips;
