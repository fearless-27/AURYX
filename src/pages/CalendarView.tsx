import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Calendar as CalIcon,
  Globe,
  Clock,
  Navigation,
  Sparkles,
  Plane,
  Sun,
  Moon,
  Plus,
  Eye,
} from "lucide-react";
import { useState, useMemo } from "react";
import { useTrips } from "@/hooks/useUserData";

import destParis from "@/assets/dest-paris.jpg";
import destNyc from "@/assets/dest-nyc.jpg";

/* ─── Constants ─── */
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/* ─── Trip Itinerary Data ─── */
interface TripEvent {
  start: number;
  end: number;
  month: number;
  year: number;
  label: string;
  destination: string;
  color: string;
  gradient: string;
  icon: React.ElementType;
  image: string;
}

const sampleEvents: TripEvent[] = [
  {
    start: 1, end: 5, month: 1, year: 2026,
    label: "London Briefing", destination: "London, UK",
    color: "#f59e0b", gradient: "from-amber-500/20 to-amber-500/5",
    icon: Navigation, image: destNyc,
  },
  {
    start: 20, end: 28, month: 1, year: 2026,
    label: "Sydney Opera", destination: "Sydney, AU",
    color: "#d4a373", gradient: "from-primary/20 to-primary/5",
    icon: Globe, image: destParis,
  },
];

/* ─── Helper: get Monday-start week grid ─── */
function buildCalendarGrid(year: number, month: number) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();

  let startPad = firstDay.getDay() - 1;
  if (startPad < 0) startPad = 6;

  const prevMonthDays = new Date(year, month, 0).getDate();
  const cells: { day: number; inMonth: boolean }[] = [];

  for (let i = startPad - 1; i >= 0; i--) {
    cells.push({ day: prevMonthDays - i, inMonth: false });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, inMonth: true });
  }
  const remain = 42 - cells.length;
  for (let d = 1; d <= remain; d++) {
    cells.push({ day: d, inMonth: false });
  }
  return cells;
}

/* ─── Component ─── */
const CalendarView = () => {
  const now = new Date();
  const realMonth = now.getMonth();     // 0-indexed (0 = Jan)
  const realYear = now.getFullYear();
  const realDay = now.getDate();

  const { trips } = useTrips();
  const [currentMonth, setCurrentMonth] = useState(realMonth);
  const [currentYear, setCurrentYear] = useState(realYear);
  const [selectedDay, setSelectedDay] = useState<number | null>(realDay);
  const [view, setView] = useState<"month" | "agenda">("month");

  const tripEvents = useMemo(() => {
    const apiEvents: TripEvent[] = trips.map((t) => {
      const start = new Date(t.startDate);
      const end = new Date(t.endDate);
      return {
        start: start.getDate(),
        end: end.getDate(),
        month: start.getMonth(),
        year: start.getFullYear(),
        label: t.tripName,
        destination: t.destination,
        color: "#d4a373",
        gradient: "from-primary/20 to-primary/5",
        icon: MapPin,
        image: destParis, // fallback
      };
    });
    return apiEvents.length > 0 ? apiEvents : sampleEvents;
  }, [trips]);

  const cells = useMemo(() => buildCalendarGrid(currentYear, currentMonth), [currentYear, currentMonth]);

  // Real-time "today" check — compares against actual current date
  const isToday = (day: number) =>
    day === realDay && currentMonth === realMonth && currentYear === realYear;

  const prev = () => {
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(y => y - 1); }
    else setCurrentMonth(m => m - 1);
    setSelectedDay(null);
  };
  const next = () => {
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(y => y + 1); }
    else setCurrentMonth(m => m + 1);
    setSelectedDay(null);
  };
  const goToToday = () => { setCurrentMonth(realMonth); setCurrentYear(realYear); setSelectedDay(realDay); };

  const getEventForDay = (day: number) =>
    tripEvents.find((e) => e.month === currentMonth && e.year === currentYear && day >= e.start && day <= e.end);
  const selectedEvent = selectedDay ? getEventForDay(selectedDay) : null;
  const monthEvents = tripEvents.filter(e => e.month === currentMonth && e.year === currentYear);

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-24 md:pb-20 px-3 sm:px-4 md:px-6">

      {/* ═══════════════════════════════════════════
          HERO HEADER — with destination photo collage
      ═══════════════════════════════════════════ */}
      <section className="relative rounded-[2rem] overflow-hidden border border-white/[0.06] h-[260px]">
        {/* Background image collage — 4 blurred thumbnails */}
        <div className="absolute inset-0 flex">
          {tripEvents.map((ev) => (
            <div key={ev.label} className="relative flex-1 overflow-hidden">
              <img loading="lazy"
                src={ev.image}
                alt={ev.destination}
                className="absolute inset-0 w-full h-full object-cover"
              />
              {/* Gradient overlay per slice */}
              <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black/90" />
            </div>
          ))}
        </div>
        {/* Extra dark overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/70" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.08] pointer-events-none" />

        <div className="relative z-10 h-full flex flex-col justify-between px-8 md:px-12 py-8">
          {/* Top bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-0 items-start">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center backdrop-blur-xl">
                <CalIcon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="font-display text-2xl text-white leading-none">
                  Mission <span className="text-gradient-gold italic">Schedule</span>
                </h1>
                <p className="text-[10px] text-white/30 font-bold uppercase tracking-[0.25em] mt-1">Travel Timeline · {currentYear}</p>
              </div>
            </motion.div>

            <div className="flex items-center gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={goToToday}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 transition-all backdrop-blur-xl"
              >
                <Sun className="w-3.5 h-3.5" />
                Today
              </motion.button>
              <div className="flex bg-white/[0.06] rounded-xl border border-white/[0.08] overflow-hidden backdrop-blur-xl">
                {(["month", "agenda"] as const).map((v) => (
                  <button
                    key={v}
                    onClick={() => setView(v)}
                    className={`px-4 py-2.5 text-[10px] font-black uppercase tracking-widest transition-all ${view === v ? "bg-white/10 text-white" : "text-white/30 hover:text-white/60"
                      }`}
                  >
                    {v === "month" ? "Grid" : "List"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Month navigation */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.button
                whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }}
                onClick={prev}
                className="w-11 h-11 rounded-xl bg-white/[0.06] border border-white/[0.1] flex items-center justify-center text-white/40 hover:text-white hover:bg-white/[0.12] transition-all backdrop-blur-xl touch-target"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-5 h-5" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }}
                onClick={next}
                className="w-11 h-11 rounded-xl bg-white/[0.06] border border-white/[0.1] flex items-center justify-center text-white/40 hover:text-white hover:bg-white/[0.12] transition-all backdrop-blur-xl touch-target"
                aria-label="Next month"
              >
                <ChevronRight className="w-5 h-5" />
              </motion.button>

              <AnimatePresence mode="wait">
                <motion.h2
                  key={`${currentMonth}-${currentYear}`}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="font-display text-4xl md:text-5xl text-white ml-4 tracking-tight drop-shadow-lg"
                >
                  {MONTHS[currentMonth]} <span className="text-white/25">{currentYear}</span>
                </motion.h2>
              </AnimatePresence>
            </div>

            {/* Mini month pills */}
            <div className="hidden lg:flex gap-1.5">
              {MONTHS_SHORT.map((m, idx) => (
                <button
                  key={m}
                  onClick={() => { setCurrentMonth(idx); setSelectedDay(null); }}
                  className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all backdrop-blur-xl ${idx === currentMonth
                    ? "bg-primary/20 text-primary border border-primary/30"
                    : "text-white/20 hover:text-white/50 hover:bg-white/[0.06]"
                    }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          MAIN — Calendar Grid OR Agenda
      ═══════════════════════════════════════════ */}
      <AnimatePresence mode="wait">
        {view === "month" ? (
          <motion.div
            key="month-view"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8"
          >
            {/* ── Calendar Grid ── */}
            <div className="rounded-[2rem] border border-white/[0.06] bg-[#050505] overflow-hidden">
              {/* Day headers */}
              <div className="grid grid-cols-7 border-b border-white/[0.06]">
                {DAYS.map((d, i) => (
                  <div
                    key={d}
                    className={`py-4 text-center text-[11px] font-black uppercase tracking-[0.2em] ${i >= 5 ? "text-white/10" : "text-white/20"
                      }`}
                  >
                    {d}
                  </div>
                ))}
              </div>

              {/* Day cells — 6 rows */}
              <div className="grid grid-cols-7">
                {cells.map((cell, idx) => {
                  const event = cell.inMonth ? getEventForDay(cell.day) : undefined;
                  const today = cell.inMonth && isToday(cell.day);
                  const selected = cell.inMonth && selectedDay === cell.day;
                  const isWeekend = idx % 7 >= 5;

                  return (
                    <motion.div
                      key={idx}
                      whileHover={cell.inMonth ? { backgroundColor: "rgba(255,255,255,0.03)" } : {}}
                      onClick={() => cell.inMonth && setSelectedDay(cell.day)}
                      className={`
                        relative h-24 md:h-[108px] border-b border-r border-white/[0.04] p-3 transition-all cursor-pointer group
                        ${!cell.inMonth ? "opacity-20 pointer-events-none" : ""}
                        ${selected ? "bg-primary/[0.06] ring-1 ring-inset ring-primary/30" : ""}
                        ${isWeekend && cell.inMonth ? "bg-white/[0.01]" : ""}
                      `}
                    >
                      {/* Day number */}
                      <div className="flex items-center gap-2">
                        <span
                          className={`
                            text-sm font-bold w-8 h-8 flex items-center justify-center rounded-lg transition-all
                            ${today
                              ? "bg-primary text-black font-black shadow-[0_0_20px_hsl(42,90%,55%,0.4)]"
                              : selected
                                ? "bg-white/10 text-white"
                                : "text-white/25 group-hover:text-white/50"
                            }
                          `}
                        >
                          {cell.day}
                        </span>
                        {today && (
                          <span className="text-[8px] font-black text-primary uppercase tracking-widest animate-pulse">Today</span>
                        )}
                      </div>

                      {/* Event indicator with tiny image */}
                      {event && cell.inMonth && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className={`mt-2 px-2 py-1.5 rounded-lg bg-gradient-to-r ${event.gradient} border flex items-center gap-2 overflow-hidden`}
                          style={{ borderColor: `${event.color}33` }}
                        >
                          <img loading="lazy"
                            src={event.image}
                            alt={event.destination}
                            className="w-5 h-5 rounded object-cover shrink-0 ring-1 ring-white/10"
                          />
                          <span className="text-[9px] font-bold truncate" style={{ color: event.color }}>
                            {event.label}
                          </span>
                        </motion.div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* ── Right Sidebar ── */}
            <div className="space-y-6">
              {/* Selected date panel with image */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedDay ?? "none"}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="rounded-[2rem] border border-white/[0.06] bg-[#050505] overflow-hidden"
                >
                  {selectedDay ? (
                    <>
                      {/* Trip Image Cover */}
                      {selectedEvent && (
                        <div className="relative h-40 overflow-hidden">
                          <img loading="lazy"
                            src={selectedEvent.image}
                            alt={selectedEvent.destination}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/60 to-transparent" />
                          <div className="absolute bottom-4 left-6 right-6">
                            <div className="flex items-center gap-2 mb-1">
                              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                              <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest">Active Trip</span>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="p-6">
                        <div className="flex items-center justify-between mb-5">
                          <div>
                            <p className="text-[9px] text-white/25 font-black uppercase tracking-[0.3em] mb-1">Selected</p>
                            <h3 className="font-display text-3xl text-white leading-none">
                              {MONTHS_SHORT[currentMonth]} {selectedDay}
                            </h3>
                          </div>
                          {isToday(selectedDay) && (
                            <div className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20">
                              <span className="text-[9px] font-black text-primary uppercase tracking-widest">Today</span>
                            </div>
                          )}
                        </div>

                        {selectedEvent ? (
                          <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="rounded-xl p-5 border space-y-4"
                            style={{
                              borderColor: `${selectedEvent.color}25`,
                              background: `linear-gradient(135deg, ${selectedEvent.color}0a, transparent)`,
                            }}
                          >
                            <div className="flex items-center gap-4">
                              <div
                                className="w-11 h-11 rounded-xl flex items-center justify-center"
                                style={{ backgroundColor: `${selectedEvent.color}15`, border: `1px solid ${selectedEvent.color}25` }}
                              >
                                <selectedEvent.icon className="w-5 h-5" style={{ color: selectedEvent.color }} />
                              </div>
                              <div>
                                <p className="text-white font-bold text-sm">{selectedEvent.label}</p>
                                <p className="text-white/30 text-[10px] font-medium flex items-center gap-1.5 mt-0.5">
                                  <MapPin className="w-3 h-3" /> {selectedEvent.destination}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: `${selectedEvent.color}12` }}>
                              <span className="text-[10px] text-white/25 font-bold">
                                {MONTHS_SHORT[selectedEvent.month]} {selectedEvent.start}–{selectedEvent.end}
                              </span>
                              <span className="text-[10px] font-bold" style={{ color: selectedEvent.color }}>
                                {selectedEvent.end - selectedEvent.start + 1} days
                              </span>
                            </div>
                          </motion.div>
                        ) : (
                          <div className="flex flex-col items-center justify-center py-8 text-white/10">
                            <Moon className="w-8 h-8 mb-3" />
                            <p className="text-[10px] font-bold uppercase tracking-widest">No trips scheduled</p>
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-16 text-white/10 p-8">
                      <CalIcon className="w-10 h-10 mb-4" />
                      <p className="text-[10px] font-bold uppercase tracking-widest">Select a date</p>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Upcoming Trips — with images */}
              <div className="rounded-[2rem] border border-white/[0.06] bg-[#050505] p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <Sparkles className="w-4 h-4 text-primary" />
                    <h3 className="text-white font-bold text-sm">Upcoming Trips</h3>
                  </div>
                  <button className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-white/30 hover:text-white hover:bg-white/[0.08] transition-all touch-target" aria-label="Add new trip">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-3">
                  {tripEvents.map((event, i) => (
                    <motion.div
                      key={event.label}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.08 }}
                      whileHover={{ x: 4 }}
                      onClick={() => { setCurrentMonth(event.month); setCurrentYear(event.year); setSelectedDay(event.start); }}
                      className="flex items-center gap-3 p-3 rounded-xl cursor-pointer hover:bg-white/[0.03] transition-all group border border-transparent hover:border-white/[0.06]"
                    >
                      {/* Trip thumbnail */}
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 ring-1 ring-white/10 group-hover:ring-white/20 transition-all">
                        <img loading="lazy" src={event.image} alt={event.destination} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white/80 text-xs font-bold truncate group-hover:text-white transition-colors">{event.label}</p>
                        <p className="text-white/25 text-[10px] font-medium mt-0.5">
                          {MONTHS_SHORT[event.month]} {event.start}–{event.end}
                        </p>
                      </div>
                      <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: event.color, boxShadow: `0 0 8px ${event.color}50` }} />
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          /* ═══════════════════════════════════════════
             AGENDA VIEW — with full images
          ═══════════════════════════════════════════ */
          <motion.div
            key="agenda-view"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="rounded-[2rem] border border-white/[0.06] bg-[#050505] overflow-hidden"
          >
            {monthEvents.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-32 text-white/10">
                <CalIcon className="w-14 h-14 mb-6" />
                <p className="text-sm font-bold uppercase tracking-widest mb-2">No trips this month</p>
                <p className="text-xs text-white/20">Navigate to a month with scheduled trips</p>
              </div>
            ) : (
              <div className="divide-y divide-white/[0.04]">
                {monthEvents.map((event, i) => {
                  const days = event.end - event.start + 1;
                  return (
                    <motion.div
                      key={event.label}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="p-6 md:p-10 flex flex-col md:flex-row items-start gap-6 group hover:bg-white/[0.01] transition-all"
                    >
                      {/* Destination photo */}
                      <div className="w-full md:w-44 h-32 md:h-28 rounded-2xl overflow-hidden shrink-0 ring-1 ring-white/10 group-hover:ring-white/20 transition-all">
                        <img loading="lazy"
                          src={event.image}
                          alt={event.destination}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                      </div>

                      {/* Details */}
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <event.icon className="w-5 h-5" style={{ color: event.color }} />
                          <h3 className="text-xl font-display text-white group-hover:text-primary transition-colors">{event.label}</h3>
                        </div>
                        <p className="text-white/30 text-sm flex items-center gap-2 mb-4">
                          <MapPin className="w-3.5 h-3.5" /> {event.destination}
                        </p>
                        <div className="flex flex-wrap items-center gap-4">
                          <span className="text-[10px] font-bold text-white/20 uppercase tracking-wider flex items-center gap-1.5">
                            <Clock className="w-3 h-3" />
                            {MONTHS_SHORT[event.month]} {event.start} — {event.end}, {event.year}
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: event.color }}>
                            {days} day{days > 1 ? "s" : ""}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Confirmed</span>
                          </div>
                        </div>
                      </div>

                      {/* Action */}
                      <button className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/40 hover:text-white hover:bg-white/[0.08] transition-all text-[10px] font-black uppercase tracking-widest shrink-0">
                        <Eye className="w-3.5 h-3.5" />
                        View
                      </button>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══════════════════════════════════════════
          DESTINATION SHOWCASE — Image carousel strip
      ═══════════════════════════════════════════ */}
      <section>
        <div className="flex items-center gap-3 mb-5 px-1">
          <Globe className="w-4 h-4 text-primary" />
          <h3 className="text-white font-bold text-sm">Destination Showcase</h3>
          <span className="text-[9px] text-white/20 font-bold uppercase tracking-widest ml-auto">{tripEvents.length} destinations</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {tripEvents.map((event, i) => (
            <motion.div
              key={event.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.08 }}
              whileHover={{ y: -6, scale: 1.02 }}
              onClick={() => { setCurrentMonth(event.month); setCurrentYear(event.year); setSelectedDay(event.start); }}
              className="relative rounded-2xl overflow-hidden cursor-pointer group border border-white/[0.06] hover:border-white/20 transition-all aspect-[4/3]"
            >
              <img loading="lazy"
                src={event.image}
                alt={event.destination}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: event.color, boxShadow: `0 0 8px ${event.color}` }} />
                  <p className="text-white font-bold text-sm group-hover:text-primary transition-colors">{event.label}</p>
                </div>
                <p className="text-white/40 text-[10px] font-medium flex items-center gap-1.5">
                  <MapPin className="w-3 h-3" /> {event.destination}
                </p>
              </div>
              {/* Date badge */}
              <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-xl border border-white/10">
                <span className="text-[9px] font-black text-white/70 uppercase tracking-wider">{MONTHS_SHORT[event.month]} {event.start}–{event.end}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          FOOTER — Mini stats strip
      ═══════════════════════════════════════════ */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {(() => {
          // Find the next upcoming trip from today
          const today = new Date();
          const todayNum = today.getFullYear() * 10000 + today.getMonth() * 100 + today.getDate();
          const nextTrip = tripEvents
            .map(e => ({ ...e, sortKey: e.year * 10000 + e.month * 100 + e.start }))
            .filter(e => e.sortKey >= todayNum)
            .sort((a, b) => a.sortKey - b.sortKey)[0];
          const nextTripLabel = nextTrip
            ? `${MONTHS_SHORT[nextTrip.month]} ${nextTrip.start}`
            : "None";
          return [
            { label: "Total Trips", value: tripEvents.length.toString(), icon: Globe, accent: "text-primary" },
            { label: "Travel Days", value: tripEvents.reduce((acc, e) => acc + (e.end - e.start + 1), 0).toString(), icon: CalIcon, accent: "text-blue-400" },
            { label: "Countries", value: new Set(tripEvents.map(e => e.destination.split(",")[1]?.trim())).size.toString(), icon: Navigation, accent: "text-emerald-400" },
            { label: "Next Trip", value: nextTripLabel, icon: Plane, accent: "text-amber-400" },
          ];
        })().map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.08 }}
            className="rounded-2xl border border-white/[0.06] bg-[#050505] p-6 flex items-center gap-4 group hover:border-white/10 transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center group-hover:bg-white/[0.06] transition-all">
              <stat.icon className={`w-4 h-4 ${stat.accent}`} />
            </div>
            <div>
              <p className="text-white font-display text-lg leading-none">{stat.value}</p>
              <p className="text-[9px] text-white/20 font-bold uppercase tracking-widest mt-1">{stat.label}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default CalendarView;
