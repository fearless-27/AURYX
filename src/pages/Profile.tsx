import { motion } from "framer-motion";
import { User, Mail, MapPin, Camera, Save, Shield, Bell, Loader2, Globe, Award, Settings, Bookmark, Map as MapIcon } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import destBali from "@/assets/dest-bali.jpg";
import destTokyo from "@/assets/dest-tokyo.jpg";
import destParis from "@/assets/dest-paris.jpg";
import { onAuthStateChanged, updateProfile } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import AnimatedCounter from "@/components/dashboard/AnimatedCounter";

const savedDestinations = [
  { name: "Bali", image: destBali, count: "12 Saved Spots" },
  { name: "Tokyo", image: destTokyo, count: "8 Saved Spots" },
  { name: "Paris", image: destParis, count: "15 Saved Spots" },
];

const Profile = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState("");
  const [bio, setBio] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [notifications, setNotifications] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setName(user.displayName || "Explorer");
        setEmail(user.email || "");
        setPhotoUrl(user.photoURL || "");

        try {
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            if (data.location) setLocation(data.location);
            if (data.bio) setBio(data.bio);
            if (data.photoURL) setPhotoUrl(data.photoURL);
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !auth.currentUser) return;

    if (file.size > 800000) {
      toast({
        title: "Image too large",
        description: "Please choose an image under 800KB for the best experience.",
        variant: "destructive"
      });
      return;
    }

    setUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64String = reader.result as string;
        setPhotoUrl(base64String);

        if (auth.currentUser) {
          await updateProfile(auth.currentUser, { photoURL: base64String });
          const userRef = doc(db, "users", auth.currentUser.uid);
          await setDoc(userRef, {
            photoURL: base64String,
            updatedAt: new Date()
          }, { merge: true });
          toast({ title: "Profile Photo Updated" });
        }
        setUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Error updating photo:", error);
      toast({ title: "Upload Failed", variant: "destructive" });
      setUploading(false);
    }
  };

  const handleSave = async () => {
    const user = auth.currentUser;
    if (!user) return;

    try {
      await updateProfile(user, { displayName: name });
      const userRef = doc(db, "users", user.uid);
      await setDoc(userRef, {
        location,
        bio,
        displayName: name,
        photoURL: photoUrl
      }, { merge: true });
      toast({ title: "Identity Updated ✓" });
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({ title: "Update Failed", variant: "destructive" });
    }
  };

  const inputClasses = "w-full bg-white/[0.03] border border-white/10 rounded-2xl px-5 py-4 text-sm text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all";

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-primary border-t-white/10 rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-24 md:pb-20 px-3 sm:px-4 md:px-6">

      {/* ── Cinematic Cover & Profile Identity ── */}
      <section className="relative h-[240px] md:h-[320px] rounded-[2.5rem] overflow-hidden border border-white/5">
        {/* Deep Gradient Background with noise */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-black to-black" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 pointer-events-none" />

        {/* Floating Decorative Elements */}
        <div className="absolute top-10 right-10 w-64 h-64 bg-primary/10 rounded-full blur-[100px]" />

        <div className="absolute inset-0 flex items-end p-8 md:p-12">
          <div className="flex flex-col md:flex-row items-center md:items-end gap-8 w-full">
            {/* Avatar with Premium Border */}
            <div className="relative group shrink-0">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="w-32 h-32 md:w-40 md:h-40 rounded-[2.5rem] bg-gradient-to-br from-primary to-orange-500 p-[2px] shadow-2xl shadow-primary/20"
              >
                <div className="w-full h-full rounded-[2.4rem] bg-black overflow-hidden relative">
                  {photoUrl ? (
                    <img loading="lazy" src={photoUrl} alt={name} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-white/5">
                      <span className="text-4xl font-display font-black text-primary">{name ? name.substring(0, 2).toUpperCase() : "ET"}</span>
                    </div>
                  )}

                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center gap-2 touch-target"
                    disabled={uploading}
                    aria-label="Update profile photo"
                  >
                    {uploading ? <Loader2 className="w-6 h-6 text-white animate-spin" /> : <Camera className="w-6 h-6 text-white" />}
                    <span className="text-[10px] uppercase font-black tracking-widest text-white">Update Photo</span>
                  </button>
                </div>
              </motion.div>
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
            </div>

            <div className="flex-1 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-primary/20 backdrop-blur-md px-3 py-1 rounded-full border border-primary/20 flex items-center gap-2"
                >
                  <Award className="w-3.5 h-3.5 text-primary" />
                  <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Master Explorer</span>
                </motion.div>
                <span className="text-white/20 text-xs font-bold uppercase tracking-widest">• Verified User</span>
              </div>
              <h1 className="font-display text-4xl md:text-6xl text-white mb-2 tracking-tight">
                {name || "World Traveler"}
              </h1>
              <div className="flex items-center justify-center md:justify-start gap-4 text-white/40 text-sm">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  {location || "Nowhere"}
                </div>
                <div className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" />
                  {email}
                </div>
              </div>
            </div>

            <div className="flex gap-4 mb-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSave}
                className="bg-primary text-black px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest gold-glow flex items-center gap-2"
              >
                <Save className="w-4 h-4" /> Save Profile
              </motion.button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Dashboard Content Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left Column: Information & Details */}
        <div className="lg:col-span-2 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-[2.5rem] p-10 border border-white/5 space-y-8"
          >
            <div className="flex items-center gap-4 mb-2">
              <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/10">
                <Settings className="w-5 h-5 text-white/40" />
              </div>
              <div>
                <h2 className="font-display text-xl text-white">Identity Configuration</h2>
                <p className="text-xs text-white/40">Adjust your personal presence across the globe</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              <div className="space-y-2">
                <label className="text-[10px] text-white/30 uppercase font-black tracking-widest ml-2">Public Display Name</label>
                <div className="relative group">
                  <User className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-primary transition-colors" />
                  <input value={name} onChange={(e) => setName(e.target.value)} className={`${inputClasses} pl-12`} placeholder="How the world sees you" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] text-white/30 uppercase font-black tracking-widest ml-2">Registered Email Address</label>
                <div className="relative group">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                  <input value={email} className={`${inputClasses} pl-12 opacity-50 cursor-not-allowed`} readOnly />
                </div>
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] text-white/30 uppercase font-black tracking-widest ml-2">Current Earth Coordinates</label>
                <div className="relative group">
                  <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-primary transition-colors" />
                  <input value={location} onChange={(e) => setLocation(e.target.value)} className={`${inputClasses} pl-12`} placeholder="City, Country" />
                </div>
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] text-white/30 uppercase font-black tracking-widest ml-2">Traveler's Manifesto (Bio)</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  className={inputClasses}
                  placeholder="Tell us about your next dream journey..."
                />
              </div>
            </div>
          </motion.div>

          {/* Saved Journeys Grid */}
          <div className="space-y-6">
            <div className="flex items-center justify-between px-4">
              <div className="flex items-center gap-3">
                <Bookmark className="w-5 h-5 text-primary" />
                <h2 className="font-display text-xl text-white">Curated Destinations</h2>
              </div>
              <button className="text-xs font-black text-white/40 uppercase tracking-widest hover:text-white transition-colors">Manage Library</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {savedDestinations.map((dest, i) => (
                <motion.div
                  key={dest.name}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                  whileHover={{ y: -8 }}
                  className="group relative h-48 rounded-[2rem] overflow-hidden border border-white/5 cursor-pointer"
                >
                  <img loading="lazy" src={dest.image} alt={dest.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-125" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80 group-hover:opacity-40 transition-opacity" />
                  <div className="absolute bottom-6 left-6">
                    <p className="text-white font-display text-lg mb-0.5">{dest.name}</p>
                    <p className="text-[10px] text-white/60 uppercase font-black tracking-widest">{dest.count}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Dynamic Widgets & Stats */}
        <div className="space-y-8">

          {/* Global Legend Widget */}
          <div className="glass rounded-[2.5rem] p-8 border border-white/5 relative overflow-hidden bg-gradient-to-br from-white/[0.02] to-transparent">
            <div className="absolute -right-10 -top-10 w-40 h-40 bg-primary/10 rounded-full blur-[80px]" />

            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                <Globe className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="font-display text-xl text-white">Global Legend</h2>
                <p className="text-xs text-white/40 uppercase tracking-widest font-bold">Lifetime Stats</p>
              </div>
            </div>

            <div className="space-y-6">
              {[
                { label: "Expeditions Complete", value: 12, icon: MapIcon, color: "text-primary" },
                { label: "Cultural Regions Visited", value: 28, icon: Globe, color: "text-emerald-400" },
                { label: "Major Global Hubs", value: 45, icon: MapPin, color: "text-blue-400" },
              ].map((s) => (
                <div key={s.label} className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.03] border border-white/5">
                  <div>
                    <p className="text-[10px] text-white/40 uppercase font-black tracking-widest leading-none mb-2">{s.label}</p>
                    <div className="text-2xl font-display font-black text-white">
                      <AnimatedCounter target={s.value} />
                    </div>
                  </div>
                  <div className={`w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center ${s.color}`}>
                    <s.icon className="w-5 h-5" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Privacy & System Preferences */}
          <div className="glass rounded-[2.5rem] p-8 border border-white/5 space-y-6">
            <h3 className="font-display text-lg text-white mb-4">System Preferences</h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-3">
                <div className="flex items-center gap-3">
                  <Bell className="w-5 h-5 text-white/20" />
                  <div>
                    <p className="text-sm font-bold text-white leading-none">Notifications</p>
                    <p className="text-[10px] text-white/30 uppercase font-black tracking-widest mt-1">Real-time alerts</p>
                  </div>
                </div>
                <button
                  onClick={() => { setNotifications(!notifications); toast({ title: notifications ? "Muted" : "Active" }); }}
                  className={`w-12 h-6 rounded-full transition-all relative p-1 touch-target ${notifications ? "bg-primary" : "bg-white/10"}`}
                  aria-label={notifications ? "Disable notifications" : "Enable notifications"}
                >
                  <motion.div
                    animate={{ x: notifications ? 24 : 0 }}
                    className={`w-4 h-4 rounded-full ${notifications ? "bg-black" : "bg-white/40"}`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-3 border-t border-white/5 pt-6">
                <div className="flex items-center gap-3">
                  <Shield className="w-5 h-5 text-white/20" />
                  <div>
                    <p className="text-sm font-bold text-white leading-none">Privacy Shield</p>
                    <p className="text-[10px] text-white/30 uppercase font-black tracking-widest mt-1">Journey Protection</p>
                  </div>
                </div>
                <span className="text-[10px] text-primary font-black uppercase tracking-widest px-3 py-1 rounded-full bg-primary/10 border border-primary/20 shadow-[0_0_10px_hsl(42,90,55,0.1)]">Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
