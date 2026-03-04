import { useEffect, useRef, useSyncExternalStore } from 'react';
import LoginUI from './LoginUI';

interface AuthModalProps {
    isOpen: boolean;
    onClose: () => void;
}

/**
 * Returns true after `delay` ms when `value` becomes true.
 * Returns false immediately when `value` becomes false.
 */
function useDelayedTrue(value: boolean, delay: number): boolean {
    const ref = useRef(false);
    const cbsRef = useRef<Set<() => void>>(new Set());

    useEffect(() => {
        if (value) {
            const timer = setTimeout(() => {
                ref.current = true;
                cbsRef.current.forEach((cb) => cb());
            }, delay);
            return () => clearTimeout(timer);
        } else {
            ref.current = false;
            cbsRef.current.forEach((cb) => cb());
        }
    }, [value, delay]);

    return useSyncExternalStore(
        (cb) => {
            cbsRef.current.add(cb);
            return () => { cbsRef.current.delete(cb); };
        },
        () => ref.current
    );
}

/**
 * Returns true immediately when `value` becomes true.
 * Returns false after `delay` ms when `value` becomes false.
 */
function useDelayedFalse(value: boolean, delay: number): boolean {
    const ref = useRef(value);
    const cbsRef = useRef<Set<() => void>>(new Set());

    useEffect(() => {
        if (value) {
            ref.current = true;
            cbsRef.current.forEach((cb) => cb());
        } else {
            const timer = setTimeout(() => {
                ref.current = false;
                cbsRef.current.forEach((cb) => cb());
            }, delay);
            return () => clearTimeout(timer);
        }
    }, [value, delay]);

    return useSyncExternalStore(
        (cb) => {
            cbsRef.current.add(cb);
            return () => { cbsRef.current.delete(cb); };
        },
        () => ref.current
    );
}

const AuthModal = ({ isOpen, onClose }: AuthModalProps) => {
    // Both hooks are always called unconditionally
    const delayedClose = useDelayedFalse(isOpen, 500);
    const animateIn = useDelayedTrue(isOpen, 10);
    const shouldRender = isOpen || delayedClose;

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
