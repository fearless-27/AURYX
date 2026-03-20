import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface LocationResult {
    place_id: number;
    display_name: string;
    lat: string;
    lon: string;
}

interface LocationSearchProps {
    onSelect: (location: LocationResult) => void;
    placeholder?: string;
    className?: string;
    initialValue?: string;
}

const LocationSearch: React.FC<LocationSearchProps> = ({
    onSelect,
    placeholder = "Search any place...",
    className = "",
    initialValue = ""
}) => {
    const [query, setQuery] = useState(initialValue);
    const [results, setResults] = useState<LocationResult[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (query.length < 3) {
            setResults([]);
            return;
        }

        const timer = setTimeout(async () => {
            setIsLoading(true);
            try {
                const apiBase = import.meta.env.VITE_API_BASE || "";
                const response = await fetch(
                    `${apiBase}/api/location/search?q=${encodeURIComponent(query)}`
                );
                const data = await response.json();
                setResults(data);
                setIsOpen(data.length > 0);
            } catch (error) {
                console.error("Error fetching locations:", error);
            } finally {
                setIsLoading(false);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [query]);

    const handleSelect = (location: LocationResult) => {
        setQuery(location.display_name);
        setIsOpen(false);
        onSelect(location);
    };

    const clearSearch = () => {
        setQuery("");
        setResults([]);
        setIsOpen(false);
    };

    return (
        <div className={`relative w-full ${className}`} ref={dropdownRef}>
            <div className="relative group">
                <label className="absolute left-5 top-1/2 -translate-y-1/2 cursor-pointer z-10">
                    {isLoading ? (
                        <Loader2 className="w-5 h-5 text-primary animate-spin" />
                    ) : (
                        <Search className="w-5 h-5 text-amber-500/60 group-focus-within:text-amber-500 transition-colors" />
                    )}
                </label>

                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => query.length >= 3 && results.length > 0 && setIsOpen(true)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            if (results.length > 0) {
                                handleSelect(results[0]);
                                setIsOpen(false);
                            }
                        }
                    }}
                    placeholder={placeholder}
                    className="w-full bg-white/[0.03] backdrop-blur-xl border border-white/5 rounded-full pl-14 pr-12 py-4 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-white/10 transition-all font-medium selection:bg-primary/30"
                />

                {query && (
                    <button
                        type="button"
                        onClick={clearSearch}
                        className="absolute right-5 top-1/2 -translate-y-1/2 text-white/20 hover:text-white transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                )}
            </div>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute z-50 w-full mt-2 bg-[#0a0a0a] border border-white/10 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-2xl"
                    >
                        <div className="py-2">
                            {results.map((result) => (
                                <button
                                    key={result.place_id}
                                    type="button"
                                    onClick={() => handleSelect(result)}
                                    className="w-full text-left px-5 py-3 hover:bg-white/[0.05] flex items-start gap-3 transition-colors group"
                                >
                                    <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 shrink-0 overflow-hidden relative">
                                        <img loading="lazy"
                                            src={`https://loremflickr.com/100/100/${encodeURIComponent(result.display_name.split(',')[0])},travel/all`}
                                            alt=""
                                            className="w-full h-full object-cover grayscale-[0.2] transition-all group-hover:grayscale-0 group-hover:scale-110"
                                        />
                                        <div className="absolute inset-0 bg-black/20" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-white font-medium line-clamp-1">{result.display_name}</p>
                                        <div className="flex items-center gap-1.5 mt-0.5">
                                            <MapPin className="w-3 h-3 text-primary" />
                                            <p className="text-[10px] text-white/20 uppercase tracking-widest font-black">Location Coordinate Identified</p>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default LocationSearch;
