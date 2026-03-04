import { motion } from "framer-motion";
import { MapPin, Calendar, Heart, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";

interface TripCardProps {
    id: string;
    title: string;
    image: string;
    destination: string;
    dates: string;
    budget: string;
    status: "ongoing" | "upcoming" | "completed";
    index?: number;
    onDelete?: (id: string) => void;
}

const statusColors = {
    ongoing: "bg-success/20 text-success",
    upcoming: "bg-info/20 text-info",
    completed: "bg-muted text-muted-foreground",
};

const TripCard = ({ id, title, image, destination, dates, budget, status, index = 0, onDelete }: TripCardProps) => {
    const [liked, setLiked] = useState(false);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08 }}
            whileHover={{ y: -4 }}
            className="group relative"
        >
            <div className="absolute top-3 right-3 z-30 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setLiked(!liked);
                    }}
                    className="w-8 h-8 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center border border-white/10"
                >
                    <Heart
                        className={`w-3.5 h-3.5 transition-colors ${liked ? "fill-destructive text-destructive" : "text-white"}`}
                    />
                </motion.button>
                {onDelete && (
                    <motion.button
                        whileHover={{ scale: 1.1, backgroundColor: "rgba(239, 68, 68, 0.8)" }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (window.confirm(`Delete expedition to ${destination}?`)) {
                                onDelete(id);
                            }
                        }}
                        className="w-8 h-8 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center border border-white/10 text-white"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                    </motion.button>
                )}
            </div>

            <Link
                to={`/dashboard/trips/${id}`}
                className="glass glass-hover rounded-xl overflow-hidden block relative h-full"
            >
                <div className="relative h-44 overflow-hidden">
                    <motion.img
                        src={image}
                        alt={title}
                        className="w-full h-full object-cover"
                        whileHover={{ scale: 1.08 }}
                        transition={{ duration: 0.6 }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                    <span className={`absolute top-3 left-3 text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full ${statusColors[status]}`}>
                        {status}
                    </span>
                </div>
                <div className="p-4 space-y-3">
                    <h3 className="font-display font-semibold text-lg text-white group-hover:text-primary transition-colors line-clamp-1">
                        {title}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-white/40 font-bold uppercase tracking-widest">
                        <MapPin className="w-3 h-3 text-primary" />
                        <span className="truncate">{destination}</span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-white/20 font-black uppercase tracking-[0.15em] pt-2 border-t border-white/5">
                        <div className="flex items-center gap-1.5">
                            <Calendar className="w-3 h-3 text-white/20" />
                            <span>{dates}</span>
                        </div>
                        <div className="flex items-center gap-1 text-primary">
                            <span className="text-white/20 mr-1">Budget:</span>
                            <span>{budget}</span>
                        </div>
                    </div>
                </div>
            </Link>
        </motion.div>
    );
};

export default TripCard;
