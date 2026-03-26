import { useEffect, useRef, useState, lazy, Suspense, useLayoutEffect } from 'react';
import Lenis from 'lenis';
import { motion, AnimatePresence } from "framer-motion";
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { fetchStats } from '@/lib/api';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  MapPin,
  Calendar,
  Wallet,
  Share2,
  Search,
  Plane,
  Menu,
  X,
  Sparkles,
  Compass,
  Instagram,
  Twitter,
  Facebook,
  Mail
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Toaster } from "@/components/ui/toaster";
import { useToast } from "@/hooks/use-toast";
import AuthModal from '@/components/AuthModal';
import DashboardLayout from '@/components/layout/DashboardLayout';
import ScrollToTop from '@/components/ScrollToTop';

// Lazy-loaded pages for code splitting
const Index = lazy(() => import('./pages/Index'));
const MyTrips = lazy(() => import('./pages/MyTrips'));
const CreateTrip = lazy(() => import('./pages/CreateTrip'));
const TripDetail = lazy(() => import('./pages/TripDetail'));
const CalendarView = lazy(() => import('./pages/CalendarView'));
const Explore = lazy(() => import('./pages/Explore'));
const Budget = lazy(() => import('./pages/Budget'));
const Profile = lazy(() => import('./pages/Profile'));
const NotFound = lazy(() => import('./pages/NotFound'));

// Page loading fallback
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <div className="w-10 h-10 border-3 border-primary/20 border-t-primary rounded-full animate-spin" />
  </div>
);

gsap.registerPlugin(ScrollTrigger);

function LandingPage({ onOpenAuth }: { onOpenAuth: () => void }) {
  const { toast } = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [visible, setVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState("");

  // Refs for 3D animations
  const heroRef = useRef<HTMLDivElement>(null);
  const heroTextRef = useRef<HTMLDivElement>(null);
  const heroImageRef = useRef<HTMLDivElement>(null);
  const marqueeRef = useRef<HTMLDivElement>(null);
  const section2Ref = useRef<HTMLDivElement>(null);
  const section2TitleRef = useRef<HTMLDivElement>(null);
  const leftTextRef = useRef<HTMLDivElement>(null);
  const rightTextRef = useRef<HTMLDivElement>(null);
  const centerImageRef = useRef<HTMLDivElement>(null);
  const featuresRef = useRef<HTMLDivElement>(null);
  const bestFeaturesRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const welcomeSectionRef = useRef<HTMLDivElement>(null);
  const welcomeImageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const sec2BgRef = useRef<HTMLDivElement>(null);
  const featBgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      // Control background style (already exists)
      setScrolled(currentScrollY > 100);

      // Control visibility - hide on scroll down, show on scroll up
      if (currentScrollY < 10) {
        setVisible(true);
      } else if (currentScrollY > lastScrollY) {
        setVisible(false);
      } else {
        setVisible(true);
      }

      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [lastScrollY]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero parallax - text moves up faster than image
      if (heroTextRef.current && heroRef.current) {
        gsap.to(heroTextRef.current, {
          yPercent: -50,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.5
          }
        });
      }

      if (heroImageRef.current && heroRef.current) {
        gsap.to(heroImageRef.current, {
          yPercent: -20,
          scale: 1.1,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.5
          }
        });
      }

      // Video background parallax
      if (videoRef.current && heroRef.current) {
        gsap.to(videoRef.current, {
          yPercent: 20,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true
          }
        });
      }



      // Marquee - 3D rotation on scroll
      if (marqueeRef.current) {
        gsap.to(marqueeRef.current, {
          rotationX: 10,
          y: -50,
          ease: "none",
          scrollTrigger: {
            trigger: marqueeRef.current,
            start: "top 90%",
            end: "top 30%",
            scrub: 0.5
          }
        });
      }

      // Section 2 - Title fade and move
      if (section2TitleRef.current && section2Ref.current) {
        gsap.fromTo(section2TitleRef.current,
          { y: 50, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: section2Ref.current,
              start: "top 80%",
              end: "top 50%",
              scrub: 0.5
            }
          }
        );
      }

      // Left text - dramatic 3D rotation from left
      if (leftTextRef.current && section2Ref.current) {
        gsap.fromTo(leftTextRef.current,
          {
            rotationZ: -90,
            x: -300,
            opacity: 0,
            scale: 0.8
          },
          {
            rotationZ: -15,
            x: 0,
            opacity: 1,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: section2Ref.current,
              start: "top 70%",
              end: "top 20%",
              scrub: 0.5
            }
          }
        );
      }

      // Right text - dramatic 3D rotation from right
      if (rightTextRef.current && section2Ref.current) {
        gsap.fromTo(rightTextRef.current,
          {
            rotationZ: 90,
            x: 300,
            opacity: 0,
            scale: 0.8
          },
          {
            rotationZ: 15,
            x: 0,
            opacity: 1,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: section2Ref.current,
              start: "top 70%",
              end: "top 20%",
              scrub: 0.5
            }
          }
        );
      }

      // Center image - scale and rotate in
      if (centerImageRef.current && section2Ref.current) {
        gsap.fromTo(centerImageRef.current,
          {
            y: 150,
            rotationY: -30,
            rotationX: 10,
            opacity: 0,
            scale: 0.8
          },
          {
            y: 0,
            rotationY: 0,
            rotationX: 0,
            opacity: 1,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: section2Ref.current,
              start: "top 60%",
              end: "top 10%",
              scrub: 0.5
            }
          }
        );
      }

      // Features cards - 3D flip reveal
      const featureCards = featuresRef.current?.querySelectorAll('.feature-card');
      featureCards?.forEach((card, index) => {
        gsap.fromTo(card,
          {
            rotationX: 90,
            y: 80,
            opacity: 0,
            transformPerspective: 1200
          },
          {
            rotationX: 0,
            y: 0,
            opacity: 1,
            duration: 0.8,
            delay: index * 0.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 90%",
              toggleActions: "play none none reverse"
            }
          }
        );
      });

      // Best Features - App mockup 3D entrance
      const appMockup = bestFeaturesRef.current?.querySelector('.app-mockup');
      if (appMockup && bestFeaturesRef.current) {
        gsap.fromTo(appMockup,
          {
            rotationY: -45,
            x: 150,
            opacity: 0,
            scale: 0.9
          },
          {
            rotationY: -10,
            x: 0,
            opacity: 1,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: bestFeaturesRef.current,
              start: "top 70%",
              end: "top 20%",
              scrub: 0.5
            }
          }
        );
      }

      // Feature items stagger
      const featureItems = bestFeaturesRef.current?.querySelectorAll('.feature-item');
      featureItems?.forEach((item, index) => {
        gsap.fromTo(item,
          { x: -50, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.6,
            delay: index * 0.15,
            ease: "power2.out",
            scrollTrigger: {
              trigger: item,
              start: "top 85%",
              toggleActions: "play none none reverse"
            }
          }
        );
      });

      // CTA section - dramatic scale up
      if (ctaRef.current) {
        gsap.fromTo(ctaRef.current,
          { scale: 0.85, opacity: 0.3, y: 50 },
          {
            scale: 1,
            opacity: 1,
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: ctaRef.current,
              start: "top 85%",
              end: "top 40%",
              scrub: 0.5
            }
          }
        );
      }

      // Destination cards - 3D hover effect
      const destCards = document.querySelectorAll('.dest-card');
      destCards.forEach((card, index) => {
        gsap.fromTo(card,
          {
            y: 100,
            opacity: 0,
            rotationX: 30,
            scale: 0.8,
            transformPerspective: 1000
          },
          {
            y: 0,
            opacity: 1,
            rotationX: 0,
            scale: 1,
            duration: 1,
            delay: index * 0.1,
            ease: "back.out(1.2)",
            scrollTrigger: {
              trigger: card,
              start: "top 95%",
              toggleActions: "play none none reverse"
            }
          }
        );
      });

      // Steps - 3D circle reveal
      const steps = document.querySelectorAll('.step-item');
      steps.forEach((step, index) => {
        gsap.fromTo(step,
          { scale: 0, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.8,
            delay: index * 0.15,
            ease: "back.out(1.7)",
            scrollTrigger: {
              trigger: step,
              start: "top 90%",
              toggleActions: "play none none reverse"
            }
          }
        );
      });

      // Welcome Section Parallax
      if (welcomeImageRef.current && welcomeSectionRef.current) {
        gsap.to(welcomeImageRef.current, {
          yPercent: 30,
          scale: 1.05,
          ease: "none",
          scrollTrigger: {
            trigger: welcomeSectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true
          }
        });

        const welcomeText = welcomeSectionRef.current.querySelector('.welcome-text-content');
        if (welcomeText) {
          gsap.to(welcomeText, {
            yPercent: -20,
            ease: "none",
            scrollTrigger: {
              trigger: welcomeSectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true
            }
          });
        }
      }

      // Section 2 Background Parallax
      if (sec2BgRef.current && section2Ref.current) {
        gsap.to(sec2BgRef.current, {
          yPercent: 20,
          scale: 1.1,
          ease: "none",
          scrollTrigger: {
            trigger: section2Ref.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true
          }
        });
      }

      // Features Background Parallax
      if (featBgRef.current && featuresRef.current) {
        gsap.to(featBgRef.current, {
          yPercent: 20,
          scale: 1.1,
          ease: "none",
          scrollTrigger: {
            trigger: featuresRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true
          }
        });
      }

    });

    return () => ctx.revert();
  }, []);

  const features = [
    {
      icon: <MapPin className="w-8 h-8" />,
      title: "City Search",
      description: "Discover destinations worldwide with detailed information about countries, cost indices, and popularity."
    },
    {
      icon: <Calendar className="w-8 h-8" />,
      title: "Itinerary Builder",
      description: "Create day-by-day trip plans with an intuitive drag-and-drop interface for cities and activities."
    },
    {
      icon: <Wallet className="w-8 h-8" />,
      title: "Budget Tracker",
      description: "Get automatic cost estimates with visual breakdowns for transport, stays, activities, and meals."
    },
    {
      icon: <Share2 className="w-8 h-8" />,
      title: "Share Trips",
      description: "Share your itineraries publicly or with friends. Inspire others with your travel plans."
    },
    {
      icon: <Search className="w-8 h-8" />,
      title: "Activity Finder",
      description: "Browse and select experiences categorized by interest, cost, and duration."
    },
    {
      icon: <Plane className="w-8 h-8" />,
      title: "Trip Calendar",
      description: "Visualize your journey with calendar and timeline views. Drag to reorder activities."
    }
  ];

  const destinations = [
    { name: "Rome", country: "Italy", image: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=800&q=80" },
    { name: "Paris", country: "France", image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80" },
    { name: "Tokyo", country: "Japan", image: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=800&q=80" },
    { name: "Santorini", country: "Greece", image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=800&q=80" },
    { name: "Bali", country: "Indonesia", image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80" },
    { name: "New York", country: "USA", image: "https://images.unsplash.com/photo-1485871981521-5b1fd3805eee?auto=format&fit=crop&w=800&q=80" },
    { name: "London", country: "UK", image: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=80" },
    { name: "Dubai", country: "UAE", image: "https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=800&q=80" },
    { name: "Sydney", country: "Australia", image: "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=800&q=80" },
    { name: "Cairo", country: "Egypt", image: "https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=800&q=80" },
    { name: "Amalfi", country: "Italy", image: "/amalfi.png" }
  ];
  const [stats, setStats] = useState<{ totalUsers: number; totalTrips: number; recentUsers: { name: string; initials: string }[] }>({ totalUsers: 0, totalTrips: 0, recentUsers: [] });

  // Hero image carousel
  const carouselImages = [
    "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1485871981521-5b1fd3805eee?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=800&q=80"
  ];
  const [currentSlide, setCurrentSlide] = useState(0);
  const [prevSlide, setPrevSlide] = useState(-1);
  const [transitionStyle, setTransitionStyle] = useState(0);

  const transitionStyles = [
    // Slide from right
    { enter: 'translate-x-full', active: 'translate-x-0', exit: '-translate-x-full' },
    // Zoom in rotate
    { enter: 'scale-150 rotate-6 opacity-0', active: 'scale-100 rotate-0 opacity-100', exit: 'scale-75 -rotate-3 opacity-0' },
    // Blur zoom
    { enter: 'scale-110 blur-lg opacity-0', active: 'scale-100 blur-0 opacity-100', exit: 'scale-90 blur-md opacity-0' },
    // Slide from bottom
    { enter: 'translate-y-full', active: 'translate-y-0', exit: '-translate-y-full' },
    // Diagonal slide
    { enter: 'translate-x-1/2 translate-y-1/2 scale-110 opacity-0', active: 'translate-x-0 translate-y-0 scale-100 opacity-100', exit: '-translate-x-1/2 -translate-y-1/2 scale-90 opacity-0' },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setPrevSlide(currentSlide);
      setCurrentSlide((prev) => (prev + 1) % carouselImages.length);
      setTransitionStyle((prev) => (prev + 1) % transitionStyles.length);
    }, 3000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSlide]);

  useEffect(() => {
    fetchStats()
      .then(data => setStats(data))
      .catch(() => { /* stats unavailable — use defaults */ });
  }, []);

  return (
    <>
      <div className="min-h-screen bg-[#050505] overflow-x-hidden">
        {/* Navigation */}
        <motion.nav
          variants={{
            visible: { y: 0, opacity: 1 },
            hidden: { y: -100, opacity: 0 }
          }}
          animate={visible ? "visible" : "hidden"}
          transition={{ duration: 0.35, ease: "easeInOut" }}
          className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-500 ${scrolled ? 'bg-black/60 backdrop-blur-xl' : 'bg-transparent'}`}
        >
          <div className="max-w-[1800px] mx-auto px-4 sm:px-8 lg:px-16 py-4 sm:py-6 flex items-center justify-between">
            <a href="#" className="flex items-center gap-4 group">
              <div className="w-12 h-12 rounded-2xl overflow-hidden flex items-center justify-center border border-white/10 group-hover:border-primary/50 transition-all duration-500 group-hover:scale-105">
                <img loading="lazy" src="/logo.png" alt="AURYX Logo" className="w-full h-full object-cover scale-110" />
              </div>
              <span className="font-display text-2xl tracking-tighter text-white group-hover:text-primary transition-colors">
                AURYX
              </span>
            </a>

            <div className="hidden md:flex items-center gap-12">
              {['Features', 'Destinations', 'How It Works'].map((link) => (
                <a
                  key={link}
                  href={`#${link.toLowerCase().replace(/\s+/g, '-')}`}
                  className="text-[11px] font-black uppercase tracking-[0.2em] text-white/50 hover:text-primary transition-all duration-300 relative group"
                >
                  {link}
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                </a>
              ))}
              <Button
                className="bg-primary hover:bg-primary/80 text-black rounded-full px-8 py-6 text-xs font-black uppercase tracking-widest gold-glow transition-all duration-500 shadow-2xl"
                onClick={() => onOpenAuth()}
              >
                Get Started
              </Button>
            </div>

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden w-12 h-12 flex items-center justify-center border border-white/10 rounded-2xl text-white hover:bg-white/5 transition-colors z-50 relative touch-target"
            >
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: '100vh' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="md:hidden absolute top-full left-0 right-0 bg-black/95 backdrop-blur-3xl border-t border-white/5 overflow-hidden"
              >
                <div className="flex flex-col gap-8 p-8 pt-12">
                  {['Features', 'Destinations', 'How It Works'].map((link, i) => (
                    <motion.a 
                      key={link} 
                      href={`#${link.toLowerCase().replace(/\s+/g, '-')}`} 
                      onClick={() => setMenuOpen(false)} 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ delay: 0.1 + i * 0.1 }}
                      className="text-3xl font-display text-white/70 hover:text-primary transition-colors"
                    >
                      {link}
                    </motion.a>
                  ))}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    transition={{ delay: 0.4 }}
                    className="mt-4"
                  >
                    <Button
                      className="bg-primary hover:bg-primary/80 text-black rounded-full w-full py-6 font-black uppercase tracking-widest text-sm gold-glow touch-target"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenAuth();
                      }}
                    >
                      Get Started
                    </Button>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.nav>

        {/* Hero Section */}
        <section ref={heroRef} className="min-h-[75vh] sm:min-h-[85vh] lg:min-h-screen relative overflow-hidden bg-[#050505]">
          {/* Video Background */}
          <video
            ref={videoRef}
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 w-full h-full object-cover z-0 origin-top"
            poster="https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=1920&q=80"
          >
            <source src="https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-sydney-city-harbour-and-bridge-at-sunset-40220-large.mp4" type="video/mp4" />
          </video>
          {/* Cinematic Overlays */}
          <div className="absolute inset-0 z-[1] bg-black/40"></div>
          <div className="absolute inset-0 z-[1] bg-gradient-to-t from-[#050505] via-[#050505]/60 to-black/20"></div>
          <div className="absolute inset-0 z-[1] bg-gradient-to-r from-[#050505]/80 via-transparent to-transparent"></div>
          {/* Hard bottom edge to prevent any bleed */}
          <div className="absolute bottom-0 left-0 right-0 h-24 z-[1] bg-gradient-to-t from-[#050505] to-transparent"></div>
          <div className="relative z-[2] w-full min-h-[75vh] sm:min-h-[85vh] lg:min-h-screen flex flex-col lg:flex-row">
            {/* Left Content */}
            <div ref={heroTextRef} className="flex-1 flex flex-col justify-center px-4 sm:px-6 lg:px-20 pt-20 sm:pt-24 lg:pt-0">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-3 bg-white/[0.03] backdrop-blur-3xl rounded-full px-6 py-3 mt-8 mb-6 border border-white/10 shadow-[0_0_30px_rgba(255,255,255,0.03)] selection:bg-primary/30">
                  <Sparkles className="w-4 h-4 text-[#e2b170] animate-pulse" />
                  <span className="text-[10px] font-black text-white/70 uppercase tracking-[0.3em]">The Future of Global Exploration</span>
                </div>

                <h1 className="font-display text-3xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-[7rem] text-white leading-[0.95] sm:leading-[0.85] mb-4 sm:mb-6 tracking-tighter">
                  CHART NEW <br />
                  <span className="relative inline-block mt-2">
                    <span className="relative z-10 text-[#e9c46a] italic">PATHS</span>
                    <span className="absolute -bottom-2 sm:-bottom-4 left-0 w-full h-4 sm:h-6 bg-[#e9c46a]/10 -skew-x-12 blur-md"></span>
                  </span>
                </h1>

                <p className="text-base lg:text-lg text-white/50 mb-8 max-w-xl leading-relaxed font-medium">
                  AURYX — the art of celestial navigation for the modern explorer.
                  Transcend the ordinary and script your own legend among the stars of travel.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 items-start sm:items-center">
                  <Button
                    className="bg-primary hover:bg-primary/90 text-black rounded-full px-8 sm:px-12 py-6 sm:py-8 text-xs font-black uppercase tracking-widest group gold-glow shadow-2xl transition-all duration-500 w-full sm:w-auto"
                    onClick={() => onOpenAuth()}
                  >
                    Start Planning
                  </Button>
                  <Button
                    className="bg-primary/10 hover:bg-primary/20 text-white rounded-full px-8 sm:px-12 py-6 sm:py-8 text-xs font-black uppercase tracking-widest group border border-primary/20 transition-all duration-500 w-full sm:w-auto"
                    onClick={() => {
                      const el = document.getElementById('destinations');
                      el?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    Explore Demo
                  </Button>
                </div>
              </div>
            </div>

            {/* Right Image Carousel */}
            <div ref={heroImageRef} className="flex-1 relative flex items-center justify-center p-4 sm:p-6 lg:p-12 lg:pr-24 mt-6 lg:mt-0">
              <div className="relative w-full max-w-2xl group">
                {/* Visual Depth Elements */}
                <div className="absolute -top-24 -left-24 w-80 h-80 bg-primary/10 rounded-full blur-[120px] opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
                <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-blue-500/10 rounded-full blur-[120px] opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>

                <div className="relative z-10 p-3 rounded-[3rem] bg-white/[0.02] border border-white/10 backdrop-blur-sm overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] transition-transform duration-700 group-hover:scale-[1.01]">
                  {/* Auto-scrolling image carousel with dynamic transitions */}
                  <div className="relative w-full min-h-[280px] sm:min-h-[350px] md:min-h-[400px] rounded-[2rem] sm:rounded-[2.5rem] overflow-hidden">
                    {carouselImages.map((src, idx) => {
                      const style = transitionStyles[transitionStyle];
                      const isActive = idx === currentSlide;
                      const isExiting = idx === prevSlide;
                      let transformClass = 'opacity-0 scale-100 pointer-events-none';
                      if (isActive) {
                        transformClass = style.active;
                      } else if (isExiting) {
                        transformClass = style.exit;
                      }
                      return (
                        <img loading="lazy"
                          key={idx}
                          src={src}
                          alt={`Travel destination ${idx + 1}`}
                          className={`absolute inset-0 w-full h-full object-cover rounded-[2.5rem] contrast-[1.1] transition-all [transition-duration:1200ms] [transition-timing-function:cubic-bezier(0.25,0.46,0.45,0.94)] ${transformClass}`}
                          style={isActive ? { animation: 'kenBurns 3s ease-in-out forwards' } : undefined}
                        />
                      );
                    })}
                    {/* Slide indicator dots */}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                      {carouselImages.map((_, idx) => (
                        <div
                          key={idx}
                          className={`h-1.5 rounded-full transition-all duration-500 ${idx === currentSlide ? 'w-8 bg-primary shadow-[0_0_10px_rgba(226,177,112,0.5)]' : 'w-1.5 bg-white/30'}`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Subtle glass overlay on image */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-black/40 via-transparent to-transparent pointer-events-none rounded-[2.5rem]"></div>
                </div>

                {/* Refined Floating Stats Card */}
                <div className="absolute -bottom-8 left-0 right-0 mx-4 md:right-auto md:mx-0 md:-bottom-12 md:-left-12 bg-black/40 backdrop-blur-3xl border border-white/10 rounded-[2rem] p-6 md:p-8 shadow-2xl z-20 animate-float">
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(226,177,112,0.3)]">
                      <Compass className="w-8 h-8 text-black" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.3em] font-black text-white/40 mb-1">Adventure EXP</p>
                      <p className="text-4xl font-display text-white">{stats.totalTrips !== undefined ? stats.totalTrips : '—'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Marquee Section */}
        <section className="py-8 sm:py-12 md:py-16 bg-[#050505] overflow-hidden border-y border-yellow-400/30" style={{ perspective: '1200px' }}>
          <div ref={marqueeRef} style={{ transformStyle: 'preserve-3d' }}>
            {/* Second row - brighter yellow outline, reverse direction */}
            <div className="flex animate-marquee-reverse whitespace-nowrap py-2 sm:py-3 mt-1 sm:mt-2">
              {[...Array(4)].map((_, i) => (
                <span key={i} className="font-display text-3xl sm:text-5xl md:text-6xl lg:text-8xl mx-4 sm:mx-8 flex items-center gap-4 sm:gap-8 font-black italic tracking-widest uppercase pr-4" style={{
                  WebkitTextStroke: '2px rgba(255, 255, 0, 0.8)',
                  WebkitTextFillColor: 'transparent',
                  opacity: 0.9
                }}>
                  CHART NEW PATHS
                  <span className="w-2 h-2 bg-yellow-400 rounded-full shadow-[0_0_15px_rgba(255,255,0,0.8)]" style={{ WebkitTextFillColor: 'initial' }}></span>
                  DISCOVER THE UNSEEN
                  <span className="w-2 h-2 bg-yellow-400 rounded-full shadow-[0_0_15px_rgba(255,255,0,0.8)]" style={{ WebkitTextFillColor: 'initial' }}></span>
                  CELESTIAL NAVIGATION
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 3D Rotating Text Section - Cinematic Deep Background */}
        <section ref={section2Ref} className="py-16 sm:py-24 md:py-32 relative overflow-hidden min-h-[60vh] md:min-h-screen flex items-center bg-[#050505]" style={{ perspective: '1500px' }}>
          {/* Parallax Background Layer */}
          <div className="absolute inset-0 z-0">
            <img loading="lazy"
              src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=2021&auto=format&fit=crop"
              className="w-full h-full object-cover opacity-30 grayscale-[0.2]"
              alt=""
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#050505] via-transparent to-[#050505]" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-transparent to-[#050505]" />
          </div>

          {/* Grainy Texture */}
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] pointer-events-none z-[1]" />

          {/* Glowing Blobs */}
          <div className="absolute top-1/4 -left-20 w-96 h-96 bg-primary/20 rounded-full blur-[120px] animate-pulse pointer-events-none" />
          <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] animate-pulse pointer-events-none" />

          {/* Section Title */}
          <div ref={section2TitleRef} className="absolute top-16 left-0 right-0 text-center z-20">
            <p className="text-sm text-[#e9c46a] tracking-[0.5em] uppercase font-black">Celestial Philosophy</p>
            <div className="w-16 h-0.5 bg-[#e9c46a]/30 mx-auto mt-4" />
          </div>

          <div className="w-full px-4 lg:px-8 relative h-[400px] sm:h-[500px] md:h-[600px] z-10" style={{ transformStyle: 'preserve-3d' }}>
            {/* Left rotating text - dramatic angle */}
            <div
              ref={leftTextRef}
              className="absolute left-0 lg:left-8 top-1/2 -translate-y-1/2 z-10 hidden md:block overflow-visible"
              style={{ transformOrigin: 'center center', transformStyle: 'preserve-3d' }}
            >
              <h2
                className="font-display text-5xl lg:text-7xl xl:text-8xl font-black italic tracking-tighter whitespace-nowrap transition-all duration-700 hover:scale-105 py-24 px-12"
                style={{
                  writingMode: 'vertical-rl',
                  textOrientation: 'mixed',
                  background: 'linear-gradient(to bottom, #ffff00, #f5d08a, #ffff00)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  textShadow: '0 0 30px rgba(255, 255, 0, 0.25)',
                  opacity: 1,
                  display: 'inline-block'
                }}
              >
                DISCOVERY IS
              </h2>
            </div>

            {/* Center Image with 3D effect */}
            <div
              ref={centerImageRef}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[85%] sm:w-full max-w-lg z-10"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <div className="relative group">
                {/* 3D Glow behind image */}
                <div className="absolute inset-0 bg-primary/20 rounded-[2.5rem] blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

                <img loading="lazy"
                  src="/travelers.jpg"
                  alt="Travelers"
                  className="w-full h-auto rounded-[2.5rem] shadow-[0_30px_60px_rgba(0,0,0,0.5)] border border-white/10 relative z-10 transition-transform duration-700 group-hover:scale-[1.02]"
                />

                <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 z-20">
                  <motion.button
                    whileHover={{ scale: 1.05, y: -4 }}
                    whileTap={{ scale: 0.95 }}
                    className="bg-gradient-to-r from-[#e2b170] to-[#e9c46a] text-black hover:shadow-[0_0_40px_rgba(226,177,112,0.3)] rounded-full px-10 py-5 font-black text-xs uppercase tracking-widest transition-all"
                  >
                    The Art of Discovery
                  </motion.button>
                </div>
              </div>
            </div>

            {/* Right rotating text - dramatic angle */}
            <div
              ref={rightTextRef}
              className="absolute right-0 lg:right-8 top-1/2 -translate-y-1/2 z-10 hidden md:block overflow-visible"
              style={{ transformOrigin: 'center center', transformStyle: 'preserve-3d' }}
            >
              <h2
                className="font-display text-5xl lg:text-7xl xl:text-8xl font-black italic tracking-tighter whitespace-nowrap transition-all duration-700 hover:scale-105 py-24 px-12"
                style={{
                  writingMode: 'vertical-rl',
                  textOrientation: 'mixed',
                  background: 'linear-gradient(to top, #ffff00, #f5d08a, #ffff00)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  transform: 'rotate(180deg)',
                  textShadow: '0 0 30px rgba(255, 255, 0, 0.25)',
                  opacity: 1,
                  display: 'inline-block'
                }}
              >
                UNLIMITED
              </h2>
            </div>
          </div>
        </section>

        {/* Features Section with 3D Cards */}
        <section id="features" ref={featuresRef} className="py-16 sm:py-24 md:py-32 relative overflow-hidden bg-[#0a0a0a]" style={{ perspective: '1200px' }}>
          {/* Background Layer */}
          <div className="absolute inset-0 z-0">
            <img loading="lazy"
              src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=2070&auto=format&fit=crop"
              className="w-full h-full object-cover opacity-20 contrast-[1.2]"
              alt=""
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a] via-transparent to-[#0a0a0a]" />
          </div>

          {/* Noise effect */}
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.02] pointer-events-none z-[1]" />

          <div className="w-full px-4 sm:px-6 lg:px-16 relative z-10">
            <div className="text-center mb-12 sm:mb-16 md:mb-24">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-full px-4 py-1.5 mb-6"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#e2b170]" />
                <span className="text-[10px] font-black text-white/60 uppercase tracking-widest">Global Discovery Engine</span>
              </motion.div>
              <h2 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-7xl text-white mb-4 sm:mb-6 leading-[0.95] sm:leading-[0.9]">
                ARCHITECT YOUR <br />
                <span className="text-gradient-gold italic pr-4">FUTURE MEMORIES</span>
              </h2>
              <p className="text-base md:text-lg text-white/30 max-w-2xl mx-auto font-medium">
                AURYX provides the world-class toolkit required to build, track, and share
                legendary adventures with surgical precision.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, i) => (
                <motion.div
                  key={i}
                  whileHover={{ y: -10, scale: 1.02 }}
                  className="feature-card group relative p-10 rounded-[2.5rem] bg-gradient-to-br from-white/[0.03] to-transparent border border-white/[0.08] hover:border-white/50 transition-all duration-150 overflow-hidden yellow-white-neon-hover will-change-transform"
                >
                  {/* Glowing background effect on hover - Yellow/White blend */}
                  <div className="absolute -inset-1 bg-gradient-to-r from-yellow-400/0 via-yellow-400/10 to-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 blur-2xl" />
                  <div className="absolute -top-12 -right-12 w-32 h-32 bg-yellow-400/5 rounded-full blur-3xl group-hover:bg-white/10 transition-all duration-200 shadow-[0_0_40px_rgba(255,255,255,0.05)]" />

                  <div className="relative z-10">
                    <div className="w-16 h-16 rounded-2xl bg-white/[0.03] flex items-center justify-center text-yellow-400 mb-8 border border-white/10 group-hover:border-white/40 group-hover:bg-white/10 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(226,177,112,0.2)] transition-all duration-150">
                      {feature.icon}
                    </div>
                    <h3 className="font-display text-2xl text-white mb-4 tracking-tight group-hover:text-white transition-colors">
                      <span className="group-hover:text-yellow-400 transition-colors">{feature.title.split(' ')[0]}</span> {feature.title.split(' ').slice(1).join(' ')}
                    </h3>
                    <p className="text-sm text-white/30 leading-relaxed group-hover:text-white/60 transition-colors font-medium">
                      {feature.description}
                    </p>

                    <div className="mt-8 pt-8 flex items-center text-[10px] font-black uppercase tracking-[0.2em] text-white/20 group-hover:text-white transition-colors">
                      Learn More <span className="text-yellow-400 ml-1 opacity-0 group-hover:opacity-100 transition-opacity">-&gt;</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>



        {/* Best Features - 3D Section Cinematic Upgrade */}
        <section ref={bestFeaturesRef} className="py-16 sm:py-24 md:py-32 bg-[#050505] relative overflow-hidden" style={{ perspective: '1500px' }}>
          {/* Background Atmos */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[150px] pointer-events-none" />

          <div className="w-full px-6 lg:px-16 relative z-10">
            <div className="text-center mb-24">
              <h2 className="font-display text-3xl sm:text-5xl lg:text-8xl text-white leading-[0.95] sm:leading-[0.9] mb-4 sm:mb-6">
                BEST <br />
                <span className="text-gradient-gold italic pr-4">FEATURES</span>
              </h2>
            </div>

            <div className="grid lg:grid-cols-2 gap-16 items-center" style={{ transformStyle: 'preserve-3d' }}>
              <div className="space-y-6">
                {[
                  { icon: <Calendar className="w-8 h-8 text-[#e2b170]" />, title: "Smart Itinerary", color: "primary", desc: "Our intelligent system helps you build perfect day-by-day plans with optimal routing and time management." },
                  { icon: <Wallet className="w-8 h-8 text-blue-400" />, title: "Budget Intelligence", color: "blue", desc: "Get real-time cost estimates and track your spending across all categories with beautiful visualizations." },
                  { icon: <Share2 className="w-8 h-8 text-[#e2b170]" />, title: "Collaborative Planning", color: "primary", desc: "Plan trips together with friends and family. Share ideas, vote on activities, and build the perfect group itinerary." }
                ].map((item, idx) => (
                  <motion.div
                    key={idx}
                    whileHover={{ x: 10, scale: 1.01 }}
                    className="feature-item relative bg-white/[0.02] backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-10 transition-all duration-150 shadow-2xl group overflow-hidden yellow-white-neon-hover cursor-pointer will-change-transform"
                  >
                    {/* Glowing background effect on hover */}
                    <div className="absolute -inset-1 bg-gradient-to-r from-yellow-400/0 via-yellow-400/5 to-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 blur-2xl" />

                    <div className="relative z-10 flex items-start gap-8">
                      <div className={`w-16 h-16 ${item.color === 'blue' ? 'bg-blue-500/10 border-blue-500/20 text-blue-400 group-hover:shadow-[0_0_20px_rgba(96,165,250,0.4)]' : 'bg-primary/10 border-primary/20 text-yellow-400 group-hover:shadow-[0_0_20px_rgba(255,255,0,0.4)]'} rounded-2xl flex items-center justify-center flex-shrink-0 border group-hover:scale-110 group-hover:bg-white/5 transition-all duration-150`}>
                        {item.icon}
                      </div>
                      <div>
                        <h3 className="font-display text-2xl text-white mb-3 tracking-tight group-hover:text-white transition-colors">
                          <span className="group-hover:text-yellow-400 transition-colors">{item.title.split(' ')[0]}</span> {item.title.split(' ').slice(1).join(' ')}
                        </h3>
                        <p className="text-white/30 leading-relaxed font-medium group-hover:text-white/60 transition-colors">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="relative app-mockup" style={{ transformStyle: 'preserve-3d' }}>
                <div className="absolute -inset-20 bg-primary/10 rounded-full blur-[120px] opacity-50"></div>
                <div className="relative p-4 rounded-[3.5rem] bg-white/[0.03] border border-white/10 backdrop-blur-sm shadow-2xl transition-all duration-700 hover:scale-[1.02]">
                  <div className="relative overflow-hidden rounded-[2.5rem]">
                    <img loading="lazy"
                      src="/app-mockup.jpg"
                      alt="App Mockup"
                      className="relative z-10 w-full h-auto contrast-[1.1]"
                      style={{
                        transform: 'rotateY(-15deg) rotateX(10deg)',
                        boxShadow: '40px 40px 100px rgba(0,0,0,0.6)',
                        transformStyle: 'preserve-3d'
                      }}
                    />

                    {/* Bottom Navigation Bar Replacement - Neon & High Response */}
                    <div
                      className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[85%] h-14 glass rounded-2xl z-20 flex items-center justify-between px-6 border border-white/30 shadow-[0_0_30px_rgba(255,255,255,0.1)] transition-all duration-100 hover:shadow-[0_0_40px_rgba(255,255,255,0.2)] hover:border-white/50"
                      style={{ transform: 'rotateY(-15deg) rotateX(10deg) translateZ(50px)' }}
                    >
                      <Calendar className="w-5 h-5 text-white/30 hover:text-yellow-400 hover:drop-shadow-[0_0_8px_rgba(255,255,0,0.5)] transition-all duration-100 cursor-pointer" />
                      <MapPin className="w-5 h-5 text-white/30 hover:text-yellow-400 hover:drop-shadow-[0_0_8px_rgba(255,255,0,0.5)] transition-all duration-100 cursor-pointer" />

                      <div className="relative -top-4 group/btn">
                        <div className="w-12 h-12 bg-[#14b8a6] rounded-full flex flex-col items-center justify-center shadow-[0_0_20px_rgba(20,184,166,0.4)] border-4 border-black/80 group-hover/btn:shadow-[0_0_30px_rgba(20,184,166,0.8)] group-hover/btn:scale-110 transition-all duration-100 animate-pulse-glow">
                          <span className="text-[7px] font-black text-white/70 tracking-tighter uppercase leading-none mb-0.5">Add</span>
                          <span className="text-white font-bold text-xl leading-none">+</span>
                        </div>
                      </div>

                      <Share2 className="w-5 h-5 text-white/30 hover:text-yellow-400 hover:drop-shadow-[0_0_8px_rgba(255,255,0,0.5)] transition-all duration-100 cursor-pointer" />
                      <div className="w-6 h-6 rounded-full border border-white/20 bg-white/5 hover:border-white/60 hover:shadow-[0_0_10px_rgba(255,255,255,0.4)] transition-all duration-100 cursor-pointer shrink-0" />
                    </div>
                  </div>

                  {/* Floating glass elements */}
                  <div className="absolute top-1/4 -right-12 w-48 h-24 bg-white/5 backdrop-blur-2xl border border-white/10 rounded-2xl z-20 shadow-2xl animate-float p-4" style={{ transform: 'translateZ(60px)' }}>
                    <div className="h-2 w-1/2 bg-primary/20 rounded mb-2"></div>
                    <div className="h-4 w-3/4 bg-white/10 rounded"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Destinations Section - Cinematic Upgrade */}
        <section id="destinations" className="py-16 sm:py-24 md:py-32 bg-[#050505]">
          <div className="w-full px-4 sm:px-6 lg:px-16">
            <div className="text-center mb-12 sm:mb-16 md:mb-24">
              <h2 className="font-display text-3xl sm:text-5xl lg:text-7xl text-white mb-4 sm:mb-6">
                POPULAR <br />
                <span className="text-[#e2b170] italic font-black">DESTINATIONS</span>
              </h2>
              <p className="text-sm sm:text-base md:text-lg text-white/30 font-medium">
                Start your adventure from these trending locations
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 auto-rows-[220px] sm:auto-rows-[250px] md:auto-rows-[280px]">
              {destinations.map((dest, index) => (
                <motion.div
                  key={index}
                  whileHover={{ y: -10, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className={`dest-card group relative overflow-hidden rounded-[1.5rem] sm:rounded-[2rem] md:rounded-[2.5rem] cursor-pointer transition-all duration-700 border border-white/5 shadow-2xl ${index === 0 ? 'sm:col-span-2 sm:row-span-2' :
                    index === 3 ? 'md:row-span-2' :
                      index === 10 ? 'md:col-span-2' : ''
                    }`}
                >
                  {/* Overlay Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity z-10"></div>

                  {/* Image */}
                  <img loading="lazy"
                    src={dest.image}
                    alt={dest.name}
                    className="w-full h-full object-cover grayscale-[0.4] group-hover:grayscale-0 group-hover:scale-110 transition-all [transition-duration:1.5s] ease-out"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=2070&auto=format&fit=crop";
                      target.onerror = null; // Prevent infinite loop
                    }}
                  />

                  {/* Badges */}
                  <div className="absolute top-6 right-6 z-20 flex flex-col gap-2">
                    <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-full px-3 py-1 flex items-center gap-1.5 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                      <Sparkles className="w-3 h-3 text-[#e2b170]" />
                      <span className="text-[10px] font-black text-white uppercase tracking-wider">Top Rated</span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="absolute bottom-0 left-0 right-0 p-8 z-20">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-6 h-0.5 bg-primary/60 rounded-full group-hover:w-10 transition-all duration-500"></div>
                      <p className="text-[#e2b170] text-[10px] uppercase tracking-[0.3em] font-black">{dest.country}</p>
                    </div>

                    <div className="flex items-end justify-between gap-4">
                      <div>
                        <h3 className="font-display text-3xl text-white mb-2 leading-none group-hover:text-primary transition-colors">{dest.name}</h3>
                        <div className="flex items-center gap-4 text-white/30 text-[10px] font-bold uppercase tracking-widest">
                          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> Explore</span>
                          <span className="w-1 h-1 bg-white/10 rounded-full"></span>
                          <span>4.9/5</span>
                        </div>
                      </div>

                      {/* Price removed as per user request */}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Route Map Section - Cinematic Upgrade */}
        <section ref={welcomeSectionRef} className="py-32 bg-[#0a0a0a] relative overflow-hidden" style={{ perspective: '1500px' }}>
          {/* Parallax Layer */}
          <div className="absolute inset-0 z-0">
            <img loading="lazy"
              src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop"
              className="w-full h-full object-cover opacity-20 contrast-[1.2]"
              alt=""
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a] via-transparent to-[#0a0a0a]" />
          </div>

          <div className="w-full px-6 lg:px-16 relative z-10">
            <div className="grid lg:grid-cols-2 gap-20 items-center" style={{ transformStyle: 'preserve-3d' }}>
              <div className="welcome-text-content">
                <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5 mb-8">
                  <span className="text-[10px] font-black text-[#e2b170] uppercase tracking-[0.2em]">Join the Community</span>
                </div>
                <h2 className="font-display text-5xl lg:text-8xl text-white mb-8 leading-[0.9]">
                  THE ARCHITECTURE <br />
                  <span className="text-[#e2b170] italic">OF EXPERIENCE</span>
                </h2>
                <p className="text-xl text-white/30 mb-12 max-w-lg font-medium leading-relaxed">
                  Join an exclusive circle of visionary travelers who redefine
                  the possibilities of the global frontier.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div className="bg-white/[0.03] backdrop-blur-3xl border border-white/10 rounded-3xl p-6 hover:bg-white/[0.08] transition-all group">
                    <p className="text-4xl font-display text-white mb-1 group-hover:text-[#e2b170] transition-colors">50K+</p>
                    <p className="text-white/20 text-[10px] uppercase font-black tracking-widest">Trips Planned</p>
                  </div>
                  <div className="bg-white/[0.03] backdrop-blur-3xl border border-white/10 rounded-3xl p-6 hover:bg-white/[0.08] transition-all group">
                    <p className="text-4xl font-display text-white mb-1 group-hover:text-[#e2b170] transition-colors">1M+</p>
                    <p className="text-white/20 text-[10px] uppercase font-black tracking-widest">Happy Travelers</p>
                  </div>
                  <div className="bg-white/[0.03] backdrop-blur-3xl border border-white/10 rounded-3xl p-6 hover:bg-white/[0.08] transition-all group">
                    <p className="text-4xl font-display text-white mb-1 group-hover:text-[#e2b170] transition-colors">120+</p>
                    <p className="text-white/20 text-[10px] uppercase font-black tracking-widest">Countries</p>
                  </div>
                </div>
              </div>
              <div ref={welcomeImageRef} className="relative group" style={{ transform: 'rotateY(-10deg)', transformStyle: 'preserve-3d' }}>
                <div className="absolute -inset-1 z-0 bg-primary/20 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
                <div className="relative p-2 rounded-[2.5rem] bg-white/[0.02] border border-white/10 backdrop-blur-sm">
                  <img loading="lazy"
                    src="/route-map.jpg"
                    alt="Global Routes"
                    className="w-full h-auto rounded-[2rem] shadow-2xl relative z-10 grayscale-[0.5] contrast-[1.1] group-hover:grayscale-0 transition-all duration-1000"
                  />
                </div>
                <div className="absolute -inset-4 bg-white/5 rounded-[40px] -z-0 blur-xl"></div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works - Cinematic Upgrade */}
        <section id="how-it-works" className="py-16 sm:py-24 md:py-32 bg-[#050505] relative overflow-hidden">
          {/* Decorative Background Elements */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 blur-[150px] rounded-full pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/5 blur-[150px] rounded-full pointer-events-none" />

          <div className="w-full px-6 lg:px-16 relative z-10">
            <div className="text-center mb-12 sm:mb-20 md:mb-32">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-full px-4 py-1.5 mb-8"
              >
                <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Simplifying Discovery</span>
              </motion.div>
              <h2 className="font-display text-3xl sm:text-5xl lg:text-8xl text-white mb-6 sm:mb-8 leading-[0.95] sm:leading-[0.9]">
                JOURNEY <br />
                <span className="text-[#e2b170] italic">MAPPING</span>
              </h2>
              <p className="text-lg text-white/30 font-medium max-w-xl mx-auto">
                Architect your perfect adventure in four streamlined steps,
                powered by high-fidelity AI.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 md:gap-12 relative">
              {/* Connecting line for desktop */}
              <div className="absolute top-12 left-24 right-24 h-px bg-gradient-to-r from-transparent via-white/[0.05] to-transparent hidden lg:block" />

              {[
                { step: "01", title: "Create Trip", desc: "Define your destination, dates, and signature travel style." },
                { step: "02", title: "Add Stops", desc: "Build a fluid itinerary with curated cities and rare activities." },
                { step: "03", title: "Set Budget", desc: "Track every category with intelligent cost forecasting." },
                { step: "04", title: "Share & Go", desc: "Collaborate with friends and embark on your scripted legend." }
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="step-item relative group"
                >
                  <div className="w-24 h-24 bg-white/[0.02] backdrop-blur-3xl border border-white/10 rounded-[2.5rem] flex items-center justify-center mx-auto mb-10 group-hover:bg-primary/10 group-hover:border-primary/40 group-hover:scale-110 transition-all duration-700 shadow-2xl relative z-10">
                    <span className="text-3xl font-display text-white group-hover:text-primary transition-colors">{item.step}</span>
                    {/* Inner pulse */}
                    <div className="absolute inset-0 rounded-[2.5rem] bg-primary/20 scale-0 group-hover:scale-100 opacity-0 group-hover:opacity-100 transition-all duration-700 blur-xl" />
                  </div>
                  <h3 className="font-display text-2xl text-white mb-4 tracking-tight group-hover:text-primary transition-colors">{item.title}</h3>
                  <p className="text-white/30 font-medium leading-relaxed px-4 group-hover:text-white/50 transition-colors">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section - Cinematic Upgrade */}
        <section ref={ctaRef} className="py-16 sm:py-24 md:py-32 bg-[#050505]" style={{ perspective: '1500px' }}>
          <div className="w-full px-4 sm:px-6 lg:px-16">
            <div
              className="relative rounded-[2rem] sm:rounded-[3rem] p-8 sm:p-12 md:p-16 lg:p-32 overflow-hidden border border-white/10"
              style={{
                background: 'radial-gradient(circle at top right, rgba(250,180,40,0.1), transparent), radial-gradient(circle at bottom left, rgba(59,130,246,0.05), transparent)',
                backgroundColor: 'rgba(255,255,255,0.01)'
              }}
            >
              {/* Parallax Image Layer */}
              <div className="absolute inset-0 z-0 opacity-20">
                <img loading="lazy"
                  src="https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=2070&auto=format&fit=crop"
                  className="w-full h-full object-cover grayscale"
                  alt=""
                />
                <div className="absolute inset-0 bg-[#050505]/60" />
              </div>

              <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full opacity-30 blur-[120px]"></div>
              <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/10 rounded-full opacity-30 blur-[120px]"></div>

              <div className="relative z-10 text-center max-w-3xl mx-auto">
                <h2 className="font-display text-3xl sm:text-5xl md:text-6xl lg:text-9xl text-white mb-6 sm:mb-8 leading-[0.95] sm:leading-[0.85] tracking-tighter">
                  SCRIPT YOUR <br />
                  <span className="text-[#e9c46a] italic">NEXT CHAPTER</span>
                </h2>
                <p className="text-xl text-white/30 mb-12 max-w-xl mx-auto font-medium leading-relaxed">
                  The world is a canvas of untold stories. Begin your most
                  sophisticated journey today with AURYX.
                </p>
                <div className="flex flex-wrap justify-center gap-6">
                  <Button
                    className="bg-primary hover:bg-primary/90 text-black rounded-full px-12 py-8 text-xs font-black uppercase tracking-[0.2em] gold-glow transition-all duration-500"
                    onClick={() => onOpenAuth()}
                  >
                    Get Started Free
                  </Button>
                  <Button className="bg-white/5 hover:bg-white/10 text-white backdrop-blur-3xl border border-white/10 rounded-full px-12 py-8 text-xs font-black uppercase tracking-[0.2em] transition-all duration-500">
                    Learn More
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer - Cinematic Upgrade */}
        <footer className="bg-[#050505] text-white py-12 sm:py-16 md:py-24">
          <div className="w-full px-4 sm:px-6 lg:px-16">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-12 lg:gap-16 mb-12 sm:mb-20">
              <div>
                <div className="flex items-center gap-2 mb-8 group">
                  <div className="w-12 h-12 rounded-full overflow-hidden flex items-center justify-center bg-white/[0.03] border border-white/10 group-hover:border-primary/50 transition-colors">
                    <img loading="lazy" src="/logo.png" alt="AURYX Logo" className="w-full h-full object-cover" />
                  </div>
                  <span className="font-display text-2xl tracking-tight text-white group-hover:text-[#e2b170] transition-colors">AURYX</span>
                </div>
                <p className="text-white/30 text-sm mb-8 leading-relaxed font-medium">
                  Empowering personalized travel planning. Dream, design, and
                  organize trips with ease.
                </p>
                <div className="flex gap-4">
                  <a href="#" className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors">
                    <Instagram className="w-5 h-5" />
                  </a>
                  <a href="#" className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors">
                    <Twitter className="w-5 h-5" />
                  </a>
                  <a href="#" className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors">
                    <Facebook className="w-5 h-5" />
                  </a>
                </div>
              </div>

              <div>
                <h4 className="font-heading text-lg mb-6">Product</h4>
                <ul className="space-y-4">
                  <li><a href="#" className="text-white/30 hover:text-[#e2b170] text-sm transition-colors">Features</a></li>
                  <li><a href="#" className="text-white/30 hover:text-[#e2b170] text-sm transition-colors">Pricing</a></li>
                  <li><a href="#" className="text-white/30 hover:text-[#e2b170] text-sm transition-colors">Destinations</a></li>
                  <li><a href="#" className="text-white/30 hover:text-[#e2b170] text-sm transition-colors">Mobile App</a></li>
                </ul>
              </div>

              <div>
                <h4 className="font-heading text-lg mb-6">Company</h4>
                <ul className="space-y-4">
                  <li><a href="#" className="text-white/30 hover:text-[#e2b170] text-sm transition-colors">About Us</a></li>
                  <li><a href="#" className="text-white/30 hover:text-[#e2b170] text-sm transition-colors">Careers</a></li>
                  <li><a href="#" className="text-white/30 hover:text-[#e2b170] text-sm transition-colors">Blog</a></li>
                  <li><a href="mailto:gobi56529@gmail.com?subject=Contact%20Inquiry%20-%20AURYX" className="text-white/30 hover:text-[#e2b170] text-sm transition-colors">Contact</a></li>
                </ul>
              </div>

              <div>
                <h4 className="font-heading text-lg mb-6">Newsletter</h4>
                <p className="text-white/30 text-sm mb-6 leading-relaxed">
                  Subscribe for travel tips and exclusive offers.
                </p>
                <div className="flex gap-2">
                  <input
                    type="email"
                    placeholder="Your email"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    className="flex-1 bg-white/[0.03] border border-white/10 rounded-full px-6 py-4 text-sm text-white focus:outline-none focus:border-primary/50 transition-colors"
                  />
                  <Button
                    className="bg-[#14b8a6] hover:bg-[#5eead4] text-white rounded-full px-6"
                    onClick={() => {
                      if (!newsletterEmail) {
                        toast({
                          title: "Observation Denied",
                          description: "Please enter a valid mission coordinates (email).",
                          variant: "destructive"
                        });
                        return;
                      }
                      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                      if (!emailRegex.test(newsletterEmail)) {
                        toast({
                          title: "Signal Distortion",
                          description: "The provided frequency (email) is invalid.",
                          variant: "destructive"
                        });
                        return;
                      }

                      toast({
                        title: "Channel Opened",
                        description: "Preparing tactical newsletter dispatch sequence."
                      });

                      const subject = encodeURIComponent("Newsletter Subscription Request");
                      const body = encodeURIComponent(`Hello,\n\nI would like to subscribe to the AURYX newsletter using my email: ${newsletterEmail}\n\nThank you!`);
                      window.location.href = `mailto:gobi56529@gmail.com?subject=${subject}&body=${body}`;
                    }}
                  >
                    <Mail className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="pt-12 flex flex-col md:flex-row justify-between items-center gap-6">
              <p className="text-white/20 text-xs font-medium">
                © 2026 AURYX. Institutional Travel Architecture.
              </p>
              <div className="flex gap-8">
                <a href="#" className="text-white/20 hover:text-white text-xs transition-colors">Privacy Protocol</a>
                <a href="#" className="text-white/20 hover:text-white text-xs transition-colors">Terms of Engagement</a>
              </div>
            </div>
          </div>
        </footer>
      </div>

    </>
  );
}

function App() {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [cursorExpanded, setCursorExpanded] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const hasNavigated = useRef(false);

  // Smooth scroll with Lenis
  useLayoutEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    const scrollUpdate = (time: number) => {
      lenis.raf(time);
      requestAnimationFrame(scrollUpdate);
    };

    requestAnimationFrame(scrollUpdate);

    // Sync with GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);
    
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.destroy();
      gsap.ticker.remove((time) => {
        lenis.raf(time * 1000);
      });
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollHeight > 0) {
        setScrollProgress((window.scrollY / scrollHeight) * 100);
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('button, a, input, [role="button"]')) {
        setCursorExpanded(true);
      } else {
        setCursorExpanded(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseover', handleMouseOver);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsAuthOpen(false);
        // Only redirect to /dashboard on first login, not on every auth state refresh.
        // Without this guard, Firebase fires onAuthStateChanged on every page load
        // which was overriding sub-routes like /dashboard/trips back to /dashboard.
        if (!hasNavigated.current && window.location.pathname === '/') {
          hasNavigated.current = true;
          navigate('/dashboard');
        }
      } else {
        hasNavigated.current = false;
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  return (
    <>
      <Suspense fallback={<PageLoader />}>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname.split('/')[1] || 'root'}>
            <Route path="/" element={
              <motion.div
                key="landing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full min-h-screen"
              >
                <LandingPage onOpenAuth={() => setIsAuthOpen(true)} />
              </motion.div>
            } />
            <Route path="/dashboard" element={
              <motion.div
                key="dashboard"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full min-h-screen"
              >
                <DashboardLayout />
              </motion.div>
            }>
              <Route index element={<Index />} />
              <Route path="trips" element={<MyTrips />} />
              <Route path="trips/:id" element={<TripDetail />} />
              <Route path="create-trip" element={<CreateTrip />} />
              <Route path="edit-trip/:id" element={<CreateTrip />} />
              <Route path="calendar" element={<CalendarView />} />
              <Route path="explore" element={<Explore />} />
              <Route path="budget" element={<Budget />} />
              <Route path="profile" element={<Profile />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AnimatePresence>
      </Suspense>
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />
      <Toaster />

      {/* Custom Tactical Cursor */}
      {/* Custom cursor - only on non-touch desktop devices */}
      <div
        className="fixed w-8 h-8 pointer-events-none z-[9999] hidden xl:block transition-transform duration-100 ease-out"
        style={{
          left: mousePos.x,
          top: mousePos.y,
          transform: `translate(-50%, -50%) scale(${cursorExpanded ? 1.5 : 1})`,
        }}
      >
        <div className="absolute inset-0 border border-primary/50 rounded-full animate-pulse"></div>
        <div className="absolute inset-0 border border-primary/30 rounded-full scale-150 opacity-20"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 bg-primary rounded-full shadow-[0_0_10px_#e2b170]"></div>
      </div>

      {/* Scroll Progress Indicator */}
      <div className="fixed top-0 left-0 w-full h-1 z-[100] origin-left bg-white/5">
        <div
          className="h-full bg-gradient-to-r from-primary to-[#e2b170] shadow-[0_0_15px_#e2b170]"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <ScrollToTop />
    </>
  );
}

export default App;
