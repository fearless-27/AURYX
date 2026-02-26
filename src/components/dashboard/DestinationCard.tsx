import { motion } from "framer-motion";
import { Star, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

interface DestinationCardProps {
    name: string;
    country: string;
    image: string;
    rating: number;
    index?: number;
}

const DestinationCard = ({ name, country, image, rating, index = 0 }: DestinationCardProps) => (
    <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: index * 0.1 }}
        whileHover={{ y: -6 }}
    >
        <Link to="/dashboard/explore" className="relative rounded-xl overflow-hidden group cursor-pointer h-52 block">
            <motion.img
                src={image}
                alt={name}
                className="w-full h-full object-cover"
                whileHover={{ scale: 1.12 }}
                transition={{ duration: 0.8 }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent group-hover:via-background/40 transition-all" />
            <div className="absolute bottom-0 left-0 right-0 p-4">
                <h4 className="font-display font-bold text-foreground text-lg">{name}</h4>
                <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{country}</span>
                    <div className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-primary fill-primary" />
                        <span className="text-xs text-foreground font-medium">{rating}</span>
                    </div>
                </div>
            </div>
            <motion.div
                initial={{ opacity: 0, x: -10 }}
                whileHover={{ opacity: 1, x: 0 }}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-primary/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            >
                <ArrowRight className="w-4 h-4 text-primary-foreground" />
            </motion.div>
        </Link>
    </motion.div>
);

export default DestinationCard;
