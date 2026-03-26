import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo, useEffect, useRef } from "react";
import {
  MapPin, DollarSign, Plus, X, Sparkles, Check, ArrowLeft, ArrowRight,
  Plane, Navigation, Layout, Bookmark, Users, Calendar, Heart,
  Compass, Sun, Mountain, TreePalm, Building, Ship,
  Camera, Clock
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useTrips } from "@/hooks/useUserData";

import LocationSearch from "@/components/ui/LocationSearch";

import destParis from "@/assets/dest-paris.jpg";
import destTokyo from "@/assets/dest-tokyo.jpg";
import destBali from "@/assets/dest-bali.jpg";
import destNyc from "@/assets/dest-nyc.jpg";

/* ─── Destination Data ─── */
const popularDestinations = [
  { name: "Paris", country: "France", image: destParis, emoji: "🇫🇷" },
  { name: "Tokyo", country: "Japan", image: destTokyo, emoji: "🇯🇵" },
  { name: "Bali", country: "Indonesia", image: destBali, emoji: "🇮🇩" },
  { name: "New York", country: "USA", image: destNyc, emoji: "🇺🇸" },
  { name: "London", country: "UK", image: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=400&q=80", emoji: "🇬🇧" },
  { name: "Rome", country: "Italy", image: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=400&q=80", emoji: "🇮🇹" },
  { name: "Santorini", country: "Greece", image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=400&q=80", emoji: "🇬🇷" },
  { name: "Dubai", country: "UAE", image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=400&q=80", emoji: "🇦🇪" },
  { name: "Sydney", country: "Australia", image: "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=400&q=80", emoji: "🇦🇺" },
  { name: "Barcelona", country: "Spain", image: "https://images.unsplash.com/photo-1583422409516-2895a77efded?w=400&q=80", emoji: "🇪🇸" },
  { name: "Maldives", country: "Maldives", image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=400&q=80", emoji: "🇲🇻" },
  { name: "Singapore", country: "Singapore", image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=400&q=80", emoji: "🇸🇬" },
];

const travelStyles = [
  { id: "adventure", label: "Adventure", icon: Mountain, desc: "Hiking, trekking & thrills", color: "#22c55e" },
  { id: "relaxation", label: "Relaxation", icon: TreePalm, desc: "Beaches, spas & sunsets", color: "#06b6d4" },
  { id: "cultural", label: "Cultural", icon: Building, desc: "Museums, history & art", color: "#f59e0b" },
  { id: "romance", label: "Romance", icon: Heart, desc: "Couples & honeymoon", color: "#ec4899" },
  { id: "photography", label: "Photography", icon: Camera, desc: "Scenic shots & landscapes", color: "#8b5cf6" },
  { id: "cruise", label: "Cruise", icon: Ship, desc: "Island hopping & ocean", color: "#3b82f6" },
];

interface Section {
  id: number;
  title: string;
  description: string;
  dateFrom: string;
  dateTo: string;
  budget: string;
}

const steps = ["Destination", "Details", "Itinerary", "Review"];

const CreateTrip = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { toast } = useToast();
  const { addTrip, editTrip, trips } = useTrips();

  // Step
  const [step, setStep] = useState(0);

  // Step 1 — Destination
  const [destination, setDestination] = useState("");
  const [selectedDest, setSelectedDest] = useState<typeof popularDestinations[0] | null>(null);

  // Step 2 — Details
  const [tripName, setTripName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [description, setDescription] = useState("");
  const [travelers, setTravelers] = useState(1);
  const [selectedStyle, setSelectedStyle] = useState("");
  const [destinationImage, setDestinationImage] = useState<string | null>(null);

  // Step 3 — Itinerary
  const [sections, setSections] = useState<Section[]>([
    { id: 1, title: "Travel & Arrival", description: "", dateFrom: "", dateTo: "", budget: "" },
  ]);

  const isEdit = !!id;

  const initializedIdRef = useRef<string | null>(null);

  // Load existing trip data if in edit mode
  useEffect(() => {
    if (isEdit && trips.length > 0) {
      // Only initialize once for each unique ID
      if (initializedIdRef.current === id) return;

      const trip = trips.find(t => t.id === id);
      if (trip) {
        setDestination(trip.destination);
        setTripName(trip.tripName);
        setStartDate(trip.startDate);
        setEndDate(trip.endDate);
        setDescription(trip.description || "");
        setTravelers(trip.travelers);
        setSelectedStyle(trip.style || "");
        setSections(trip.sections.map(s => ({
          id: s.id,
          title: s.title,
          description: s.description,
          dateFrom: s.dateFrom || "",
          dateTo: s.dateTo || "",
          budget: s.budget
        })));

        // Try to match selectedDest if it was a popular one
        const matched = popularDestinations.find(d => `${d.name}, ${d.country}` === trip.destination);
        if (matched) {
          setSelectedDest(matched);
          setDestinationImage(matched.image);
        } else {
          // Dynamic unsplash for custom dests
          const cityName = trip.destination.split(',')[0];
          setDestinationImage(`https://loremflickr.com/1200/800/${encodeURIComponent(cityName)},travel/all`);
        }

        initializedIdRef.current = id ?? null;
      }
    }
  }, [id, isEdit, trips]);

  const filteredDests = useMemo(() =>
    popularDestinations.filter(d =>
      d.name.toLowerCase().includes(destination.toLowerCase()) ||
      d.country.toLowerCase().includes(destination.toLowerCase())
    ),
    [destination]
  );

  const addSection = () => {
    setSections([...sections, { id: Date.now(), title: "", description: "", dateFrom: "", dateTo: "", budget: "" }]);
  };
  const removeSection = (id: number) => {
    if (sections.length > 1) setSections(sections.filter((s) => s.id !== id));
  };
  const updateSection = (id: number, field: keyof Section, value: string) => {
    setSections(sections.map((s) => s.id === id ? { ...s, [field]: value } : s));
  };

  const totalBudget = sections.reduce((sum, s) => sum + (parseFloat(s.budget) || 0), 0);

  const tripDays = useMemo(() => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    return Math.max(0, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
  }, [startDate, endDate]);

  const handleSelectDest = (dest: typeof popularDestinations[0] | { display_name: string }) => {
    if ('name' in dest) {
      setSelectedDest(dest);
      setDestination(`${dest.name}, ${dest.country}`);
      setDestinationImage(dest.image);
      if (!tripName) setTripName(`${dest.name} Adventure`);
    } else {
      setSelectedDest(null);
      setDestination(dest.display_name);

      // Generate a dynamic Unsplash image based on the destination name
      const cityName = dest.display_name.split(',')[0].trim();
      const dynamicImage = `https://loremflickr.com/1200/800/${encodeURIComponent(cityName)},travel/all`;
      setDestinationImage(dynamicImage);

      if (!tripName) {
        setTripName(`${cityName} Adventure`);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isEdit) {
      await editTrip(id, {
        tripName,
        destination,
        startDate,
        endDate,
        description,
        travelers,
        style: selectedStyle,
        totalBudget,
        sections,
      });
      toast({ title: "Odyssey Re-Calibrated ✓", description: `"${tripName}" has been updated in your mission logs.` });
    } else {
      await addTrip({
        tripName,
        destination,
        startDate,
        endDate,
        description,
        travelers,
        style: selectedStyle,
        totalBudget,
        sections,
      });
      toast({ title: "Odyssey Committed ✓", description: `"${tripName}" has been saved to your trip archives.` });
    }
    navigate("/dashboard/trips");
  };

  const canAdvance = () => {
    if (step === 0) return !!destination;
    if (step === 1) return !!tripName && !!startDate && !!endDate;
    return true;
  };

  const inputClasses = "w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-5 py-4 text-sm text-white placeholder:text-white/15 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all focus:border-primary/30 hover:border-white/15";
  const labelClasses = "text-[10px] text-white/25 uppercase font-black tracking-widest ml-1 mb-2 block";

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-24 md:pb-20 px-3 sm:px-0">

      {/* ═══════════════════════════════════════════
          HERO HEADER
      ═══════════════════════════════════════════ */}
      <section className="relative rounded-[2rem] overflow-hidden border border-white/[0.06] h-[220px]">
        {/* Dynamic background based on selected destination */}
        <div className="absolute inset-0">
          {destinationImage ? (
            <img loading="lazy" 
              src={destinationImage} 
              alt="" 
              className="w-full h-full object-cover transition-all duration-1000" 
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=2070&auto=format&fit=crop";
                target.onerror = null;
              }}
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-black to-black" />
          )}
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/70 to-black/50" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.06] pointer-events-none" />

        <div className="relative z-10 h-full flex flex-col justify-end px-8 md:px-12 pb-7">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5 mb-4 backdrop-blur-xl">
              <Navigation className="w-3.5 h-3.5 text-primary" />
              <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Expedition Command</span>
            </div>
            <h1 className="font-display text-3xl md:text-5xl text-white leading-tight">
              {isEdit ? "Re-Calibrate" : "Plot New"} <span className="text-gradient-gold italic">Odyssey</span>
            </h1>
            <p className="text-white/30 text-sm mt-2 max-w-lg">Design your next adventure — choose a destination, set your dates, and build your itinerary.</p>
          </motion.div>
        </div>
      </section>

      {/* ── STEP PROGRESS ── */}
      <div className="flex items-center justify-between w-full max-w-4xl mx-auto px-4">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-2.5 relative">
              <motion.button
                onClick={() => i <= step && setStep(i)}
                whileHover={i <= step ? { scale: 1.1 } : {}}
                className={`w-11 h-11 rounded-xl flex items-center justify-center text-xs font-black transition-all border ${step === i
                  ? "bg-primary text-black border-primary shadow-lg shadow-primary/20"
                  : step > i
                    ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/20"
                    : "bg-white/[0.03] border-white/[0.06] text-white/15"
                  }`}
              >
                {step > i ? <Check className="w-4.5 h-4.5" /> : <span>0{i + 1}</span>}
              </motion.button>
              <span className={`hidden sm:block text-[9px] absolute -bottom-5 uppercase tracking-widest font-black transition-colors whitespace-nowrap ${step === i ? "text-white" : "text-white/15"}`}>
                {s}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className="flex-1 h-[2px] mx-3 bg-white/[0.04] relative overflow-hidden rounded-full">
                {step > i && <motion.div initial={{ x: "-100%" }} animate={{ x: "0%" }} className="absolute inset-0 bg-gradient-to-r from-primary/50 to-primary/20 rounded-full" />}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* ═══════════════════════════════════════════
          FORM STEPS
      ═══════════════════════════════════════════ */}
      <form onSubmit={handleSubmit} className="space-y-8 pt-4">
        <AnimatePresence mode="wait">

          {/* ── STEP 0: Destination Picker ── */}
          {step === 0 && (
            <motion.div key="step0" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
              <div className="rounded-[2rem] border border-white/[0.06] bg-[#050505] p-8 md:p-10 space-y-8">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/[0.04] rounded-xl flex items-center justify-center border border-white/[0.08]">
                    <Compass className="w-6 h-6 text-white/30" />
                  </div>
                  <div>
                    <h2 className="font-display text-2xl text-white">Choose Destination</h2>
                    <p className="text-[10px] text-white/25 uppercase tracking-widest font-bold mt-0.5">Select or type your target coordinates</p>
                  </div>
                </div>

                {/* Search input */}
                <div className="relative group">
                  <LocationSearch
                    onSelect={(loc) => handleSelectDest(loc)}
                    placeholder="Search any global destination: Paris, Tokyo, Bali..."
                    initialValue={destination}
                  />
                </div>

                {/* Destination card preview */}
                <AnimatePresence>
                  {destination && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="relative h-48 rounded-2xl overflow-hidden border border-white/10 group bg-white/[0.02]">
                        {destinationImage ? (
                          <img loading="lazy" 
                            src={destinationImage} 
                            alt={destination} 
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=2070&auto=format&fit=crop";
                              target.onerror = null;
                            }}
                          />
                        ) : (
                          <div className="w-full h-full bg-white/[0.03] animate-pulse" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                        <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <MapPin className="w-3 h-3 text-primary" />
                              <span className="text-[10px] text-primary font-black uppercase tracking-widest">Target Confirmed</span>
                            </div>
                            <h3 className="text-white font-display text-2xl truncate max-w-[400px]">
                              {destination.split(',')[0]}
                            </h3>
                            <p className="text-white/40 text-[10px] font-medium uppercase tracking-widest truncate max-w-[400px]">
                              {destination.split(',').slice(1).join(',').trim() || "Global"} Territory
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => { setDestination(""); setDestinationImage(null); setSelectedDest(null); }}
                            className="bg-black/50 backdrop-blur-xl border border-white/10 p-2.5 rounded-xl text-white/40 hover:text-white transition-all touch-target"
                            aria-label="Clear destination"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Destination grid */}
                <div>
                  <p className="text-[10px] text-white/15 uppercase font-black tracking-widest mb-4">Popular Destinations</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {filteredDests.map((dest) => (
                      <motion.button
                        key={dest.name}
                        type="button"
                        whileHover={{ y: -4 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handleSelectDest(dest)}
                        className={`relative h-[140px] rounded-xl overflow-hidden group border transition-all ${selectedDest?.name === dest.name
                          ? "border-primary ring-2 ring-primary/30 shadow-lg shadow-primary/10"
                          : "border-white/[0.06] hover:border-white/15"
                          }`}
                      >
                        <img loading="lazy" 
                          src={dest.image} 
                          alt={dest.name} 
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=2070&auto=format&fit=crop";
                            target.onerror = null;
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                        {selectedDest?.name === dest.name && (
                          <div className="absolute top-2.5 right-2.5 w-6 h-6 bg-primary rounded-lg flex items-center justify-center">
                            <Check className="w-3.5 h-3.5 text-black" />
                          </div>
                        )}
                        <div className="absolute bottom-0 left-0 right-0 p-3">
                          <p className="text-white font-bold text-sm leading-tight">{dest.name}</p>
                          <p className="text-white/40 text-[10px] font-medium">{dest.emoji} {dest.country}</p>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Or type custom */}
                {!selectedDest && destination && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
                    <MapPin className="w-4 h-4 text-primary" />
                    <span className="text-sm text-white/60">Custom destination: <strong className="text-white">{destination}</strong></span>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}

          {/* ── STEP 1: Trip Details ── */}
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
              <div className="rounded-[2rem] border border-white/[0.06] bg-[#050505] p-8 md:p-10 space-y-8">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/[0.04] rounded-xl flex items-center justify-center border border-white/[0.08]">
                    <Layout className="w-6 h-6 text-white/30" />
                  </div>
                  <div>
                    <h2 className="font-display text-2xl text-white">Trip Details</h2>
                    <p className="text-[10px] text-white/25 uppercase tracking-widest font-bold mt-0.5">Define the parameters of your odyssey</p>
                  </div>
                </div>

                {/* Selected destination preview */}
                {selectedDest && (
                  <div className="flex items-center gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                    <img loading="lazy" src={selectedDest.image} alt="" className="w-14 h-14 rounded-lg object-cover" />
                    <div>
                      <p className="text-white font-bold text-sm">{selectedDest.name}, {selectedDest.country}</p>
                      <p className="text-white/30 text-[10px] uppercase tracking-widest font-bold">Selected Destination</p>
                    </div>
                    <button type="button" onClick={() => { setStep(0); setSelectedDest(null); setDestination(""); }} className="ml-auto text-white/20 hover:text-white transition-colors touch-target" aria-label="Change destination">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className={labelClasses}>Trip Name</label>
                    <input value={tripName} onChange={(e) => setTripName(e.target.value)} placeholder="e.g., Tokyo Discovery 2026" className={inputClasses} required />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClasses}>Travelers</label>
                    <div className="flex items-center gap-3">
                      <button type="button" onClick={() => setTravelers(Math.max(1, travelers - 1))} className="w-11 h-11 rounded-xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-center text-white/40 hover:text-white hover:bg-white/[0.06] transition-all touch-target" aria-label="Decrease travelers">−</button>
                      <div className="flex-1 flex items-center justify-center gap-2 h-11 rounded-xl bg-white/[0.03] border border-white/[0.08]">
                        <Users className="w-4 h-4 text-primary" />
                        <span className="text-white font-bold text-sm">{travelers}</span>
                      </div>
                      <button type="button" onClick={() => setTravelers(travelers + 1)} className="w-11 h-11 rounded-xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-center text-white/40 hover:text-white hover:bg-white/[0.06] transition-all touch-target" aria-label="Increase travelers">+</button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className={labelClasses}>Start Date</label>
                    <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputClasses} required />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClasses}>End Date</label>
                    <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={inputClasses} required />
                  </div>
                </div>

                {/* Duration preview */}
                {tripDays > 0 && (
                  <div className="flex items-center gap-6 p-5 rounded-xl bg-primary/[0.04] border border-primary/10">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-primary" />
                      <span className="text-white font-bold text-sm">{tripDays} days</span>
                    </div>
                    <div className="w-px h-6 bg-white/[0.08]" />
                    <div className="flex items-center gap-2">
                      <Sun className="w-4 h-4 text-amber-400" />
                      <span className="text-white/50 text-sm">{tripDays - 1} nights</span>
                    </div>
                    <div className="w-px h-6 bg-white/[0.08]" />
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-blue-400" />
                      <span className="text-white/50 text-sm">{travelers} traveler{travelers > 1 ? "s" : ""}</span>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <label className={labelClasses}>Description</label>
                  <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="Describe your dream trip..." className={inputClasses} />
                </div>

                {/* Travel Style */}
                <div>
                  <label className={labelClasses}>Travel Style</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-2">
                    {travelStyles.map((style) => (
                      <motion.button
                        key={style.id}
                        type="button"
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setSelectedStyle(style.id)}
                        className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${selectedStyle === style.id
                          ? "border-primary/40 bg-primary/[0.06]"
                          : "border-white/[0.06] bg-white/[0.02] hover:border-white/10"
                          }`}
                      >
                        <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${style.color}15`, border: `1px solid ${style.color}30` }}>
                          <style.icon className="w-4 h-4" style={{ color: style.color }} />
                        </div>
                        <div className="text-left">
                          <p className="text-white text-xs font-bold">{style.label}</p>
                          <p className="text-white/20 text-[9px]">{style.desc}</p>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ── STEP 2: Itinerary Builder ── */}
          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20">
                    <Sparkles className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl text-white">Build Itinerary</h2>
                    <p className="text-[10px] text-white/25 uppercase font-black tracking-widest">Day-by-day planning</p>
                  </div>
                </div>
                {totalBudget > 0 && (
                  <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/[0.06] border border-primary/15">
                    <DollarSign className="w-3.5 h-3.5 text-primary" />
                    <span className="text-primary font-black text-sm">${totalBudget.toLocaleString()}</span>
                    <span className="text-white/20 text-[9px] font-bold uppercase">total</span>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                {sections.map((section, i) => (
                  <motion.div
                    key={section.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="rounded-[1.5rem] border border-white/[0.06] bg-[#050505] p-7 space-y-5 group hover:border-white/10 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-black text-primary bg-primary/10 px-3 py-1 rounded-full border border-primary/20 uppercase tracking-widest">Day {i + 1}</span>
                      </div>
                      {sections.length > 1 && (
                        <button type="button" onClick={() => removeSection(section.id)} className="w-9 h-9 rounded-lg bg-white/[0.03] flex items-center justify-center text-white/15 hover:text-rose-400 hover:bg-rose-500/10 transition-all touch-target" aria-label="Remove day">
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <label className={labelClasses}>Activity / Title</label>
                        <div className="relative group">
                          <Plane className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/15 group-focus-within:text-primary transition-colors" />
                          <input value={section.title} onChange={(e) => updateSection(section.id, "title", e.target.value)} placeholder="e.g., City Walking Tour" className={`${inputClasses} pl-11`} />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className={labelClasses}>Budget</label>
                        <div className="relative group">
                          <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/15 group-focus-within:text-primary transition-colors" />
                          <input type="number" value={section.budget} onChange={(e) => updateSection(section.id, "budget", e.target.value)} placeholder="0" className={`${inputClasses} pl-11`} />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className={labelClasses}>Notes</label>
                      <textarea value={section.description} onChange={(e) => updateSection(section.id, "description", e.target.value)} placeholder="What to do, where to eat..." rows={2} className={inputClasses} />
                    </div>
                  </motion.div>
                ))}
              </div>

              <button
                type="button"
                onClick={addSection}
                className="w-full py-5 border border-dashed border-white/[0.08] rounded-2xl bg-white/[0.01] text-[10px] font-black uppercase tracking-[0.15em] text-white/15 hover:text-primary hover:border-primary/30 hover:bg-primary/[0.02] transition-all flex items-center justify-center gap-2.5 group"
              >
                <Plus className="w-4 h-4 transition-transform group-hover:rotate-90" /> Add Another Day
              </button>
            </motion.div>
          )}

          {/* ── STEP 3: Review ── */}
          {step === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="space-y-8">
              <div className="rounded-[2rem] border border-white/[0.06] bg-[#050505] overflow-hidden">
                {/* Cover image */}
                {selectedDest && (
                  <div className="relative h-[160px] md:h-[200px]">
                    <img loading="lazy" src={selectedDest.image} alt="" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-black/30 to-transparent" />
                    <div className="absolute bottom-6 left-8 right-8">
                      <p className="text-white/40 text-[10px] uppercase tracking-widest font-bold mb-1">{selectedDest.emoji} {selectedDest.country}</p>
                      <h2 className="font-display text-3xl text-white">{tripName || "Unnamed Odyssey"}</h2>
                    </div>
                  </div>
                )}

                <div className="p-8 md:p-10 space-y-8">
                  {!selectedDest && (
                    <div className="text-center pt-4">
                      <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto mb-4">
                        <Bookmark className="w-7 h-7 text-primary" />
                      </div>
                      <h2 className="font-display text-3xl text-white mb-1">{tripName || "Unnamed Odyssey"}</h2>
                      <p className="text-white/30 text-sm">{destination || "Unknown Destination"}</p>
                    </div>
                  )}

                  {/* Stats cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { icon: MapPin, label: "Destination", value: destination || "—", accent: "text-primary" },
                      { icon: Calendar, label: "Duration", value: tripDays > 0 ? `${tripDays} days` : "—", accent: "text-blue-400" },
                      { icon: Users, label: "Travelers", value: travelers.toString(), accent: "text-emerald-400" },
                      { icon: DollarSign, label: "Total Budget", value: totalBudget > 0 ? `$${totalBudget.toLocaleString()}` : "—", accent: "text-amber-400" },
                    ].map((stat) => (
                      <div key={stat.label} className="p-5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                        <stat.icon className={`w-4 h-4 ${stat.accent} mb-2`} />
                        <p className="text-white font-bold text-sm">{stat.value}</p>
                        <p className="text-[9px] text-white/20 uppercase tracking-widest font-bold mt-0.5">{stat.label}</p>
                      </div>
                    ))}
                  </div>

                  {/* Travel style */}
                  {selectedStyle && (
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                      {(() => { const s = travelStyles.find(s => s.id === selectedStyle); return s ? <><s.icon className="w-4 h-4" style={{ color: s.color }} /><span className="text-white text-sm font-bold">{s.label}</span><span className="text-white/20 text-xs">— {s.desc}</span></> : null; })()}
                    </div>
                  )}

                  {/* Description */}
                  {description && (
                    <div className="p-5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                      <p className={labelClasses}>Trip Description</p>
                      <p className="text-white/50 text-sm leading-relaxed italic">"{description}"</p>
                    </div>
                  )}

                  {/* Dates */}
                  {startDate && endDate && (
                    <div className="flex items-center gap-4 p-5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                      <Calendar className="w-4 h-4 text-primary" />
                      <span className="text-white text-sm font-medium">{startDate}</span>
                      <ArrowRight className="w-4 h-4 text-white/15" />
                      <span className="text-white text-sm font-medium">{endDate}</span>
                    </div>
                  )}

                  {/* Itinerary summary */}
                  <div className="border-t border-white/[0.06] pt-6">
                    <p className="text-[10px] text-white/15 uppercase font-black tracking-widest mb-4">{sections.length} Day{sections.length > 1 ? "s" : ""} Planned</p>
                    <div className="space-y-3">
                      {sections.map((s, i) => (
                        <div key={s.id} className="flex items-center gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                          <span className="w-8 h-8 rounded-lg bg-primary text-black text-[10px] flex items-center justify-center font-black shrink-0">{i + 1}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-white truncate">{s.title || "Untitled Activity"}</p>
                            {s.description && <p className="text-[10px] text-white/25 truncate">{s.description}</p>}
                          </div>
                          {s.budget && <span className="text-primary font-bold text-sm shrink-0">${parseFloat(s.budget).toLocaleString()}</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ═══════════════════════════════════════════
            NAVIGATION BUTTONS
        ═══════════════════════════════════════════ */}
        <div className="flex flex-col-reverse sm:flex-row gap-4 justify-between items-center pt-6 border-t border-white/[0.04]">
          <motion.button
            whileHover={{ x: -6 }}
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={() => setStep(Math.max(0, step - 1))}
            className={`w-full sm:w-auto flex justify-center items-center gap-2.5 px-6 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${step === 0 ? "opacity-0 pointer-events-none" : "bg-white/[0.03] text-white/30 border border-white/[0.06] hover:text-white hover:bg-white/[0.06]"
              }`}
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </motion.button>

          {step < 3 ? (
            <motion.button
              whileHover={canAdvance() ? { scale: 1.03, x: 6 } : {}}
              whileTap={canAdvance() ? { scale: 0.97 } : {}}
              type="button"
              disabled={!canAdvance()}
              onClick={() => setStep(step + 1)}
              className="group w-full sm:w-auto flex justify-center items-center gap-3 bg-primary text-black px-10 py-4 rounded-xl font-black text-xs uppercase tracking-widest disabled:opacity-20 disabled:cursor-not-allowed transition-all shadow-lg shadow-primary/10 hover:shadow-primary/30"
            >
              Continue <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </motion.button>
          ) : (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="submit"
              className="w-full sm:w-auto flex justify-center items-center gap-3 bg-primary text-black px-14 py-5 rounded-xl font-black text-sm uppercase tracking-widest shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all"
            >
              <Sparkles className="w-5 h-5" /> {isEdit ? "Re-Calibrate Odyssey" : "Commit Odyssey"}
            </motion.button>
          )}
        </div>
      </form>
    </div>
  );
};

export default CreateTrip;
