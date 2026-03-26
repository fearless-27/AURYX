import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin, Star, Globe, TrendingUp, Grid3X3, Map as MapIcon,
  Compass, Heart, Plane
} from "lucide-react";
import { useState } from "react";
import { useUserDataSet } from "@/hooks/useUserData";
import { useToast } from "@/hooks/use-toast";
import LocationSearch from "@/components/ui/LocationSearch";
import MapComponent from "@/components/dashboard/MapComponent";
import destParis from "@/assets/dest-paris.jpg";
import destTokyo from "@/assets/dest-tokyo.jpg";
import destBali from "@/assets/dest-bali.jpg";
import destNyc from "@/assets/dest-nyc.jpg";

/* ─── Destination Data — 50+ Global Cities ─── */
const cities = [
  // ── Local asset destinations ──
  { name: "Paris", country: "France", continent: "Europe", image: destParis, rating: 4.8, costIndex: "$$$$", activities: 342, description: "The City of Light awaits with art, cuisine, and romance.", tags: ["Popular", "Luxury"] },
  { name: "Tokyo", country: "Japan", continent: "Asia", image: destTokyo, rating: 4.9, costIndex: "$$$", activities: 520, description: "A blend of ultramodern and traditional culture.", tags: ["Popular"] },
  { name: "Bali", country: "Indonesia", continent: "Asia", image: destBali, rating: 4.7, costIndex: "$$", activities: 280, description: "Tropical paradise with stunning temples and beaches.", tags: ["Popular", "Budget"] },
  { name: "New York", country: "USA", continent: "North America", image: destNyc, rating: 4.6, costIndex: "$$$$", activities: 610, description: "The city that never sleeps. Iconic skyline and culture.", tags: ["Popular", "Luxury"] },

  // ── Europe ──
  { name: "London", country: "UK", continent: "Europe", image: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=600&q=80", rating: 4.5, costIndex: "$$$$", activities: 450, description: "Royal heritage meets modern cosmopolitan vibes.", tags: ["Luxury"] },
  { name: "Rome", country: "Italy", continent: "Europe", image: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=600&q=80", rating: 4.8, costIndex: "$$$", activities: 420, description: "Ancient ruins, world-class art, and incredible pasta.", tags: ["Popular"] },
  { name: "Barcelona", country: "Spain", continent: "Europe", image: "https://images.unsplash.com/photo-1583422409516-2895a77efded?w=600&q=80", rating: 4.6, costIndex: "$$$", activities: 380, description: "Gaudí architecture, Mediterranean coast, and tapas.", tags: ["Popular"] },
  { name: "Santorini", country: "Greece", continent: "Europe", image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=600&q=80", rating: 4.8, costIndex: "$$$$", activities: 150, description: "White-washed cliffs, sunsets, and Aegean blue.", tags: ["Luxury", "Popular"] },
  { name: "Istanbul", country: "Turkey", continent: "Europe", image: "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=600&q=80", rating: 4.5, costIndex: "$$", activities: 350, description: "Where East meets West — mosques, bazaars, and Bosphorus.", tags: ["Budget"] },
  { name: "Amsterdam", country: "Netherlands", continent: "Europe", image: "https://images.unsplash.com/photo-1534351590666-13e3e96b5017?w=600&q=80", rating: 4.6, costIndex: "$$$", activities: 310, description: "Canals, tulips, world-famous museums, and cycling culture.", tags: ["Popular"] },
  { name: "Prague", country: "Czech Republic", continent: "Europe", image: "https://images.unsplash.com/photo-1519677100203-a0e668c92439?w=600&q=80", rating: 4.5, costIndex: "$$", activities: 275, description: "Fairytale old town with Gothic spires and baroque palaces.", tags: ["Budget"] },
  { name: "Vienna", country: "Austria", continent: "Europe", image: "https://images.unsplash.com/photo-1516550893923-42d28e5677af?w=600&q=80", rating: 4.7, costIndex: "$$$", activities: 290, description: "Imperial palaces, classical music, and coffeehouse culture.", tags: ["Popular", "Luxury"] },
  { name: "Lisbon", country: "Portugal", continent: "Europe", image: "https://images.unsplash.com/photo-1585208798174-6cedd86e019a?w=600&q=80", rating: 4.5, costIndex: "$$", activities: 260, description: "Colorful tiles, tram rides, and pastéis de nata by the sea.", tags: ["Budget"] },
  { name: "Berlin", country: "Germany", continent: "Europe", image: "https://images.unsplash.com/photo-1560969184-10fe8719e047?w=600&q=80", rating: 4.4, costIndex: "$$", activities: 340, description: "Edgy art scene, history, nightlife, and creative energy.", tags: ["Budget"] },
  { name: "Zurich", country: "Switzerland", continent: "Europe", image: "https://images.unsplash.com/photo-1515488764276-beab7607c1e6?w=600&q=80", rating: 4.7, costIndex: "$$$$", activities: 180, description: "Alpine lakes, luxury watches, and pristine mountain views.", tags: ["Luxury"] },
  { name: "Edinburgh", country: "UK", continent: "Europe", image: "https://images.unsplash.com/photo-1506377585622-bedcbb027afc?w=600&q=80", rating: 4.5, costIndex: "$$$", activities: 220, description: "Medieval old town, castle on a hill, and whisky heritage.", tags: ["Popular"] },
  { name: "Venice", country: "Italy", continent: "Europe", image: "https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=600&q=80", rating: 4.7, costIndex: "$$$$", activities: 195, description: "Floating city of gondolas, piazzas, and Renaissance art.", tags: ["Luxury", "Popular"] },
  { name: "Athens", country: "Greece", continent: "Europe", image: "https://images.unsplash.com/photo-1555993539-1732b0258235?w=600&q=80", rating: 4.4, costIndex: "$$", activities: 260, description: "Acropolis, ancient history, and vibrant street culture.", tags: ["Budget"] },

  // ── Asia ──
  { name: "Bangkok", country: "Thailand", continent: "Asia", image: "https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=600&q=80", rating: 4.4, costIndex: "$", activities: 390, description: "Vibrant street food, temples, and nightlife.", tags: ["Budget"] },
  { name: "Singapore", country: "Singapore", continent: "Asia", image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=600&q=80", rating: 4.7, costIndex: "$$$", activities: 310, description: "Garden city with futuristic architecture and hawker food.", tags: ["Popular"] },
  { name: "Kyoto", country: "Japan", continent: "Asia", image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=600&q=80", rating: 4.8, costIndex: "$$$", activities: 340, description: "Ancient temples, bamboo groves, and cherry blossoms.", tags: ["Popular"] },
  { name: "Maldives", country: "Maldives", continent: "Asia", image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=600&q=80", rating: 4.9, costIndex: "$$$$", activities: 120, description: "Overwater villas and turquoise lagoons of pure luxury.", tags: ["Luxury", "Popular"] },
  { name: "Mumbai", country: "India", continent: "Asia", image: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=600&q=80", rating: 4.3, costIndex: "$", activities: 410, description: "Bollywood, street food, colonial architecture, and the Gateway.", tags: ["Budget"] },
  { name: "Seoul", country: "South Korea", continent: "Asia", image: "https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?w=600&q=80", rating: 4.6, costIndex: "$$", activities: 380, description: "K-pop culture, palaces, neon-lit streets, and Korean BBQ.", tags: ["Popular"] },
  { name: "Hong Kong", country: "China", continent: "Asia", image: "https://images.unsplash.com/photo-1536599018102-9f803c140fc1?w=600&q=80", rating: 4.5, costIndex: "$$$", activities: 350, description: "Dazzling skyline, dim sum, and Victoria Peak panoramas.", tags: ["Popular"] },
  { name: "Hanoi", country: "Vietnam", continent: "Asia", image: "https://images.unsplash.com/photo-1509030450996-dd1a26dda07a?w=600&q=80", rating: 4.4, costIndex: "$", activities: 270, description: "French colonial charm, pho, and bustling Old Quarter.", tags: ["Budget"] },
  { name: "Jaipur", country: "India", continent: "Asia", image: "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=600&q=80", rating: 4.5, costIndex: "$", activities: 240, description: "The Pink City — majestic forts, palaces, and vibrant bazaars.", tags: ["Budget"] },
  { name: "Phuket", country: "Thailand", continent: "Asia", image: "https://images.unsplash.com/photo-1589394815804-964ed0be2eb5?w=600&q=80", rating: 4.5, costIndex: "$$", activities: 220, description: "Crystal waters, white sand beaches, and island hopping.", tags: ["Budget", "Popular"] },

  // ── Middle East ──
  { name: "Dubai", country: "UAE", continent: "Middle East", image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600&q=80", rating: 4.6, costIndex: "$$$$", activities: 275, description: "Futuristic skyline rising from the desert sands.", tags: ["Luxury"] },
  { name: "Petra", country: "Jordan", continent: "Middle East", image: "https://images.unsplash.com/photo-1579606032821-4e6161c81571?w=600&q=80", rating: 4.8, costIndex: "$$", activities: 85, description: "Ancient rose-red city carved into desert cliffs.", tags: ["Popular"] },

  // ── North America ──
  { name: "Los Angeles", country: "USA", continent: "North America", image: "https://images.unsplash.com/photo-1534190760961-74e8c1c5c3da?w=600&q=80", rating: 4.4, costIndex: "$$$", activities: 480, description: "Hollywood glamour, beaches, and year-round sunshine.", tags: ["Popular"] },
  { name: "San Francisco", country: "USA", continent: "North America", image: "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=600&q=80", rating: 4.5, costIndex: "$$$$", activities: 320, description: "Golden Gate, tech innovation, and iconic cable cars.", tags: ["Luxury"] },
  { name: "Cancun", country: "Mexico", continent: "North America", image: "https://images.unsplash.com/photo-1552074284-5e88ef1aef18?w=600&q=80", rating: 4.5, costIndex: "$$", activities: 240, description: "Caribbean beaches, Mayan ruins, and all-inclusive resorts.", tags: ["Budget", "Popular"] },
  { name: "Toronto", country: "Canada", continent: "North America", image: "https://images.unsplash.com/photo-1517090504332-eac35ee89b6d?w=600&q=80", rating: 4.4, costIndex: "$$$", activities: 310, description: "Multicultural food scene, CN Tower, and lakefront trails.", tags: ["Popular"] },
  { name: "Miami", country: "USA", continent: "North America", image: "https://images.unsplash.com/photo-1533106497176-45ae19e68ba2?w=600&q=80", rating: 4.5, costIndex: "$$$", activities: 350, description: "Art Deco, nightlife, Latin vibes, and South Beach.", tags: ["Popular"] },
  { name: "Havana", country: "Cuba", continent: "North America", image: "https://images.unsplash.com/photo-1500759285222-a95626b934cb?w=600&q=80", rating: 4.3, costIndex: "$", activities: 180, description: "Classic cars, salsa rhythms, and colorful colonial streets.", tags: ["Budget"] },

  // ── South America ──
  { name: "Rio de Janeiro", country: "Brazil", continent: "South America", image: "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=600&q=80", rating: 4.4, costIndex: "$$", activities: 260, description: "Christ the Redeemer, Copacabana, and carnival energy.", tags: ["Budget"] },
  { name: "Buenos Aires", country: "Argentina", continent: "South America", image: "https://images.unsplash.com/photo-1589909202802-8f4aadce1849?w=600&q=80", rating: 4.5, costIndex: "$$", activities: 290, description: "Tango, steak, European-style architecture, and passion.", tags: ["Budget"] },
  { name: "Machu Picchu", country: "Peru", continent: "South America", image: "https://images.unsplash.com/photo-1526392060635-9d6019884377?w=600&q=80", rating: 4.9, costIndex: "$$", activities: 95, description: "Lost Incan citadel among the clouds — a wonder of the world.", tags: ["Popular"] },
  { name: "Bogotá", country: "Colombia", continent: "South America", image: "https://images.unsplash.com/photo-1568632234157-ce7aecd03d0d?w=600&q=80", rating: 4.3, costIndex: "$", activities: 230, description: "Street art, Andean mountains, and Colombian coffee.", tags: ["Budget"] },

  // ── Africa ──
  { name: "Cape Town", country: "South Africa", continent: "Africa", image: "https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=600&q=80", rating: 4.5, costIndex: "$$", activities: 290, description: "Table Mountain, vineyards, and stunning coastlines.", tags: ["Budget"] },
  { name: "Marrakech", country: "Morocco", continent: "Africa", image: "https://images.unsplash.com/photo-1597212618440-806262de4f6b?w=600&q=80", rating: 4.3, costIndex: "$", activities: 220, description: "Vibrant souks, riads, and Atlas Mountain views.", tags: ["Budget"] },
  { name: "Cairo", country: "Egypt", continent: "Africa", image: "https://images.unsplash.com/photo-1572252009286-268acec5ca0a?w=600&q=80", rating: 4.4, costIndex: "$", activities: 310, description: "Pyramids of Giza, the Nile, and millennia of history.", tags: ["Popular", "Budget"] },
  { name: "Zanzibar", country: "Tanzania", continent: "Africa", image: "https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=600&q=80", rating: 4.5, costIndex: "$$", activities: 150, description: "Spice island with turquoise waters and Stone Town charm.", tags: ["Budget"] },
  { name: "Nairobi", country: "Kenya", continent: "Africa", image: "https://images.unsplash.com/photo-1611348524140-53c9a25263d6?w=600&q=80", rating: 4.3, costIndex: "$$", activities: 200, description: "Gateway to safari, national parks, and wildlife.", tags: ["Popular"] },

  // ── Oceania ──
  { name: "Sydney", country: "Australia", continent: "Oceania", image: "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=600&q=80", rating: 4.7, costIndex: "$$$", activities: 310, description: "Iconic Opera House, harbours, and golden beaches.", tags: ["Popular"] },
  { name: "Melbourne", country: "Australia", continent: "Oceania", image: "https://images.unsplash.com/photo-1514395462725-fb4566210144?w=600&q=80", rating: 4.6, costIndex: "$$$", activities: 290, description: "Coffee capital, street art laneways, and cultural hub.", tags: ["Popular"] },
  { name: "Queenstown", country: "New Zealand", continent: "Oceania", image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80", rating: 4.8, costIndex: "$$$", activities: 180, description: "Adventure capital with lakes, mountains, and bungee.", tags: ["Popular"] },
  { name: "Fiji", country: "Fiji", continent: "Oceania", image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80", rating: 4.7, costIndex: "$$$", activities: 130, description: "Palm-fringed islands, coral reefs, and pure relaxation.", tags: ["Luxury", "Popular"] },
];

const categories = ["All", "Popular", "Budget", "Luxury"] as const;
const continents = ["All", "Europe", "Asia", "North America", "South America", "Africa", "Oceania", "Middle East"] as const;

const Explore = () => {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [continent, setContinent] = useState<string>("All");
  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");
  const [selectedMapLocation, setSelectedMapLocation] = useState<{ lat: number, lng: number, name: string, image: string } | null>(null);

  const [favorites, setFavorites] = useUserDataSet("explore_favorites");
  const { toast } = useToast();

  const filtered = cities.filter((c) => {
    const matchSearch =
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.country.toLowerCase().includes(query.toLowerCase()) ||
      c.continent.toLowerCase().includes(query.toLowerCase()) ||
      c.description.toLowerCase().includes(query.toLowerCase());
    const matchCategory =
      category === "All" ? true : c.tags.includes(category);
    const matchContinent =
      continent === "All" ? true : c.continent === continent;
    return matchSearch && matchCategory && matchContinent;
  });

  const handleLocationSelect = (loc: { display_name: string; lat: string; lon: string }) => {
    setQuery(loc.display_name);
    const lat = parseFloat(loc.lat);
    const lng = parseFloat(loc.lon);
    const cityName = loc.display_name.split(',')[0].trim();

    // Dynamic image for the selected location
    const dynamicImage = `https://loremflickr.com/1200/800/${encodeURIComponent(cityName)},travel/all`;

    setSelectedMapLocation({ lat, lng, name: loc.display_name, image: dynamicImage });
    setViewMode("map");
    toast({
      title: "Place Identified",
      description: `Targeting coordinates for ${cityName}...`
    });
  };

  const toggleFavorite = (name: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const wasBookmarked = favorites.has(name);
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(name)) { next.delete(name); } else { next.add(name); }
      return next;
    });
    toast({ title: wasBookmarked ? "Removed from Library" : "Destination Bookmarked" });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-24 md:pb-20 px-3 sm:px-4 md:px-6">
      <section className="relative h-[320px] rounded-[2rem] overflow-hidden border border-white/[0.06]">
        <div className="absolute inset-0 grid grid-cols-4 grayscale-[0.5] opacity-40">
          {[destParis, destTokyo, destBali, destNyc].map((img, i) => (
            <div key={i} className="relative overflow-hidden">
              <img loading="lazy" src={img} alt="" className="absolute inset-0 w-full h-full object-cover" />
            </div>
          ))}
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 to-black/90" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-black/60" />

        <div className="relative z-10 h-full flex flex-col justify-end px-8 md:px-12 pb-8 text-center md:text-left">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 bg-white/[0.06] backdrop-blur-xl rounded-full px-4 py-1.5 mb-5 border border-white/10 w-fit mx-auto md:mx-0"
          >
            <Compass className="w-3.5 h-3.5 text-primary" />
            <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Global Discovery Engine</span>
          </motion.div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="max-w-xl">
              <h1 className="font-display text-4xl md:text-6xl text-white mb-3 leading-tight tracking-tight">
                Seek Your <span className="text-gradient-gold italic">Odyssey</span>
              </h1>
              <p className="text-white/35 text-sm md:text-base leading-relaxed">
                Explore {cities.length} curated destinations across the globe — from alpine peaks to tropical shores.
              </p>
            </div>

            <div className="w-full md:w-[420px] relative group">
              <LocationSearch
                onSelect={handleLocationSelect}
                placeholder="Search any global place or monument..."
                initialValue={query}
              />
            </div>
          </div>
        </div>
      </section>

      <div className="flex flex-col md:flex-row items-center justify-between gap-6 px-1">
        <div className="flex p-1.5 bg-white/[0.03] backdrop-blur-xl rounded-full border border-white/5">
          <button
            onClick={() => setViewMode("grid")}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === "grid" ? "bg-primary text-black" : "text-white/40 hover:text-white"}`}
          >
            <Grid3X3 className="w-3.5 h-3.5" /> Grid View
          </button>
          <button
            onClick={() => setViewMode("map")}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === "map" ? "bg-primary text-black" : "text-white/40 hover:text-white"}`}
          >
            <MapIcon className="w-3.5 h-3.5" /> Map Recon
          </button>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-[10px] text-white/20 uppercase font-black tracking-widest">{filtered.length} curated points</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {viewMode === "grid" ? (
          <motion.div
            key="grid"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-10"
          >
            <div className="space-y-4 px-1">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                {categories.map((c) => (
                  <motion.button
                    key={c}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setCategory(c)}
                    className={`px-5 py-2.5 rounded-xl text-[10px] uppercase font-black tracking-widest transition-all whitespace-nowrap border ${category === c
                      ? "bg-primary text-black border-primary gold-glow"
                      : "bg-white/[0.03] text-white/30 border-white/[0.06] hover:border-white/10 hover:text-white/60"
                      }`}
                  >
                    {c}
                  </motion.button>
                ))}
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                <Globe className="w-3.5 h-3.5 text-white/15 shrink-0 mr-1" />
                {continents.map((c) => (
                  <button
                    key={c}
                    onClick={() => setContinent(c)}
                    className={`px-3 py-1.5 rounded-lg text-[9px] uppercase font-bold tracking-wider whitespace-nowrap transition-all ${continent === c
                      ? "bg-white/10 text-white border border-white/15"
                      : "text-white/15 hover:text-white/40 hover:bg-white/[0.03]"
                      }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {query === "" && category === "All" && continent === "All" && (
              <section>
                <div className="flex items-center gap-3 mb-5 px-1">
                  <TrendingUp className="w-4 h-4 text-primary" />
                  <h3 className="text-white font-bold text-sm">Trending Destinations</h3>
                </div>
                <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
                  {cities.filter(c => c.rating >= 4.7).slice(0, 6).map((city, i) => (
                    <motion.div
                      key={city.name}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.06 }}
                      whileHover={{ y: -6 }}
                      className="relative min-w-[240px] h-[160px] rounded-2xl overflow-hidden cursor-pointer group border border-white/[0.06] hover:border-white/20 transition-all shrink-0"
                    >
                      <img loading="lazy" 
                        src={city.image} 
                        alt={city.name} 
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=2070&auto=format&fit=crop";
                          target.onerror = null;
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-4">
                        <div className="flex items-center gap-2 mb-1">
                          <MapPin className="w-3 h-3 text-primary" />
                          <span className="text-[9px] font-bold text-white/50 uppercase tracking-wider">{city.country}</span>
                        </div>
                        <h4 className="text-white font-bold text-sm">{city.name}</h4>
                      </div>
                      <div className="absolute top-3 right-3 flex items-center gap-1 bg-black/50 backdrop-blur-xl rounded-full px-2 py-0.5 border border-white/10">
                        <Star className="w-2.5 h-2.5 text-primary fill-primary" />
                        <span className="text-[9px] font-bold text-white">{city.rating}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filtered.map((city) => (
                <motion.div
                  key={city.name}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ y: -8 }}
                  className="rounded-[2.5rem] overflow-hidden group border border-white/[0.06] bg-[#050505] hover:border-white/15 transition-all"
                >
                  <div className="relative h-60 overflow-hidden">
                    <img loading="lazy" 
                      src={city.image} 
                      alt={city.name} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=2070&auto=format&fit=crop";
                        target.onerror = null;
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-black/20 to-transparent opacity-90" />
                    <div className="absolute top-5 left-5 flex items-center gap-1.5 bg-black/40 backdrop-blur-xl rounded-full px-3 py-1 border border-white/10">
                      <Star className="w-3 h-3 text-primary fill-primary" />
                      <span className="text-[10px] font-black text-white">{city.rating}</span>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={(e) => toggleFavorite(city.name, e)}
                      className="absolute top-5 right-5 w-10 h-10 rounded-xl bg-black/30 backdrop-blur-xl border border-white/10 flex items-center justify-center touch-target"
                      aria-label={favorites.has(city.name) ? "Remove from favorites" : "Add to favorites"}
                    >
                      <Heart className={`w-4 h-4 transition-all ${favorites.has(city.name) ? "fill-primary text-primary" : "text-white/60"}`} />
                    </motion.button>
                  </div>
                  <div className="p-8 space-y-4 text-center md:text-left">
                    <h3 className="font-display text-2xl text-white tracking-tight">{city.name}</h3>
                    <p className="text-sm text-white/35 line-clamp-2 leading-relaxed h-10">"{city.description}"</p>
                    <button className="w-full py-4 rounded-xl bg-primary text-black text-[10px] font-black uppercase tracking-widest transition-all hover:shadow-[0_0_30px_rgba(250,180,40,0.2)] flex items-center justify-center gap-2">
                      <Plane className="w-3.5 h-3.5" /> Explore Destination
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="map"
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="rounded-[2.5rem] overflow-hidden border border-white/10 h-[400px] lg:h-[650px] relative shadow-2xl"
          >
            <MapComponent
              locations={filtered.map(c => ({
                id: c.name,
                name: c.name,
                lat: 0,
                lng: 0,
                description: c.description
              }))}
              center={selectedMapLocation ? [selectedMapLocation.lat, selectedMapLocation.lng] : undefined}
              zoom={selectedMapLocation ? 14 : 3}
              className="h-full w-full grayscale-[0.2] brightness-[0.8] contrast-[1.2]"
            />
            {selectedMapLocation && (
              <div className="absolute bottom-8 left-8 z-[1000] glass p-0 rounded-[2.5rem] border border-primary/20 max-w-sm backdrop-blur-3xl shadow-2xl overflow-hidden">
                <div className="relative h-32">
                  <img loading="lazy" src={selectedMapLocation.image} alt="" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                </div>
                <div className="p-7 pt-2">
                  <div className="flex items-center gap-4 mb-3">
                    <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center border border-primary/30 shadow-inner">
                      <MapPin className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-white font-bold text-lg">{selectedMapLocation.name.split(',')[0]}</h3>
                      <p className="text-[10px] text-white/30 uppercase font-black tracking-widest">Target Selection</p>
                    </div>
                  </div>
                  <p className="text-xs text-white/40 leading-relaxed mb-6 italic line-clamp-2">
                    Visual identification confirmed for {selectedMapLocation.name}. Coordinates locked in.
                  </p>
                  <button
                    onClick={() => toast({ title: "Plotting Journey...", description: `Initializing mission for ${selectedMapLocation.name.split(',')[0]}` })}
                    className="w-full py-4 bg-primary text-black text-[10px] font-black uppercase tracking-widest rounded-xl hover:shadow-[0_0_30px_rgba(250,180,40,0.4)] transition-all transform hover:-translate-y-1"
                  >
                    Initiate Expedition
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Explore;
