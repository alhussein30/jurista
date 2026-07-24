import { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Coffee,
  ArrowRight,
  ChevronDown,
  Sparkles,
  Star,
  Quote,
  Compass,
  Menu,
  X,
  Search,
  Truck,
  CheckCircle,
  CircleDot,
  Loader2,
  Clock,
} from 'lucide-react';

// Import the generated luxury coffee images
// @ts-ignore
import luxuryCoffeeHero from './assets/images/athar_product_1784648909982.jpg';
// @ts-ignore
import steamingCupLuxury from './assets/images/maladh_product_1784648888302.jpg';
// @ts-ignore
import luxuryCoffeeBg from './assets/images/jorista_three_bags_1784649698952.jpg';
// @ts-ignore
import luxuryCoffeeCup from './assets/images/sahwa_product_1784648868711.jpg';
// @ts-ignore
import joristaBrandBag from './assets/images/jorista_brand_bag_1784648929175.jpg';
// @ts-ignore
import joristaPaperCup from './assets/images/jorista_paper_cup_1784648948524.jpg';

// Import modular components
import CuratedCollection from './components/CuratedCollection';
import ProductCustomizationPage from './components/ProductCustomizationPage';
import AdminDashboard from './components/AdminDashboard';

// Import static data
import { testimonialsData, productsData } from './data/coffeeData';
import { Product } from './types';
import { searchOrders, getOrderByOrderId, OrderData } from './lib/firebase';

// Register ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

export default function App() {
  // Preloader & Loading States
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [loadingText, setLoadingText] = useState('بدء تهيئة محامص جوريستا الفاخرة...');

  // Page View State
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showAdmin, setShowAdmin] = useState(() => window.location.hash === '#admin');

  // Tracking bar state
  const [trackingOpen, setTrackingOpen] = useState(false);
  const [trackingQuery, setTrackingQuery] = useState('');
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackingPage, setTrackingPage] = useState<{ results: (OrderData & { id: string })[]; query: string } | null>(null);
  const [trackingSelectedOrder, setTrackingSelectedOrder] = useState<(OrderData & { id: string }) | null>(null);
  const [liveTrackingStatus, setLiveTrackingStatus] = useState<OrderData['status'] | null>(null);

  const handleTrackOrder = async () => {
    const q = trackingQuery.trim();
    if (!q) return;
    setTrackingLoading(true);
    try {
      const results = await searchOrders(q);
      ScrollTrigger.getAll().forEach(st => st.kill());
      setTrackingPage({ results, query: q });
      if (results.length === 1) {
        setTrackingSelectedOrder(results[0]);
        setLiveTrackingStatus(results[0].status);
      }
      setTrackingOpen(false);
      setTrackingQuery('');
      setSelectedProduct(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setTrackingPage({ results: [], query: q });
      setTrackingOpen(false);
      setTrackingQuery('');
    } finally {
      setTrackingLoading(false);
    }
  };

  useEffect(() => {
    if (!trackingSelectedOrder) { setLiveTrackingStatus(null); return; }
    let cancelled = false;
    const poll = async () => {
      const order = await getOrderByOrderId(trackingSelectedOrder.orderId).catch(() => null);
      if (order && !cancelled) setLiveTrackingStatus(order.status);
    };
    poll();
    const interval = setInterval(poll, 10000);
    return () => { cancelled = true; clearInterval(interval); };
  }, [trackingSelectedOrder]);

  const statusLabels: Record<OrderData['status'], string> = {
    pending: 'قيد الانتظار',
    reviewing: 'قيد المراجعة',
    roasting: 'جارِ التحميص',
    quality_check: 'فحص الجودة',
    shipping: 'في الطريق إليك',
    delivered: 'تم التوصيل',
  };

  const statusOrder: OrderData['status'][] = ['pending', 'reviewing', 'roasting', 'quality_check', 'shipping', 'delivered'];

  useEffect(() => {
    const onHash = () => {
      const hash = window.location.hash;
      if (hash === '#admin') {
        setShowAdmin(true);
        return;
      }
      setShowAdmin(false);
      const trackMatch = hash.match(/^#track\/(.+)$/);
      if (trackMatch) {
        const orderId = decodeURIComponent(trackMatch[1]);
        history.replaceState(null, '', window.location.pathname);
        searchOrders(orderId).then(results => {
          ScrollTrigger.getAll().forEach(st => st.kill());
          setTrackingPage({ results, query: orderId });
          if (results.length === 1) {
            setTrackingSelectedOrder(results[0]);
            setLiveTrackingStatus(results[0].status);
          }
          setSelectedProduct(null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }
    };
    window.addEventListener('hashchange', onHash);
    onHash();
    return () => window.removeEventListener('hashchange', onHash);
  }, []);


  // Refs for GSAP Target Elements
  const preloaderRef = useRef<HTMLDivElement>(null);
  const preloaderLogoRef = useRef<HTMLDivElement>(null);
  const preloaderBarRef = useRef<HTMLDivElement>(null);
  const mainContentRef = useRef<HTMLDivElement>(null);
  const heroSectionRef = useRef<HTMLDivElement>(null);
  const heroImageContainerRef = useRef<HTMLDivElement>(null);
  const heroImageRef = useRef<HTMLImageElement>(null);

  // 1. ORGANIC PRELOADER TIMER & REAL IMAGE PRELOADING
  useEffect(() => {
    // List of high-res assets to preload into memory so there's zero delay between slides
    const imagesToPreload = [
      luxuryCoffeeHero,
      steamingCupLuxury,
      luxuryCoffeeBg,
      luxuryCoffeeCup,
      joristaBrandBag,
      joristaPaperCup
    ];

    // Trigger browsers to load and cache the images
    imagesToPreload.forEach(src => {
      if (!src) return;
      const img = new Image();
      img.onerror = () => {};
      img.src = src;
    });

    const interval = setInterval(() => {
      setLoadingProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        // Much faster, highly responsive progress simulation
        const diff = Math.floor(Math.random() * 15) + 18;
        const next = Math.min(prev + diff, 100);

        // Dynamic immersive coffee preparation notes
        if (next < 25) {
          setLoadingText('دراسة تركيب التربة وقياس غزارة المغذيات مزارع سيدامو...');
        } else if (next < 50) {
          setLoadingText('فرز كرزات البن الناضجة يدوياً وتحديد جودة السلالات...');
        } else if (next < 75) {
          setLoadingText('ضبط دورة التحميص البطيء المتزنة وتثبيت أسطوانة المحمصة...');
        } else if (next < 100) {
          setLoadingText('استخلاص عينات الاختبار العطري وقياس كثافة الكريما...');
        } else {
          setLoadingText('جاهز للتحضير والاستخلاص الفاخر');
        }

        return next;
      });
    }, 30); // Accelerated from 90ms to 30ms for extreme snappiness

    return () => clearInterval(interval);
  }, []);

  // 2. GSAP SCROLL & TRANSITION ANIMATIONS
  useEffect(() => {
    if (loadingProgress < 100) return;
    if (selectedProduct) return;

    const ctx = gsap.context(() => {
      if (!heroSectionRef.current) return;

      if (!preloaderDone && preloaderLogoRef.current && preloaderRef.current) {
        // Timeline 1: Preloader scale/fade out and slide up
        const masterTl = gsap.timeline({
          onComplete: () => {
            gsap.set(".text-mask-line", { yPercent: 0, y: 0, opacity: 1 });
            gsap.set(".fade-in-element", { opacity: 1, y: 0 });
            setPreloaderDone(true);
            window.scrollTo(0, 0);
          }
        });

        // Snappy and elegant scale-up and fade-in of the logo
        masterTl.fromTo(preloaderLogoRef.current,
          { opacity: 0, scale: 0.94, y: 10 },
          { opacity: 1, scale: 1, y: 0, duration: 0.35, ease: "power2.out" }
        );

        // Slide up the preloader overlay background instantly
        masterTl.to(preloaderRef.current, {
          yPercent: -100,
          duration: 0.7,
          ease: "power3.inOut"
        }, "+=0.05");

        // Slide/fade out preloader logo out of viewport quickly
        masterTl.to(preloaderLogoRef.current, {
          y: -100,
          opacity: 0,
          scale: 0.95,
          duration: 0.5,
          ease: "power2.in"
        }, "<");

        // Heading letters/lines reveal
        masterTl.fromTo(".text-mask-line",
          { yPercent: 100, opacity: 0 },
          { 
            yPercent: 0, 
            opacity: 1,
            duration: 0.5, 
            ease: "power2.out",
            stagger: 0.04
          },
          "-=0.55"
        );

        // Fade-in navigation and hero call to action elements
        masterTl.fromTo(".fade-in-element",
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.4, ease: "power2.out", stagger: 0.05 },
          "-=0.4"
        );
      } else {
        // Always ensure text and interactive elements are fully visible and active
        gsap.set(".text-mask-line", { yPercent: 0, y: 0, opacity: 1 });
        gsap.set(".fade-in-element", { opacity: 1, y: 0 });
      }

      gsap.set(".hero-slide-0", { autoAlpha: 1, pointerEvents: "auto" });
      gsap.set(".hero-slide-0-content", { opacity: 1, yPercent: 0, scale: 1 });
      gsap.set(".hero-slide-1, .hero-slide-2, .hero-slide-3", { autoAlpha: 0, pointerEvents: "none" });
      gsap.set(".product-slide-inner-1, .product-slide-inner-2, .product-slide-inner-3", { scale: 0.95, opacity: 0 });
      gsap.set(".hero-slide-1 .product-reveal-img-right, .hero-slide-3 .product-reveal-img-right", { x: 30, rotate: 1 });
      gsap.set(".hero-slide-2 .product-reveal-img-left", { x: -30, rotate: -1 });
      gsap.set(".hero-slide-1 .product-reveal-content, .hero-slide-3 .product-reveal-content", { x: -20, opacity: 0 });
      gsap.set(".hero-slide-2 .product-reveal-content", { x: 20, opacity: 0 });

      // Slide deck ScrollTrigger pinning and depth scaling transitions
      const deckTl = gsap.timeline({
        scrollTrigger: {
          trigger: heroSectionRef.current,
          start: "top top",
          end: "+=380%", // Reduced scroll distance for responsive pacing and less scrolling effort
          scrub: 0.5, // Silk-smooth, tighter responsive scrub tracking to eliminate lag/latency
          pin: true,
          anticipatePin: 1
        }
      });

      // --- STAGE 0 HOLD: Keep the Home section completely stable and clickable initially ---
      deckTl.to({}, { duration: 1.0 });

      // --- TRANSITION 0 TO 1: Sequential, non-overlapping clean stage transition ---
      // 1. Fade out current content first
      deckTl.to(".hero-slide-0-content, .hero-slide-0-bg-img, .hero-slide-0-circle", {
        opacity: 0,
        yPercent: -4,
        scale: 1.02,
        duration: 0.45,
        ease: "power1.inOut"
      }, "trans0to1");

      // 2. Instantly toggle visibility at the mid-point to avoid any overlapping elements
      deckTl.to(".hero-slide-0", {
        autoAlpha: 0,
        pointerEvents: "none",
        duration: 0.01
      }, "trans0to1+=0.5");

      deckTl.to(".hero-slide-1", {
        autoAlpha: 1,
        pointerEvents: "auto",
        duration: 0.01
      }, "trans0to1+=0.5");

      // 3. Fade in next content cleanly in the second half of the transition
      deckTl.fromTo(".product-slide-inner-1", {
        opacity: 0,
        scale: 0.96,
        yPercent: 4
      }, {
        opacity: 1,
        scale: 1,
        yPercent: 0,
        duration: 0.49,
        ease: "power1.inOut"
      }, "trans0to1+=0.51");

      deckTl.fromTo(".hero-slide-1 .product-reveal-img-right", {
        x: 25,
        rotate: 1
      }, {
        x: 0,
        rotate: 0,
        duration: 0.49,
        ease: "power1.out"
      }, "trans0to1+=0.51");

      deckTl.fromTo(".hero-slide-1 .product-reveal-content", {
        x: -20,
        opacity: 0
      }, {
        x: 0,
        opacity: 1,
        duration: 0.49,
        ease: "power1.out"
      }, "trans0to1+=0.51");

      // --- STAGE 1 HOLD: Keep Sahwa slide completely stable and clickable ---
      deckTl.to({}, { duration: 1.5 });

      // --- TRANSITION 1 TO 2: Sequential, non-overlapping clean stage transition ---
      // 1. Fade out current content first
      deckTl.to(".product-slide-inner-1", {
        opacity: 0,
        scale: 1.04,
        yPercent: -4,
        duration: 0.45,
        ease: "power1.inOut"
      }, "trans1to2");

      // 2. Instantly toggle visibility at the mid-point
      deckTl.to(".hero-slide-1", {
        autoAlpha: 0,
        pointerEvents: "none",
        duration: 0.01
      }, "trans1to2+=0.5");

      deckTl.to(".hero-slide-2", {
        autoAlpha: 1,
        pointerEvents: "auto",
        duration: 0.01
      }, "trans1to2+=0.5");

      // 3. Fade in next content cleanly
      deckTl.fromTo(".product-slide-inner-2", {
        opacity: 0,
        scale: 0.96,
        yPercent: 4
      }, {
        opacity: 1,
        scale: 1,
        yPercent: 0,
        duration: 0.49,
        ease: "power1.inOut"
      }, "trans1to2+=0.51");

      deckTl.fromTo(".hero-slide-2 .product-reveal-img-left", {
        x: -25,
        rotate: -1
      }, {
        x: 0,
        rotate: 0,
        duration: 0.49,
        ease: "power1.out"
      }, "trans1to2+=0.51");

      deckTl.fromTo(".hero-slide-2 .product-reveal-content", {
        x: 20,
        opacity: 0
      }, {
        x: 0,
        opacity: 1,
        duration: 0.49,
        ease: "power1.out"
      }, "trans1to2+=0.51");

      // --- STAGE 2 HOLD: Keep Malaz slide completely stable and clickable ---
      deckTl.to({}, { duration: 1.5 });

      // --- TRANSITION 2 TO 3: Sequential, non-overlapping clean stage transition ---
      // 1. Fade out current content first
      deckTl.to(".product-slide-inner-2", {
        opacity: 0,
        scale: 1.04,
        yPercent: -4,
        duration: 0.45,
        ease: "power1.inOut"
      }, "trans2to3");

      // 2. Instantly toggle visibility at the mid-point
      deckTl.to(".hero-slide-2", {
        autoAlpha: 0,
        pointerEvents: "none",
        duration: 0.01
      }, "trans2to3+=0.5");

      deckTl.to(".hero-slide-3", {
        autoAlpha: 1,
        pointerEvents: "auto",
        duration: 0.01
      }, "trans2to3+=0.5");

      // 3. Fade in next content cleanly
      deckTl.fromTo(".product-slide-inner-3", {
        opacity: 0,
        scale: 0.96,
        yPercent: 4
      }, {
        opacity: 1,
        scale: 1,
        yPercent: 0,
        duration: 0.49,
        ease: "power1.inOut"
      }, "trans2to3+=0.51");

      deckTl.fromTo(".hero-slide-3 .product-reveal-img-right", {
        x: 25,
        rotate: 1
      }, {
        x: 0,
        rotate: 0,
        duration: 0.49,
        ease: "power1.out"
      }, "trans2to3+=0.51");

      deckTl.fromTo(".hero-slide-3 .product-reveal-content", {
        x: -20,
        opacity: 0
      }, {
        x: 0,
        opacity: 1,
        duration: 0.49,
        ease: "power1.out"
      }, "trans2to3+=0.51");

      // --- STAGE 3 HOLD: Keep Athar slide completely stable and clickable ---
      deckTl.to({}, { duration: 1.5 });

      // E. Interactive Story-Scroll Elements (Long scroll triggers)
      if (mainContentRef.current?.querySelector('#story-step-1')) {
        gsap.fromTo("#story-step-1-content",
          { opacity: 0, x: 50 },
          {
            opacity: 1,
            x: 0,
            duration: 1.2,
            ease: "power3.out",
            scrollTrigger: {
              trigger: "#story-step-1",
              start: "top 75%",
              toggleActions: "play none none none"
            }
          }
        );
        gsap.fromTo("#story-step-1-img",
          { opacity: 0, scale: 0.9, x: -60 },
          {
            opacity: 1,
            scale: 1,
            x: 0,
            duration: 1.4,
            ease: "power3.out",
            scrollTrigger: {
              trigger: "#story-step-1",
              start: "top 75%",
              toggleActions: "play none none none"
            }
          }
        );
      }

      if (mainContentRef.current?.querySelector('#story-step-2')) {
        gsap.fromTo("#story-step-2-content",
          { opacity: 0, x: -50 },
          {
            opacity: 1,
            x: 0,
            duration: 1.2,
            ease: "power3.out",
            scrollTrigger: {
              trigger: "#story-step-2",
              start: "top 75%",
              toggleActions: "play none none none"
            }
          }
        );
        gsap.fromTo("#story-step-2-img",
          { opacity: 0, scale: 0.9, x: 60 },
          {
            opacity: 1,
            scale: 1,
            x: 0,
            duration: 1.4,
            ease: "power3.out",
            scrollTrigger: {
              trigger: "#story-step-2",
              start: "top 75%",
              toggleActions: "play none none none"
            }
          }
        );
      }

      if (mainContentRef.current?.querySelector('#story-step-3')) {
        gsap.fromTo("#story-step-3-content",
          { opacity: 0, y: 50 },
          {
            opacity: 1,
            y: 0,
            duration: 1.2,
            ease: "power3.out",
            scrollTrigger: {
              trigger: "#story-step-3",
              start: "top 75%",
              toggleActions: "play none none none"
            }
          }
        );
        gsap.fromTo("#story-step-3-img",
          { opacity: 0, scale: 0.85, y: 70 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 1.4,
            ease: "power3.out",
            scrollTrigger: {
              trigger: "#story-step-3",
              start: "top 75%",
              toggleActions: "play none none none"
            }
          }
        );
      }

      const rafId = requestAnimationFrame(() => {
        try {
          ScrollTrigger.refresh();
        } catch {
          // ignore deferred scroll trigger refresh errors
        }
      });

      return () => {
        cancelAnimationFrame(rafId);
      };
    }, mainContentRef);

    return () => ctx.revert();
  }, [loadingProgress, selectedProduct]);

  // Handle Order triggers
  const handleOpenProductOrder = (product: Product) => {
    ScrollTrigger.getAll().forEach(st => st.kill());
    setSelectedProduct(product);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (showAdmin) {
    return (
      <div dir="rtl" className="min-h-screen bg-[#0d0b09] text-[#f4ebdf] selection:bg-[#bc8a5f] selection:text-[#0d0b09]">
        <AdminDashboard onBack={() => { window.location.hash = ''; setShowAdmin(false); }} />
      </div>
    );
  }

  return (
    <div
      id="aroma-root-container"
      ref={mainContentRef}
      dir="rtl"
      className="relative min-h-screen bg-[#0d0b09] text-[#f4ebdf] selection:bg-[#bc8a5f] selection:text-[#0d0b09]"
    >
      {/* Decorative Grid Mesh */}
      <div className="absolute inset-0 bg-[linear-gradient(to_left,#1d1814_1px,transparent_1px),linear-gradient(to_bottom,#1d1814_1px,transparent_1px)] bg-[size:5rem_5rem] pointer-events-none opacity-[0.35] z-0"></div>

      {/* ========================================================================= */}
      {/* 1. LUXURY PRELOADER                                                      */}
      {/* ========================================================================= */}
      {loadingProgress < 100 || !preloaderDone ? (
        <div 
          id="aroma-preloader"
          ref={preloaderRef} 
          className="fixed inset-0 z-50 bg-[#0d0b09] flex flex-col items-center justify-center px-6 overflow-hidden select-none"
        >
          {/* Subtle frame */}
          <div className="absolute inset-8 border border-[#bc8a5f]/5 pointer-events-none rounded-lg"></div>
          
          <div ref={preloaderLogoRef} className="text-center max-w-xl flex flex-col items-center relative z-10">
            {/* Elegant Luxury Emblem */}
            <div className="w-20 h-20 rounded-full border border-[#bc8a5f]/20 flex items-center justify-center mb-8 relative bg-[#130f0c]">
              <Coffee className="w-8 h-8 text-[#bc8a5f] animate-pulse" />
              <div className="absolute inset-0 rounded-full border border-[#bc8a5f] scale-125 opacity-10 animate-ping"></div>
              {/* Geometric crosshairs */}
              <div className="absolute top-1/2 -left-3 w-6 h-px bg-[#bc8a5f]/30"></div>
              <div className="absolute top-1/2 -right-3 w-6 h-px bg-[#bc8a5f]/30"></div>
            </div>

            <h1 className="font-display text-5xl md:text-7xl font-light tracking-[0.22em] text-[#f4ebdf] mb-4 leading-none select-none">
              JURISTA
            </h1>
            
            <p className="font-sans text-xs tracking-[0.25em] text-[#bc8a5f] uppercase mb-10 font-bold">
              مَحامِص جُورِيسْتَا العُضْوِيَّة • سلالات منفردة نادرة
            </p>
            
            {/* Meter */}
            <div className="w-64 h-[3px] bg-[#16120f] border border-[#2d231b] rounded-full overflow-hidden mb-4 relative">
              <div 
                ref={preloaderBarRef}
                className="h-full bg-gradient-to-l from-[#ebd9b4] to-[#bc8a5f] transition-all duration-100 ease-out"
                style={{ width: `${loadingProgress}%` }}
              ></div>
            </div>
            
            <div className="font-mono text-[9px] text-[#bc8a5f]/80 tracking-widest uppercase flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>{loadingText} — {loadingProgress}%</span>
            </div>
          </div>

          <div className="absolute bottom-12 text-center font-sans text-[10px] text-[#704429] tracking-widest max-w-lg px-6 leading-relaxed select-none uppercase">
            [ مَحاصِيل جُورِيسْتَا الفَاخِرَة • فَن التحميص البَطيء الدَّقيق ]
          </div>
        </div>
      ) : null}

      {/* ========================================================================= */}
      {/* 2. NAVIGATION BAR                                                        */}
      {/* ========================================================================= */}
      <div id="aroma-main-content" className="relative z-10 overflow-visible">
        
        <header id="aroma-header" className="fade-in-element relative z-40 bg-[#0d0b09]/70 backdrop-blur-xl border-b border-[#bc8a5f]/20 shadow-[0_10px_30px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.05)] transition-all duration-300 overflow-visible">
          <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
            
            {/* Brand Logo */}
            <div
              onClick={() => {
                if (selectedProduct) {
                  ScrollTrigger.getAll().forEach(st => st.kill());
                  setSelectedProduct(null);
                }
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center gap-3.5 group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full border border-[#bc8a5f]/20 flex items-center justify-center group-hover:border-[#bc8a5f]/60 transition-all duration-300 bg-[#130f0c] relative">
                <Coffee className="w-5 h-5 text-[#bc8a5f]" />
              </div>
              <div className="flex flex-col text-right">
                <span className="font-display text-base font-black tracking-[0.08em] text-[#fdfbf7] leading-none mb-1">JURISTA</span>
                <span className="font-sans text-[8px] tracking-[0.18em] text-[#bc8a5f] uppercase font-bold">قهوة السلالات الفاخرة</span>
              </div>
            </div>

            {/* Nav links — desktop */}
            <nav className="hidden md:flex items-center gap-8 text-xs font-sans tracking-widest text-[#debfa0]/80">
              {[
                { id: 'hero', label: 'الرئيسية' },
                { id: 'journey', label: 'رحلة الحواس والبيانات' },
                { id: 'curated-collection', label: 'المقتنيات الحصرية' },
                { id: 'testimonials', label: 'آراء النخبة' },
              ].map(link => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    if (selectedProduct) {
                      e.preventDefault();
                      ScrollTrigger.getAll().forEach(st => st.kill());
                      setSelectedProduct(null);
                      setTimeout(() => {
                        document.getElementById(link.id)?.scrollIntoView({ behavior: 'smooth' });
                      }, 100);
                    }
                  }}
                  className="hover:text-[#bc8a5f] transition-all duration-200 font-semibold relative py-1 group"
                >
                  {link.label}
                  <span className="absolute bottom-0 right-0 w-0 h-px bg-[#bc8a5f] group-hover:w-full transition-all duration-300"></span>
                </a>
              ))}
            </nav>

            {/* Tracking bar — desktop */}
            <div className="hidden md:flex items-center gap-2">
              {trackingOpen ? (
                <div className="flex items-center gap-2 animate-[fadeIn_0.2s_ease-out]">
                  <input
                    type="text"
                    value={trackingQuery}
                    onChange={e => setTrackingQuery(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleTrackOrder()}
                    placeholder="رقم الطلب أو رقم الهاتف..."
                    className="w-56 px-3 py-1.5 bg-[#130f0c] border border-[#2d231b] rounded-lg text-sm text-[#f4ebdf] font-sans placeholder-[#704429] focus:outline-none focus:border-[#bc8a5f]/60 text-right"
                    dir="rtl"
                    autoFocus
                  />
                  <button
                    onClick={handleTrackOrder}
                    disabled={trackingLoading}
                    className="p-1.5 rounded-lg border border-[#2d231b] bg-[#130f0c] text-[#bc8a5f] hover:border-[#bc8a5f]/40 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {trackingLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => { setTrackingOpen(false); setTrackingQuery(''); }}
                    className="p-1.5 rounded-lg border border-[#2d231b] bg-[#130f0c] text-[#704429] hover:text-[#bc8a5f] hover:border-[#bc8a5f]/40 transition-all cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setTrackingOpen(true)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#2d231b] bg-[#130f0c] text-[#bc8a5f] hover:border-[#bc8a5f]/40 transition-all cursor-pointer text-xs font-sans tracking-wide"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>تتبع طلبك</span>
                </button>
              )}
            </div>

            {/* Tracking icon + Burger button — mobile */}
            <div className="flex md:hidden items-center gap-2">
              <button
                onClick={() => { setTrackingOpen(prev => !prev); setMobileMenuOpen(false); }}
                className="p-2 rounded-lg border border-[#3f3126] hover:border-[#bc8a5f]/40 bg-[#130f0c] text-[#bc8a5f] transition-all cursor-pointer"
              >
                <Truck className="w-5 h-5" />
              </button>
              <button
                onClick={() => { setMobileMenuOpen(prev => !prev); setTrackingOpen(false); }}
                className="p-2 rounded-lg border border-[#3f3126] hover:border-[#bc8a5f]/40 bg-[#130f0c] text-[#bc8a5f] transition-all cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

          </div>

          {/* Mobile tracking panel */}
          {trackingOpen && (
            <div className="md:hidden border-t border-[#bc8a5f]/10 bg-[#0d0b09]/95 backdrop-blur-xl px-6 py-4 animate-[fadeIn_0.2s_ease-out]" dir="rtl">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={trackingQuery}
                  onChange={e => setTrackingQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleTrackOrder()}
                  placeholder="رقم الطلب أو رقم الهاتف..."
                  className="flex-1 px-3 py-2 bg-[#130f0c] border border-[#2d231b] rounded-lg text-sm text-[#f4ebdf] font-sans placeholder-[#704429] focus:outline-none focus:border-[#bc8a5f]/60 text-right"
                  autoFocus
                />
                <button
                  onClick={handleTrackOrder}
                  disabled={trackingLoading}
                  className="px-4 py-2 rounded-lg bg-[#bc8a5f] text-[#0d0b09] font-sans font-bold text-sm hover:bg-[#d4a574] transition-all cursor-pointer disabled:opacity-50"
                >
                  {trackingLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'تتبع'}
                </button>
              </div>
            </div>
          )}

          {/* Mobile drawer */}
          {mobileMenuOpen && (
            <nav className="md:hidden border-t border-[#bc8a5f]/10 bg-[#0d0b09]/95 backdrop-blur-xl px-6 py-4 flex flex-col gap-4 text-right animate-[fadeIn_0.2s_ease-out]">
              {[
                { id: 'hero', label: 'الرئيسية' },
                { id: 'journey', label: 'رحلة الحواس والبيانات' },
                { id: 'curated-collection', label: 'المقتنيات الحصرية' },
                { id: 'testimonials', label: 'آراء النخبة' },
              ].map(link => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    setMobileMenuOpen(false);
                    if (selectedProduct) {
                      e.preventDefault();
                      ScrollTrigger.getAll().forEach(st => st.kill());
                      setSelectedProduct(null);
                      setTimeout(() => {
                        document.getElementById(link.id)?.scrollIntoView({ behavior: 'smooth' });
                      }, 100);
                    }
                  }}
                  className="text-sm font-sans font-semibold text-[#debfa0]/80 hover:text-[#bc8a5f] transition-colors py-2 border-b border-[#1d1814] last:border-0"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          )}
        </header>

        {trackingPage ? (
          /* ============================================================ */
          /* TRACKING RESULTS PAGE                                        */
          /* ============================================================ */
          <div className="min-h-screen pt-8 pb-20 px-4 sm:px-6">
            <div className="max-w-3xl mx-auto animate-[fadeIn_0.5s_ease-out]">

              {/* Back button */}
              <button
                onClick={() => { setTrackingPage(null); setTrackingSelectedOrder(null); }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#2d231b] hover:border-[#bc8a5f]/40 hover:text-[#bc8a5f] bg-[#140f0c] text-white/70 transition-all duration-300 text-xs font-bold cursor-pointer group mb-8"
              >
                <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                <span>العودة للرئيسية</span>
              </button>

              {!trackingSelectedOrder ? (
                <>
                  {/* Search header */}
                  <div className="rounded-2xl border border-[#bc8a5f]/20 bg-[#130f0c] p-6 md:p-8 shadow-2xl mb-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-full bg-[#bc8a5f]/10 border border-[#bc8a5f]/30 flex items-center justify-center text-[#bc8a5f]">
                        <Search className="w-6 h-6" />
                      </div>
                      <div className="text-right">
                        <h2 className="font-display text-xl md:text-2xl font-black text-white">نتائج البحث</h2>
                        <p className="text-[10px] text-[#debfa0]/60 font-sans mt-0.5">البحث عن: <span className="text-[#bc8a5f]">{trackingPage.query}</span></p>
                      </div>
                    </div>

                    {/* Inline search */}
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        defaultValue={trackingPage.query}
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            const val = (e.target as HTMLInputElement).value.trim();
                            if (val) {
                              setTrackingLoading(true);
                              searchOrders(val).then(r => { setTrackingPage({ results: r, query: val }); }).catch(() => { setTrackingPage({ results: [], query: val }); }).finally(() => setTrackingLoading(false));
                            }
                          }
                        }}
                        placeholder="رقم الطلب أو رقم الهاتف..."
                        className="flex-1 px-4 py-2.5 bg-[#0d0b09] border border-[#2d231b] rounded-xl text-sm text-[#f4ebdf] font-sans placeholder-[#704429] focus:outline-none focus:border-[#bc8a5f]/60 text-right"
                      />
                      <button
                        onClick={e => {
                          const input = (e.currentTarget as HTMLElement).previousElementSibling as HTMLInputElement;
                          const val = input.value.trim();
                          if (val) {
                            setTrackingLoading(true);
                            searchOrders(val).then(r => { setTrackingPage({ results: r, query: val }); }).catch(() => { setTrackingPage({ results: [], query: val }); }).finally(() => setTrackingLoading(false));
                          }
                        }}
                        disabled={trackingLoading}
                        className="px-4 py-2.5 rounded-xl bg-[#bc8a5f] text-[#0d0b09] font-sans font-bold text-sm hover:bg-[#d4a574] transition-all cursor-pointer disabled:opacity-50"
                      >
                        {trackingLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'بحث'}
                      </button>
                    </div>
                  </div>

                  {/* Results */}
                  {trackingPage.results.length === 0 ? (
                    <div className="rounded-2xl border border-[#2d231b] bg-[#0f0c0a] p-10 text-center">
                      <CircleDot className="w-12 h-12 text-red-400/40 mx-auto mb-4" />
                      <p className="text-lg text-[#debfa0] font-sans font-bold mb-2">لم يتم العثور على طلبات</p>
                      <p className="text-sm text-[#704429] font-sans">يرجى التحقق من البيانات المدخلة والمحاولة مرة أخرى</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-xs text-[#704429] font-sans mb-2">تم العثور على {trackingPage.results.length} طلب</p>
                      {trackingPage.results.map(order => {
                        const currentIdx = statusOrder.indexOf(order.status);
                        return (
                          <button
                            key={order.id}
                            onClick={() => { setTrackingSelectedOrder(order); setLiveTrackingStatus(order.status); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                            className="w-full text-right rounded-2xl border border-[#2d231b] bg-[#130f0c] hover:border-[#bc8a5f]/30 p-5 transition-all duration-300 cursor-pointer group"
                          >
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-xs px-2.5 py-1 rounded-full bg-[#bc8a5f]/10 text-[#bc8a5f] font-sans">{statusLabels[order.status]}</span>
                              <span className="text-sm text-[#bc8a5f] font-mono font-bold">{order.orderId}</span>
                            </div>
                            <div className="text-sm text-white font-sans font-bold mb-1">{order.product}</div>
                            <div className="flex items-center gap-4 text-[11px] text-[#debfa0]/60 font-sans mb-3">
                              <span>{order.customerName}</span>
                              <span>•</span>
                              <span className="font-mono">{order.phone}</span>
                              <span>•</span>
                              <span>{order.quantity} عبوة</span>
                            </div>
                            <div className="flex items-center gap-1">
                              {statusOrder.map((s, i) => (
                                <div key={s} className="flex items-center flex-1">
                                  <div className={`w-full h-1.5 rounded-full transition-all ${i <= currentIdx ? (order.status === 'delivered' ? 'bg-emerald-500' : 'bg-[#bc8a5f]') : 'bg-[#2d231b]'}`} />
                                  {i < statusOrder.length - 1 && <div className="w-0.5" />}
                                </div>
                              ))}
                            </div>
                            <div className="mt-3 text-[10px] text-[#bc8a5f]/60 font-sans group-hover:text-[#bc8a5f] transition-colors">
                              اضغط لعرض تفاصيل التتبع ←
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </>
              ) : (
                <>
                  {/* Back to results */}
                  <button
                    onClick={() => { setTrackingSelectedOrder(null); }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#2d231b] hover:border-[#bc8a5f]/40 hover:text-[#bc8a5f] bg-[#140f0c] text-white/70 transition-all duration-300 text-xs font-bold cursor-pointer group mb-8"
                  >
                    <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                    <span>العودة لنتائج البحث</span>
                  </button>

                  {/* Order detail header */}
                  <div className="rounded-2xl border border-[#bc8a5f]/20 bg-[#130f0c] p-6 md:p-8 shadow-2xl mb-6">
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-[#bc8a5f]/10 border border-[#bc8a5f]/30 flex items-center justify-center text-[#bc8a5f]">
                          <Truck className="w-6 h-6" />
                        </div>
                        <div className="text-right">
                          <h2 className="font-display text-xl md:text-2xl font-black text-white">تتبع حالة الطلب</h2>
                          <p className="text-[10px] text-[#debfa0]/60 font-sans mt-0.5">متابعة مراحل تجهيز وتوصيل طلبك الفاخر</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className="font-mono text-sm text-[#bc8a5f] font-bold">{trackingSelectedOrder.orderId}</span>
                        <span className="text-[9px] text-[#debfa0]/50 font-sans">الرقم المرجعي</span>
                      </div>
                    </div>
                  </div>

                  {/* Order summary */}
                  <div className="rounded-2xl border border-[#2d231b] bg-[#0f0c0a] p-5 mb-6">
                    <div className="text-right">
                      <h4 className="font-sans font-bold text-sm text-white mb-1">{trackingSelectedOrder.product}</h4>
                      <div className="flex items-center gap-3 text-[10px] text-[#debfa0]/60 font-sans">
                        <span>{trackingSelectedOrder.quantity} عبوة</span>
                        <span>•</span>
                        <span>{trackingSelectedOrder.grind}</span>
                        {trackingSelectedOrder.additives && trackingSelectedOrder.additives !== 'بدون إضافات' && (
                          <><span>•</span><span>{trackingSelectedOrder.additives}</span></>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Tracking timeline */}
                  <div className="rounded-2xl border border-[#bc8a5f]/20 bg-[#130f0c] p-6 md:p-8 shadow-2xl mb-6">
                    <div className="flex items-center gap-2 mb-8">
                      <Clock className="w-4 h-4 text-[#bc8a5f]" />
                      <h3 className="font-sans text-sm font-bold text-white">مراحل تجهيز الطلب</h3>
                    </div>

                    <div className="relative pr-6">
                      <div className="absolute right-[11px] top-2 bottom-2 w-px bg-gradient-to-b from-[#bc8a5f] via-[#bc8a5f]/40 to-[#2d231b]"></div>

                      {(() => {
                        const currentStatus = liveTrackingStatus ?? trackingSelectedOrder.status;
                        const currentIdx = statusOrder.indexOf(currentStatus);
                        return [
                          { title: 'تم استلام الطلب', desc: 'تم تسجيل طلبك بنجاح في نظام إدارة الطلبات الفاخرة.', time: 'الآن', key: 'pending' },
                          { title: 'مراجعة تفضيلات التخصيص', desc: 'يقوم فريق الجودة بمراجعة تفضيلات الطحن والإضافات المطلوبة.', time: 'خلال ساعة', key: 'reviewing' },
                          { title: 'التحميص والتجهيز اليدوي', desc: 'يتم تحميص حبوب البن يدوياً وفقاً لمعايير التحميص البطيء الدقيق.', time: 'خلال ٢٤ ساعة', key: 'roasting' },
                          { title: 'فحص الجودة والتغليف الفاخر', desc: 'فحص شامل لجودة التحميص وتغليف المنتج بعناية في عبوات جوريستا المميزة.', time: 'خلال ٤٨ ساعة', key: 'quality_check' },
                          { title: 'التوصيل إلى العنوان المسجل', desc: 'شحن الطلب عبر خدمة التوصيل الممتازة مع إشعار فوري عند الاستلام.', time: '٣-٥ أيام عمل', key: 'shipping' },
                          { title: 'تم التوصيل بنجاح', desc: 'تم تسليم طلبك بنجاح. نتمنى لك تجربة استثنائية مع جوريستا.', time: 'مكتمل', key: 'delivered' },
                        ].map((step, i) => {
                          const stepIdx = statusOrder.indexOf(step.key as OrderData['status']);
                          const stepStatus: 'done' | 'active' | 'pending' = stepIdx < currentIdx ? 'done' : stepIdx === currentIdx ? 'active' : 'pending';
                          return (
                            <div key={i} className="relative flex gap-4 pb-8 last:pb-0">
                              <div className="relative z-10 mt-1 shrink-0">
                                {stepStatus === 'done' ? (
                                  <div className="w-[22px] h-[22px] rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center">
                                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                                  </div>
                                ) : stepStatus === 'active' ? (
                                  <div className="w-[22px] h-[22px] rounded-full bg-[#bc8a5f]/20 border border-[#bc8a5f] flex items-center justify-center animate-pulse">
                                    <CircleDot className="w-3.5 h-3.5 text-[#bc8a5f]" />
                                  </div>
                                ) : (
                                  <div className="w-[22px] h-[22px] rounded-full bg-[#1d1814] border border-[#2d231b] flex items-center justify-center">
                                    <div className="w-2 h-2 rounded-full bg-[#3f3126]"></div>
                                  </div>
                                )}
                              </div>
                              <div className={`flex-1 text-right ${stepStatus === 'pending' ? 'opacity-50' : ''}`}>
                                <div className="flex items-center justify-between gap-2 mb-1">
                                  <h4 className={`font-sans text-xs font-bold ${stepStatus === 'done' ? 'text-emerald-400' : stepStatus === 'active' ? 'text-[#bc8a5f]' : 'text-white/60'}`}>
                                    {step.title}
                                  </h4>
                                  <span className="text-[9px] font-mono text-[#debfa0]/40 shrink-0">{step.time}</span>
                                </div>
                                <p className="font-sans text-[11px] text-[#debfa0]/60 leading-relaxed">{step.desc}</p>
                              </div>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  </div>

                  {/* Contact info */}
                  <div className="rounded-2xl border border-[#2d231b] bg-[#0f0c0a] p-5 mb-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Compass className="w-4 h-4 text-[#bc8a5f]" />
                      <h3 className="font-sans text-sm font-bold text-white">معلومات التواصل والتوصيل</h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-right">
                      <div className="p-3 rounded-xl bg-[#0d0b09] border border-[#2d231b]">
                        <span className="text-[9px] text-[#debfa0]/50 block mb-1 font-sans">الاسم الكريم</span>
                        <span className="text-xs font-bold text-white">{trackingSelectedOrder.customerName}</span>
                      </div>
                      <div className="p-3 rounded-xl bg-[#0d0b09] border border-[#2d231b]">
                        <span className="text-[9px] text-[#debfa0]/50 block mb-1 font-sans">الهاتف المسجل</span>
                        <span className="text-xs font-bold text-white font-mono">{trackingSelectedOrder.phone}</span>
                      </div>
                    </div>
                  </div>

                  {/* Status badge */}
                  {(() => {
                    const currentStatus = liveTrackingStatus ?? trackingSelectedOrder.status;
                    return (
                      <div className={`p-4 rounded-xl flex items-center justify-center gap-2.5 text-xs font-sans mb-6 ${
                        currentStatus === 'delivered' ? 'bg-emerald-500/5 border border-emerald-500/20 text-emerald-400' : 'bg-[#bc8a5f]/5 border border-[#bc8a5f]/20 text-[#bc8a5f]'
                      }`}>
                        <Sparkles className="w-5 h-5 shrink-0" />
                        <span>حالة الطلب: <strong className="text-white">{statusLabels[currentStatus]}</strong> — سيتم إخطاركم بكل تحديث عبر الهاتف المسجل.</span>
                      </div>
                    );
                  })()}

                  {/* Back to home button */}
                  <div className="flex justify-center">
                    <button
                      onClick={() => { setTrackingPage(null); setTrackingSelectedOrder(null); }}
                      className="px-10 py-3.5 rounded-xl bg-[#bc8a5f] hover:bg-[#a77148] text-neutral-950 font-sans font-bold text-xs transition-all duration-300 shadow-lg"
                    >
                      العودة لقائمة المنتجات الفاخرة
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        ) : !selectedProduct ? (
          <>
            {/* ========================================================== */}
            {/* HERO SECTION (SMOOTH NATURAL SCROLL EXPERIENCE)            */}
            {/* ========================================================== */}
            <section 
              id="hero"
              ref={heroSectionRef} 
              className="relative bg-[#0d0b09] overflow-hidden w-full h-screen"
            >
          {/* Full stacked container with absolute slides */}
          <div className="w-full h-full relative select-none">
            
            {/* Slide 0: INTRO HERO SLIDE */}
            <div className="hero-slide-0 absolute inset-0 w-full h-full flex flex-col justify-center items-center px-6 py-12 md:py-24 overflow-hidden">
              {/* Full page background with parallax zoom */}
              <div className="absolute inset-0 z-0 overflow-hidden">
                <img 
                  src={luxuryCoffeeBg} 
                  alt="سلالات بن جوريستا الفاخرة - صحوة وملاذ وأثر" 
                  referrerPolicy="no-referrer"
                  className="hero-slide-0-bg-img w-full h-full object-cover will-change-transform opacity-[0.42] scale-110"
                />
                <div className="absolute inset-0 bg-black/35"></div>
                <div className="absolute inset-0 bg-gradient-to-b from-[#0d0b09]/90 via-transparent to-[#0d0b09]"></div>
              </div>

              {/* Circular rotating text */}
              <div className="hero-slide-0-circle absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] pointer-events-none opacity-[0.03] select-none z-0">
                <svg viewBox="0 0 100 100" className="w-full h-full animate-[spin_45s_linear_infinite] origin-center">
                  <path id="heroCirclePath" d="M 50, 50 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0" fill="none" />
                  <text className="text-[3.5px] font-sans font-bold fill-[#bc8a5f] uppercase tracking-[0.2em]">
                    <textPath href="#heroCirclePath" startOffset="0%">
                      • JURISTA COFFEE ROASTERS • EXQUISITE HERITAGE • ORGANIC SELECTION • SINGLE ORIGIN VOLCANIC CLAY •
                    </textPath>
                  </text>
                </svg>
              </div>

              {/* Glowing decorative highlights */}
              <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
                <div className="absolute top-1/4 left-1/4 w-[350px] h-[350px] bg-[#bc8a5f]/5 rounded-full blur-[110px]"></div>
                <div className="absolute bottom-1/3 right-1/4 w-[400px] h-[400px] bg-[#debfa0]/3 rounded-full blur-[130px]"></div>
              </div>

              {/* Content Area */}
              <div className="hero-slide-0-content max-w-7xl mx-auto relative z-10 flex flex-col items-center text-center will-change-[opacity,transform]">
                
                {/* Micro-Badge */}
                <div className="text-mask mb-4 sm:mb-6">
                  <div 
                    className="text-mask-line font-sans text-[9px] md:text-xs tracking-[0.25em] text-[#bc8a5f] uppercase font-bold flex items-center gap-2"
                  >
                    <span>[</span>
                    <span>سلالات البن البركاني النادر محمصة ببطء فائق</span>
                    <span>]</span>
                  </div>
                </div>

                {/* Arabic Typography with golden gradients */}
                <div className="max-w-5xl mb-4 sm:mb-6 md:mb-8">
                  <h1 className="font-sans text-3xl sm:text-5xl md:text-7xl lg:text-8.5xl font-black tracking-tight leading-[1.12] text-[#f4ebdf]">
                    <span className="text-mask block py-0.5 sm:py-1">
                      <span 
                        className="text-mask-line inline-block"
                      >
                        صِياغَةُ الإِحْسَاس الفَارِه
                      </span>
                    </span>
                    <span className="text-mask block py-0.5 sm:py-1.5">
                      <span 
                        className="text-mask-line inline-block text-transparent bg-clip-text bg-gradient-to-r from-[#ebd9b4] via-[#bc8a5f] to-[#ebd9b4] font-display animate-pulse"
                      >
                        لِقَهْوَةِ جُورِيسْتَا العَرِيقَةِ
                      </span>
                    </span>
                    <span className="text-mask block py-0.5 sm:py-1">
                      <span 
                        className="text-mask-line inline-block font-serif font-light italic text-white/95 text-2xl sm:text-3xl md:text-5xl"
                      >
                        إِرْثٌ عِطْرِيٌّ يَسْمُو بِالحَوَاس
                      </span>
                    </span>
                  </h1>
                </div>

                {/* Elegant Luxury Slogan Badge */}
                <div className="fade-in-element mb-6 sm:mb-10 md:mb-14 select-none pointer-events-none">
                  <div className="inline-flex items-center gap-2.5 sm:gap-3 px-4 sm:px-6 py-2 sm:py-3 rounded-full border border-[#bc8a5f]/25 bg-[#140f0c]/85 shadow-[0_4px_25px_rgba(0,0,0,0.6)] backdrop-blur-md">
                    <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#bc8a5f] animate-pulse" />
                    <span className="font-sans text-[10px] sm:text-xs md:text-sm text-[#fdfbf7] font-medium tracking-wide">
                      "لِكُلِّ ذِكْرَى حِكَايَةٌ، وَلِكُلِّ حِكَايَةٍ مَذَاقٌ"
                    </span>
                    <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#bc8a5f] animate-pulse" />
                  </div>
                </div>

                {/* Description Subtitle */}
                <div className="text-mask max-w-3xl mb-6 sm:mb-10 md:mb-14 px-4">
                  <p 
                    className="text-mask-line font-sans text-xs sm:text-sm md:text-base text-[#debfa0]/80 leading-relaxed font-light"
                  >
                    اكتشف المذاق الأصيل لقهوة جوريستا الفاخرة من سلالات البن المختص البركاني النادر (كامل أو مطحون) المحصود يدوياً من أعالي جبال إثيوبيا واليمن. نأخذك في رحلة حسية فائقة حيث يلتقي عمق التحميص الدقيق بجمال التراث العطري الأصيل.
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="fade-in-element flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4.5 w-full max-w-lg mb-4">
                  <button 
                    id="hero-primary-cta"
                    onClick={() => {
                      const el = document.getElementById('curated-collection');
                      el?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="group w-full sm:w-auto flex items-center justify-center gap-2.5 bg-[#bc8a5f] hover:bg-[#a77148] active:scale-95 text-neutral-950 font-sans font-bold tracking-wider text-xs px-8 sm:px-9 py-3 sm:py-4 rounded-xl cursor-pointer transition-all duration-300 shadow-xl shadow-black/50 hover:shadow-[0_0_25px_rgba(188,138,95,0.8)]"
                  >
                    <span>استكشف صالة المقتنيات الحصرية</span>
                    <span className="relative flex items-center justify-center w-4 h-4">
                      {/* Standard arrow slides left and fades out */}
                      <ArrowRight className="w-4 h-4 transform rotate-180 transition-all duration-300 group-hover:-translate-x-1.5 group-hover:opacity-0" />
                      {/* Glowing golden arrow slides in and glows */}
                      <ArrowRight className="absolute w-4 h-4 transform rotate-180 text-yellow-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.95)] opacity-0 -translate-x-4 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-[-6px]" />
                    </span>
                  </button>
                  
                  <button 
                    id="hero-secondary-cta"
                    onClick={() => {
                      const el = document.getElementById('journey');
                      el?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 border border-[#3f3126] bg-[#140f0c]/80 hover:bg-[#1d1814] active:scale-95 text-[#f4ebdf] text-xs font-sans font-bold tracking-wider px-7 py-3.5 sm:py-4 rounded-xl cursor-pointer transition-all duration-300"
                  >
                    <Compass className="w-4 h-4 text-[#bc8a5f]" />
                    <span>رحلة الحواس والبيانات</span>
                  </button>
                </div>

                {/* Scroll hint indicator */}
                <div className="fade-in-element flex flex-col items-center text-[#debfa0]/55 font-sans text-[10px] tracking-[0.3em] uppercase select-none font-bold mt-6 sm:mt-10">
                  <span>مرر للأسفل لاستكشاف سلالات البن الفريدة بالكامل</span>
                  <ChevronDown className="w-4 h-4 sm:w-4.5 sm:h-4.5 mt-1.5 sm:mt-2 animate-bounce text-[#bc8a5f]" />
                </div>

              </div>
            </div>

            {/* Slide 1: SAHWA PRODUCT SLIDE */}
            <div className="hero-slide-1 absolute inset-0 w-full h-full flex flex-col justify-center items-center px-4 md:px-24 py-8 md:py-20 overflow-hidden bg-[#0d0b09] opacity-0 pointer-events-none">
              {/* Subtle background glow */}
              <div className="absolute right-0 top-1/4 w-[400px] h-[400px] bg-[#bc8a5f]/5 rounded-full filter blur-[100px] pointer-events-none z-0"></div>
              
              <div className="product-slide-inner-1 max-w-7xl w-full grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-16 items-center relative z-10 will-change-[transform,opacity]">
                {/* Image column */}
                <div className="product-reveal-img-right lg:order-2 w-full flex justify-center items-center select-none max-h-[30vh] sm:max-h-none">
                  <div 
                    onClick={() => {
                      const p = productsData.find(prod => prod.id === 'prod-sahwa');
                      if (p) handleOpenProductOrder(p);
                    }}
                    className="relative w-full max-w-[280px] sm:max-w-md aspect-[16/10] sm:aspect-square p-2 sm:p-3 rounded-2xl border border-[#bc8a5f]/25 hover:border-[#bc8a5f]/60 bg-[#140f0c]/60 backdrop-blur-md shadow-[0_25px_60px_rgba(0,0,0,0.85)] overflow-hidden group cursor-pointer transition-all duration-300 hover:shadow-[0_25px_60px_rgba(188,138,95,0.15)]"
                  >
                    <div className="absolute inset-0 bg-gradient-to-tr from-[#bc8a5f]/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
                    <div className="w-full h-full rounded-xl overflow-hidden relative">
                      <img 
                        src={luxuryCoffeeCup} 
                        alt="محصول صحوة الفاخر" 
                        referrerPolicy="no-referrer"
                        className="hero-slide-1-bg-img w-full h-full object-cover transform hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"></div>
                    </div>
                  </div>
                </div>

                {/* Text column */}
                <div className="product-reveal-content lg:order-1 text-right flex flex-col items-start lg:items-end px-2 sm:px-0">
                  <span className="font-mono text-[10px] sm:text-xs text-[#bc8a5f] uppercase tracking-[0.2em] font-bold block mb-1 sm:mb-2">• ٠١ / الفجر والنقاء •</span>
                  <h2 className="font-sans text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-black text-white leading-tight mb-2 sm:mb-4 flex flex-col sm:flex-row-reverse items-start sm:items-center gap-3 lg:justify-start">
                    <span>محصول صَحْوَة (Sahwa)</span>
                    <span className="bg-emerald-950/70 text-emerald-400 border border-emerald-500/30 text-[10px] sm:text-xs font-sans font-bold px-3 py-1 rounded-full whitespace-nowrap shadow-md shadow-emerald-950/40">آمن / Safe</span>
                  </h2>
                  <div className="w-20 sm:w-24 h-1 bg-[#bc8a5f] mb-3 sm:mb-6"></div>
                  <p className="font-serif text-[#ebd9b4] text-sm sm:text-xl italic mb-3 sm:mb-6">"لِكُلِّ ذِكْرَى حِكَايَةٌ، وَلِكُلِّ حِكَايَةٍ مَذَاقٌ"</p>
                  <p className="text-[#debfa0]/80 font-sans text-xs sm:text-sm md:text-base leading-relaxed font-light mb-4 sm:mb-8 max-w-xl text-right">
                    حبوب بن إثيوبية بركانية فاخرة من مرتفعات يرجاشيف الشاهقة (كاملة أو مطحونة). بداية يومك المفعمة بالطاقة والجمال، المنسقة بدقة فائقة لتثري صباحك بنوتات عطرية منعشة من الياسمين، وعسل النحل العضوي، وحلاوة الخوخ والليمون الفريدة.
                  </p>
                  <button 
                    onClick={() => {
                      const p = productsData.find(prod => prod.id === 'prod-sahwa');
                      if (p) handleOpenProductOrder(p);
                    }}
                    className="w-full sm:w-auto bg-[#bc8a5f] hover:bg-[#a77148] hover:shadow-[0_0_20px_rgba(188,138,95,0.4)] active:scale-95 text-neutral-950 font-sans font-bold tracking-wider text-xs px-8 py-3 sm:py-4 rounded-xl cursor-pointer transition-all duration-300 shadow-xl"
                  >
                    طلب مقتنى صحوة الحصري
                  </button>
                </div>
              </div>
            </div>

            {/* Slide 2: MALAZ PRODUCT SLIDE */}
            <div className="hero-slide-2 absolute inset-0 w-full h-full flex flex-col justify-center items-center px-4 md:px-24 py-8 md:py-20 overflow-hidden bg-[#0d0b09] opacity-0 pointer-events-none">
              {/* Subtle background glow */}
              <div className="absolute left-0 top-1/4 w-[400px] h-[400px] bg-[#bc8a5f]/5 rounded-full filter blur-[100px] pointer-events-none z-0"></div>

              <div className="product-slide-inner-2 max-w-7xl w-full grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-16 items-center relative z-10 will-change-[transform,opacity]">
                {/* Image column */}
                <div className="product-reveal-img-left lg:order-1 w-full flex justify-center items-center select-none max-h-[30vh] sm:max-h-none">
                  <div 
                    onClick={() => {
                      const p = productsData.find(prod => prod.id === 'prod-malaz');
                      if (p) handleOpenProductOrder(p);
                    }}
                    className="relative w-full max-w-[280px] sm:max-w-md aspect-[16/10] sm:aspect-square p-2 sm:p-3 rounded-2xl border border-[#bc8a5f]/25 hover:border-[#bc8a5f]/60 bg-[#140f0c]/60 backdrop-blur-md shadow-[0_25px_60px_rgba(0,0,0,0.85)] overflow-hidden group cursor-pointer transition-all duration-300 hover:shadow-[0_25px_60px_rgba(188,138,95,0.15)]"
                  >
                    <div className="absolute inset-0 bg-gradient-to-tr from-[#bc8a5f]/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
                    <div className="w-full h-full rounded-xl overflow-hidden relative">
                      <img 
                        src={steamingCupLuxury} 
                        alt="محصول ملاذ الفاخر" 
                        referrerPolicy="no-referrer"
                        className="hero-slide-2-bg-img w-full h-full object-cover transform hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"></div>
                    </div>
                  </div>
                </div>

                {/* Text column */}
                <div className="product-reveal-content lg:order-2 text-right flex flex-col items-start lg:items-end px-2 sm:px-0">
                  <span className="font-mono text-[10px] sm:text-xs text-[#bc8a5f] uppercase tracking-[0.2em] font-bold block mb-1 sm:mb-2">• ٠٢ / السلام والسكينة •</span>
                  <h2 className="font-sans text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-black text-white leading-tight mb-2 sm:mb-4 flex flex-col sm:flex-row-reverse items-start sm:items-center gap-3 lg:justify-start">
                    <span>محصول مَلَاذ (Malaz)</span>
                    <span className="bg-sky-950/70 text-sky-400 border border-sky-500/30 text-[10px] sm:text-xs font-sans font-bold px-3 py-1 rounded-full whitespace-nowrap shadow-md shadow-sky-950/40">فعال / Effective</span>
                  </h2>
                  <div className="w-20 sm:w-24 h-1 bg-[#bc8a5f] mb-3 sm:mb-6"></div>
                  <p className="font-serif text-[#ebd9b4] text-sm sm:text-xl italic mb-3 sm:mb-6">"لِكُلِّ ذِكْرَى حِكَايَةٌ، وَلِكُلِّ حِكَايَةٍ مَذَاقٌ"</p>
                  <p className="text-[#debfa0]/80 font-sans text-xs sm:text-sm md:text-base leading-relaxed font-light mb-4 sm:mb-8 max-w-xl text-right">
                    حبوب بن أصيلة من جبال حراز اليمنية الأثرية (كاملة أو مطحونة). ملاذك الآمن للاسترخاء والصفاء بعد تعب اليوم. نكهة غنية ممتلئة القوام تحمل نوتات الكاكاو الفخم، التوابل الشرقية الدافئة، ولمسة الكراميل المكرمل الفاخرة التي تسكن الوجدان.
                  </p>
                  <button 
                    onClick={() => {
                      const p = productsData.find(prod => prod.id === 'prod-malaz');
                      if (p) handleOpenProductOrder(p);
                    }}
                    className="w-full sm:w-auto bg-[#bc8a5f] hover:bg-[#a77148] hover:shadow-[0_0_20px_rgba(188,138,95,0.4)] active:scale-95 text-neutral-950 font-sans font-bold tracking-wider text-xs px-8 py-3 sm:py-4 rounded-xl cursor-pointer transition-all duration-300 shadow-xl"
                  >
                    طلب مقتنى ملاذ الحصري
                  </button>
                </div>
              </div>
            </div>

            {/* Slide 3: ATHAR PRODUCT SLIDE */}
            <div className="hero-slide-3 absolute inset-0 w-full h-full flex flex-col justify-center items-center px-4 md:px-24 py-8 md:py-20 overflow-hidden bg-[#0d0b09] opacity-0 pointer-events-none">
              {/* Subtle background glow */}
              <div className="absolute right-0 top-1/4 w-[400px] h-[400px] bg-[#bc8a5f]/5 rounded-full filter blur-[100px] pointer-events-none z-0"></div>

              <div className="product-slide-inner-3 max-w-7xl w-full grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-16 items-center relative z-10 will-change-[transform,opacity]">
                {/* Image column */}
                <div className="product-reveal-img-right lg:order-2 w-full flex justify-center items-center select-none max-h-[30vh] sm:max-h-none">
                  <div 
                    onClick={() => {
                      const p = productsData.find(prod => prod.id === 'prod-athar');
                      if (p) handleOpenProductOrder(p);
                    }}
                    className="relative w-full max-w-[280px] sm:max-w-md aspect-[16/10] sm:aspect-square p-2 sm:p-3 rounded-2xl border border-[#bc8a5f]/25 hover:border-[#bc8a5f]/60 bg-[#140f0c]/60 backdrop-blur-md shadow-[0_25px_60px_rgba(0,0,0,0.85)] overflow-hidden group cursor-pointer transition-all duration-300 hover:shadow-[0_25px_60px_rgba(188,138,95,0.15)]"
                  >
                    <div className="absolute inset-0 bg-gradient-to-tr from-[#bc8a5f]/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
                    <div className="w-full h-full rounded-xl overflow-hidden relative">
                      <img 
                        src={luxuryCoffeeHero} 
                        alt="محصول أثر الفاخر" 
                        referrerPolicy="no-referrer"
                        className="hero-slide-3-bg-img w-full h-full object-cover transform hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"></div>
                    </div>
                  </div>
                </div>

                {/* Text column */}
                <div className="product-reveal-content lg:order-1 text-right flex flex-col items-start lg:items-end px-2 sm:px-0">
                  <span className="font-mono text-[10px] sm:text-xs text-[#bc8a5f] uppercase tracking-[0.2em] font-bold block mb-1 sm:mb-2">• ٠٣ / البقاء والخلود •</span>
                  <h2 className="font-sans text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-black text-white leading-tight mb-2 sm:mb-4 flex flex-col sm:flex-row-reverse items-start sm:items-center gap-3 lg:justify-start">
                    <span>محصول أَثَر (Athar)</span>
                    <span className="bg-amber-950/70 text-amber-400 border border-amber-500/30 text-[10px] sm:text-xs font-sans font-bold px-3 py-1 rounded-full whitespace-nowrap shadow-md shadow-amber-950/40">سهل / Easy</span>
                  </h2>
                  <div className="w-20 sm:w-24 h-1 bg-[#bc8a5f] mb-3 sm:mb-6"></div>
                  <p className="font-serif text-[#ebd9b4] text-sm sm:text-xl italic mb-3 sm:mb-6">"لِكُلِّ ذِكْرَى حِكَايَةٌ، وَلِكُلِّ حِكَايَةٍ مَذَاقٌ"</p>
                  <p className="text-[#debfa0]/80 font-sans text-xs sm:text-sm md:text-base leading-relaxed font-light mb-4 sm:mb-8 max-w-xl text-right">
                    حبوب بن استثنائية من غابات غوجي البركانية الإثيوبية، معالجة لاهوائياً بطريقة بالغة الدقة (كاملة أو مطحونة). أثر ساحر يدوم ويبقى في ذاكرتك طويلاً، تميزه نوتات الكرز الأسود والزبيب مع حلاوة الشوكولاتة البلجيكية الداكنة والغنية.
                  </p>
                  <button 
                    onClick={() => {
                      const p = productsData.find(prod => prod.id === 'prod-athar');
                      if (p) handleOpenProductOrder(p);
                    }}
                    className="w-full sm:w-auto bg-[#bc8a5f] hover:bg-[#a77148] hover:shadow-[0_0_20px_rgba(188,138,95,0.4)] active:scale-95 text-neutral-950 font-sans font-bold tracking-wider text-xs px-8 py-3 sm:py-4 rounded-xl cursor-pointer transition-all duration-300 shadow-xl"
                  >
                    طلب مقتنى أثر الحصري
                  </button>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* ========================================================== */}
        {/* INTERACTIVE LONG-SCROLL STORY EXPERIENCE                   */}
        {/* ========================================================== */}
        <section 
          id="journey"
          className="py-32 md:py-48 px-6 bg-[#0d0b09] relative overflow-hidden border-b border-[#1c1613]"
        >
          {/* Subtle Grid and Background Elements */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(188,138,95,0.05)_0%,transparent_60%)] pointer-events-none"></div>
          
          <div className="max-w-7xl mx-auto space-y-36 md:space-y-48">
            
            {/* Header / Intro */}
            <div className="text-center max-w-3xl mx-auto space-y-4">
              <span className="font-sans text-xs tracking-[0.22em] text-[#bc8a5f] uppercase block font-bold">
                • رِحْلَةُ السُّلَالَةِ وَعِلْمِ التَّذَوُّقِ •
              </span>
              <h2 className="font-sans text-3xl md:text-5xl font-black text-white leading-tight">
                التَّحْلِيلُ المَعْرِفِيُّ لِكُلِّ قَطْرَة
              </h2>
              <div className="w-16 h-px bg-[#bc8a5f] mx-auto my-4"></div>
              <p className="text-[#debfa0]/70 font-sans text-sm md:text-base leading-relaxed font-light">
                نؤمن في جوريستا بأن التميز نتاج علمٍ كيميائي دقيق وبينات متقاطعة؛ نتبع الأثر الرقمي لحبوب البن من مزارع المرتفعات السحابية إلى كوبك الفخم.
              </p>
            </div>

            {/* Chapter 1: Terroir Matrix */}
            <div 
              id="story-step-1" 
              className="grid grid-cols-1 lg:grid-cols-12 gap-12 md:gap-16 items-center"
            >
              <div 
                id="story-step-1-content" 
                className="lg:col-span-6 space-y-6 text-right order-2 lg:order-1"
              >
                <div className="inline-flex items-center gap-2 font-mono text-[10px] text-[#bc8a5f] uppercase tracking-widest font-bold">
                  <span>٠١ / صِفْرِيَّةُ المَنْشَأ وَالأَرْث</span>
                </div>
                <h3 className="font-sans text-2xl md:text-4xl font-extrabold text-white leading-tight">
                  مَصْفُوفَةُ النُّشُوء وَالبَيَانَاتِ البِيئِيَّة
                </h3>
                <p className="text-[#debfa0]/80 font-sans text-sm md:text-base leading-relaxed font-light">
                  ندرس المتغيرات البيئية العظمى لمزارع سيدامو على ارتفاع يفوق ٢,٢٠٠ متر. نراقب ملوحة التربة البركانية الغنية بالمعادن، غزارة المتساقطات، ومعدل الرطوبة الكلي الذي يبلغ <strong className="text-[#fdfbf7]">٦٤٪</strong>. هذه البيانات تساهم في نمذجة نمو كرزات البن لضمان تركيز السكريات المعقدة والنوتات العطرية الفريدة.
                </p>
                
                {/* Micro metrics table */}
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#231c17]">
                  <div>
                    <div className="font-sans text-xs text-[#bc8a5f] font-bold">الارتفاع الموثق</div>
                    <div className="font-mono text-lg text-white font-semibold mt-1">٢,٣٠٠ م</div>
                  </div>
                  <div>
                    <div className="font-sans text-xs text-[#bc8a5f] font-bold">نوع التربة</div>
                    <div className="font-mono text-lg text-white font-semibold mt-1">طينية بركانية</div>
                  </div>
                  <div>
                    <div className="font-sans text-xs text-[#bc8a5f] font-bold">نسبة الكريما</div>
                    <div className="font-mono text-lg text-white font-semibold mt-1">٩٠+ SCA</div>
                  </div>
                </div>
              </div>
              
              <div 
                id="story-step-1-img" 
                className="lg:col-span-6 order-1 lg:order-2"
              >
                <div className="relative rounded-2xl md:rounded-3xl overflow-hidden border border-[#bc8a5f]/20 shadow-[0_20px_50px_rgba(0,0,0,0.8)] aspect-video lg:aspect-[4/3] group">
                  <img 
                    src={joristaBrandBag} 
                    alt="حقيبة قهوة جوريستا الفاخرة مع شعار مذهب" 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 brightness-[0.85]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                </div>
              </div>
            </div>

            {/* Chapter 2: Roast Dynamics */}
            <div 
              id="story-step-2" 
              className="grid grid-cols-1 lg:grid-cols-12 gap-12 md:gap-16 items-center"
            >
              <div 
                id="story-step-2-img" 
                className="lg:col-span-6"
              >
                <div className="relative rounded-2xl md:rounded-3xl overflow-hidden border border-[#bc8a5f]/20 shadow-[0_20px_50px_rgba(0,0,0,0.8)] aspect-video lg:aspect-[4/3] group">
                  <img 
                    src={steamingCupLuxury} 
                    alt="التحميص المتقن" 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 brightness-[0.8]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                </div>
              </div>

              <div 
                id="story-step-2-content" 
                className="lg:col-span-6 space-y-6 text-right"
              >
                <div className="inline-flex items-center gap-2 font-mono text-[10px] text-[#bc8a5f] uppercase tracking-widest font-bold">
                  <span>٠٢ / كِيمْيَاءُ التَّفَاعُلِ الحَرَارِيّ</span>
                </div>
                <h3 className="font-sans text-2xl md:text-4xl font-extrabold text-white leading-tight">
                  النمذجة التنبؤية لمنحنى التحميص البطيء
                </h3>
                <p className="text-[#debfa0]/80 font-sans text-sm md:text-base leading-relaxed font-light">
                  التحميص ليس صدفة، بل هو خوارزمية حرارية مضبوطة بدقة بالغة. نقوم بتطوير نماذج تنبؤية تدرس معدل ارتفاع درجة الحرارة للحظات الكيميائية الدقيقة مثل تفاعل ميلارد وتحول السكريات إلى كاراميل معقد. نتحكم في تدفق الهواء الساخن لنبرز المذاق العذب والفاكهي للبن الفاخر دون أدنى مرارة.
                </p>
                
                {/* Micro metrics table */}
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#231c17]">
                  <div>
                    <div className="font-sans text-xs text-[#bc8a5f] font-bold">معدل الارتفاع (RoR)</div>
                    <div className="font-mono text-lg text-white font-semibold mt-1">١٢.٤°م / د</div>
                  </div>
                  <div>
                    <div className="font-sans text-xs text-[#bc8a5f] font-bold">الدرجة الكلية للتقييم</div>
                    <div className="font-mono text-lg text-white font-semibold mt-1">٩٢.٣ نقطة</div>
                  </div>
                  <div>
                    <div className="font-sans text-xs text-[#bc8a5f] font-bold">زمن التطوير الكلي</div>
                    <div className="font-mono text-lg text-white font-semibold mt-1">١٤٪ دقيقة</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Chapter 3: Brewing Chemistry */}
            <div 
              id="story-step-3" 
              className="grid grid-cols-1 lg:grid-cols-12 gap-12 md:gap-16 items-center"
            >
              <div 
                id="story-step-3-content" 
                className="lg:col-span-6 space-y-6 text-right order-2 lg:order-1"
              >
                <div className="inline-flex items-center gap-2 font-mono text-[10px] text-[#bc8a5f] uppercase tracking-widest font-bold">
                  <span>٠٣ / مَعَايِير الاسْتِخْلَاص الكَامِل</span>
                </div>
                <h3 className="font-sans text-2xl md:text-4xl font-extrabold text-white leading-tight">
                  لوحة كيمياء الاستخلاص والتحليل الحسي
                </h3>
                <p className="text-[#debfa0]/80 font-sans text-sm md:text-base leading-relaxed font-light">
                  تكتمل الرحلة بالاستخلاص الفاره عبر الترشيح المتقن. نستخدم مصفوفة تذوق تربط بين درجة حموضة المياه ونسبة المواد الصلبة الذائبة الكلية التي تبلغ <strong className="text-[#fdfbf7]">١.٣٥٪</strong> بمعدل استخلاص مثالي يبلغ <strong className="text-[#fdfbf7]">٢١.٤٪</strong>. لكل فنجان، هناك ميزان مخصص، ومؤقت دقيق، وحرارة ماء مضبوطة بدقة ٩٣.٢ درجة مئوية لإبراز كامل العبق العطري.
                </p>
                
                {/* Micro metrics table */}
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#231c17]">
                  <div>
                    <div className="font-sans text-xs text-[#bc8a5f] font-bold">حرارة المياه</div>
                    <div className="font-mono text-lg text-white font-semibold mt-1">٩٣.٢°م</div>
                  </div>
                  <div>
                    <div className="font-sans text-xs text-[#bc8a5f] font-bold">نسبة المواد الصلبة TDS</div>
                    <div className="font-mono text-lg text-white font-semibold mt-1">١.٣٥٪</div>
                  </div>
                  <div>
                    <div className="font-sans text-xs text-[#bc8a5f] font-bold">معدل الاستخلاص الكلي</div>
                    <div className="font-mono text-lg text-white font-semibold mt-1">٢١.٤٪</div>
                  </div>
                </div>
              </div>
              
              <div 
                id="story-step-3-img" 
                className="lg:col-span-6 order-1 lg:order-2"
              >
                <div className="relative rounded-2xl md:rounded-3xl overflow-hidden border border-[#bc8a5f]/20 shadow-[0_20px_50px_rgba(0,0,0,0.8)] aspect-video lg:aspect-[4/3] group">
                  <img 
                    src={joristaPaperCup} 
                    alt="كوب قهوة سفري فاخر مع فاصل كتاب جلدي وقصيدة مذهبة" 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 brightness-[0.85]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* ========================================================== */}
        {/* CURATED COLLECTION MENU (Modular Component)                */}
        {/* ========================================================== */}
        <CuratedCollection onOrderProduct={handleOpenProductOrder} />

        {/* ========================================================== */}
        {/* TESTIMONIALS SECTION                                       */}
        {/* ========================================================== */}
        <section id="testimonials" className="py-24 md:py-32 px-6 bg-[#0a0807] relative">
          <div className="max-w-7xl mx-auto">
            
            {/* Header */}
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="font-sans text-xs tracking-[0.22em] text-[#bc8a5f] uppercase block mb-3 font-bold">
                • شهادات خبراء الحواس والتقييم •
              </span>
              <h2 className="font-sans text-3xl md:text-5xl font-black text-white leading-tight">
                آراء ذواقة النخبة لقهوة جوريستا
              </h2>
              <div className="w-12 h-px bg-[#bc8a5f] mx-auto my-5"></div>
            </div>

            {/* Testimonials grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-right">
              {testimonialsData.map((t) => (
                <div 
                  key={t.id} 
                  className="p-6 md:p-8 rounded-2xl bg-[#0f0c0a] border border-[#2d231b] relative flex flex-col justify-between shadow-2xl group hover:border-[#bc8a5f]/30 transition-all duration-300"
                >
                  <Quote className="w-10 h-10 text-[#bc8a5f]/10 absolute top-6 left-6" />
                  
                  <div className="space-y-4">
                    {/* Stars */}
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      ))}
                    </div>
                    
                    <p className="font-sans text-xs md:text-sm text-[#debfa0]/80 leading-relaxed font-light italic">
                      "{t.quote}"
                    </p>
                  </div>

                  <div className="pt-6 border-t border-[#1d1814] mt-6">
                    <h4 className="font-sans font-bold text-white text-sm">{t.name}</h4>
                    <p className="font-sans text-[10px] text-[#bc8a5f] mt-1 font-semibold leading-relaxed">{t.role}</p>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </section>

        {/* ========================================================== */}
        {/* FOOTER                                                     */}
        {/* ========================================================== */}
        <footer id="aroma-footer" className="py-16 bg-[#060504] border-t border-[#1d1814] text-xs text-[#debfa0]/40 font-sans tracking-widest uppercase relative z-10">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 items-center gap-8 text-center md:text-right">
            
            <div className="flex items-center justify-center md:justify-start gap-2.5">
              <div className="w-8 h-8 rounded-full border border-[#bc8a5f]/20 flex items-center justify-center bg-[#130f0c]">
                <Coffee className="w-4 h-4 text-[#bc8a5f]" />
              </div>
              <span className="font-bold text-[#fdfbf7] tracking-normal font-sans">© ٢٠٢٦ مَحامِصُ جُورِيسْتَا الفَاخِرَة لِلقَهْوَة المَخْتَصَّة.</span>
            </div>

            <div className="text-[9px] font-semibold text-center leading-relaxed font-sans max-w-xs mx-auto">
              تُحصد يدوياً من مرتفعات تزيد عن ٢,٢٠٠ متر. ندمج بين فن التحميص المتقن وفخامة المذاق.
            </div>

            <div className="flex justify-center md:justify-end gap-5 text-[10px] font-bold">
              <a href="#hero" className="hover:text-white transition-colors">أعلى الصفحة</a>
            </div>

          </div>
        </footer>
        </>
        ) : (
          <ProductCustomizationPage 
            product={selectedProduct} 
            onBack={() => {
              setSelectedProduct(null);
              setTimeout(() => {
                const element = document.getElementById('curated-collection');
                if (element) {
                  element.scrollIntoView({ behavior: 'smooth' });
                }
              }, 100);
            }} 
          />
        )}

      </div>

      {/* WhatsApp floating button */}
      <a
        href="https://wa.me/201123066960"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1da851] shadow-[0_4px_20px_rgba(37,211,102,0.4)] hover:shadow-[0_4px_30px_rgba(37,211,102,0.6)] flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" className="w-7 h-7">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
      </a>

    </div>
  );
}
