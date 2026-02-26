import { useEffect, useState } from 'react';
import LoginUI from './LoginUI';

interface AuthModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const AuthModal = ({ isOpen, onClose }: AuthModalProps) => {
    const [shouldRender, setShouldRender] = useState(isOpen);
    const [animateIn, setAnimateIn] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setShouldRender(true);
            const timer = setTimeout(() => setAnimateIn(true), 10);
            return () => clearTimeout(timer);
        } else {
            setAnimateIn(false);
            const timer = setTimeout(() => setShouldRender(false), 500);
            return () => clearTimeout(timer);
        }
    }, [isOpen]);

    // Close on Escape key
    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        if (isOpen) window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [isOpen, onClose]);

    if (!shouldRender) return null;

    return (
        <div className="fixed inset-0 z-[100]">
            {/* Dark backdrop */}
            <div
                className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-500 ${animateIn ? 'opacity-100' : 'opacity-0'}`}
                onClick={onClose}
            />

            {/* Login Card Container */}
            <div className="absolute inset-0 z-20 flex items-center justify-center p-4 md:p-8 pointer-events-none">
                <div
                    className={`pointer-events-auto w-full max-w-[1100px] transition-all duration-700 ease-out ${animateIn
                        ? 'opacity-100 scale-100 translate-y-0'
                        : 'opacity-0 scale-90 translate-y-8'
                        }`}
                    style={{ transitionDelay: '150ms' }}
                >
                    <LoginUI />
                </div>
            </div>
        </div>
    );
};

export default AuthModal;
