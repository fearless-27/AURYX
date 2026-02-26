import { useState, useRef, useEffect } from 'react';
import {
    Lock, Facebook, Twitter, Mail, Eye, EyeOff, CheckCircle2,
    Plane, MapPin, Compass, User, ArrowRight, Globe, AlertCircle,
    KeyRound, ArrowLeft, ShieldCheck, Send
} from 'lucide-react';
import { Checkbox } from './ui/checkbox';
import { FirebaseError } from 'firebase/app';
import {
    auth,
    db,
    googleProvider,
    facebookProvider,
    twitterProvider
} from '@/lib/firebase';
import type {
    User as FirebaseUser,
    AuthProvider
} from 'firebase/auth';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signInWithPopup,
    updateProfile,
    sendPasswordResetEmail
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

interface Ripple {
    x: number;
    y: number;
    id: number;
}

const LoginUI = () => {
    const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signup');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [focusedField, setFocusedField] = useState<string | null>(null);
    const [agreed, setAgreed] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [ripples, setRipples] = useState<Ripple[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [resetEmailSent, setResetEmailSent] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const rippleId = useRef(0);
    const [stats, setStats] = useState<{ totalUsers: number, totalTrips: number, recentUsers: any[] }>({ totalUsers: 0, totalTrips: 0, recentUsers: [] });

    useEffect(() => {
        fetch('http://localhost:3001/api/stats')
            .then(res => res.json())
            .then(data => setStats(data))
            .catch(err => console.error('Failed to fetch stats:', err));
    }, []);

    // Parallax
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (!containerRef.current) return;
            const r = containerRef.current.getBoundingClientRect();
            setMousePos({
                x: (e.clientX - r.left) / r.width - 0.5,
                y: (e.clientY - r.top) / r.height - 0.5
            });
        };
        const el = containerRef.current;
        el?.addEventListener('mousemove', handler);
        return () => el?.removeEventListener('mousemove', handler);
    }, []);

    const addRipple = (e: React.MouseEvent<HTMLButtonElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const id = rippleId.current++;
        setRipples((prev: Ripple[]) => [...prev, { x: e.clientX - rect.left, y: e.clientY - rect.top, id }]);
        setTimeout(() => setRipples((prev: Ripple[]) => prev.filter((r: Ripple) => r.id !== id)), 600);
    };

    const saveUserToDb = async (user: FirebaseUser, additionalData: Record<string, unknown> = {}) => {
        const userRef = doc(db, 'users', user.uid);

        // Use setDoc with merge: true to ensure the document exists and updates instead of failing
        await setDoc(userRef, {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || name || 'Explorer',
            photoURL: user.photoURL || '',
            lastLogin: serverTimestamp(),
            ...additionalData
        }, { merge: true });
    };

    const handleSocialLogin = async (provider: AuthProvider) => {
        setError(null);
        setIsSubmitting(true);
        try {
            const result = await signInWithPopup(auth, provider);
            // Social login always checks/creates DB record
            await saveUserToDb(result.user);
            setSubmitted(true);
            setTimeout(() => setSubmitted(false), 3000);
        } catch (err: unknown) {
            console.error('Social Auth Error:', err);
            const firebaseError = err as FirebaseError;
            setError(firebaseError.message || 'An error occurred during social login.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!email || !password) {
            setError('Please fill in all fields.');
            return;
        }
        if (mode === 'signup' && !agreed) {
            setError('You must agree to the terms.');
            return;
        }

        setIsSubmitting(true);

        try {
            if (mode === 'signup') {
                const userCredential = await createUserWithEmailAndPassword(auth, email, password);
                if (name) {
                    await updateProfile(userCredential.user, { displayName: name });
                }
                // Save immediately on signup
                await saveUserToDb(userCredential.user, { createdAt: serverTimestamp() });
            } else {
                const userCredential = await signInWithEmailAndPassword(auth, email, password);
                // Also ensure DB doc exists and is updated on sign-in
                await saveUserToDb(userCredential.user);
            }
            setSubmitted(true);
            setTimeout(() => {
                setSubmitted(false);
            }, 3000);
        } catch (err: unknown) {
            console.error('Firebase Auth Error:', err);
            const firebaseError = err as FirebaseError;
            let message = firebaseError.message;
            if (firebaseError.code === 'auth/email-already-in-use') message = 'This email is already registered.';
            if (firebaseError.code === 'auth/invalid-credential' || firebaseError.code === 'auth/wrong-password' || firebaseError.code === 'auth/user-not-found') message = 'Invalid email or password.';
            if (firebaseError.code === 'auth/weak-password') message = 'Password should be at least 6 characters.';
            if (firebaseError.code === 'auth/operation-not-allowed') message = 'Email/Password sign-in is not enabled in Firebase Console.';

            setError(`${message} (${firebaseError.code})`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleForgotPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        if (!email) {
            setError('Please enter your email address.');
            return;
        }
        if (!email.includes('@') || !email.includes('.')) {
            setError('Please enter a valid email address.');
            return;
        }
        setIsSubmitting(true);
        try {
            await sendPasswordResetEmail(auth, email);
            setResetEmailSent(true);
        } catch (err: unknown) {
            console.error('Password Reset Error:', err);
            const firebaseError = err as FirebaseError;
            let message = firebaseError.message;
            if (firebaseError.code === 'auth/user-not-found') message = 'No account found with this email address.';
            if (firebaseError.code === 'auth/invalid-email') message = 'Please enter a valid email address.';
            if (firebaseError.code === 'auth/too-many-requests') message = 'Too many attempts. Please try again later.';
            setError(`${message} (${firebaseError.code})`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const emailValid = email.includes('@') && email.includes('.');
    const pwStrength = password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : 3;

    return (
        <div
            ref={containerRef}
            className="flex flex-col md:flex-row w-full bg-white md:rounded-2xl overflow-hidden relative"
            style={{ minHeight: '600px', boxShadow: '0 30px 80px rgba(0,0,0,0.25), 0 0 0 1px rgba(0,0,0,0.05)' }}
        >
            {/* ===== LEFT: FORM ===== */}
            <div className="md:w-[44%] shrink-0 flex flex-col relative z-10 bg-white">
                {/* Top bar with brand */}
                <div className="px-10 pt-8 pb-0 md:px-12 lg:px-14">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 bg-gradient-to-br from-[#0d9488] to-[#2dd4bf] rounded-xl flex items-center justify-center shadow-md shadow-[#0d9488]/20">
                                <Globe className="w-[18px] h-[18px] text-white" />
                            </div>
                            <span className="text-sm font-extrabold text-[#0f172a] tracking-wide uppercase">VANTURA</span>
                        </div>
                    </div>
                </div>

                {/* Tab Switcher */}
                {mode !== 'forgot' && (
                    <div className="px-10 pt-6 md:px-12 lg:px-14">
                        <div className="flex bg-gray-100/80 rounded-xl p-1 relative">
                            <div
                                className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-lg shadow-sm transition-all duration-400 ease-out"
                                style={{ left: mode === 'signin' ? '4px' : 'calc(50%)' }}
                            />
                            <button
                                onClick={() => { setMode('signin'); setSubmitted(false); setError(null); }}
                                className={`flex-1 py-2.5 text-sm font-bold rounded-lg relative z-10 transition-colors duration-300 ${mode === 'signin' ? 'text-[#0f172a]' : 'text-gray-400 hover:text-gray-500'}`}
                            >
                                Sign In
                            </button>
                            <button
                                onClick={() => { setMode('signup'); setSubmitted(false); setError(null); }}
                                className={`flex-1 py-2.5 text-sm font-bold rounded-lg relative z-10 transition-colors duration-300 ${mode === 'signup' ? 'text-[#0f172a]' : 'text-gray-400 hover:text-gray-500'}`}
                            >
                                Sign Up
                            </button>
                        </div>
                    </div>
                )}

                {/* Form Content */}
                <div className="flex-1 px-10 pt-6 pb-8 md:px-12 lg:px-14 flex flex-col justify-center">

                    {/* ═══════════════════════════════════════
                        FORGOT PASSWORD VIEW
                    ═══════════════════════════════════════ */}
                    {mode === 'forgot' ? (
                        <div className="animate-[fadeSlideUp_0.3s_ease-out]">
                            {/* Back button */}
                            <button
                                onClick={() => { setMode('signin'); setError(null); setResetEmailSent(false); }}
                                className="flex items-center gap-1.5 text-[11px] font-bold text-gray-400 uppercase tracking-widest hover:text-[#0d9488] transition-colors mb-6"
                            >
                                <ArrowLeft className="w-3.5 h-3.5" />
                                Back to Sign In
                            </button>

                            {!resetEmailSent ? (
                                /* ── Email input form ── */
                                <>
                                    <div className="w-14 h-14 bg-gradient-to-br from-[#0d9488]/10 to-[#2dd4bf]/10 rounded-2xl flex items-center justify-center mb-5 border border-[#0d9488]/20">
                                        <KeyRound className="w-6 h-6 text-[#0d9488]" />
                                    </div>
                                    <h2 className="text-2xl md:text-3xl font-extrabold text-[#0f172a] tracking-tight mb-1">
                                        Reset Password
                                    </h2>
                                    <p className="text-gray-400 text-sm mb-6 leading-relaxed">
                                        Enter the email address associated with your account and we'll send you a link to reset your password.
                                    </p>

                                    {error && (
                                        <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-100 flex items-center gap-2 text-rose-600 text-xs font-medium animate-[fadeSlideUp_0.3s_ease-out]">
                                            <AlertCircle className="w-4 h-4 shrink-0" />
                                            {error}
                                        </div>
                                    )}

                                    <form onSubmit={handleForgotPassword} className="space-y-4">
                                        <div>
                                            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1 block">Email Address</label>
                                            <div className={`relative rounded-xl transition-all duration-300 ${focusedField === 'reset-email' ? 'ring-2 ring-[#2dd4bf]/40' : ''}`}>
                                                <div className={`absolute inset-y-0 left-0 w-11 flex items-center justify-center transition-colors duration-300 ${focusedField === 'reset-email' ? 'text-[#0d9488]' : 'text-gray-300'}`}>
                                                    <Mail className="w-[16px] h-[16px]" />
                                                </div>
                                                <input
                                                    type="email" placeholder="hello@example.com" value={email} onChange={(e) => setEmail(e.target.value)}
                                                    onFocus={() => setFocusedField('reset-email')} onBlur={() => setFocusedField(null)}
                                                    className={`w-full pl-11 pr-10 h-12 rounded-xl text-sm text-[#0f172a] font-medium outline-none border transition-all duration-300 ${focusedField === 'reset-email' ? 'bg-white border-[#2dd4bf] shadow-sm' : 'bg-gray-50/80 border-gray-100 hover:border-gray-200'}`}
                                                    autoFocus
                                                />
                                                {emailValid && (
                                                    <div className="absolute inset-y-0 right-3 flex items-center animate-[bounceIn_0.3s_ease-out]">
                                                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={isSubmitting || !email}
                                            className="relative w-full h-12 rounded-xl text-sm font-bold uppercase tracking-widest overflow-hidden transition-all duration-500 bg-gradient-to-r from-[#0d9488] to-[#2dd4bf] text-white shadow-lg shadow-[#0d9488]/20 hover:shadow-xl hover:shadow-[#0d9488]/30 active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed disabled:shadow-none"
                                        >
                                            <span className="relative z-10 flex items-center justify-center gap-2">
                                                {isSubmitting ? (
                                                    <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending...</>
                                                ) : (
                                                    <><Send className="w-4 h-4" /> Send Reset Link</>
                                                )}
                                            </span>
                                        </button>
                                    </form>
                                </>
                            ) : (
                                /* ── Success state ── */
                                <div className="text-center animate-[fadeSlideUp_0.4s_ease-out]">
                                    <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-5 border border-emerald-100">
                                        <ShieldCheck className="w-8 h-8 text-emerald-500" />
                                    </div>
                                    <h2 className="text-2xl font-extrabold text-[#0f172a] tracking-tight mb-2">
                                        Check Your Email
                                    </h2>
                                    <p className="text-gray-400 text-sm mb-2 leading-relaxed max-w-xs mx-auto">
                                        We've sent a password reset link to:
                                    </p>
                                    <p className="text-[#0d9488] font-bold text-sm mb-5">{email}</p>
                                    <div className="bg-gray-50 rounded-xl p-4 mb-6 border border-gray-100 text-left">
                                        <p className="text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-2">Next Steps:</p>
                                        <ol className="space-y-2">
                                            {[
                                                'Open the email from Vantura',
                                                'Click the password reset link',
                                                'Create your new password',
                                                'Sign in with your new password',
                                            ].map((step, i) => (
                                                <li key={i} className="flex items-start gap-2.5 text-xs text-gray-500">
                                                    <span className="w-5 h-5 rounded-full bg-[#0d9488]/10 text-[#0d9488] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                                                    {step}
                                                </li>
                                            ))}
                                        </ol>
                                    </div>
                                    <p className="text-gray-300 text-[11px] mb-4">
                                        Didn't receive the email? Check your spam folder or
                                        <button
                                            onClick={() => { setResetEmailSent(false); setError(null); }}
                                            className="text-[#0d9488] font-semibold hover:underline ml-1"
                                        >
                                            try again
                                        </button>
                                    </p>
                                    <button
                                        onClick={() => { setMode('signin'); setResetEmailSent(false); setError(null); }}
                                        className="w-full h-11 rounded-xl text-sm font-bold uppercase tracking-widest bg-[#0f172a] text-white hover:bg-[#1e293b] transition-all active:scale-[0.98]"
                                    >
                                        Back to Sign In
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        /* ═══════════════════════════════════════
                            SIGN IN / SIGN UP VIEW
                        ═══════════════════════════════════════ */
                        <>
                            <div className="mb-5">
                                <h2 className="text-2xl md:text-3xl font-extrabold text-[#0f172a] tracking-tight">
                                    {mode === 'signin' ? 'Welcome back' : 'Create account'}
                                </h2>
                                <p className="text-gray-400 text-sm mt-1">
                                    {mode === 'signin' ? 'Enter your credentials to continue' : 'Start your journey today'}
                                </p>
                            </div>

                            {/* Error Message */}
                            {error && (
                                <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-100 flex items-center gap-2 text-rose-600 text-xs font-medium animate-[fadeSlideUp_0.3s_ease-out]">
                                    <AlertCircle className="w-4 h-4 shrink-0" />
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-3.5">
                                {/* Name (signup only) */}
                                {mode === 'signup' && (
                                    <div className="animate-[fadeSlideUp_0.3s_ease-out]">
                                        <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1 block">Full Name</label>
                                        <div className={`relative rounded-xl transition-all duration-300 ${focusedField === 'name' ? 'ring-2 ring-[#2dd4bf]/40' : ''}`}>
                                            <div className={`absolute inset-y-0 left-0 w-11 flex items-center justify-center transition-colors duration-300 ${focusedField === 'name' ? 'text-[#0d9488]' : 'text-gray-300'}`}>
                                                <User className="w-[16px] h-[16px]" />
                                            </div>
                                            <input
                                                type="text" placeholder="John Doe" value={name} onChange={(e) => setName(e.target.value)}
                                                onFocus={() => setFocusedField('name')} onBlur={() => setFocusedField(null)}
                                                className={`w-full pl-11 pr-4 h-11 rounded-xl text-sm text-[#0f172a] font-medium outline-none border transition-all duration-300 ${focusedField === 'name' ? 'bg-white border-[#2dd4bf] shadow-sm' : 'bg-gray-50/80 border-gray-100 hover:border-gray-200'}`}
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Email */}
                                <div>
                                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1 block">Email Address</label>
                                    <div className={`relative rounded-xl transition-all duration-300 ${focusedField === 'email' ? 'ring-2 ring-[#2dd4bf]/40' : ''}`}>
                                        <div className={`absolute inset-y-0 left-0 w-11 flex items-center justify-center transition-colors duration-300 ${focusedField === 'email' ? 'text-[#0d9488]' : 'text-gray-300'}`}>
                                            <Mail className="w-[16px] h-[16px]" />
                                        </div>
                                        <input
                                            type="email" placeholder="hello@example.com" value={email} onChange={(e) => setEmail(e.target.value)}
                                            onFocus={() => setFocusedField('email')} onBlur={() => setFocusedField(null)}
                                            className={`w-full pl-11 pr-10 h-11 rounded-xl text-sm text-[#0f172a] font-medium outline-none border transition-all duration-300 ${focusedField === 'email' ? 'bg-white border-[#2dd4bf] shadow-sm' : 'bg-gray-50/80 border-gray-100 hover:border-gray-200'}`}
                                        />
                                        {emailValid && (
                                            <div className="absolute inset-y-0 right-3 flex items-center animate-[bounceIn_0.3s_ease-out]">
                                                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Password */}
                                <div>
                                    <div className="flex items-center justify-between mb-1">
                                        <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Password</label>
                                        {mode === 'signin' && (
                                            <button
                                                type="button"
                                                onClick={() => { setMode('forgot'); setError(null); setResetEmailSent(false); }}
                                                className="text-[11px] font-semibold text-[#0d9488] hover:text-[#0f766e] transition-colors"
                                            >
                                                Forgot?
                                            </button>
                                        )}
                                    </div>
                                    <div className={`relative rounded-xl transition-all duration-300 ${focusedField === 'password' ? 'ring-2 ring-[#2dd4bf]/40' : ''}`}>
                                        <div className={`absolute inset-y-0 left-0 w-11 flex items-center justify-center transition-colors duration-300 ${focusedField === 'password' ? 'text-[#0d9488]' : 'text-gray-300'}`}>
                                            <Lock className="w-[16px] h-[16px]" />
                                        </div>
                                        <input
                                            type={showPassword ? 'text' : 'password'} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)}
                                            onFocus={() => setFocusedField('password')} onBlur={() => setFocusedField(null)}
                                            className={`w-full pl-11 pr-10 h-11 rounded-xl text-sm text-[#0f172a] font-medium outline-none border transition-all duration-300 ${focusedField === 'password' ? 'bg-white border-[#2dd4bf] shadow-sm' : 'bg-gray-50/80 border-gray-100 hover:border-gray-200'}`}
                                        />
                                        <button type="button" onClick={() => setShowPassword(!showPassword)}
                                            className="absolute inset-y-0 right-0 w-10 flex items-center justify-center text-gray-300 hover:text-[#0d9488] transition-colors">
                                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>

                                {/* Password Strength (signup) */}
                                {mode === 'signup' && password.length > 0 && (
                                    <div className="flex items-center gap-2 animate-[fadeSlideUp_0.25s_ease-out]">
                                        <div className="flex gap-1 flex-1">
                                            {[1, 2, 3].map((l) => (
                                                <div key={l} className={`h-1 flex-1 rounded-full transition-all duration-500 ${pwStrength >= l ? (l === 1 ? 'bg-rose-400' : l === 2 ? 'bg-amber-400' : 'bg-emerald-400') : 'bg-gray-100'}`} />
                                            ))}
                                        </div>
                                        <span className={`text-[10px] font-bold uppercase tracking-wider ${pwStrength === 1 ? 'text-rose-400' : pwStrength === 2 ? 'text-amber-400' : 'text-emerald-500'}`}>
                                            {pwStrength === 1 ? 'Weak' : pwStrength === 2 ? 'Good' : 'Strong'}
                                        </span>
                                    </div>
                                )}

                                {/* Terms (signup) */}
                                {mode === 'signup' && (
                                    <div className="flex items-start gap-2.5 pt-0.5 animate-[fadeSlideUp_0.3s_ease-out]">
                                        <Checkbox id="terms" checked={agreed} onCheckedChange={(v) => setAgreed(v === true)}
                                            className="w-[18px] h-[18px] rounded border-gray-200 data-[state=checked]:bg-[#0d9488] data-[state=checked]:border-[#0d9488] mt-0.5 transition-transform hover:scale-110" />
                                        <label htmlFor="terms" className="text-[11px] text-gray-400 leading-relaxed cursor-pointer">
                                            I agree to the <a href="#" className="text-[#0d9488] font-semibold hover:underline">Terms</a> & <a href="#" className="text-[#0d9488] font-semibold hover:underline">Privacy Policy</a>
                                        </label>
                                    </div>
                                )}

                                {/* Submit */}
                                <button
                                    type="submit"
                                    disabled={isSubmitting || !email || !password || (mode === 'signup' && !agreed)}
                                    onClick={addRipple}
                                    className={`relative w-full h-12 rounded-xl text-sm font-bold uppercase tracking-widest overflow-hidden transition-all duration-500 mt-1 ${submitted
                                        ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/25'
                                        : 'bg-gradient-to-r from-[#0d9488] to-[#2dd4bf] text-white shadow-lg shadow-[#0d9488]/20 hover:shadow-xl hover:shadow-[#0d9488]/30 active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed disabled:shadow-none'
                                        }`}
                                >
                                    {/* Ripple effects */}
                                    {ripples.map((r) => (
                                        <span key={r.id} className="absolute bg-white/30 rounded-full animate-[ripple_0.6s_ease-out_forwards] pointer-events-none"
                                            style={{ left: r.x - 50, top: r.y - 50, width: 100, height: 100 }} />
                                    ))}
                                    <span className="relative z-10 flex items-center justify-center gap-2">
                                        {isSubmitting ? (
                                            <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Signing {mode === 'signin' ? 'in' : 'up'}...</>
                                        ) : submitted ? (
                                            <span className="animate-[bounceIn_0.4s_ease-out] flex items-center gap-2"><Plane className="w-4 h-4" /> Welcome aboard!</span>
                                        ) : (
                                            <>{mode === 'signin' ? 'Sign In' : 'Create Account'} <ArrowRight className="w-4 h-4" /></>
                                        )}
                                    </span>
                                </button>
                            </form>

                            {/* Divider */}
                            <div className="flex items-center gap-3 my-5">
                                <div className="flex-1 h-px bg-gray-100" />
                                <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">or</span>
                                <div className="flex-1 h-px bg-gray-100" />
                            </div>

                            {/* Social */}
                            <div className="flex gap-3">
                                <button
                                    onClick={() => handleSocialLogin(facebookProvider)}
                                    className="flex-1 h-10 rounded-xl flex items-center justify-center bg-[#1877f2] hover:bg-[#166fe5] text-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md active:scale-95"
                                >
                                    <Facebook className="w-4 h-4 fill-current" />
                                </button>
                                <button
                                    onClick={() => handleSocialLogin(googleProvider)}
                                    className="flex-1 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md active:scale-95"
                                >
                                    <span className="text-base font-bold bg-gradient-to-br from-blue-500 via-red-500 to-yellow-400 bg-clip-text text-transparent">G</span>
                                </button>
                                <button
                                    onClick={() => handleSocialLogin(twitterProvider)}
                                    className="flex-1 h-10 rounded-xl flex items-center justify-center bg-[#1da1f2] hover:bg-[#1a94da] text-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md active:scale-95"
                                >
                                    <Twitter className="w-4 h-4 fill-current" />
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* ===== RIGHT: IMAGE ===== */}
            <div className="flex-1 relative min-h-[280px] md:min-h-full overflow-hidden">
                {/* Parallax Image */}
                <div className="absolute inset-0 transition-transform duration-1000 ease-out will-change-transform"
                    style={{ transform: `scale(1.1) translate(${mousePos.x * -10}px, ${mousePos.y * -10}px)` }}>
                    <img src="https://images.unsplash.com/photo-1506929562872-bb421503ef21?q=80&w=2068&auto=format&fit=crop"
                        alt="Tropical paradise beach" className="w-full h-full object-cover" />
                </div>

                {/* Gradient overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#062626]/90 via-[#062626]/30 to-[#062626]/10" />

                {/* Floating badges */}
                <div className="absolute top-6 right-6 z-30 hidden md:flex flex-col gap-3 transition-transform duration-700 ease-out"
                    style={{ transform: `translate(${mousePos.x * 10}px, ${mousePos.y * 10}px)` }}>
                    {[
                        { icon: <MapPin className="w-3.5 h-3.5 text-emerald-300" />, text: '150+ Destinations' },
                        { icon: <Compass className="w-3.5 h-3.5 text-sky-300" />, text: 'AI Trip Planner' },
                    ].map((badge, i) => (
                        <div key={i} className="bg-white/10 backdrop-blur-lg rounded-xl px-3.5 py-2.5 border border-white/15 hover:bg-white/20 transition-colors cursor-default"
                            style={{ transitionDelay: `${i * 80}ms` }}>
                            <div className="flex items-center gap-2">
                                {badge.icon}
                                <span className="text-white/90 text-[11px] font-semibold">
                                    {i === 0 ? '150+ Destinations' : `${stats.totalTrips || '0'}+ Trips Planned`}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Bottom content */}
                <div className="absolute bottom-0 left-0 right-0 p-7 md:p-9 z-30 transition-transform duration-700 ease-out"
                    style={{ transform: `translate(${mousePos.x * 5}px, ${mousePos.y * 5}px)` }}>

                    {/* Stats row */}
                    <div className="flex gap-6 mb-6 hidden md:flex">
                        {[
                            { num: (stats.totalUsers || 0).toString(), label: 'Travelers' },
                            { num: (stats.totalTrips || 0).toString(), label: 'Trips' },
                            { num: '4.9★', label: 'Rating' },
                        ].map((stat, i) => (
                            <div key={i}>
                                <div className="text-white text-xl font-extrabold">{stat.num}</div>
                                <div className="text-white/50 text-[10px] font-semibold uppercase tracking-wider">{stat.label}</div>
                            </div>
                        ))}
                    </div>

                    <h3 className="text-white text-2xl md:text-3xl lg:text-4xl font-extrabold leading-tight mb-2"
                        style={{ textShadow: '0 2px 20px rgba(0,0,0,0.3)' }}>
                        Explore the World<br />With Confidence
                    </h3>
                    <p className="text-white/60 text-xs md:text-sm max-w-[300px] leading-relaxed">
                        AI-powered travel planning that creates personalized itineraries for unforgettable adventures.
                    </p>

                    {/* Avatars */}
                    <div className="flex items-center mt-4 gap-2">
                        <div className="flex -space-x-1.5">
                            {stats?.recentUsers?.map((user, i) => (
                                <div key={i} className="w-7 h-7 rounded-full border-2 border-[#062626] flex items-center justify-center text-white text-[10px] font-bold"
                                    style={{ backgroundColor: ['#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'][i % 4], zIndex: 4 - i }}>
                                    {user.initials}
                                </div>
                            ))}
                        </div>
                        <span className="text-white/40 text-[11px] ml-1">+{stats.totalUsers || 0} joined</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginUI;
