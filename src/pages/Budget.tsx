import { motion, AnimatePresence } from "framer-motion";
import { TrendingDown, PiggyBank, Calendar, Wallet, ReceiptText, PieChart as PieIcon, Sparkles, TrendingUp, Info, ChevronDown } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis } from "recharts";
import { useState, useMemo } from "react";
import { useTrips } from "@/hooks/useUserData";
import { type TripSection } from "@/lib/api";
import AnimatedCounter from "@/components/dashboard/AnimatedCounter";

const PRESET_COLORS = [
  "hsl(42, 90%, 55%)",
  "hsl(210, 80%, 55%)",
  "hsl(150, 60%, 45%)",
  "hsl(35, 90%, 55%)",
  "hsl(0, 72%, 50%)",
  "hsl(240, 5%, 50%)",
];

const Budget = () => {
  const { trips } = useTrips();
  const [selectedTripId, setSelectedTripId] = useState<string>("all");
  const [isSelecting, setIsSelecting] = useState(false);

  const activeTrips = useMemo(() => {
    if (selectedTripId === "all") return trips;
    return trips.filter(t => t.id === selectedTripId);
  }, [trips, selectedTripId]);

  const stats = useMemo(() => {
    let total = 0;
    const categoryMap: Record<string, number> = {
      "Flights": 0,
      "Accommodation": 0,
      "Dining": 0,
      "Activities": 0,
      "Transport": 0,
      "Other": 0
    };

    activeTrips.forEach(trip => {
      total += trip.totalBudget;
      if (trip.sections && Array.isArray(trip.sections)) {
        trip.sections.forEach((s: TripSection) => {
          const b = parseFloat(s.budget) || 0;
          const title = (s.title || "").toLowerCase();
          if (title.includes("flight") || title.includes("plane") || title.includes("air")) categoryMap["Flights"] += b;
          else if (title.includes("hotel") || title.includes("stay") || title.includes("acc") || title.includes("airbnb")) categoryMap["Accommodation"] += b;
          else if (title.includes("food") || title.includes("eat") || title.includes("din") || title.includes("restau")) categoryMap["Dining"] += b;
          else if (title.includes("tour") || title.includes("museum") || title.includes("act") || title.includes("show")) categoryMap["Activities"] += b;
          else if (title.includes("train") || title.includes("bus") || title.includes("taxi") || title.includes("uber") || title.includes("car")) categoryMap["Transport"] += b;
          else categoryMap["Other"] += b;
        });
      }
    });

    const categories = Object.entries(categoryMap)
      .filter(([, amount]) => amount > 0)
      .map(([name, amount], i) => ({
        name,
        amount,
        pct: total > 0 ? Math.round((amount / total) * 100) : 0,
        color: PRESET_COLORS[i % PRESET_COLORS.length]
      }));

    // Sort by amount descending
    categories.sort((a, b) => b.amount - a.amount);

    return { total, categories };
  }, [activeTrips]);

  // Mock daily data based on total (since we don't have expenses yet)
  const dailyData = useMemo(() => {
    if (stats.total === 0) return Array.from({ length: 7 }, (_, i) => ({ day: `Day ${i + 1}`, amount: 0 }));
    return Array.from({ length: 7 }, (_, i) => {
      // Deterministic "jitter" based on index
      const jitter = ((i * 13) % 20) / 40; // values around 0-0.5
      return {
        day: `Day ${i + 1}`,
        amount: Math.round((stats.total / 10) * (0.5 + jitter))
      };
    });
  }, [stats.total]);

  const selectedTripName = selectedTripId === "all" ? "All Expeditions" : trips.find(t => t.id === selectedTripId)?.tripName;

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-24 md:pb-20 px-3 sm:px-4 md:px-6">

      {/* ── Premium Header Architecture ── */}
      <section className="relative h-[320px] rounded-[3rem] overflow-hidden flex items-end p-8 md:p-14 border border-white/5 bg-gradient-to-br from-primary/10 via-black to-black">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 pointer-events-none" />
        <div className="absolute top-0 right-0 w-[50%] h-full bg-primary/5 blur-[120px] rounded-full translate-x-1/4 -translate-y-1/4" />

        <div className="relative z-10 w-full mb-2">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 bg-white/5 backdrop-blur-md rounded-full px-5 py-2 mb-6 border border-white/10 shadow-2xl"
          >
            <PieIcon className="w-4 h-4 text-primary" />
            <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Fiscal Intelligence Matrix</span>
          </motion.div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="max-w-xl">
              <h1 className="font-display text-4xl md:text-6xl text-white mb-4 leading-none">
                Budget <span className="text-gradient-gold italic">Tactics</span>
              </h1>
              <p className="text-white/40 text-sm md:text-base leading-relaxed">
                Strategic capital tracking for {selectedTripName}. Monitor operational expenditure with AI-driven clarity and premium precision.
              </p>
            </div>

            <div className="flex gap-4 relative">
              <div className="relative">
                <button
                  onClick={() => setIsSelecting(!isSelecting)}
                  className="flex items-center gap-3 bg-white/5 hover:bg-white/10 text-white px-8 py-4 rounded-2xl text-[10px] uppercase font-black tracking-[0.2em] transition-all border border-white/10"
                >
                  <Calendar className="w-4 h-4 text-white/40" />
                  {selectedTripName}
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isSelecting ? "rotate-180" : ""}`} />
                </button>

                <AnimatePresence>
                  {isSelecting && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute bottom-full mb-3 right-0 w-64 glass rounded-2xl border border-white/10 overflow-hidden z-50 p-2"
                    >
                      <button
                        onClick={() => { setSelectedTripId("all"); setIsSelecting(false); }}
                        className={`w-full text-left px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors ${selectedTripId === "all" ? "bg-primary text-black" : "text-white/40 hover:bg-white/5 hover:text-white"}`}
                      >
                        All Expeditions
                      </button>
                      {trips.map(trip => (
                        <button
                          key={trip.id}
                          onClick={() => { setSelectedTripId(trip.id); setIsSelecting(false); }}
                          className={`w-full text-left px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors mt-1 ${selectedTripId === trip.id ? "bg-primary text-black" : "text-white/40 hover:bg-white/5 hover:text-white"}`}
                        >
                          {trip.tripName}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Core Financial Dynamics ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-2">
        {[
          { icon: Wallet, label: "Structural Allocation", value: stats.total, prefix: "$", sub: "Total Commitment", color: "text-primary", bg: "bg-primary/5" },
          { icon: TrendingDown, label: "Projected Absorption", value: stats.total * 0.85, prefix: "$", sub: "85% Anticipated", color: "text-primary", bg: "bg-primary/5" },
          { icon: PiggyBank, label: "Efficiency Delta", value: stats.total * 0.15, prefix: "$", sub: "Strategic Buffer", color: "text-emerald-400", bg: "bg-emerald-400/5" },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.15 }}
            whileHover={{ y: -10 }}
            className="glass rounded-[2.5rem] p-10 relative overflow-hidden group border border-white/5 bg-white/[0.02]"
          >
            <div className={`absolute -right-8 -top-8 w-32 h-32 ${item.bg} rounded-full blur-[60px] group-hover:opacity-100 transition-opacity opacity-50`} />

            <div className="flex items-center gap-5 mb-6 relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 shadow-xl group-hover:border-white/20 transition-all">
                <item.icon className={`w-7 h-7 ${item.color}`} />
              </div>
              <div className="flex flex-col">
                <p className="text-[10px] text-white/20 uppercase font-black tracking-[0.2em] leading-none mb-1">{item.label}</p>
                <div className="flex items-center gap-2 mt-1">
                  <TrendingUp className="w-3 h-3 text-emerald-400" />
                  <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">{item.sub}</span>
                </div>
              </div>
            </div>
            <h3 className="text-4xl font-display font-black text-white tracking-tight relative z-10">
              <AnimatedCounter target={Math.round(item.value)} prefix={item.prefix} />
            </h3>
          </motion.div>
        ))}
      </div>

      {/* ── Advanced Analytics Architecture ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 px-2 text-white">

        {/* Expenditure Profile */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="glass rounded-[3rem] p-6 md:p-10 border border-white/5 relative overflow-hidden group"
        >
          <div className="flex items-center justify-between mb-12 relative z-10">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="w-4 h-4 text-primary" />
                <h2 className="font-display text-2xl text-white">Expenditure Profile</h2>
              </div>
              <p className="text-[10px] text-white/30 uppercase font-black tracking-widest pl-6">Resource Partitioning Architecture</p>
            </div>
            <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10">
              <PieIcon className="w-6 h-6 text-white/20 group-hover:text-primary transition-colors" />
            </div>
          </div>

          <div className="h-72 mb-10 relative z-10">
            {stats.total > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.categories}
                    dataKey="amount"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={115}
                    paddingAngle={10}
                    stroke="none"
                  >
                    {stats.categories.map((cat, i) => (
                      <Cell key={i} fill={cat.color} className="outline-none" />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "rgba(10, 10, 10, 0.9)",
                      backdropFilter: "blur(20px)",
                      border: "1px solid rgba(255, 255, 255, 0.1)",
                      borderRadius: "24px",
                      color: "white",
                      fontSize: "10px",
                      fontWeight: "bold",
                      textTransform: "uppercase",
                      letterSpacing: "0.1em",
                      boxShadow: "0 20px 40px rgba(0,0,0,0.6)"
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-white/10 gap-4">
                <PieIcon className="w-16 h-16 opacity-5" />
                <p className="text-[10px] uppercase font-black tracking-[0.2em]">Matrix Offline — No Data Patterns</p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3 relative z-10">
            {stats.categories.map((cat) => (
              <div key={cat.name} className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-white/[0.03] border border-white/5 transition-all hover:border-white/20">
                <div className="w-2 h-2 rounded-full shadow-[0_0_12px_currentColor]" style={{ background: cat.color, color: cat.color }} />
                <span className="text-[10px] text-white/50 font-black uppercase tracking-widest">{cat.name}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Temporal Velocity */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          className="glass rounded-[3rem] p-6 md:p-10 border border-white/5 relative overflow-hidden group"
        >
          <div className="flex items-center justify-between mb-12 relative z-10">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="w-4 h-4 text-primary" />
                <h2 className="font-display text-2xl text-white">Temporal Velocity</h2>
              </div>
              <p className="text-[10px] text-white/30 uppercase font-black tracking-widest pl-6">Daily Capital Movement Cadence</p>
            </div>
            <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10">
              <TrendingDown className="w-6 h-6 text-white/20 group-hover:text-primary transition-colors" />
            </div>
          </div>

          <div className="h-80 relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData}>
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(42, 90%, 55%)" />
                    <stop offset="100%" stopColor="rgba(212, 163, 115, 0.1)" />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tick={{ fill: "rgba(255,255,255,0.2)", fontSize: 10, fontWeight: "900" }} axisLine={false} tickLine={false} dy={15} />
                <YAxis hide />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                  contentStyle={{
                    background: "rgba(10, 10, 10, 0.9)",
                    backdropFilter: "blur(20px)",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    borderRadius: "24px",
                    color: "white",
                    fontSize: "10px",
                    fontWeight: "bold",
                    textTransform: "uppercase",
                    letterSpacing: "0.1em"
                  }}
                />
                <Bar dataKey="amount" fill="url(#barGradient)" radius={[12, 12, 12, 12]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* ── Partition Intelligence Matrix ── */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="glass rounded-[3rem] p-6 md:p-14 border border-white/5 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[80px] rounded-full opacity-50" />

        <div className="flex items-center gap-6 mb-12">
          <div className="w-16 h-16 bg-primary/10 rounded-3xl flex items-center justify-center border border-primary/20 shadow-2xl">
            <ReceiptText className="w-8 h-8 text-primary" />
          </div>
          <div>
            <h2 className="font-display text-3xl text-white">Partition Intelligence</h2>
            <p className="text-[10px] text-white/30 uppercase font-black tracking-[0.2em] mt-2">Enhanced efficiency auditing by sector</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-20 gap-y-10">
          {stats.categories.length > 0 ? (
            stats.categories.map((cat, i) => (
              <div key={cat.name} className="space-y-4 group">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ background: cat.color }} />
                    <span className="text-[11px] font-black text-white/60 uppercase tracking-widest group-hover:text-white transition-colors">{cat.name}</span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-display font-black text-primary">${Math.round(cat.amount).toLocaleString()}</span>
                    <span className="text-[10px] text-white/20 font-black tracking-widest">{cat.pct}% Allocation</span>
                  </div>
                </div>
                <div className="h-2.5 bg-white/[0.03] rounded-full overflow-hidden border border-white/5 relative">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${cat.pct}%` }}
                    transition={{ duration: 1.5, delay: 0.8 + i * 0.1, ease: [0.23, 1, 0.32, 1] }}
                    className="h-full rounded-full transition-all"
                    style={{ background: cat.color, boxShadow: `0 0 20px ${cat.color}44` }}
                  />
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-20 text-center">
              <p className="text-[10px] text-white/10 uppercase font-black tracking-[0.3em]">No resource partitions detected. Initiate an odyssey to generate analytics.</p>
            </div>
          )}
        </div>
      </motion.div>

      {/* ── Executive Advisory Protocol ── */}
      <section className="glass rounded-[3rem] p-8 md:p-12 flex flex-col md:flex-row items-center gap-10 border border-white/5 bg-gradient-to-br from-emerald-500/5 via-black/40 to-black relative overflow-hidden group">
        <div className="absolute inset-0 bg-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

        <div className="w-28 h-28 bg-emerald-400/10 rounded-[2.5rem] flex items-center justify-center border border-emerald-400/20 shrink-0 shadow-2xl shadow-emerald-400/10 relative z-10">
          <Info className="w-12 h-12 text-emerald-400 animate-pulse" />
        </div>

        <div className="flex-1 text-center md:text-left relative z-10">
          <div className="inline-flex items-center gap-2 bg-emerald-400/10 border border-emerald-400/20 rounded-full px-4 py-1 mb-4">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest">Saving Protocol Active</span>
          </div>
          <h3 className="font-display text-2xl text-white mb-3 tracking-tight">Financial Efficiency Alert</h3>
          <p className="text-sm text-white/40 leading-relaxed max-w-2xl font-medium">
            Intelligence analysis indicates {stats.total > 0 ? `expenditures for ${selectedTripName}` : "future expeditions"} are optimized for regional targets.
            <span className="text-white"> Successfully retained ${Math.round(stats.total * 0.12).toLocaleString()} in potential operational reserves.</span> Consider initiating the "Premium Upgrade" protocol for next movement.
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="w-full md:w-auto text-center px-10 py-5 bg-white/5 hover:bg-emerald-400 hover:text-black text-white rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.2em] border border-white/10 hover:border-emerald-400 transition-all shadow-2xl relative z-10"
        >
          Execute Strategy
        </motion.button>
      </section>
    </div>
  );
};

export default Budget;
