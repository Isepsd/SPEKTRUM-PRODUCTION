/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, useScroll, useSpring, AnimatePresence } from "motion/react";
import { 
  Users, 
  Target, 
  Zap, 
  Sparkles, 
  ChevronRight, 
  ChevronLeft,
  Phone, 
  Mail, 
  MapPin, 
  Instagram,
  Facebook,
  Twitter,
  CheckCircle2,
  Calendar,
  Layers,
  Award,
  Box,
  Star,
  Layout,
  Play,
  Pause,
  Volume2,
  VolumeX,
  RotateCcw,
  X,
  Camera,
  ArrowRight,
  ArrowLeft,
  ArrowUpRight
} from "lucide-react";
import React, { useState, useEffect, useMemo, useRef } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { useSettings, useCollection } from "./hooks/useContent";
import { AdminPanel } from "./components/AdminPanel";
import { resolveMediaUrl } from "./lib/api";
import whyUsFallbackImage from "./assets/images/regenerated_image_1779354550027.jpg";
import heroCrowdImage from "./assets/images/regenerated_image_1778139188173.jpg";
import whyUsVideo from "./assets/video/spektrumprod.mp4";

// --- Components ---

const SectionTitle = ({ title, subtitle, light = false }: { title: string; subtitle?: string; light?: boolean }) => (
  <div className="mb-12 md:mb-16">
    <motion.h2 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={`text-3xl md:text-5xl font-serif font-bold ${light ? 'text-white' : 'text-spektrum-blue'} mb-4`}
    >
      {title}
    </motion.h2>
    {subtitle && (
      <motion.p 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.1 }}
        className={`text-lg ${light ? 'text-blue-100' : 'text-gray-600'} max-w-2xl`}
      >
        {subtitle}
      </motion.p>
    )}
  </div>
);

const ServiceDetailModal = ({ service, onClose }: { service: any; onClose: () => void }) => {
  if (!service) return null;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.9, y: 20, opacity: 0 }}
        className="bg-white w-full max-w-4xl rounded-[3rem] overflow-hidden shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          className="absolute top-8 right-8 z-20 w-12 h-12 bg-slate-100 text-slate-500 rounded-2xl flex items-center justify-center hover:bg-slate-900 hover:text-white transition-all shadow-lg"
        >
          <X size={24} />
        </button>

        <div className="grid md:grid-cols-2">
          <div className="h-[400px] md:h-full relative overflow-hidden bg-slate-100">
            {service.image || service.img ? (
              <img
                src={resolveMediaUrl(service.image || service.img)}
                alt={service.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-300">
                <Box size={80} />
              </div>
            )}
            <div className={`absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent`} />
          </div>

          <div className="p-12 md:p-16 flex flex-col justify-center">
            <div className={`inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-[#004094] rounded-lg text-[10px] font-black uppercase tracking-widest mb-6`}>
              <Sparkles size={12} /> Exclusive Services
            </div>
            <h3 className="text-4xl md:text-5xl font-black text-slate-900 uppercase tracking-tighter mb-8 leading-tight">
              {service.title}
            </h3>
            <div className="w-16 h-1.5 bg-[#4FB9E6] rounded-full mb-8" />
            <div className="space-y-6">
              <p className="text-slate-600 text-lg leading-relaxed font-medium capitalize">
                {service.description || service.desc}
              </p>
              {service.detail && (
                 <div className="prose prose-slate max-w-none">
                    <p className="text-slate-500 leading-[1.8]">
                       {service.detail}
                    </p>
                 </div>
              )}
            </div>
            <div className="mt-12">
               <a 
                 href="https://wa.me/6282121009683" 
                 target="_blank" 
                 rel="noreferrer"
                 className="inline-flex bg-slate-900 text-white px-10 py-5 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-[#4FB9E6] transition-all shadow-xl shadow-slate-200"
               >
                 Inquire Now &rarr;
               </a>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const ProductionServiceDetailModal = ({ service, gallery, onClose, onSelectImage }: { service: any; gallery: any[]; onClose: () => void; onSelectImage: (img: any) => void }) => {
  if (!service) return null;

  // Filter gallery items related to this production service based on tags or category name
  const relatedPhotos = gallery.filter((item: any) => {
    const category = (item.category || '').toLowerCase();
    const name = (service.name || '').toLowerCase();
    const tag = (service.categoryTag || '').toLowerCase();
    return (
      (tag && category === tag) ||
      (category && name.includes(category)) ||
      (category && category.includes(name))
    );
  });

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[150] flex items-center justify-center p-4 md:p-6 bg-slate-900/60 backdrop-blur-md overflow-y-auto"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.9, y: 20, opacity: 0 }}
        className="bg-white w-full max-w-5xl rounded-[3rem] overflow-hidden shadow-2xl relative my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 z-20 w-12 h-12 bg-slate-100 text-slate-500 rounded-2xl flex items-center justify-center hover:bg-slate-900 hover:text-white transition-all shadow-lg"
        >
          <X size={24} />
        </button>

        <div className="grid md:grid-cols-5 h-full max-h-[85vh] overflow-y-auto">
          {/* Main Photo Sidebar */}
          <div className="md:col-span-2 min-h-[300px] md:min-h-[500px] relative overflow-hidden bg-slate-100 flex flex-col justify-end p-8 text-white">
            {service.image ? (
              <img
                src={resolveMediaUrl(service.image)}
                alt={service.name}
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-slate-300 bg-slate-800">
                <Box size={80} />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent" />
            
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-md rounded-lg text-[10px] font-black uppercase tracking-widest mb-4 border border-white/20">
                <Sparkles size={12} className="text-[#4FB9E6]" /> Production Details
              </div>
              <h3 className="text-3xl md:text-4xl font-black uppercase tracking-tighter mb-4 leading-tight">
                {service.name}
              </h3>
              <p className="text-white/75 text-sm leading-relaxed mb-6 font-medium">
                {service.description || "Layanan produksi berkualitas tinggi siap mensukseskan jalannya event Anda."}
              </p>
              
              <a 
                href="https://wa.me/6282121009683" 
                target="_blank" 
                rel="noreferrer"
                className="inline-flex bg-[#4FB9E6] text-white px-8 py-4 rounded-xl font-black uppercase text-[10px] tracking-widest hover:bg-[#004094] transition-all shadow-lg shadow-blue-500/20 w-full justify-center"
              >
                Inquire Now &rarr;
              </a>
            </div>
          </div>

          {/* Right Content Area (Gallery Display) */}
          <div className="md:col-span-3 p-8 md:p-12 flex flex-col bg-slate-50 overflow-y-auto">
            <h4 className="text-lg font-black text-slate-900 uppercase tracking-wider mb-6 flex items-center gap-2">
              <Camera size={18} className="text-[#4FB9E6]" /> RELATED GALLERY DOKUMENTASI
            </h4>
            
            {relatedPhotos.length > 0 ? (
              <div className="grid grid-cols-2 gap-4">
                {relatedPhotos.map((imgItem: any, i: number) => (
                  <motion.div 
                    key={imgItem.id || i}
                    whileHover={{ scale: 1.02 }}
                    className="group relative cursor-pointer overflow-hidden rounded-2xl shadow-md aspect-[4/3] bg-slate-200 border border-slate-100"
                    onClick={() => {
                      onSelectImage(imgItem);
                    }}
                  >
                    <img
                      src={resolveMediaUrl(imgItem.image)}
                      alt={imgItem.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                      <p className="text-white text-xs font-bold leading-snug line-clamp-2">{imgItem.title}</p>
                      <span className="text-[#4FB9E6] text-[8px] font-black uppercase tracking-widest mt-1">Click to view</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center py-12 text-center bg-white rounded-3xl border border-dashed border-slate-200 p-8">
                <Camera size={40} className="text-slate-300 mb-4 animate-bounce" />
                <h5 className="font-bold text-slate-600 mb-1">Belum Ada Dokumentasi Baru</h5>
                <p className="text-xs text-slate-400 max-w-xs">
                  Foto-foto dokumentasi pendukung untuk {service.name} akan segera diunggah oleh pihak admin Spektrum.
                </p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const GalleryPreviewModal = ({ image, onClose }: { image: any; onClose: () => void }) => {
    if (!image) return null;
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-12 bg-slate-950/95 backdrop-blur-xl"
        onClick={onClose}
      >
        <button 
          onClick={onClose}
          className="absolute top-8 right-8 z-[210] w-14 h-14 bg-white/10 text-white rounded-full flex items-center justify-center hover:bg-white hover:text-slate-900 transition-all border border-white/20"
        >
          <X size={28} />
        </button>
        
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="relative max-w-6xl w-full h-full flex flex-col items-center justify-center"
          onClick={(e) => e.stopPropagation()}
        >
          <img
            src={resolveMediaUrl(image.image)}
            alt={image.title}
            className="max-w-full max-h-[80vh] object-contain rounded-2xl shadow-2xl"
          />
          {image.title && (
            <div className="mt-8 text-center">
              <h3 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tighter mb-2">{image.title}</h3>
              <p className="text-[#4FB9E6] text-xs font-black uppercase tracking-widest">{image.category}</p>
            </div>
          )}
        </motion.div>
      </motion.div>
    );
};

const Logo = ({ className = "h-16 w-auto" }: { className?: string }) => (
  <img 
    src="https://i.ibb.co.com/HTch9zSh/Logo-Spectrum-display-2.png" 
    alt="Spektrum Production Logo" 
    className={className}
    referrerPolicy="no-referrer"
  />
);

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${scrolled ? "bg-white/95 backdrop-blur-md py-4 shadow-xl" : "bg-transparent py-6"}`}>
      <div className="container mx-auto px-6 flex justify-between items-center">
        <div className="flex items-center gap-4 group cursor-pointer">
          <Logo className="h-20 md:h-28 w-auto" />
        </div>
        <div className={`hidden lg:flex gap-12 text-[13px] font-bold uppercase tracking-[0.2em] ${scrolled ? 'text-slate-900' : 'text-slate-100'} transition-colors duration-300`}>
          {['Layanan', 'Portfolio', 'Our Team', 'Our Services', 'Gallery', 'Kontak'].map((item) => (
            <a key={item} href={`#${item.toLowerCase().replace(/\s+/g, '-')}`} className="hover:text-[#4FB9E6] transition-colors relative group">
              {item}
              <span className={`absolute -bottom-1 left-0 w-0 h-0.5 ${scrolled ? 'bg-slate-900' : 'bg-[#4FB9E6]'} transition-all group-hover:w-full`} />
            </a>
          ))}
        </div>
        <div className="flex items-center gap-6">
          <a 
            href="#kontak"
            className={`font-black uppercase tracking-widest text-xs hidden sm:block ${scrolled ? 'text-slate-900' : 'text-white'}`}
          >
            Book Now &rarr;
          </a>
          <a 
            href="https://wa.me/6282121009683" 
            target="_blank" 
            rel="noreferrer"
            className="bg-spektrum-gold text-spektrum-blue px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all shadow-xl active:scale-95"
          >
            WhatsApp Us
          </a>
        </div>
      </div>
    </nav>
  );
};

export default function App() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  // Dynamic Content Fetching
  const heroRes = useSettings<any>('hero', {
    badge: 'Best Event Planner in Bandung',
    titlePart1: 'Plan Your Next',
    titlePart2: 'Event Today',
    description: 'Spektrum Production adalah mitra kreatif Anda dalam merencanakan dan mengeksekusi pengalaman tak terlupakan dengan detail sempurna dan inovasi tanpa batas.',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-audience-raising-their-arms-at-a-music-concert-4475-large.mp4',
    whyUsImage: '',
    stats: [
      { value: '500+', label: 'Events Managed' },
      { value: '100+', label: 'Global Clients' }
    ]
  });

  const contactRes = useSettings('contact', {
    phone: '+62-8212-1009-683',
    email: 'spektrumproduction0@gmail.com',
    address: 'Wisma Graha Putra, Jl. H. Wasid No. 29, Bandung',
    instagram: '@spektrumproduction.id',
    whatsapp: '6282121009683'
  });

  const servicesRes = useCollection<any>('services');
  const portfolioRes = useCollection<any>('portfolio');
  const productionServicesRes = useCollection<any>('productionServices');
  const clientsRes = useCollection<any>('clients');
  const bannersRes = useCollection<any>('banners');
  const membersRes = useCollection<any>('members');
  const galleryRes = useCollection<any>('gallery');

  const hero = heroRes.data;
  const contact = contactRes.data;
  const gallery = galleryRes.data;

  // Use dynamic video from banners if available, else fallback to hero.videoUrl, else final default
  const DEFAULT_HERO_VIDEO = 'https://assets.mixkit.co/videos/preview/mixkit-audience-raising-their-arms-at-a-music-concert-4475-large.mp4';
  const activeVideoUrl = useMemo(() => {
    const sortedBanners = [...bannersRes.data].sort((a, b) => (a.order || 0) - (b.order || 0));
    const activeBanner = sortedBanners.find(b => (b.active === true || b.active === "true" || b.active === "yes") && b.url);
    if (activeBanner) return activeBanner.url;
    const firstBannerWithUrl = sortedBanners.find(b => b.url && String(b.url).trim() !== '');
    if (firstBannerWithUrl) return firstBannerWithUrl.url;
    if (hero.videoUrl && String(hero.videoUrl).trim() !== '') return hero.videoUrl;
    return DEFAULT_HERO_VIDEO;
  }, [bannersRes.data, hero.videoUrl]);

  const isVideo = useMemo(() => {
    if (!activeVideoUrl) return false;
    const url = activeVideoUrl.toLowerCase();

    // Authoritative: server sets ?mimeType=... on uploads
    const mimeMatch = url.match(/[?&]mimetype=([^&]+)/);
    if (mimeMatch) {
      const mime = decodeURIComponent(mimeMatch[1]);
      if (mime.startsWith('video/')) return true;
      if (mime.startsWith('image/')) return false;
    }

    // Heuristic by extension on the path (ignore query string)
    const pathOnly = url.split('?')[0];
    const videoExtensions = ['.mp4', '.webm', '.ogg', '.mov', '.m4v'];
    if (videoExtensions.some(ext => pathOnly.endsWith(ext))) return true;

    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg', '.avif'];
    if (imageExtensions.some(ext => pathOnly.endsWith(ext))) return false;

    // Known video-hosting fallbacks
    if (url.includes('mixkit.co') || url.includes('assets.mixkit.co')) return true;

    return false;
  }, [activeVideoUrl]);

  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(false);
  const [selectedService, setSelectedService] = useState<any>(null);
  const [selectedProductionService, setSelectedProductionService] = useState<any>(null);
  const [selectedGalleryImg, setSelectedGalleryImg] = useState<any>(null);

  // Sync state with video element
  useEffect(() => {
    if (videoRef.current && isVideo) {
      if (isPlaying) {
        videoRef.current.play().catch(e => console.log("Autoplay blocked or failed", e));
      } else {
        videoRef.current.pause();
      }
    }
  }, [isPlaying, activeVideoUrl, isVideo]);

  useEffect(() => {
    if (videoRef.current && isVideo) {
      videoRef.current.muted = isMuted;
    }
  }, [isMuted, isVideo]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const toggleMute = () => setIsMuted(!isMuted);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const current = videoRef.current.currentTime;
      const total = videoRef.current.duration;
      setProgress((current / total) * 100);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (videoRef.current) {
      const newTime = (parseFloat(e.target.value) / 100) * duration;
      videoRef.current.currentTime = newTime;
      setProgress(parseFloat(e.target.value));
    }
  };

  const services = useMemo(() => {
    return [...servicesRes.data].sort((a: any, b: any) => (a.order || 0) - (b.order || 0));
  }, [servicesRes.data]);

  const portfolio = useMemo(() => {
    return [...portfolioRes.data].sort((a: any, b: any) => (a.order || 0) - (b.order || 0));
  }, [portfolioRes.data]);

  const productionServices = useMemo(() => {
    return [...productionServicesRes.data].sort((a: any, b: any) => (a.order || 0) - (b.order || 0));
  }, [productionServicesRes.data]);

  const clients = useMemo(() => {
    return [...clientsRes.data].sort((a: any, b: any) => (a.order || 0) - (b.order || 0));
  }, [clientsRes.data]);

  const members = useMemo(() => {
    return [...membersRes.data].sort((a: any, b: any) => (a.order || 0) - (b.order || 0));
  }, [membersRes.data]);

  const IconMap: any = {
    box: <Box />,
    users: <Users />,
    sparkles: <Sparkles />,
    award: <Award />,
    target: <Target />,
    layers: <Layers />,
    chevron: <ChevronRight />
  };

  return (
    <Routes>
      <Route path="/admin" element={
        <AdminPanel 
          hero={hero} 
          banners={bannersRes.data}
          services={servicesRes.data} 
          portfolio={portfolioRes.data} 
          productionServices={productionServicesRes.data} 
          clients={clientsRes.data} 
          members={membersRes.data}
          gallery={galleryRes.data}
          contact={contact} 
          isStandalone={true}
        />
      } />
      <Route path="*" element={
        <div className="min-h-screen selection:bg-[#4FB9E6] selection:text-white overflow-x-hidden font-sans">
          <motion.div className="fixed top-0 left-0 right-0 h-1.5 bg-[#4FB9E6] z-[60] origin-left" style={{ scaleX }} />
          <Navbar />
          
          <AnimatePresence>
            {selectedService && (
              <ServiceDetailModal 
                service={selectedService} 
                onClose={() => setSelectedService(null)} 
              />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {selectedProductionService && (
              <ProductionServiceDetailModal 
                service={selectedProductionService} 
                gallery={gallery}
                onClose={() => setSelectedProductionService(null)} 
                onSelectImage={(img) => {
                  setSelectedGalleryImg(img);
                }}
              />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {selectedGalleryImg && (
              <GalleryPreviewModal 
                image={selectedGalleryImg} 
                onClose={() => setSelectedGalleryImg(null)} 
              />
            )}
          </AnimatePresence>

          {/* Floating WhatsApp */}
          <motion.a 
            href={`https://wa.me/${contact.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ scale: 1.1 }}
            className="fixed bottom-8 right-8 z-[100] bg-[#25D366] text-white p-5 rounded-full shadow-2xl shadow-[#25D366]/40 flex items-center justify-center group"
          >
            <Phone size={24} className="group-hover:rotate-12 transition-transform" />
          </motion.a>

      {/* Hero Section - Redesigned with Light Blue Theme */}
      <section 
        className="relative min-h-screen flex items-center bg-[#f0f9ff] overflow-hidden group/hero"
        onMouseEnter={() => setShowControls(true)}
        onMouseLeave={() => setShowControls(false)}
      >
        {/* Modern Video/Image Banner Background with Light Blue Overlay */}
        <div className="absolute inset-0 z-0 scale-110">
          {activeVideoUrl && activeVideoUrl.trim() !== "" ? (
            isVideo ? (
              <video 
                ref={videoRef}
                key={activeVideoUrl}
                autoPlay 
                muted={isMuted}
                loop 
                playsInline 
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                className="w-full h-full object-cover opacity-60 contrast-110 transition-opacity duration-1000"
              >
                <source src={resolveMediaUrl(activeVideoUrl)} type="video/mp4" />
              </video>
            ) : (
              <img
                src={resolveMediaUrl(activeVideoUrl)}
                alt="Banner"
                className="w-full h-full object-cover opacity-60 contrast-110 transition-opacity duration-1000"
                referrerPolicy="no-referrer"
              />
            )
          ) : (
            <div className="w-full h-full bg-slate-200 opacity-20" />
          )}
          {/* Light Blue Gradients to blend and focus */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#f0f9ff] via-[#f0f9ff]/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#f0f9ff] via-transparent to-transparent" />
          
          {/* Video Controls Panel - Only show if it's a video */}
          {isVideo && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: showControls ? 1 : 0, y: showControls ? 0 : 20 }}
              className="absolute bottom-10 left-1/2 -translate-x-1/2 z-50 w-full max-w-2xl px-6"
            >
              <div className="bg-white/80 backdrop-blur-xl border border-white/20 rounded-3xl p-4 shadow-2xl flex flex-col gap-3">
                <div className="flex items-center gap-4">
                  <button 
                    onClick={togglePlay}
                    className="w-10 h-10 rounded-full bg-[#004094] text-white flex items-center justify-center hover:scale-110 transition-transform"
                  >
                    {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1" />}
                  </button>
                  
                  <div className="flex-1 relative h-1.5 group/seek">
                    <input 
                      type="range"
                      min="0"
                      max="100"
                      value={progress}
                      onChange={handleSeek}
                      className="absolute inset-0 w-full opacity-0 z-20 cursor-pointer"
                    />
                    <div className="absolute inset-0 bg-slate-200 rounded-full overflow-hidden">
                      <motion.div 
                        className="h-full bg-[#4FB9E6]" 
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <div 
                      className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-[#4FB9E6] border-2 border-white rounded-full shadow-md z-10 transition-transform group-hover/seek:scale-150"
                      style={{ left: `${progress}%`, marginLeft: '-6px' }}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <button 
                      onClick={toggleMute}
                      className="w-10 h-10 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-slate-200 transition-colors"
                    >
                      {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                    </button>
                    <span className="text-[10px] font-black font-mono text-slate-400 w-24">
                      {Math.floor((progress/100 * duration) / 60)}:{String(Math.floor((progress/100 * duration) % 60)).padStart(2, '0')} / {Math.floor(duration / 60)}:{String(Math.floor(duration % 60)).padStart(2, '0')}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Floating Geometric Elements (Tourex Style) */}
        <div className="absolute top-0 right-0 w-full lg:w-[45%] h-full z-0 overflow-hidden pointer-events-none">
           <div className="absolute top-1/4 right-1/4 w-[600px] h-[600px] bg-[#4FB9E6]/20 blur-[150px] rounded-full" />
           <div className="absolute -bottom-20 -right-20 w-[400px] h-[400px] bg-[#004094]/10 blur-[100px] rounded-full" />
        </div>
        
        <div className="container mx-auto px-6 pt-32 pb-20 relative z-10">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            {/* Left Side: Content */}
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="lg:col-span-7"
            >
              <div className="inline-flex items-center gap-3 px-4 py-2 bg-[#004094]/10 text-[#004094] rounded-xl text-sm font-black uppercase tracking-widest mb-8 border border-[#004094]/10 backdrop-blur-md">
                <Sparkles size={16} /> {hero.badge}
              </div>
              <h1 className="text-6xl md:text-8xl font-black text-slate-900 leading-[1.1] mb-10 tracking-tighter">
                {hero.titlePart1} <br />
                <span className="text-[#4FB9E6]">{hero.titlePart2}</span>
              </h1>
              
              <p className="text-slate-500 text-lg mb-10 max-w-lg font-medium leading-relaxed">
                {hero.description}
              </p>

              <div className="mt-12 flex gap-12 text-slate-400">
                 {hero.stats?.map((stat: any, idx: number) => (
                   <div key={idx} className={`text-center ${idx > 0 ? 'border-l border-slate-200 pl-12' : ''}`}>
                      <div className="text-3xl font-black text-slate-900">{stat.value}</div>
                      <div className="text-xs font-bold uppercase tracking-widest">{stat.label}</div>
                   </div>
                 ))}
              </div>
            </motion.div>

            {/* Right Side: Visuals */}
            <div className="lg:col-span-5 relative hidden lg:block">
              <motion.div 
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.2 }}
                className="relative z-10"
              >
                <div className="rounded-[3rem] overflow-hidden shadow-2xl border-[12px] border-white group bg-slate-100">
                  <img
                    src={heroCrowdImage}
                    alt="Event Crowd"
                    className="w-full h-[600px] object-cover transition-transform duration-1000 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent" />
                </div>
                
                {/* Floating Info Card */}
              <motion.div
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="absolute bottom-12 -left-[125px] z-20 bg-white p-6 rounded-[2rem] shadow-2xl max-w-[280px] border border-slate-100"
              >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-[#4FB9E6] rounded-full flex items-center justify-center text-white">
                      <Zap size={24} />
                    </div>
                    <div>
                        <h4 className="font-black text-slate-900 text-sm">Professional Team</h4>
                        <div className="flex gap-1">
                          {[1,2,3,4,5].map(i => <Sparkles key={i} size={10} className="text-[#FFDD00]" />)}
                        </div>
                    </div>
                  </div>
                  <p className="text-slate-500 text-xs leading-relaxed font-medium">
                    "Transforming your concepts into world-class event experiences with detail and precision."
                  </p>
                </motion.div>
              </motion.div>

              {/* Decorative Large Background Text */}
              <div className="absolute -bottom-20 -right-20 text-[12rem] font-black text-white/5 tracking-tighter select-none pointer-events-none uppercase">
                Spectrum
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* Intro - Tourex Style Subtext */}
      <section className="py-32 bg-white">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-5 gap-20 items-center">
            <div className="lg:col-span-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-50 text-slate-400 rounded-lg text-[10px] font-black uppercase tracking-widest mb-6 border border-slate-100">
                <Users size={14} /> Meet Our Team
              </div>
              <h2 className="text-5xl md:text-6xl font-black text-slate-900 leading-[1.1] tracking-tighter mb-8">
                More Than Just <br />
                <span className="text-[#4FB9E6]">Event</span> Planner
              </h2>
            </div>
            <div className="lg:col-span-3">
              <p className="text-slate-500 text-xl leading-[1.8] font-medium border-l-4 border-[#4FB9E6] pl-10">
                Spektrum Production adalah perusahaan manajemen acara yang berbasis di Kota Bandung. Berdiri sejak tahun 2018, kami mengkhususkan diri dalam menciptakan pengalaman tak terlupakan melalui acara yang direncanakan secara detail dan dieksekusi dengan sempurna. Dengan semangat inovasi dan komitmen terhadap keunggulan, kami telah memperoleh reputasi sebagai salah satu penyelenggara acara dengan berbagai klien nasional dan multi-nasional.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      {members.length > 0 && (
        <section id="our-team" className="py-32 bg-[#f8fafc] overflow-hidden">
          <div className="container mx-auto px-6">
            <div className="text-center mb-20">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-[#004094] rounded-lg text-[10px] font-black uppercase tracking-widest mb-4">
                <Users size={14} /> Professionals
              </div>
              <h2 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tighter mb-6">
                OUR <span className="text-[#004094]">TEAM</span>
              </h2>
              <p className="text-slate-500 text-lg max-w-2xl mx-auto font-medium">
                Meet our passionate and dedicated team experts who work tirelessly to bring your event vision to life with perfection.
              </p>
            </div>

           <div className="grid md:grid-cols-3 gap-12">
              {members.map((member: any, idx: number) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="group"
                >
                  <div className="relative aspect-[4/5] rounded-[3rem] overflow-hidden mb-8 shadow-2xl transition-all group-hover:-translate-y-4">
                    {member.image ? (
                      <img
                        src={resolveMediaUrl(member.image)}
                        alt={member.name}
                        className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
                      />
                    ) : (
                      <div className="w-full h-full bg-slate-200 flex items-center justify-center text-slate-400">
                        <Users size={64} />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#004094] via-transparent to-transparent opacity-60" />
                    
                    {/* Decorative tag */}
                    <div className="absolute bottom-10 left-10 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                       <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-4 rounded-2xl">
                          <div className="flex gap-2">
                             {member.instagram && <a href={member.instagram} target="_blank" rel="noreferrer"><Instagram size={14} className="text-white hover:text-[#FFDD00] cursor-pointer" /></a>}
                             {member.twitter && <a href={member.twitter} target="_blank" rel="noreferrer"><Twitter size={14} className="text-white hover:text-[#4FB9E6] cursor-pointer" /></a>}
                             {!member.instagram && !member.twitter && (
                                <>
                                  <Instagram size={14} className="text-white/30 cursor-not-allowed" />
                                  <Twitter size={14} className="text-white/30 cursor-not-allowed" />
                                </>
                             )}
                          </div>
                       </div>
                    </div>
                  </div>
                  <div className="text-center">
                    <h4 className="text-2xl font-black text-slate-900 uppercase tracking-tighter mb-1">{member.name}</h4>
                    <p className="text-[#4FB9E6] text-xs font-black uppercase tracking-widest">{member.role}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Services Section - Redesigned for Tourex-style colorful cards */}
      <section id="layanan" className="py-32 bg-[#f8fafc] relative overflow-hidden">
        {/* Abstract Background Element */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-100/50 blur-[120px] rounded-full translate-x-1/2 -translate-y-1/2" />
        
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-[#004094] rounded-lg text-[10px] font-black uppercase tracking-widest mb-4">
                <Layout size={14} /> Our Expertise
              </div>
              <h2 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tighter">
                Exclusive <span className="text-[#004094]">Event</span> Services
              </h2>
            </div>
            <div className="flex gap-4">
               <button className="w-14 h-14 rounded-2xl border border-slate-200 flex items-center justify-center hover:bg-slate-900 hover:text-white transition-all bg-white shadow-sm">
                  <ChevronLeft size={24} />
               </button>
               <button className="w-14 h-14 rounded-2xl bg-[#4FB9E6] text-white flex items-center justify-center hover:bg-[#004094] transition-all shadow-xl shadow-blue-200">
                  <ChevronRight size={24} />
               </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {services.map((service: any, index: number) => (
              <motion.div 
                key={index}
                whileHover={{ y: -20 }}
                transition={{ duration: 0.5 }}
                onClick={() => setSelectedService(service)}
                className={`${service.color} rounded-[3rem] p-8 text-white relative overflow-hidden group h-[500px] flex flex-col justify-between shadow-2xl cursor-pointer`}
              >
                {/* Background Pattern */}
                <div className="absolute top-0 right-0 p-6 opacity-20 transform translate-x-1/4 -translate-y-1/4">
                   <Zap size={150} />
                </div>
                
                <div className="relative z-10 pt-4">
                  <h3 className="text-3xl font-black uppercase tracking-tighter mb-4 leading-tight">{service.title}</h3>
                  <div className="w-12 h-1 bg-white/30 rounded-full mb-4" />
                  <p className="text-white/80 text-[10px] font-black uppercase tracking-[0.2em]">{service.description || service.desc}</p>
                </div>
                
                <div className="relative z-10">
                  <div className="aspect-[4/3] rounded-[2rem] overflow-hidden mb-8 shadow-2xl ring-4 ring-white/10 group-hover:ring-white/30 transition-all">
                    {(service.image && service.image.trim() !== "") || (service.img && service.img.trim() !== "") ? (
                      <img src={resolveMediaUrl(service.image || service.img)} alt={service.title} className="w-full h-full object-cover grayscale brightness-110 group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700" />
                    ) : (
                      <div className="w-full h-full bg-slate-800" />
                    )}
                  </div>
                  <button className="w-full bg-white text-slate-900 px-6 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all hover:bg-slate-900 hover:text-white transform group-hover:translate-y-0 translate-y-2 opacity-0 group-hover:opacity-100">
                    Book Now
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Partners Section - Tourex style Logo Bar */}
      <section className="py-24 bg-white border-y border-slate-100">
        <div className="container mx-auto px-6 mb-16 text-center">
           <div className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.5em] text-slate-400 mb-4 px-4 py-2 border border-slate-100 rounded-full">
             <Star size={12} fill="currentColor" /> Top Partners
           </div>
           <h3 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter uppercase">Client</h3>
        </div>
        
        <div className="flex gap-16 items-center justify-center flex-wrap grayscale opacity-40 hover:opacity-100 transition-all duration-500">
           {clients.map((client: any, idx: number) => (
             <motion.div
               key={client.id || idx}
               whileHover={{ scale: 1.1, opacity: 1 }}
               className="flex items-center gap-4 px-10 py-5 bg-[#f8fafc] rounded-[2rem] shadow-sm border border-slate-50 transition-all"
             >
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-white ${idx % 2 === 0 ? 'bg-[#004094]' : 'bg-[#4FB9E6]'}`}>
                   {client.logo && client.logo.trim() !== "" ? (
                     <img src={resolveMediaUrl(client.logo)} alt={client.name} className="h-8 w-auto object-contain" referrerPolicy="no-referrer" />
                   ) : (
                     <Layout className="h-8 w-auto text-white/50" />
                   )}
                </div>
                <span className="font-black text-slate-900 uppercase tracking-[0.2em] text-[11px]">{client.name}</span>
             </motion.div>
           ))}
        </div>
      </section>

      {/* Portfolio Grid - Refined for Modern Tourex Style */}
      <section className="py-32 bg-[#004094] text-white overflow-hidden" id="portfolio">
        <div className="container mx-auto px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-24 gap-10">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 text-white rounded-lg text-[10px] font-black uppercase tracking-widest mb-6 border border-white/10">
                <Layout size={14} /> Our Work
              </div>
              <h2 className="text-5xl md:text-7xl font-black tracking-tighter leading-none mb-6">
                Featured <span className="text-[#FFDD00]">Success</span> Stories
              </h2>
              <p className="text-white/60 text-lg font-medium leading-relaxed">
                Explore our journey of transforming visions into reality across across regional and national scales.
              </p>
            </div>
            <div className="flex gap-3 h-fit">
               {['All', 'MICE', 'Activation', 'Special'].map(filter => (
                 <button key={filter} className="px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border border-white/20 hover:bg-white hover:text-[#004094] transition-all">
                   {filter}
                 </button>
               ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {portfolio.map((proj: any, idx: number) => (
              <motion.div
                key={proj.id || idx}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className={`group relative overflow-hidden rounded-[3rem] h-[350px] lg:h-auto border border-white/10 ${proj.span}`}
              >
                {proj.image && proj.image.trim() !== "" ? (
                  <img
                    src={resolveMediaUrl(proj.image)}
                    alt={proj.title}
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 grayscale brightness-75 group-hover:grayscale-0 group-hover:brightness-100"
                  />
                ) : (
                  <div className="w-full h-full bg-[#004094]" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#004094] via-[#004094]/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-10 translate-y-4 group-hover:translate-y-0 transition-all duration-500">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="w-8 h-[2px] bg-[#FFDD00]" />
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#FFDD00]">{proj.category || proj.cat}</span>
                  </div>
                  <h4 className="text-3xl font-black uppercase tracking-tighter mb-4 leading-none">{proj.title}</h4>
                  <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all">
                    Detail Project <ChevronRight size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Us / Detail */}
      <section className="py-24 bg-white relative overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
             <div className="order-2 lg:order-1">
                <div className="flex items-center gap-4 mb-8">
                   <div className="w-12 h-1 bg-spektrum-gold rounded-full" />
                   <span className="text-spektrum-blue font-bold uppercase tracking-widest">Kenapa Memilih Kami?</span>
                </div>
                <h2 className="text-4xl md:text-5xl font-serif font-bold text-spektrum-blue mb-10 leading-tight">
                  Kreativitas & Inovasi Adalah <span className="text-spektrum-gold">Kekuatan</span> Kami
                </h2>
                
                <div className="space-y-8">
                  {[
                    { title: "Fokus Terhadap Detail", desc: "Kami merencanakan dan melaksanakan setiap aspek dengan presisi tinggi.", icon: <CheckCircle2 className="text-spektrum-gold" /> },
                    { title: "Kepuasan Customer", desc: "Memprioritaskan ekspektasi klien di atas segalanya.", icon: <Users className="text-spektrum-gold" /> },
                    { title: "Tim Berpengalaman", desc: "Profesional dengan keahlian bertahun-tahun di setiap proyek.", icon: <Layers className="text-spektrum-gold" /> }
                  ].map((item, idx) => (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.2 }}
                      className="flex gap-6"
                    >
                      <div className="shrink-0 w-12 h-12 bg-spektrum-gold/10 rounded-xl flex items-center justify-center">
                        {item.icon}
                      </div>
                      <div>
                        <h4 className="text-xl font-bold text-spektrum-blue mb-2">{item.title}</h4>
                        <p className="text-gray-500">{item.desc}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
             </div>

             <div className="order-1 lg:order-2">
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  className="rounded-3xl overflow-hidden shadow-2xl relative"
                >
                   {(() => {
                     const customUrl: string = hero?.whyUsImage || '';
                     const hasCustom = customUrl && /^https?:/i.test(customUrl);
                     const isVideoFile = hasCustom && (
                       /\/video\//i.test(customUrl) ||
                       /\.(mp4|webm|mov|ogv|m4v)(\?|$)/i.test(customUrl)
                     );
                    
                     // Kalau custom URL adalah gambar (bukan video), render <img>, bukan <video>.
                     if (hasCustom && !isVideoFile) {
                       return (
                         <img
                           key={customUrl}
                           src={resolveMediaUrl(customUrl)}
                           alt="Why Us"
                           className="w-full h-full object-cover"
                         />
                       );
                     }

                     return (
                       <video
                         key={hasCustom ? customUrl : 'default'}
                         src={hasCustom ? resolveMediaUrl(customUrl) : whyUsVideo}
                         autoPlay
                         muted
                         loop
                         playsInline
                         className="w-full h-full object-cover"
                         poster={whyUsFallbackImage}
                       />
                     );
                   })()}
                   <div className="absolute inset-0 bg-blue-900/20" />
                </motion.div>
             </div>
          </div>
        </div>
      </section>

      {/* Our Services (formerly Merchandise) */}
      <section className="py-24 bg-slate-50" id="our-services">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <span className="text-spektrum-gold font-bold uppercase tracking-widest text-sm mb-4 block">Produksi Kami</span>
            <h2 className="text-4xl md:text-5xl font-serif text-spektrum-blue font-bold mb-6">Our Production Services</h2>
            <p className="text-gray-500 max-w-2xl mx-auto">Kami memproduksi berbagai merchandise dan kebutuhan event berkualitas tinggi untuk mendukung kesuksesan branding dan acara Anda.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8">
            {productionServices.map((item: any, idx: number) => (
              <motion.div
                key={item.id || idx}
                whileHover={{ scale: 1.05, y: -4 }}
                onClick={() => setSelectedProductionService(item)}
                className="bg-white p-6 rounded-2xl shadow-sm text-center border border-slate-100 flex flex-col items-center hover:shadow-lg hover:border-[#4FB9E6]/30 cursor-pointer transition-all group lg:min-h-[160px] justify-center"
              >
                <div className="w-12 h-12 bg-blue-50 text-spektrum-blue rounded-full flex items-center justify-center mb-4 group-hover:bg-[#4FB9E6]/15 group-hover:text-[#4FB9E6] transition-colors">
                  {IconMap[item.icon] || <Box />}
                </div>
                <span className="font-bold text-spektrum-blue text-sm uppercase tracking-wider group-hover:text-[#004094] transition-colors line-clamp-2">{item.name}</span>
                <span className="text-[9px] text-[#4FB9E6] font-black uppercase tracking-widest mt-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">View Gallery &rarr;</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Clients Section (Simplified Logo Grid) */}
      <section className="py-24 bg-white overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-4 gap-12 items-center">
            <div>
               <h3 className="text-3xl font-serif font-bold text-spektrum-blue leading-tight">Dipercaya Oleh Berbagai Instansi</h3>
            </div>
            <div className="lg:col-span-3 flex flex-wrap justify-center gap-12 opacity-40 hover:opacity-100 transition-opacity">
               {['PLN', 'BJB', 'BNI', 'Pertamina', 'PUPR', 'Indosat', 'Persib'].map(client => (
                 <div key={client} className="text-2xl font-black text-gray-400 tracking-tighter grayscale hover:grayscale-0 transition-all cursor-default">{client}</div>
               ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonial/Quote Section */}
      <section className="py-32 relative overflow-hidden text-white">
        <div className="absolute inset-0 bg-spektrum-blue" />
        <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=2670&auto=format&fit=crop')] bg-cover bg-center" />
        <div className="container mx-auto px-6 relative z-10 text-center">
           <motion.div
             initial={{ opacity: 0, y: 30 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
           >
              <h2 className="text-3xl md:text-5xl font-serif italic text-white mb-12 max-w-4xl mx-auto leading-relaxed">
                "All progress is found outside the comfort zone. Before anything great is really achieved, your comfort zone must be disturbed."
              </h2>
              <div className="w-20 h-1 bg-spektrum-gold mx-auto" />
           </motion.div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-24 bg-white" id="kontak">
        <div className="container mx-auto px-6">
          <div className="bg-spektrum-blue rounded-[3rem] p-8 md:p-16 text-white overflow-hidden relative shadow-2xl">
            {/* Background geometric accent */}
            <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-white/5 rounded-full blur-3xl" />
            
            <div className="grid lg:grid-cols-2 gap-16 relative z-10">
              <div>
                <h2 className="text-4xl md:text-5xl font-serif font-bold mb-8">Let's Discuss!</h2>
                <p className="text-blue-100 text-lg mb-12 max-w-md">Kami siap membantu menyukseskan acara Anda. Hubungi kami untuk konsultasi gratis dan penawaran terbaik.</p>
                
                <div className="space-y-6">
                  <div className="flex items-center gap-6">
                    <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
                      <Phone className="text-spektrum-gold" />
                    </div>
                    <div>
                      <div className="text-xs text-blue-300 uppercase font-bold tracking-widest">WhatsApp</div>
                      <div className="text-xl font-bold">{contact.phone}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
                      <Mail className="text-spektrum-gold" />
                    </div>
                    <div>
                      <div className="text-xs text-blue-300 uppercase font-bold tracking-widest">Email</div>
                      <div className="text-xl font-bold italic">{contact.email}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
                      <MapPin className="text-spektrum-gold" />
                    </div>
                    <div>
                      <div className="text-xs text-blue-300 uppercase font-bold tracking-widest">Kantor</div>
                      <div className="text-lg font-medium leading-tight">{contact.address}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white/5 backdrop-blur-md rounded-3xl p-8 border border-white/10 flex flex-col justify-center">
                <form 
                  className="space-y-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    alert("Terima kasih! Pesan Anda telah terkirim. Kami akan segera menghubungi Anda.");
                    (e.target as HTMLFormElement).reset();
                  }}
                >
                   <input type="text" placeholder="Nama Anda" required className="w-full bg-white/10 border border-white/20 rounded-xl px-5 py-4 text-white focus:outline-none focus:border-spektrum-gold transition-colors" />
                   <input type="email" placeholder="Email Anda" required className="w-full bg-white/10 border border-white/20 rounded-xl px-5 py-4 text-white focus:outline-none focus:border-spektrum-gold transition-colors" />
                   <textarea placeholder="Pesan Anda" required rows={4} className="w-full bg-white/10 border border-white/20 rounded-xl px-5 py-4 text-white focus:outline-none focus:border-spektrum-gold transition-colors" />
                   <button type="submit" className="w-full bg-spektrum-gold text-spektrum-blue font-bold py-4 rounded-xl hover:scale-[1.02] active:scale-95 transition-all shadow-xl">Kirim Pesan</button>
                </form>
                <div className="mt-8 flex justify-center gap-6">
                  <a href={`https://instagram.com/${contact.instagram?.replace('@', '') || ''}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-blue-200 hover:text-spektrum-gold transition-colors">
                    <Instagram size={18} /> {contact.instagram}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      {gallery.length > 0 && (
        <section id="gallery" className="py-32 bg-slate-50 overflow-hidden">
          <div className="container mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-white text-[#004094] rounded-lg text-[10px] font-black uppercase tracking-widest mb-4 shadow-sm">
                  <Camera size={14} /> Documentation
                </div>
                <h2 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tighter uppercase leading-none">
                  Event <span className="text-[#004094]">Gallery</span>
                </h2>
                <p className="text-slate-500 text-lg font-medium mt-6">
                  Explore the visual history of our most successful events. Every moment captured represents a story of dedication and creativity.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
              {gallery.map((item: any, idx: number) => (
                <motion.div
                  key={item.id || idx}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => setSelectedGalleryImg(item)}
                  className={`group relative overflow-hidden rounded-[2.5rem] cursor-pointer shadow-xl ${idx % 5 === 0 ? 'md:col-span-2 md:row-span-2' : ''} aspect-square md:aspect-auto ${idx % 5 === 0 ? 'h-[600px]' : 'h-[320px]'}`}
                >
                  <img
                    src={resolveMediaUrl(item.image)}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-8">
                    <p className="text-[#4FB9E6] text-[10px] font-black uppercase tracking-widest mb-2">{item.category || 'Documentation'}</p>
                    <h4 className="text-white text-xl font-black uppercase tracking-tight">{item.title || 'Event Moment'}</h4>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="pt-32 pb-12 bg-white relative overflow-hidden border-t border-slate-100">
        <div className="container mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-12 gap-16 pb-20 border-b border-slate-100">
            <div className="lg:col-span-4">
              <Logo className="h-20 w-auto mb-8" />
              <p className="text-slate-500 font-medium leading-relaxed mb-8 max-w-sm">
                Creating extraordinary moments through precise planning and creative production. Your partner in world-class event experiences.
              </p>
              <div className="flex gap-4">
                {[Instagram, Facebook, Twitter].map((Icon, i) => (
                  <a key={i} href="#" className="w-12 h-12 rounded-xl bg-slate-50 text-slate-400 flex items-center justify-center hover:bg-[#4FB9E6] hover:text-white transition-all shadow-sm">
                    <Icon size={20} />
                  </a>
                ))}
              </div>
            </div>

            <div className="lg:col-span-8 grid md:grid-cols-3 gap-12">
               <div>
                 <h4 className="text-slate-900 font-black uppercase tracking-widest text-xs mb-8">Quick Links</h4>
                 <ul className="space-y-4">
                   {['Layanan', 'Portfolio', 'Our Team', 'Our Services', 'About Us'].map(l => (
                     <li key={l}>
                       <a href={`#${l.toLowerCase().replace(/\s+/g, '-')}`} className="text-slate-500 font-bold text-sm hover:text-[#4FB9E6] transition-colors">{l}</a>
                     </li>
                   ))}
                   <li>
                     <a href="/admin" className="text-slate-400 font-bold text-[10px] uppercase tracking-widest hover:text-[#4FB9E6] transition-colors mt-4 block">Admin Access</a>
                   </li>
                 </ul>
               </div>
               <div>
                 <h4 className="text-slate-900 font-black uppercase tracking-widest text-xs mb-8">Connect Office</h4>
                 <ul className="space-y-6">
                    <li className="flex gap-4">
                       <MapPin className="text-[#4FB9E6] shrink-0" size={18} />
                       <span className="text-slate-500 font-bold text-sm leading-tight">{contact.address}</span>
                    </li>
                    <li>
                       <div className="rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
                          <iframe
                            title="Lokasi Connect Office Spektrum Production"
                            src="https://maps.google.com/maps?q=Jl.+Pajajaran+No.37,+Pasir+Kaliki,+Kec.+Cicendo,+Kota+Bandung,+Jawa+Barat+40171&output=embed"
                            width="100%"
                            height="180"
                            style={{ border: 0 }}
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            allowFullScreen
                          />
                       </div>
                       <a
                         href="https://maps.google.com/maps?q=Jl.+Pajajaran+No.37,+Pasir+Kaliki,+Kec.+Cicendo,+Kota+Bandung,+Jawa+Barat+40171"
                         target="_blank"
                         rel="noreferrer"
                         className="text-[10px] font-black uppercase tracking-widest text-[#4FB9E6] hover:text-[#004094] transition-colors mt-3 inline-block"
                       >
                         Buka di Google Maps
                       </a>
                    </li>
                    <li className="flex gap-4">
                       <Mail className="text-[#4FB9E6] shrink-0" size={18} />
                       <span className="text-slate-500 font-bold text-sm">{contact.email}</span>
                    </li>
                 </ul>
               </div>
               <div>
                 <h4 className="text-slate-900 font-black uppercase tracking-widest text-xs mb-8">Newsletter</h4>
                 <div className="flex gap-2">
                    <input type="text" placeholder="Your email" className="bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm flex-1 outline-none focus:ring-2 ring-[#4FB9E6]" />
                    <button className="bg-slate-900 text-white px-4 py-3 rounded-xl hover:bg-[#4FB9E6] transition-all">
                       <ChevronRight size={18} />
                    </button>
                 </div>
               </div>
            </div>
          </div>

          <div className="pt-12 flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="text-slate-400 text-xs font-bold uppercase tracking-[0.3em]">
              &copy; {new Date().getFullYear()} Spektrum Production. All rights reserved.
            </div>
          </div>
        </div>
      </footer>

          <AdminPanel 
            hero={hero} 
            banners={bannersRes.data}
            services={servicesRes.data} 
            portfolio={portfolioRes.data} 
            productionServices={productionServicesRes.data} 
            clients={clientsRes.data} 
            members={membersRes.data}
            gallery={galleryRes.data}
            contact={contact} 
          />
        </div>
      } />
    </Routes>
  );
}
