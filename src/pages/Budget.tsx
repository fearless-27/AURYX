import { motion } from "framer-motion";
import { TrendingDown, PiggyBank, Calendar, Wallet, ReceiptText, PieChart as PieIcon, Sparkles, TrendingUp, Info } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis } from "recharts";
import AnimatedCounter from "@/components/dashboard/AnimatedCounter";

const categories = [
  { name: "Flights", amount: 1200, pct: 35, color: "hsl(42, 90%, 55%)" },
  { name: "Hotels", amount: 980, pct: 28, color: "hsl(210, 80%, 55%)" },
  { name: "Food", amount: 520, pct: 15, color: "hsl(150, 60%, 45%)" },
  { name: "Activities", amount: 420, pct: 12, color: "hsl(35, 90%, 55%)" },
  { name: "Transport", amount: 200, pct: 6, color: "hsl(0, 72%, 50%)" },
  { name: "Shopping", amount: 140, pct: 4, color: "hsl(240, 5%, 50%)" },
];

const dailyData = [
  { day: "Day 1", amount: 65 },
  { day: "Day 2", amount: 120 },
  { day: "Day 3", amount: 85 },
  { day: "Day 4", amount: 200 },
  { day: "Day 5", amount: 45 },
  { day: "Day 6", amount: 150 },
  { day: "Day 7", amount: 95 },
];

const Budget = () => {
  return (
    <div className="space-y-12 pb-20">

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
                Strategic capital tracking for global movements. Monitor operational expenditure with AI-driven clarity and premium precision.
              </p>
            </div>

            <div className="flex gap-4">
              <button className="flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white px-6 py-4 rounded-2xl text-[10px] uppercase font-black tracking-widest border border-white/10 transition-all">
                <Calendar className="w-4 h-4 text-white/40" />
                Quarterly Review
              </button>
              <button className="flex items-center gap-3 bg-primary text-black px-8 py-4 rounded-2xl text-[10px] uppercase font-black tracking-[0.2em] transition-all hover:scale-105 gold-glow shadow-primary/20">
                <ReceiptText className="w-4 h-4" />
                Data Extract
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Core Financial Dynamics ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-2">
        {[
          { icon: Wallet, label: "Structural Allocation", value: 5000, prefix: "$", sub: "Operational Ceiling", color: "text-primary", bg: "bg-primary/5" },
          { icon: TrendingDown, label: "Current Absorption", value: 3460, prefix: "$", sub: "69.2% Utilization", color: "text-primary", bg: "bg-primary/5" },
          { icon: PiggyBank, label: "Strategic Reserve", value: 1540, prefix: "$", sub: "Efficiency Matrix", color: "text-emerald-400", bg: "bg-emerald-400/5" },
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
              <AnimatedCounter target={item.value} prefix={item.prefix} />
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
          className="glass rounded-[3rem] p-10 border border-white/5 relative overflow-hidden group"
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
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categories}
                  dataKey="amount"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={115}
                  paddingAngle={10}
                  stroke="none"
                >
                  {categories.map((cat, i) => (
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
          </div>

          <div className="flex flex-wrap gap-3 relative z-10">
            {categories.map((cat) => (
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
          className="glass rounded-[3rem] p-10 border border-white/5 relative overflow-hidden group"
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
        className="glass rounded-[3rem] p-10 md:p-14 border border-white/5 relative overflow-hidden"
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
          {categories.map((cat, i) => (
            <div key={cat.name} className="space-y-4 group">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: cat.color }} />
                  <span className="text-[11px] font-black text-white/60 uppercase tracking-widest group-hover:text-white transition-colors">{cat.name}</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-display font-black text-primary">${cat.amount.toLocaleString()}</span>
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
          ))}
        </div>
      </motion.div>

      {/* ── Executive Advisory Protocol ── */}
      <section className="glass rounded-[3rem] p-12 flex flex-col md:flex-row items-center gap-10 border border-white/5 bg-gradient-to-br from-emerald-500/5 via-black/40 to-black relative overflow-hidden group">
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
            Intelligence analysis indicates "Sector: Hospitality" expenditures are 14% below regional targets.
            <span className="text-white"> Successfully retained $480 in operational reserves.</span> Consider initiating the "Premium Upgrade" protocol for the Tokyo Expedition.
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-10 py-5 bg-white/5 hover:bg-emerald-400 hover:text-black text-white rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.2em] border border-white/10 hover:border-emerald-400 transition-all shadow-2xl relative z-10"
        >
          Execute Strategy
        </motion.button>
      </section>
    </div>
  );
};

export default Budget;
