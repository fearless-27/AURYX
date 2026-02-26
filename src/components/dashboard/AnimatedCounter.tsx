import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface AnimatedCounterProps {
    target: number;
    prefix?: string;
    suffix?: string;
    duration?: number;
}

const AnimatedCounter = ({ target, prefix = "", suffix = "", duration = 2000 }: AnimatedCounterProps) => {
    const [count, setCount] = useState(0);

    useEffect(() => {
        let start = 0;
        const increment = target / (duration / 16);
        const timer = setInterval(() => {
            start += increment;
            if (start >= target) {
                setCount(target);
                clearInterval(timer);
            } else {
                setCount(Math.floor(start));
            }
        }, 16);
        return () => clearInterval(timer);
    }, [target, duration]);

    return (
        <motion.span
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            className="tabular-nums"
        >
            {prefix}{count.toLocaleString()}{suffix}
        </motion.span>
    );
};

export default AnimatedCounter;
