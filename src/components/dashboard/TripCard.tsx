import { motion } from "framer-motion";
import { MapPin, Calendar, DollarSign, Heart } from "lucide-react";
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
}

const statusColors = {
    ongoing: "bg-success/20 text-success",
    upcoming: "bg-info/20 text-info",
    completed: "bg-muted text-muted-foreground",
};

const TripCard = ({ id, title, image, destination, dates, budget, status, index = 0 }: TripCardProps) => {
    const [liked, setLiked] = useState(false);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08 }}
            whileHover={{ y: -4 }}
        >
            <Link
                to={`/dashboard/trips/${id}`}
                className="glass glass-hover rounded-xl overflow-hidden block group relative"
            >
                <div className="relative h-44 overflow-hidden">
                    <motion.img
                        src={image}
                        alt={title}
                        className="w-full h-full object-cover"
                        whileHover={{ scale: 1.08 }}
                        transition={{ duration: 0.6 }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
                    <span className={`absolute top-3 left-3 text-xs font-medium px-2.5 py-1 rounded-full ${statusColors[status]}`}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                    </span>
                    <motion.button
                        whileHover={{ scale: 1.2 }}
                        whileTap={{ scale: 0.8 }}
                        onClick={(e) => {
                            e.preventDefault();
                            setLiked(!liked);
                        }}
                        className="absolute top-3 right-3 w-8 h-8 rounded-full bg-background/60 backdrop-blur-sm flex items-center justify-center"
                    >
                        <Heart
                            className={`w-4 h-4 transition-colors ${liked ? "fill-destructive text-destructive" : "text-foreground"}`}
                        />
                    </motion.button>
                </div>
                <div className="p-4 space-y-2">
                    <h3 className="font-display font-semibold text-foreground group-hover:text-primary transition-colors">
                        {title}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{destination}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>{dates}</span>
                        </div>
                        <div className="flex items-center gap-1 text-primary font-medium">
                            <DollarSign className="w-3.5 h-3.5" />
                            <span>{budget}</span>
                        </div>
                    </div>
                </div>
            </Link>
        </motion.div>
    );
};

export default TripCard;
