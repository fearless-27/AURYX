import { motion, AnimatePresence } from "framer-motion";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin, Calendar, DollarSign, Clock, Share2, Edit, ChevronDown, ChevronUp, CheckCircle2, Navigation, Sparkles, Activity, ShieldCheck, Trash2 } from "lucide-react";
import { useState, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { useTrips } from "@/hooks/useUserData";
import { type TripSection } from "@/lib/api";

/* Helper to format date range */
const formatDateRange = (start?: string, end?: string) => {
  if (!start || !end) return "Dates Not Set";
  const s = new Date(start);
  const e = new Date(end);
  return `${s.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${e.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
};

interface UIActivity {
  time: string;
  name: string;
  cost: string;
  desc: string;
}

interface UIDay {
  id: number | string;
  day: number;
  title: string;
  description: string;
  cost: string;
  activities: UIActivity[];
}

const TripDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { trips, removeTrip } = useTrips();
  const [expandedDay, setExpandedDay] = useState<number | string | null | undefined>(undefined);
  const [completedActivities, setCompletedActivities] = useState<Set<string>>(new Set());

  const trip = useMemo(() => trips.find(t => t.id === id), [trips, id]);

  // Map backend sections to UI itinerary format
  const itinerary = useMemo<UIDay[]>(() => {
    if (!trip || !trip.sections) return [];
    return trip.sections.map((s: TripSection, idx: number) => ({
      id: s.id || `day-${idx}`,
      day: idx + 1,
      title: s.title || `Phase ${idx + 1}`,
      description: s.description || "",
      cost: s.budget || "0",
      activities: [
        { time: "09:00 AM", name: s.title, cost: s.budget || "0", desc: s.description }
      ]
    }));
  }, [trip]);

  const activeExpandedDay = expandedDay === undefined ? (itinerary[0]?.id ?? null) : expandedDay;

  const toggleActivity = (key: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = new Set(completedActivities);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setCompletedActivities(next);
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this expedition? This action cannot be undone.")) {
      if (id) {
        await removeTrip(id);
        toast({ title: "Odyssey Terminated", description: "Expedition data has been purged." });
        navigate("/dashboard/trips");
      }
    }
  };

  if (!trip) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center text-center space-y-6">
        <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center border border-white/10">
          <Navigation className="w-10 h-10 text-white/20 animate-pulse" />
        </div>
        <div>
          <h2 className="font-display text-3xl text-white">Odyssey Not Found</h2>
          <p className="text-white/40 text-sm mt-2">The coordinates provided do not match any known mission logs.</p>
        </div>
        <Link to="/dashboard/trips" className="bg-primary text-black px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest gold-glow">
          Return to Control
        </Link>
      </div>
    );
  }

  const totalBudget = trip.totalBudget || 0;
  const progressPct = itinerary.length > 0 ? Math.round((completedActivities.size / itinerary.length) * 100) : 0;

  return (
    <div className="space-y-12 pb-24 md:pb-20">

      {/* ── Premium Trip Header ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-4">
        <div className="flex items-center gap-6">
          <Link to="/dashboard/trips" className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-all touch-target" aria-label="Back to My Trips">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2 mb-1">
              <Navigation className="w-3.5 h-3.5 text-primary" />
              <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">Mission Identity #{id?.slice(0, 4)}</span>
            </motion.div>
            <h1 className="font-display text-3xl md:text-4xl text-white">
              {trip.tripName.split(' ')[0]} <span className="text-gradient-gold italic">{trip.tripName.split(' ').slice(1).join(' ') || "Adventure"}</span>
            </h1>
          </div>
        </div>

        <div className="w-full md:w-auto flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              toast({ title: "Link Copied!", description: "Trip link copied to clipboard" });
            }}
            className="flex justify-center items-center gap-2 px-6 py-3 rounded-2xl bg-white/5 border border-white/10 text-[10px] uppercase font-black tracking-widest text-white/40 hover:text-white transition-all shadow-xl"
          >
            <Share2 className="w-3.5 h-3.5" /> Synchronize Link
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate(`/dashboard/edit-trip/${id}`)}
            className="flex justify-center items-center gap-2 px-8 py-3 rounded-2xl bg-primary text-black text-[10px] uppercase font-black tracking-widest gold-glow transition-all"
          >
            <Edit className="w-3.5 h-3.5" /> Re-Calibrate
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05, backgroundColor: "rgba(239, 68, 68, 0.1)", color: "#ef4444" }}
            whileTap={{ scale: 0.95 }}
            onClick={handleDelete}
            className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/20 hover:border-red-500/50 transition-all touch-target"
            aria-label="Delete trip"
            title="Delete Expedition"
          >
            <Trash2 className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {/* ── Cinematic Visual Architecture ── */}
      <section className="relative h-[280px] md:h-[400px] rounded-[3rem] overflow-hidden border border-white/5">
        <motion.img
          src={`https://loremflickr.com/1200/800/${encodeURIComponent(trip.destination.split(',')[0])},travel/all`}
          alt={trip.destination}
          className="w-full h-full object-cover"
          initial={{ scale: 1.1, filter: "brightness(0.3)" }}
          animate={{ scale: 1, filter: "brightness(0.5)" }}
          transition={{ duration: 2, ease: "easeOut" }}
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=2070&auto=format&fit=crop";
            target.onerror = null;
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-90" />

        <div className="absolute bottom-6 md:bottom-10 left-6 md:left-14 right-6 md:right-10 flex flex-col md:flex-row md:items-end justify-between gap-6 md:gap-8">
          <div className="space-y-6">
            <div className="flex flex-wrap gap-4">
              {[
                { icon: MapPin, text: trip.destination, label: "Sector" },
                { icon: Calendar, text: formatDateRange(trip.startDate, trip.endDate), label: "Window" },
                { icon: DollarSign, text: totalBudget.toLocaleString(), label: "Allocation" },
              ].map((item) => (
                <div key={item.label} className="bg-black/40 backdrop-blur-2xl px-6 py-4 rounded-3xl border border-white/10 flex flex-col gap-1">
                  <span className="text-[9px] font-black text-white/20 uppercase tracking-widest">{item.label}</span>
                  <div className="flex items-center gap-2">
                    <item.icon className="w-3.5 h-3.5 text-primary" />
                    <span className="text-sm font-black text-white">{item.text}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="w-full md:w-80 group">
            <div className="glass backdrop-blur-3xl rounded-[2rem] p-6 border border-white/10 relative overflow-hidden">
              <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex items-center justify-between mb-4 relative z-10">
                <span className="text-[10px] font-black text-white uppercase tracking-widest">Protocol Completion</span>
                <span className="text-lg font-display text-primary">{progressPct}%</span>
              </div>
              <div className="h-2 bg-white/5 rounded-full overflow-hidden mb-2">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPct}%` }}
                  className="h-full bg-primary gold-glow"
                />
              </div>
              <p className="text-[9px] text-white/30 text-right uppercase font-black tracking-widest">
                {completedActivities.size} of {itinerary.length} phases concluded
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Resource Allocation Matrix ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 px-4">
        {[
          { label: "Total Resource", value: `$${totalBudget.toLocaleString()}`, icon: DollarSign, color: "text-white" },
          { label: "Projected Cost", value: `$${Math.round(totalBudget * 0.8).toLocaleString()}`, icon: Activity, color: "text-white/60" },
          { label: "Reserve Balance", value: `$${Math.round(totalBudget * 0.2).toLocaleString()}`, icon: ShieldCheck, color: "text-emerald-400" },
          { label: "Completion Status", value: `${progressPct}%`, icon: Sparkles, color: "text-primary" },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + i * 0.1 }}
            whileHover={{ y: -8 }}
            className="glass rounded-3xl p-6 border border-white/5 bg-white/[0.02]"
          >
            <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center mb-4 border border-white/10">
              <item.icon className="w-4 h-4 text-white/40" />
            </div>
            <p className="text-[9px] text-white/20 uppercase font-black tracking-widest mb-1">{item.label}</p>
            <p className={`text-2xl font-display font-medium ${item.color}`}>{item.value}</p>
          </motion.div>
        ))}
      </div>

      {/* ── Operational Itinerary ── */}
      <section className="px-4 space-y-8">
        <div className="flex items-center gap-4">
          <div className="w-px h-10 bg-gradient-to-b from-primary to-transparent" />
          <div>
            <h2 className="font-display text-2xl text-white">Chronicle Sequence</h2>
            <p className="text-[10px] text-white/20 uppercase font-black tracking-widest">Temporal Itinerary Mapping</p>
          </div>
        </div>

        <div className="space-y-6">
          {itinerary.map((day: UIDay, di: number) => (
            <motion.div
              key={day.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + di * 0.1 }}
              className={`glass rounded-[2rem] overflow-hidden border transition-all ${activeExpandedDay === day.id ? "border-primary/20 bg-primary/[0.02]" : "border-white/5"}`}
            >
              <button
                onClick={() => setExpandedDay(activeExpandedDay === day.id ? null : day.id)}
                className="w-full px-6 py-4 md:px-8 md:py-6 flex items-center gap-4 md:gap-6 hover:bg-white/[0.02] transition-colors group"
              >
                <span className={`w-10 h-10 md:w-12 md:h-12 shrink-0 rounded-2xl flex items-center justify-center text-xs md:text-sm font-black transition-all ${activeExpandedDay === day.id ? "bg-primary text-black gold-glow" : "bg-white/5 text-white/20 group-hover:text-white"}`}>
                  0{day.day}
                </span>
                <div className="flex-1 text-left">
                  <h3 className="font-display text-lg text-white group-hover:text-primary transition-colors">{day.title}</h3>
                  <p className="text-[10px] text-white/20 uppercase font-black tracking-widest mt-1">{day.activities.length} Tactical Phases</p>
                </div>
                {activeExpandedDay === day.id ? <ChevronUp className="w-5 h-5 text-primary shrink-0" /> : <ChevronDown className="w-5 h-5 text-white/20 shrink-0" />}
              </button>

              <AnimatePresence>
                {activeExpandedDay === day.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.4, ease: "circOut" }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 md:px-8 pb-6 md:pb-8 pt-2 space-y-3">
                      {day.activities.map((activity: UIActivity, ai: number) => {
                        const key = `${day.id}-${ai}`;
                        const done = completedActivities.has(key);
                        return (
                          <motion.div
                            key={ai}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: ai * 0.05 }}
                            onClick={(e) => toggleActivity(key, e)}
                            className={`p-5 rounded-3xl border flex items-center justify-between cursor-pointer transition-all ${done ? "bg-emerald-400/[0.02] border-emerald-400/20 opacity-60" : "bg-white/[0.03] border-white/5 hover:border-white/20"}`}
                          >
                            <div className="flex items-center gap-6">
                              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${done ? "bg-emerald-400 border-emerald-400" : "border-white/10"}`}>
                                {done && <CheckCircle2 className="w-4 h-4 text-black" />}
                              </div>
                              <div className="flex flex-col gap-1">
                                <div className="flex items-center gap-2">
                                  <Clock className="w-3.5 h-3.5 text-white/20" />
                                  <span className="text-[10px] text-white/20 font-black uppercase tracking-widest">{activity.time}</span>
                                </div>
                                <span className={`text-sm font-medium transition-all ${done ? "line-through text-white/40" : "text-white"}`}>{activity.name}</span>
                                {activity.desc && <p className="text-[10px] text-white/25 italic mt-1">{activity.desc}</p>}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-[9px] text-white/20 uppercase font-black tracking-widest mb-1">Fiscal</div>
                              <span className="text-xs font-black text-primary">${activity.cost}</span>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default TripDetail;
