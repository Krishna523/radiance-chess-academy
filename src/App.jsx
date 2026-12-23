import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, onSnapshot, query, orderBy, deleteDoc, doc, addDoc, updateDoc, serverTimestamp, getDoc, getDocs } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";
import emailjs from 'https://esm.sh/@emailjs/browser@4';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import { PAGE_META, SITE_URL, FAQS } from './seo.js';
import { COUNTRIES, DEFAULT_COUNTRY, postCountry, postSlug, findPostBySlug } from './postSlug.js';
import { Crown, Menu, X, Award, BookOpenCheck, Users, Trophy, Globe, BarChart3, CheckCircle2, ArrowRight, ArrowLeft, Facebook, Twitter, Instagram, Youtube, MessageCircle, ChevronDown, ChevronLeft, ChevronRight, CalendarDays, Clock, CalendarCheck, ClipboardList, PenLine, RefreshCw, ScanSearch, Lightbulb, GraduationCap, Medal, Swords, Trash2, Edit, Brain, Target } from 'lucide-react';



// --- IMPORTANT: CONFIGURATION ---
const firebaseConfig = {
  apiKey: "AIzaSyCENrpQULXNNnSlrQqQZLpeebLmiodmoUQ",
  authDomain: "radiance-chess-academy.firebaseapp.com",
  projectId: "radiance-chess-academy",
  storageBucket: "radiance-chess-academy.appspot.com",
  messagingSenderId: "1031021894893",
  appId: "1:1031021894893:web:0c92b0ce59cdd1906980e4"
};

// EmailJS Configuration
const EMAILJS_SERVICE_ID = "service_iooou0l";
const EMAILJS_TRIAL_TEMPLATE_ID = "template_vrkd0db";
const EMAILJS_PUBLIC_KEY = "NWt6wW2tYX6CFDqYx";

// Cloudinary Configuration
const CLOUDINARY_CLOUD_NAME = "dknf3a0pt";
const CLOUDINARY_UPLOAD_PRESET = "kjmp2cvx";

// WhatsApp Configuration
const WHATSAPP_PHONE_NUMBER = "17325682619";
const CALENDLY_URL = "https://calendly.com/radiancechessacademy-online/30min";
const WHATSAPP_PREDEFINED_MESSAGE = "Hello! I would like to book a free trial.";

// --- Initialize Firebase ---
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// --- Utility Functions ---
const pathFor = (page, data) => {
    if (page === 'blog-detail' && data) return `/blog/${postSlug(data)}`;
    return PAGE_META[page]?.path || '/';
};

// Update <title>, description, canonical and social tags when the page changes.
const applyMeta = ({ title, description, path, noindex = false }) => {
    const url = `${SITE_URL}${path}`;
    const set = (selector, attr, value) => {
        const el = document.head.querySelector(selector);
        if (el && value != null) el.setAttribute(attr, value);
    };
    document.title = title;
    set('meta[name="description"]', 'content', description);
    set('link[rel="canonical"]', 'href', url);
    set('meta[name="robots"]', 'content', noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');
    set('meta[property="og:title"]', 'content', title);
    set('meta[property="og:description"]', 'content', description);
    set('meta[property="og:url"]', 'content', url);
    set('meta[name="twitter:title"]', 'content', title);
    set('meta[name="twitter:description"]', 'content', description);
};

// A real <a href> (so search engines and "open in new tab" work) that navigates in-app on a normal click.
const AppLink = ({ to, data, anchor = '', navigate, onNavigate, className, children, ...rest }) => (
    <a
        href={`${pathFor(to, data)}${anchor}`}
        className={className}
        onClick={(e) => {
            if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            navigate(to, data, anchor);
            if (onNavigate) onNavigate();
        }}
        {...rest}
    >
        {children}
    </a>
);


// --- Reusable Components ---

const AnimatedSection = ({ children, className = '' }) => {
    const ref = useRef(null);
    const [inView, setInView] = useState(false);

    useEffect(() => {
        let observer;

        const currentRef = ref.current;

        if (currentRef) {
            observer = new IntersectionObserver(
                ([entry]) => {
                    if (entry.isIntersecting) {
                        setInView(true);
                        if (observer && currentRef) {
                            observer.unobserve(currentRef);
                        }
                    }
                },
                {
                    threshold: 0.1,
                }
            );
            observer.observe(currentRef);
        }

        return () => {
            if (currentRef && observer) {
                observer.unobserve(currentRef);
            }
        };
    }, []);


    return (
        <div
            ref={ref}
            className={`${className} transition-all duration-700 ease-out transform ${
                inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
        >
            {children}
        </div>
    );
};

const NAV_LINKS = [
    { name: 'Services', to: 'services' },
    { name: 'Blog', to: 'blog' },
    { name: 'FAQ', to: 'faq' },
    { name: 'Coach Hiring', to: 'hiring' },
    { name: 'Contact', to: 'contact' },
];

const Header = ({ navigate }) => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 10);
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const closeMenu = () => setIsMobileMenuOpen(false);

    return (
        <header className={`sticky top-0 z-40 border-b border-gray-700 transition-all duration-300 ${scrolled ? 'bg-gray-900/95 backdrop-blur-xl shadow-lg' : 'bg-gray-900/70 backdrop-blur-lg'}`}>
            <div className={`container mx-auto px-4 sm:px-6 flex justify-between items-center gap-3 transition-all duration-300 ${scrolled ? 'py-2' : 'py-3 sm:py-4'}`}>
                <AppLink to="home" navigate={navigate} onNavigate={closeMenu} className="min-w-0 text-base sm:text-2xl font-bold text-amber-400 flex items-center hover:text-amber-300 transition-colors duration-200">
                    <img src="/icon.png" alt="Radiance Chess Academy Logo" width="48" height="48" className={`mr-2 sm:mr-3 rounded-full object-cover flex-shrink-0 transition-all duration-300 ${scrolled ? 'h-8 w-8 sm:h-10 sm:w-10' : 'h-10 w-10 sm:h-12 sm:w-12'}`} />
                    <span className="truncate">Radiance Chess Academy</span>
                </AppLink>
                <nav aria-label="Main" className="hidden lg:flex items-center space-x-6">
                    {NAV_LINKS.map(link => (
                        <AppLink key={link.name} to={link.to} anchor={link.anchor} navigate={navigate} className="text-base font-medium text-gray-300 hover:text-amber-400 transition-all duration-200 hover:underline underline-offset-4">
                            {link.name}
                        </AppLink>
                    ))}
                </nav>
                <div className="flex items-center flex-shrink-0">
                    <AppLink to="book-free-trial" navigate={navigate} className="hidden sm:inline-block cta-button bg-amber-500 hover:bg-amber-400 text-gray-900 font-bold py-2 px-4 sm:py-3 sm:px-6 rounded-lg text-sm sm:text-base transition-all duration-200 hover:shadow-lg hover:shadow-amber-500/50">
                        Book FREE Trial
                    </AppLink>
                    <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'} aria-expanded={isMobileMenuOpen} className="lg:hidden ml-2 p-2 text-gray-400 hover:text-white relative h-10 w-10 flex items-center justify-center transition-colors">
                         <Menu className={`absolute transition-all duration-300 ${isMobileMenuOpen ? 'opacity-0 rotate-90' : 'opacity-100 rotate-0'}`} />
                         <X className={`absolute transition-all duration-300 ${isMobileMenuOpen ? 'opacity-100 rotate-0' : 'opacity-0 -rotate-90'}`} />
                    </button>
                </div>
            </div>
            {/* Animated Mobile Menu */}
            <div className={`
                lg:hidden bg-gray-800 border-t border-gray-700
                overflow-hidden transition-all duration-500 ease-in-out
                ${isMobileMenuOpen ? 'max-h-[28rem] opacity-100' : 'max-h-0 opacity-0'}
            `}>
                <nav aria-label="Mobile" className="py-2">
                    {NAV_LINKS.map(link => (
                        <AppLink key={link.name} to={link.to} anchor={link.anchor} navigate={navigate} onNavigate={closeMenu} className="block py-3 px-6 text-base text-gray-300 hover:bg-gray-700 hover:text-amber-400 transition">
                            {link.name}
                        </AppLink>
                    ))}
                    <AppLink to="book-free-trial" navigate={navigate} onNavigate={closeMenu} className="block py-3 px-6 text-amber-400 font-bold hover:bg-gray-700 transition">
                        Book FREE Trial
                    </AppLink>
                </nav>
            </div>
        </header>
    );
};

const FOOTER_LINKS = [
    { name: 'Book a Free Trial', to: 'book-free-trial' },
    { name: 'Classes & Services', to: 'services' },
    { name: 'Smart Kids Blog', to: 'blog' },
    { name: 'FAQ', to: 'faq' },
    { name: 'Coach Hiring', to: 'hiring' },
    { name: 'Contact Us', to: 'contact' },
    { name: 'Terms & Policies', to: 'terms' },
];

const Footer = ({ navigate }) => (
    <footer className="bg-gray-900 text-white border-t border-gray-700 mt-auto">
        <div className="container mx-auto px-4 sm:px-6 py-8">
            <div className="md:flex md:justify-between md:items-start gap-8 text-center md:text-left">
                <div className="mb-6 md:mb-0">
                    <AppLink to="home" navigate={navigate} className="text-xl font-bold text-amber-400 inline-flex items-center justify-center md:justify-start hover:text-amber-300 transition-colors duration-200">
                        <img src="/icon.png" alt="Radiance Chess Academy Logo" width="36" height="36" loading="lazy" className="mr-3 h-8 w-8 sm:h-9 sm:w-9 rounded-full object-cover" />
                        Radiance Chess Academy
                    </AppLink>
                    <p className="text-gray-400 mt-2">Nurturing the next generation of chess champions.</p>
                    <div className="flex justify-center md:justify-start space-x-6 mt-4">
                        <a href="https://www.facebook.com/share/1BYErEka53/" target="_blank" rel="noopener noreferrer" aria-label="Radiance Chess Academy on Facebook" className="text-gray-400 hover:text-amber-400 transition-colors duration-200 hover:scale-110 transform"><Facebook /></a>
                        <a href="https://www.instagram.com/radiancechessacademy?igsh=MXBjYTJyam9iemI0Zw==" target="_blank" rel="noopener noreferrer" aria-label="Radiance Chess Academy on Instagram" className="text-gray-400 hover:text-amber-400 transition-colors duration-200 hover:scale-110 transform"><Instagram /></a>
                    </div>
                </div>
                <nav aria-label="Quick links">
                    <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-300 mb-3">Quick Links</h2>
                    <ul className="grid grid-cols-2 gap-x-8 gap-y-2 text-gray-400">
                        {FOOTER_LINKS.map(link => (
                            <li key={link.to}>
                                <AppLink to={link.to} navigate={navigate} className="hover:text-amber-400 transition-colors duration-200">{link.name}</AppLink>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
            <div className="mt-8 border-t border-gray-700 pt-6 text-center text-gray-500 text-sm">
                <p>&copy; {new Date().getFullYear()} Radiance Chess Academy. All Rights Reserved.</p>
            </div>
        </div>
    </footer>
);

const WhatsAppButton = () => {
    return (
        <a href={`https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encodeURIComponent(WHATSAPP_PREDEFINED_MESSAGE)}`} target="_blank" rel="noopener noreferrer" className="fixed bottom-6 right-6 z-50 group flex items-center">
            <span className="absolute right-20 bg-gray-900 text-white text-sm px-3 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap">
                Contact Us
            </span>
            <div className="bg-green-500 hover:bg-green-600 text-white p-4 rounded-full shadow-lg transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:rotate-45">
                <img
                    src="/icons8-whatsapp.svg"
                    alt="WhatsApp Icon"
                    className="w-8 h-8"
                />
            </div>
        </a>
    );
};

const Spinner = ({ color = 'text-white' }) => (
    <svg className={`animate-spin h-5 w-5 ${color}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

const ImageSlideshow = () => {
    const slides = [
        { url: '/images/slide1.jpg', caption: 'District Level Tournament Winner' },
        { url: '/images/slide2.jpg', caption: 'State Level Tournament Winner' },
        { url: '/images/slide3.jpg', caption: 'District Level Tournament Winner' },
        { url: '/images/slide4.jpg', caption: 'State Level Tournament Winner' },
        { url: '/images/slide5.jpg', caption: 'State Level Tournament Winner' },
         { url: '/images/slide6.jpg', caption: 'District Level Tournament Winner' },
    ];

    const [currentIndex, setCurrentIndex] = useState(0);

    const prevSlide = () => setCurrentIndex(currentIndex === 0 ? slides.length - 1 : currentIndex - 1);
    const nextSlide = () => setCurrentIndex(currentIndex === slides.length - 1 ? 0 : currentIndex + 1);

    useEffect(() => {
        const timer = setTimeout(nextSlide, 5000);
        return () => clearTimeout(timer);
    }, [currentIndex]);

    const getSlideStyle = (index) => {
        const totalSlides = slides.length;
        let offset = index - currentIndex;

        if (offset < -Math.floor(totalSlides / 2)) offset += totalSlides;
        if (offset > Math.floor(totalSlides / 2)) offset -= totalSlides;

        const isVisible = Math.abs(offset) <= 1;

        return {
            transform: `translateX(${offset * 50}%) scale(${offset === 0 ? 1 : 0.8})`,
            filter: `blur(${offset === 0 ? 0 : '4px'}) brightness(${offset === 0 ? 1 : 0.5})`,
            zIndex: totalSlides - Math.abs(offset),
            opacity: isVisible ? 1 : 0,
            transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
        };
    };

    return (
        <div className="h-[300px] sm:h-[500px] w-full relative flex items-center justify-center overflow-hidden rounded-2xl">
            {/* Blurred Background */}
            <div className="absolute inset-0 rounded-2xl" style={{backgroundImage: `url(${slides[currentIndex].url})`, backgroundSize: 'cover', backgroundPosition: 'center', filter: 'blur(12px)', transition: 'filter 0.6s ease-in-out'}}></div>
            
            {/* Dark Overlay */}
            <div className="absolute inset-0 bg-black/40 rounded-2xl"></div>

            <div className="relative w-full h-full sm:h-3/4 z-10">
                {slides.map((slide, index) => (
                    <div
                        key={index}
                        className="absolute top-0 left-0 w-full h-full rounded-2xl shadow-2xl"
                        style={getSlideStyle(index)}
                    >
                        <img
                            src={slide.url}
                            alt={slide.caption}
                            className="w-full h-full object-contain"
                            onError={(e) => { e.target.onerror = null; e.target.src="https://placehold.co/600x400/1f2937/a855f7?text=Image+Error"; }}
                        />
                    </div>
                ))}
            </div>
            <div className="absolute bottom-4 sm:bottom-16 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-md text-white px-4 py-2 rounded-full z-20 text-sm sm:text-base font-medium transition-all duration-300">
                {slides[currentIndex].caption}
            </div>
            <button onClick={prevSlide} className="absolute top-1/2 -translate-y-1/2 left-2 sm:left-5 text-2xl rounded-full p-2 bg-black/40 hover:bg-black/70 text-white cursor-pointer z-30 transition-all duration-300 hover:scale-110">
                <ChevronLeft size={30} />
            </button>
            <button onClick={nextSlide} className="absolute top-1/2 -translate-y-1/2 right-2 sm:right-5 text-2xl rounded-full p-2 bg-black/40 hover:bg-black/70 text-white cursor-pointer z-30 transition-all duration-300 hover:scale-110">
                <ChevronRight size={30} />
            </button>
        </div>
    );
};

// --- Page Components ---

// --- MODIFIED COMPONENT: Blog Detail Page (Uses Slug) ---
const BlogDetailPage = ({ slug, navigate }) => {
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        const fetchPost = async () => {
            if (!slug) {
                setError(true);
                setLoading(false);
                return;
            }
            try {
                const q = query(collection(db, "posts"));
                const querySnapshot = await getDocs(q);
                
                const foundPost = findPostBySlug(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })), slug);

                if (foundPost) {
                    setPost(foundPost);
                    // An older link may have the wrong country: show the correct one in the address bar.
                    const path = pathFor('blog-detail', foundPost);
                    if (postSlug(foundPost) !== slug) window.history.replaceState({}, '', path);
                    applyMeta({
                        title: `${foundPost.title || 'Smart Kid of the Month'} | Radiance Chess Academy`,
                        description: (foundPost.summary || PAGE_META.blog.description).slice(0, 160),
                        path,
                    });
                } else {
                    setError(true);
                }
            } catch (err) {
                console.error("Error fetching post:", err);
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        fetchPost();
    }, [slug]);

    if (loading) return <div className="min-h-screen flex items-center justify-center pt-20"><Spinner /></div>;
    if (error || !post) return (
        <div className="min-h-screen flex flex-col items-center justify-center pt-20 text-white">
            <h2 className="text-2xl mb-4">Post not found</h2>
            <button onClick={() => navigate('home')} className="text-amber-400 hover:underline">Return to Home</button>
        </div>
    );

    return (
        <main className="py-20 md:py-32">
            <div className="container mx-auto px-4 sm:px-6 py-12 md:py-20 max-w-4xl bg-gray-900/80 backdrop-blur-md rounded-2xl border border-gray-700">
                <AppLink to="blog" navigate={navigate} className="inline-flex items-center text-amber-400 hover:text-amber-300 mb-8 transition-colors duration-200 hover:-translate-x-1 transform">
                    <ArrowLeft className="mr-2 h-5 w-5" /> All Smart Kids Stories
                </AppLink>
                <div className="prose prose-invert prose-lg max-w-none">
                    <h1 className="text-3xl md:text-5xl font-bold text-white mb-6">{post.title || 'Untitled Post'}</h1>
                    <p className="text-xl text-gray-300 mb-10">{post.summary || 'No summary available.'}</p>
                    <div className="mt-12 flex flex-col md:flex-row items-start gap-8 bg-gray-800/80 p-6 rounded-lg border border-gray-700">
                        <img src={post.studentImageUrl || 'https://placehold.co/600x400/1f2937/a855f7?text=Image'} alt={`Photo of ${post.studentName || 'Student'}`} className="w-full md:w-1/3 rounded-lg object-cover" onError={(e) => { e.target.onerror = null; e.target.src="https://placehold.co/600x400/1f2937/a855f7?text=Image+Error"; }}/>
                        <div className="w-full md:w-2/3">
                            <h2 className="text-2xl font-bold text-white mb-4">{post.studentName || 'Anonymous Student'}</h2>
                            <p className="text-gray-300 mb-6">{post.studentBio || 'No biography provided.'}</p>
                             <div className="mt-6">
                                <h3 className="text-amber-400 font-semibold text-lg">Parent's Feedback:</h3>
                                <p className="italic text-gray-200">"{post.parentFeedback || 'No feedback provided.'}"</p>
                            </div>
                            <div className="mt-6">
                                <h3 className="text-amber-400 font-semibold text-lg">Coach feedback on {post.studentName || 'the student'}:</h3>
                                <p className="italic text-gray-200">"{post.coachFeedback || 'No feedback provided.'}"</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
};

const HomePage = ({ view, navigate }) => {
    const [blogPosts, setBlogPosts] = useState([]);

    useEffect(() => {
        const postsRef = collection(db, "posts");
        const q = query(postsRef, orderBy("createdAt", "desc"));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setBlogPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        }, (error) => console.error("Error fetching blog posts:", error));
        return () => unsubscribe();
    }, []);

    const PostCard = ({ post }) => (
        <AppLink to="blog-detail" data={post} navigate={navigate} className='bg-gray-800/80 rounded-lg overflow-hidden border border-gray-700 hover:border-amber-500 flex flex-col group cursor-pointer shadow-sm hover:shadow-2xl hover:shadow-amber-500/20 transition-all duration-300 h-full transform hover:-translate-y-1'>
            <div className="overflow-hidden flex items-center justify-center h-48 relative bg-gray-700" style={{backgroundImage: `url(${post?.studentImageUrl || 'https://placehold.co/600x400/1f2937/a855f7?text=Image'})`, backgroundSize: 'cover', backgroundPosition: 'center'}}>
                <div className="absolute inset-0" style={{backgroundImage: `url(${post?.studentImageUrl || 'https://placehold.co/600x400/1f2937/a855f7?text=Image'})`, backgroundSize: 'cover', backgroundPosition: 'center', filter: 'blur(8px)', zIndex: 0}}></div>
                <img src={post?.studentImageUrl || 'https://placehold.co/600x400/1f2937/a855f7?text=Image'} alt={`Photo of ${post?.studentName || 'Student'}`} className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500 relative z-10" onError={(e) => { e.target.onerror = null; e.target.src="https://placehold.co/600x400/1f2937/a855f7?text=Image+Error"; }}/>
            </div>
            <div className="p-6 flex flex-col flex-grow">
                {/* Ensure title uses Smart Kid of the Month if it was autosaved or manual */}
                <h3 className="text-xl font-bold text-white group-hover:text-amber-400 transition-colors duration-300">{post?.title || 'Smart Kid of the Month'}</h3>
                <p className="mt-2 text-gray-400 text-sm flex-grow line-clamp-3">{post?.summary || 'No summary available.'}</p>
                <span className="mt-4 text-amber-400 font-semibold inline-flex items-center group-hover:text-amber-300 transition-colors duration-300">Read More <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" /></span>
            </div>
        </AppLink>
    );

    if (view === 'allPosts') {
        return (
            <div className="py-20 md:py-32">
                 <div className="container mx-auto px-4 sm:px-6 py-12 md:py-20 bg-gray-900/80 backdrop-blur-md rounded-2xl border border-gray-700">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-12">
                        <h1 className="text-3xl md:text-4xl font-bold text-white">Smart Kids of the Month</h1>
                        <AppLink to="home" navigate={navigate} className="inline-flex items-center text-amber-400 hover:text-amber-300 transition-colors duration-200 hover:-translate-x-1 transform">
                            <ArrowLeft className="mr-2 h-5 w-5" /> Back to Home
                        </AppLink>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {blogPosts.length > 0 ? blogPosts.map((post) => (
                            <PostCard key={post.id} post={post} />
                        )) : <p className="text-gray-400 col-span-full text-center">No posts yet.</p>}
                    </div>
                </div>
            </div>
        )
    }

    return (
        <main>
            {/* Hero Section */}
            <section className="py-20 md:py-32">
                 <div className="container mx-auto px-4 sm:px-6 text-center bg-gray-900/50 backdrop-blur-sm rounded-2xl py-16 sm:py-24 border border-gray-700 opacity-0 animate-fade-in-down">
                    <h1 className="text-4xl md:text-6xl font-extrabold text-white leading-tight">
                        Unlock Your Child's <span className="text-amber-400 hover:text-amber-300 transition-colors duration-300">Genius</span> with Chess
                    </h1>
                    <p className="mt-6 text-lg md:text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
                        Join our fun & interactive online classes for kids aged 5-15. Our FIDE-rated coaches are here to guide your child from their first move to checkmate.
                    </p>
                    <div className="mt-10">
                        <AppLink to="book-free-trial" navigate={navigate} className="cta-button bg-amber-500 hover:bg-amber-400 text-gray-900 font-bold py-4 px-8 sm:px-10 rounded-lg text-lg transition-all duration-200 inline-block hover:shadow-lg hover:shadow-amber-500/50 hover:-translate-y-1">
                            Enroll for a FREE Trial Class
                        </AppLink>
                    </div>
                </div>
            </section>

            {/* Why Choose Chess? Section */}
            <AnimatedSection>
                <section className="py-20">
                      <div className="container mx-auto px-4 sm:px-6 max-w-6xl bg-gray-900/70 backdrop-blur-md rounded-2xl p-6 sm:p-8 md:p-12 border border-gray-700">
                        <div className="md:flex md:items-center md:gap-12">
                            <div className="md:w-1/2 mb-8 md:mb-0">
                                <img
                                    src="/why.png"
                                    loading="lazy"
                                    alt="Child thinking over a chessboard"
                                    className="rounded-lg shadow-lg w-full h-auto object-cover"
                                    onError={(e) => { e.target.onerror = null; e.target.src="https://placehold.co/600x400/1f2937/a855f7?text=Image+Error"; }}
                                />
                            </div>
                            <div className="md:w-1/2 text-center md:text-left">
                                 <div className="flex items-center justify-center md:justify-start text-amber-400 mb-4">
                                     <Brain className="h-8 w-8 mr-3"/>
                                     <h2 className="text-3xl md:text-4xl font-bold text-white">Why Choose Chess?</h2>
                                 </div>
                                <p className="text-lg text-gray-300">
                                    Chess: Fuel for Young Minds! From playful strategies to serious thinking, chess is the perfect mix of fun and learning. It's not just a game — it's a brain workout that helps kids develop focus, confidence, and resilience from an early age.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            </AnimatedSection>

            {/* Why Choose Radiance Section */}
            <AnimatedSection>
                <section id="features" className="py-20">
                    <div className="container mx-auto px-4 sm:px-6 bg-gray-900/70 backdrop-blur-md rounded-2xl p-6 sm:p-8 md:p-12 border border-gray-700">
                        <div className="text-center mb-16">
                            <h2 className="text-3xl md:text-4xl font-bold text-white">Why Choose Radiance Chess Academy?</h2>
                            <p className="mt-4 text-gray-400 max-w-2xl mx-auto text-lg leading-relaxed">We provide a world-class learning environment to nurture the champion in your child.</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                             <div className="bg-gray-800/80 p-8 rounded-lg border border-gray-700 hover:border-amber-500 hover:bg-gray-800 transition-all duration-300 transform hover:-translate-y-2 hover:shadow-xl hover:shadow-amber-500/20"><div className="flex items-center justify-center bg-amber-500/10 h-16 w-16 rounded-full mb-6 group-hover:bg-amber-500/20 transition-all duration-300"><Award className="text-amber-400 h-8 w-8"/></div><h3 className="text-xl font-bold text-white mb-3">FIDE Rated Coaches</h3><p className="text-gray-400">Learn from experienced and certified international chess masters and trainers.</p></div>
                            <div className="bg-gray-800/80 p-8 rounded-lg border border-gray-700 hover:border-amber-500 hover:bg-gray-800 transition-all duration-300 transform hover:-translate-y-2 hover:shadow-xl hover:shadow-amber-500/20"><div className="flex items-center justify-center bg-amber-500/10 h-16 w-16 rounded-full mb-6 group-hover:bg-amber-500/20 transition-all duration-300"><BookOpenCheck className="text-amber-400 h-8 w-8"/></div><h3 className="text-xl font-bold text-white mb-3">Structured Curriculum</h3><p className="text-gray-400">A comprehensive syllabus designed by experts for all levels, from beginner to advanced.</p></div>
                            <div className="bg-gray-800/80 p-8 rounded-lg border border-gray-700 hover:border-amber-500 hover:bg-gray-800 transition-all duration-300 transform hover:-translate-y-2 hover:shadow-xl hover:shadow-amber-500/20"><div className="flex items-center justify-center bg-amber-500/10 h-16 w-16 rounded-full mb-6 group-hover:bg-amber-500/20 transition-all duration-300"><Users className="text-amber-400 h-8 w-8"/></div><h3 className="text-xl font-bold text-white mb-3">Small Group Classes</h3><p className="text-gray-400">Personalized attention guaranteed with a maximum of 5 students per batch.</p></div>
                             <div className="bg-gray-800/80 p-8 rounded-lg border border-gray-700 hover:border-amber-500 hover:bg-gray-800 transition-all duration-300 transform hover:-translate-y-2 hover:shadow-xl hover:shadow-amber-500/20"><div className="flex items-center justify-center bg-amber-500/10 h-16 w-16 rounded-full mb-6 group-hover:bg-amber-500/20 transition-all duration-300"><Trophy className="text-amber-400 h-8 w-8"/></div><h3 className="text-xl font-bold text-white mb-3">Regular Tournaments</h3><p className="text-gray-400">Opportunities to compete in weekly internal and major external chess tournaments.</p></div>
                             <div className="bg-gray-800/80 p-8 rounded-lg border border-gray-700 hover:border-amber-500 hover:bg-gray-800 transition-all duration-300 transform hover:-translate-y-2 hover:shadow-xl hover:shadow-amber-500/20"><div className="flex items-center justify-center bg-amber-500/10 h-16 w-16 rounded-full mb-6 group-hover:bg-amber-500/20 transition-all duration-300"><Globe className="text-amber-400 h-8 w-8"/></div><h3 className="text-xl font-bold text-white mb-3">Global Community</h3><p className="text-gray-400">Join a vibrant community of chess lovers from over 30 countries worldwide.</p></div>
                            <div className="bg-gray-800/80 p-8 rounded-lg border border-gray-700 hover:border-amber-500 hover:bg-gray-800 transition-all duration-300 transform hover:-translate-y-2 hover:shadow-xl hover:shadow-amber-500/20"><div className="flex items-center justify-center bg-amber-500/10 h-16 w-16 rounded-full mb-6 group-hover:bg-amber-500/20 transition-all duration-300"><BarChart3 className="text-amber-400 h-8 w-8"/></div><h3 className="text-xl font-bold text-white mb-3">Performance Tracking</h3><p className="text-gray-400">Regular progress reports and feedback sessions to monitor your child's growth.</p></div>
                        </div>
                    </div>
                </section>
            </AnimatedSection>

            {/* Our Purpose Section */}
            <AnimatedSection>
                <section className="py-20">
                      <div className="container mx-auto px-4 sm:px-6 max-w-6xl bg-gray-900/70 backdrop-blur-md rounded-2xl p-6 sm:p-8 md:p-12 border border-gray-700">
                          <div className="md:flex md:items-center md:gap-12 flex-row-reverse"> {/* Reversed column order */}
                            <div className="md:w-1/2 mb-8 md:mb-0">
                                <img
                                    src="/our_purpose.png"
                                    loading="lazy"
                                    alt="Diverse group of kids playing chess"
                                    className="rounded-lg shadow-lg w-full h-auto object-cover"
                                     onError={(e) => { e.target.onerror = null; e.target.src="https://placehold.co/600x400/1f2937/a855f7?text=Image+Error"; }}
                                />
                            </div>
                            <div className="md:w-1/2 text-center md:text-left">
                                <div className="flex items-center justify-center md:justify-start text-amber-400 mb-4">
                                     <Target className="h-8 w-8 mr-3"/>
                                     <h2 className="text-3xl md:text-4xl font-bold text-white">Our Purpose</h2>
                                </div>
                                <p className="text-lg text-gray-300">
                                    At Radiance Chess Academy, we nurture more than just chess skills — we cultivate confident, curious, and resilient young minds. Our philosophy embraces the <span className="font-semibold">whole-child approach</span>, blending strategy and sportsmanship with creativity, character, and connection. Every session is crafted to spark joy, build friendships, and strengthen focus — empowering your child not just to play the game, but to shine in life. Whether it's their first pawn move or their path to competitive play, we're here to guide, uplift, and inspire every step of the way.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            </AnimatedSection>

            {/* Trial Form Section */}
            <AnimatedSection>
                <TrialForm />
            </AnimatedSection>

            {/* Smart Kids of the Month Section (Previously Stars of the Month) */}
            <AnimatedSection>
                <section id="blog" className="py-20">
                      <div className="container mx-auto px-4 sm:px-6 bg-gray-900/70 backdrop-blur-md rounded-2xl p-6 sm:p-8 md:p-12 border border-gray-700">
                        <div className="text-center mb-16">
                            {/* UPDATED HEADING */}
                            <h2 className="text-3xl md:text-4xl font-bold text-white">Smart Kids of the Month</h2>
                            <p className="mt-4 text-gray-400 max-w-2xl mx-auto text-lg leading-relaxed">Celebrating the hard work and success of our talented students.</p>
                        </div>

                        {blogPosts.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                                {blogPosts.slice(0, 3).map((post, index) => (
                                    <div key={post.id}>
                                        <PostCard post={post} />
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-center text-gray-400">Loading posts...</p>
                        )}

                        {blogPosts.length > 3 && (
                            <div className="text-center mt-12">
                                <AppLink to="blog" navigate={navigate} className="cta-button bg-gray-700 hover:bg-gray-600 text-amber-400 font-bold py-3 px-8 rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-amber-500/30 hover:text-amber-300 inline-flex items-center">
                                    View All Posts <ArrowRight className="ml-2 h-4 w-4" />
                                </AppLink>
                            </div>
                        )}
                    </div>
                </section>
            </AnimatedSection>

              {/* Achievements Section */}
                <AnimatedSection>
                <section id="achievements" className="py-20">
                    <div className="container mx-auto px-4 sm:px-6 bg-gray-900/70 backdrop-blur-md rounded-2xl p-6 sm:p-8 md:p-12 border border-gray-700">
                        <div className="text-center mb-8">
                            <h2 className="text-3xl md:text-4xl font-bold text-white">Our Achievers</h2>
                            <p className="mt-4 text-gray-400 max-w-2xl mx-auto text-lg leading-relaxed">Celebrating the victories and milestones of our students.</p>
                        </div>
                        <ImageSlideshow />
                    </div>
                </section>
            </AnimatedSection>

            {/* Parent Testimonials Section */}
            <AnimatedSection>
                <section className="py-20">
                    <div className="container mx-auto px-4 sm:px-6 bg-gray-900/70 backdrop-blur-md rounded-2xl p-6 sm:p-8 md:p-12 border border-gray-700">
                        <div className="text-center mb-16">
                            <h2 className="text-3xl md:text-4xl font-bold text-white">What Parents Are Saying</h2>
                            <p className="mt-4 text-gray-400 max-w-2xl mx-auto text-lg leading-relaxed">Hear from the parents of our Smart Kids of the Month</p>
                        </div>

                        {blogPosts.length > 3 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {blogPosts.slice(3, 6).map((post, index) => {
                                    // Summarize feedback - take first 120 characters or first sentence
                                    const summarizeFeedback = (feedback) => {
                                        if (!feedback) return 'No feedback provided.';
                                        const sentences = feedback.split('.');
                                        const summary = sentences[0] + '.';
                                        return summary.length > 150 ? summary.substring(0, 150) + '...' : summary;
                                    };

                                    return (
                                        <div key={post.id} className="bg-gray-800/80 rounded-lg border border-gray-700 hover:border-amber-500 hover:bg-gray-800 overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-amber-500/20 hover:-translate-y-1">
                                            {/* Student Image */}
                                            <div className="relative h-64 overflow-hidden bg-gray-700">
                                                <div className="absolute inset-0" style={{backgroundImage: `url(${post?.studentImageUrl || 'https://placehold.co/600x400/1f2937/a855f7?text=Image'})`, backgroundSize: 'cover', backgroundPosition: 'center', filter: 'blur(4px)'}}></div>
                                                <img src={post?.studentImageUrl || 'https://placehold.co/600x400/1f2937/a855f7?text=Image'} alt={`Photo of ${post?.studentName || 'Student'}`} className="w-full h-full object-contain relative z-10" onError={(e) => { e.target.onerror = null; e.target.src="https://placehold.co/600x400/1f2937/a855f7?text=Image+Error"; }}/>
                                            </div>

                                            {/* Student Name */}
                                            <div className="p-6">
                                                <h3 className="text-xl font-bold text-amber-400 mb-2">{post?.studentName || 'Anonymous Student'}</h3>
                                                
                                                {/* 5-Star Rating */}
                                                <div className="flex items-center mb-4">
                                                    {[...Array(5)].map((_, i) => (
                                                        <svg key={i} className="w-5 h-5 text-amber-400 fill-current" viewBox="0 0 20 20">
                                                            <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                                                        </svg>
                                                    ))}
                                                </div>

                                                {/* Summarized Parent Feedback */}
                                                <p className="text-gray-200 italic leading-relaxed text-sm">"{summarizeFeedback(post?.parentFeedback)}"</p>
                                                
                                                {/* Learn More Button */}
                                                <AppLink to="blog-detail" data={post} navigate={navigate} className="mt-4 inline-flex items-center text-amber-400 hover:text-amber-300 transition-colors duration-200 font-semibold text-sm">
                                                    View Full Story <ArrowRight className="ml-2 h-4 w-4" />
                                                </AppLink>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <p className="text-center text-gray-400">No testimonials yet.</p>
                        )}
                    </div>
                </section>
            </AnimatedSection>

            {/* Final CTA Section */}
            <FinalCTA />

            {/* FAQ Section */}
            <AnimatedSection>
                <section id="faq" className="py-20">
                    <div className="container mx-auto px-4 sm:px-6 max-w-4xl bg-gray-900/70 backdrop-blur-md rounded-2xl p-6 sm:p-8 md:p-12 border border-gray-700">
                             <div className="text-center mb-16"><h2 className="text-3xl md:text-4xl font-bold text-white">Frequently Asked Questions</h2></div>
                             <FaqList />
                             <p className="text-center mt-8"><AppLink to="faq" navigate={navigate} className="text-amber-400 hover:text-amber-300 font-semibold underline underline-offset-4">See all FAQs</AppLink></p>
                    </div>
                </section>
            </AnimatedSection>

        </main>
    )
};

// --- Calendly booking step (shown after the trial form is submitted) ---
let calendlyScriptPromise = null;
const loadCalendly = () => {
    if (window.Calendly) return Promise.resolve(window.Calendly);
    if (!calendlyScriptPromise) {
        calendlyScriptPromise = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://assets.calendly.com/assets/external/widget.js';
            script.async = true;
            script.onload = () => (window.Calendly ? resolve(window.Calendly) : reject(new Error('Calendly not available')));
            script.onerror = () => {
                calendlyScriptPromise = null;
                reject(new Error('Calendly script failed to load'));
            };
            document.body.appendChild(script);
        });
    }
    return calendlyScriptPromise;
};

// Hide Calendly's event-details header so the calendar is the first thing parents see.
const CALENDLY_EMBED_URL = `${CALENDLY_URL}?hide_event_type_details=1&hide_landing_page_details=1&hide_gdpr_banner=1`;

const getBookingPrefill = (form) => {
    const data = new FormData(form);
    return {
        name: String(data.get('parentName') || '').trim(),
        email: String(data.get('parentEmail') || '').trim(),
        customAnswers: {
            a1: [
                `Child's Name: ${data.get('childName') || ''}`,
                `Child's Age: ${data.get('childAge') || ''}`,
                `Chess Experience: ${data.get('chessExperience') || ''}`,
                `WhatsApp: ${data.get('parentPhone') || ''}`,
            ].join('\n'),
        },
    };
};

// Plain link used if the Calendly script is blocked (e.g. by an ad blocker).
const calendlyFallbackUrl = (prefill) => {
    const params = new URLSearchParams({ name: prefill.name, email: prefill.email, a1: prefill.customAnswers.a1 });
    return `${CALENDLY_URL}?${params.toString()}`;
};

const CalendlyStep = ({ prefill, isPopup = false }) => {
    const containerRef = useRef(null);
    const [height, setHeight] = useState(isPopup ? 640 : 720);
    const [loadFailed, setLoadFailed] = useState(false);

    useEffect(() => {
        let cancelled = false;
        loadCalendly()
            .then((Calendly) => {
                if (cancelled || !containerRef.current) return;
                containerRef.current.innerHTML = '';
                Calendly.initInlineWidget({ url: CALENDLY_EMBED_URL, parentElement: containerRef.current, prefill, resize: true });
            })
            .catch((err) => {
                console.error(err);
                if (!cancelled) setLoadFailed(true);
            });
        return () => { cancelled = true; };
    }, [prefill]);

    // Grow the embed to fit Calendly's content so there is no scrolling inside the box.
    useEffect(() => {
        const onMessage = (e) => {
            if (e.origin !== 'https://calendly.com' || typeof e.data?.event !== 'string') return;
            if (e.data.event === 'calendly.page_height') {
                const h = parseInt(e.data.payload?.height, 10);
                // Calendly reports tiny heights while loading; ignore those so the box doesn't collapse.
                if (h >= 300) setHeight(h);
            } else if (e.data.event === 'calendly.event_scheduled' && typeof window.fbq === 'function') {
                window.fbq('track', 'Schedule');
            }
        };
        window.addEventListener('message', onMessage);
        return () => window.removeEventListener('message', onMessage);
    }, []);

    return (
        <div>
            <div className="flex items-center justify-center text-green-400 mb-1">
                <CheckCircle2 className="h-5 w-5 mr-2 flex-shrink-0" />
                <span className="font-semibold">Details received!</span>
            </div>
            <p className="text-center text-gray-300 mb-4 text-sm sm:text-base">Last step: pick a convenient time for your FREE trial class.</p>
            {loadFailed ? (
                <div className="text-center py-8">
                    <a href={calendlyFallbackUrl(prefill)} target="_blank" rel="noopener noreferrer" className="inline-block cta-button bg-amber-500 hover:bg-amber-400 text-gray-900 font-bold py-3 px-8 rounded-lg text-lg transition-all duration-200">
                        Choose Your Time Slot
                    </a>
                </div>
            ) : (
                <div ref={containerRef} className="w-full rounded-lg overflow-hidden bg-white transition-[height] duration-300" style={{ minWidth: 280, height }} />
            )}
        </div>
    );
};

// --- Trial form ---
const TRIAL_BENEFITS = [
    '1-on-1 interaction with a senior coach',
    'Experience our unique teaching method',
    "Understand your child's strengths & weaknesses",
];

const trialInputClass = 'w-full bg-gray-700 border border-gray-600 rounded-md py-3 px-4 text-base text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all duration-200';

// WhatsApp number with a searchable country picker (flags). Defaults to the US.
// Submits the formatted number as "parentPhone" (e.g. "+1 (732) 568-2619") so the
// EmailJS template keeps working unchanged.
const PREFERRED_COUNTRIES = ['us', 'ca', 'in', 'gb', 'au', 'ae', 'sg'];

const PhoneField = () => {
    const wrapperRef = useRef(null);
    const [value, setValue] = useState('');
    const [formatted, setFormatted] = useState('');
    const [dialCode, setDialCode] = useState('1');

    // Only the country code typed is not a valid number: block submit with a clear message.
    useEffect(() => {
        const input = wrapperRef.current?.querySelector('input');
        if (!input) return;
        const nationalDigits = value.slice(dialCode.length);
        input.setCustomValidity(nationalDigits.length >= 6 ? '' : 'Please enter your WhatsApp number');
    }, [value, dialCode]);

    return (
        <div ref={wrapperRef}>
            <PhoneInput
                country="us"
                preferredCountries={PREFERRED_COUNTRIES}
                enableSearch
                disableSearchIcon
                searchPlaceholder="Search country or code"
                searchNotFound="No country found"
                placeholder="WhatsApp Number"
                value={value}
                onChange={(val, country, _e, formattedValue) => {
                    setValue(val);
                    setFormatted(formattedValue);
                    if (country?.dialCode) setDialCode(country.dialCode);
                }}
                inputProps={{ required: true, 'aria-label': 'WhatsApp Number', autoComplete: 'tel' }}
                containerClass="rca-phone"
            />
            <input type="hidden" name="parentPhone" value={formatted} />
        </div>
    );
};

const TrialFields = ({ isLoading, submitLabel, compact = false }) => (
    <div className={compact ? 'space-y-3 sm:space-y-4' : 'space-y-4 sm:space-y-5'}>
        <input name="parentName" type="text" placeholder="Parent's Name" aria-label="Parent's Name" autoComplete="name" required className={trialInputClass} />
        <input name="parentEmail" type="email" placeholder="Parent's Email" aria-label="Parent's Email" autoComplete="email" required className={trialInputClass} />
        <PhoneField />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <input name="childName" type="text" placeholder="Child's Name" aria-label="Child's Name" autoComplete="off" required className={trialInputClass} />
            <input name="childAge" type="number" inputMode="numeric" placeholder="Child's Age (5-15)" aria-label="Child's Age" required min="5" max="15" className={trialInputClass} />
        </div>
        <select name="chessExperience" aria-label="Chess Experience Level" required defaultValue="" className={trialInputClass}>
            <option value="" disabled>Chess Experience Level</option>
            <option value="Beginner">Beginner (New to chess)</option>
            <option value="Intermediate">Intermediate (Knows the rules)</option>
            <option value="Advanced">Advanced (Plays tournaments)</option>
        </select>
        <button type="submit" disabled={isLoading} className="w-full cta-button bg-amber-500 hover:bg-amber-400 text-gray-900 font-bold py-3 sm:py-4 px-6 rounded-lg text-lg flex items-center justify-center transition-all duration-200 hover:shadow-lg hover:shadow-amber-500/50 disabled:opacity-50 disabled:cursor-not-allowed">
            {isLoading ? <Spinner color="text-gray-900" /> : submitLabel}
        </button>
        <p className="text-center text-xs text-gray-400">Next you'll pick a time slot. No payment needed.</p>
    </div>
);

// variant: 'section' (home page block), 'page' (/book-free-trial), 'popup' (timed popup)
const TrialForm = ({ variant = 'section', onBookingStep = () => {} }) => {
    const isPopup = variant === 'popup';
    const isPage = variant === 'page';
    const formRef = useRef();
    const sectionRef = useRef();
    const [isLoading, setIsLoading] = useState(false);
    const [prefill, setPrefill] = useState(null);

    // Bring the calendar into view once it replaces the form.
    useEffect(() => {
        if (prefill && !isPopup && sectionRef.current) {
            sectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }, [prefill, isPopup]);

    const handleSubmit = (e) => {
        e.preventDefault();
        setIsLoading(true);

        // Capture the details before the form is reset so Calendly can be pre-filled.
        const bookingPrefill = getBookingPrefill(formRef.current);
        const showBooking = () => {
            setPrefill(bookingPrefill);
            onBookingStep();
        };

        emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TRIAL_TEMPLATE_ID, formRef.current, EMAILJS_PUBLIC_KEY)
            .then(() => {
                if (typeof window.fbq === 'function') window.fbq('track', 'Lead');
                showBooking();
            }, (error) => {
                // Still let the parent book a slot; their details travel with the Calendly booking.
                console.error('Trial form email failed:', error);
                showBooking();
            })
            .finally(() => {
                setIsLoading(false);
            });
    };

    if (isPopup) {
        if (prefill) return <CalendlyStep prefill={prefill} isPopup />;
        return (
            <form ref={formRef} onSubmit={handleSubmit}>
                <TrialFields isLoading={isLoading} submitLabel="Book My FREE Class" compact />
            </form>
        );
    }

    const Heading = isPage ? 'h1' : 'h2';

    return (
        <section id={isPage ? undefined : 'enroll'} ref={sectionRef} className={isPage ? 'py-8 md:py-16' : 'py-12 md:py-20'}>
            <div className="container mx-auto px-4 sm:px-6">
                <div className="bg-gray-900/70 backdrop-blur-md rounded-2xl p-5 sm:p-8 md:p-12 border-2 border-amber-500 shadow-lg shadow-amber-500/10">
                    {prefill ? (
                        <div className="max-w-5xl mx-auto">
                            <Heading className="text-2xl md:text-3xl font-bold text-white text-center mb-4">Pick a Time for Your FREE Trial Class</Heading>
                            <CalendlyStep prefill={prefill} />
                        </div>
                    ) : (
                        <div className="lg:flex lg:items-center lg:gap-12">
                            <div className="lg:w-1/2 text-center lg:text-left">
                                <Heading className="text-3xl md:text-4xl font-bold text-white">
                                    {isPage ? 'Book a FREE Chess Trial Class' : 'Start Your Chess Journey Today!'}
                                </Heading>
                                <p className="mt-4 text-gray-300 text-base sm:text-lg leading-relaxed">Book a <span className="font-bold text-amber-400">FREE, no-obligation</span> trial class and get a detailed performance assessment for your child.</p>
                                <ul className="mt-6 sm:mt-8 space-y-3 sm:space-y-4 text-gray-300 inline-block text-left">
                                    {TRIAL_BENEFITS.map((benefit) => (
                                        <li key={benefit} className="flex items-center hover:text-white transition-colors duration-200">
                                            <CheckCircle2 className="h-6 w-6 text-green-400 mr-3 flex-shrink-0" /><span>{benefit}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="lg:w-1/2 mt-8 lg:mt-0">
                                <div className="bg-gray-800/80 p-5 sm:p-8 rounded-lg border border-gray-700">
                                    {isPage
                                        ? <h2 className="text-xl sm:text-2xl font-bold text-center text-white mb-5 sm:mb-6">Fill in the Details to Enroll</h2>
                                        : <h3 className="text-xl sm:text-2xl font-bold text-center text-white mb-5 sm:mb-6">Fill in the Details to Enroll</h3>}
                                    <form ref={formRef} onSubmit={handleSubmit}>
                                        <TrialFields isLoading={isLoading} submitLabel="Submit & Book My FREE Class" />
                                    </form>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

const FaqList = () => (
    <div className="space-y-4">
        {FAQS.map(({ q, a }) => (
            <details key={q} className="bg-gray-800/80 p-5 sm:p-6 rounded-lg group border border-gray-700 hover:border-amber-500 hover:bg-gray-800 transition-all duration-300 cursor-pointer">
                <summary className="flex justify-between items-center gap-4 font-semibold text-white cursor-pointer hover:text-amber-400 transition-colors duration-200">
                    {q}<ChevronDown className="h-6 w-6 flex-shrink-0 transition-transform duration-300 group-open:rotate-180 text-gray-400 group-hover:text-amber-400" />
                </summary>
                <p className="text-gray-400 mt-4">{a}</p>
            </details>
        ))}
    </div>
);

const BookTrialPage = ({ navigate }) => (
    <main>
        <TrialForm variant="page" />
        <section className="pb-12 md:pb-20">
            <div className="container mx-auto px-4 sm:px-6 max-w-5xl bg-gray-900/70 backdrop-blur-md rounded-2xl p-6 sm:p-8 md:p-12 border border-gray-700">
                <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-8">How the Free Trial Works</h2>
                <ol className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                        ['Fill in the form', "Tell us a little about your child and their chess experience."],
                        ['Pick a time slot', 'Choose a time that suits you from our live calendar.'],
                        ['Meet your coach', 'Join a 30-minute 1-on-1 online session and get a performance assessment.'],
                    ].map(([title, text], i) => (
                        <li key={title} className="bg-gray-800/80 p-6 rounded-lg border border-gray-700 text-center">
                            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-500 text-xl font-bold text-gray-900">{i + 1}</div>
                            <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
                            <p className="text-gray-400">{text}</p>
                        </li>
                    ))}
                </ol>
                <p className="text-center text-gray-400 mt-8">
                    Have questions? Read our <AppLink to="faq" navigate={navigate} className="text-amber-400 hover:text-amber-300 underline underline-offset-4">FAQ</AppLink> or <AppLink to="contact" navigate={navigate} className="text-amber-400 hover:text-amber-300 underline underline-offset-4">contact us</AppLink>.
                </p>
            </div>
        </section>
    </main>
);

// --- Services page (/services) ---
// Edit these lists to change what the page shows.
const PROGRAM_STRUCTURE = [
    { icon: CalendarDays, title: 'Two Live Classes Every Week', text: 'Interactive online classes on Zoom, led by experienced coaches.' },
    { icon: Clock, title: '45 Minutes Per Class', text: 'Long enough to learn something new, short enough to stay focused.' },
    { icon: CalendarCheck, title: '8–10 Classes a Month', text: 'Regular, steady practice that keeps progress moving.' },
    { icon: Users, title: '3–5 Kids Per Class', text: 'Small groups of the same level and age, so every child gets attention.' },
];

const OTHER_SERVICES = [
    { icon: ClipboardList, title: 'Monthly Progress Reports', text: "A clear picture of your child's growth, strengths and next steps." },
    { icon: Trophy, title: 'Tournament Guidance', text: 'Help preparing for and playing in over-the-board tournaments.' },
    { icon: PenLine, title: 'Assignments & Corrections', text: 'Regular homework with detailed feedback from the coach.' },
    { icon: RefreshCw, title: 'Makeup Classes', text: 'Missed a class? We help your child catch up.' },
    { icon: MessageCircle, title: 'Parent–Coach Communication', text: 'Talk to your child\'s coach directly and get quick answers.' },
    { icon: ScanSearch, title: 'Personal Game Analysis', text: "Your child's own games reviewed to find what to work on." },
    { icon: Lightbulb, title: 'Quiz Competitions', text: 'Fun chess quizzes that sharpen memory and pattern recognition.' },
];

const LEVELS = [
    { name: 'Absolute Beginner', text: 'How the pieces move, the rules and good habits at the board.' },
    { name: 'Mid Beginner', text: 'Basic checkmates, winning pieces safely and playing full games.' },
    { name: 'Advanced Beginner', text: 'First tactics such as forks and pins, and opening principles.' },
    { name: 'Intermediate', text: 'Combining tactics, essential endgames and making simple plans.' },
    { name: 'Advanced Intermediate 1', text: 'Positional ideas, pawn structures and building an opening repertoire.' },
    { name: 'Advanced Intermediate 2', text: 'Deeper calculation, complex endgames and preparing for tournaments.' },
    { name: 'Junior Master', text: 'Advanced strategy, in-depth game analysis and rated events.' },
    { name: 'Master', text: 'Our highest training level, with personal opening preparation and regular tournament play.' },
];

const SectionIntro = ({ eyebrow, title, text }) => (
    <div className="text-center mb-10 md:mb-14">
        <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-amber-400">{eyebrow}</p>
        <h2 className="mt-3 text-3xl md:text-4xl font-bold text-white">{title}</h2>
        {text && <p className="mt-4 text-gray-400 max-w-2xl mx-auto text-base sm:text-lg leading-relaxed">{text}</p>}
    </div>
);

// Card with an icon, title and short text (used on the services page).
const IconCard = ({ item, className, centered = false }) => {
    const Icon = item.icon;
    return (
        <div className={`${className} ${centered ? 'text-center' : ''}`}>
            {centered
                ? <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-500/10"><Icon className="h-7 w-7 text-amber-400" /></div>
                : <Icon className="h-8 w-8 text-amber-400 mb-4" />}
            <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
            <p className="text-gray-400 text-sm sm:text-base">{item.text}</p>
        </div>
    );
};

const ServicesPage = ({ navigate }) => {
    const whatsappUrl = (message) => `https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encodeURIComponent(message)}`;
    const card = 'bg-gray-800/80 p-6 rounded-xl border border-gray-700 hover:border-amber-500 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-amber-500/10';
    const panel = 'container mx-auto px-4 sm:px-6 bg-gray-900/75 backdrop-blur-md rounded-2xl p-6 sm:p-8 md:p-12 border border-gray-700';

    return (
        <main>
            {/* Hero */}
            <section className="py-8 md:py-16">
                <div className="container mx-auto px-4 sm:px-6">
                    <div className="bg-gray-900/75 backdrop-blur-md rounded-2xl border border-gray-700 overflow-hidden lg:flex lg:items-stretch">
                        <div className="p-6 sm:p-10 lg:p-14 lg:w-1/2 flex flex-col justify-center text-center lg:text-left">
                            <p className="inline-flex items-center justify-center lg:justify-start text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-amber-400">
                                <GraduationCap className="h-5 w-5 mr-2" /> Our Chess Program
                            </p>
                            <h1 className="mt-4 text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight">
                                Online Chess Classes <span className="text-amber-400">for Growing Minds</span>
                            </h1>
                            <p className="mt-5 text-base sm:text-lg text-gray-300 leading-relaxed">
                                Live, level-based chess classes for kids aged 5 to 15 that build focus, confidence and clear thinking, all from home.
                            </p>
                            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                                <AppLink to="book-free-trial" navigate={navigate} className="cta-button inline-flex items-center justify-center bg-amber-500 hover:bg-amber-400 text-gray-900 font-bold py-3 px-6 rounded-lg transition-all duration-200 hover:shadow-lg hover:shadow-amber-500/50">
                                    Book a FREE Trial <ArrowRight className="ml-2 h-5 w-5" />
                                </AppLink>
                                <a href={whatsappUrl('Hello! I would like to know more about your chess classes.')} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center border border-gray-600 hover:border-green-500 text-white font-bold py-3 px-6 rounded-lg transition-colors duration-200">
                                    <img src="/icons8-whatsapp.svg" alt="" className="mr-2 h-5 w-5" /> Ask on WhatsApp
                                </a>
                            </div>
                            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 justify-center lg:justify-start text-sm text-gray-300">
                                {['Ages 5 to 15', 'Live online classes', 'Level-based groups'].map((item) => (
                                    <li key={item} className="flex items-center"><CheckCircle2 className="h-4 w-4 mr-1.5 text-green-400" />{item}</li>
                                ))}
                            </ul>
                        </div>
                        <div className="lg:w-1/2 min-h-[240px] sm:min-h-[320px]">
                            <img src="/why.png" alt="Child thinking about a chess move" className="w-full h-full object-cover" />
                        </div>
                    </div>
                </div>
            </section>

            {/* Program structure */}
            <AnimatedSection>
                <section className="py-8 md:py-12">
                    <div className={panel}>
                        <SectionIntro eyebrow="Program at a glance" title="Our Program Structure" text="A clear, steady learning routine your child can count on." />
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
                            {PROGRAM_STRUCTURE.map((item) => (
                                <IconCard key={item.title} item={item} className={card} centered />
                            ))}
                        </div>
                    </div>
                </section>
            </AnimatedSection>

            {/* Practice sessions */}
            <AnimatedSection>
                <section className="py-8 md:py-12">
                    <div className="container mx-auto px-4 sm:px-6">
                        <div className="rounded-2xl border-2 border-amber-500 bg-gray-900/80 backdrop-blur-md p-6 sm:p-8 md:p-12 md:flex md:items-center md:gap-10 shadow-lg shadow-amber-500/10">
                            <div className="md:w-2/3 text-center md:text-left">
                                <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-amber-400">More practice, faster progress</p>
                                <h2 className="mt-3 text-3xl md:text-4xl font-bold text-white">Weekend Practice Sessions</h2>
                                <p className="mt-4 text-gray-300 text-base sm:text-lg leading-relaxed">
                                    Two extra practice sessions every week, on <span className="font-semibold text-white">Saturday and Sunday</span>, at your child's level, to lock in what they learned and build confidence over the board.
                                </p>
                            </div>
                            <div className="md:w-1/3 mt-8 md:mt-0 grid grid-cols-2 gap-4">
                                {['Saturday', 'Sunday'].map((day) => (
                                    <div key={day} className="rounded-xl bg-amber-500 text-gray-900 p-5 text-center">
                                        <Swords className="mx-auto h-7 w-7 mb-2" />
                                        <p className="font-extrabold text-lg">{day}</p>
                                        <p className="text-sm font-medium">Practice</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>
            </AnimatedSection>

            {/* Other services */}
            <AnimatedSection>
                <section className="py-8 md:py-12">
                    <div className={panel}>
                        <SectionIntro eyebrow="Support at every step" title="What Else Is Included" text="Everything around the classes that helps your child keep improving." />
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
                            {OTHER_SERVICES.map((item) => (
                                <IconCard key={item.title} item={item} className={card} />
                            ))}
                        </div>
                    </div>
                </section>
            </AnimatedSection>

            {/* Levels */}
            <AnimatedSection>
                <section id="levels" className="py-8 md:py-12">
                    <div className={panel}>
                        <SectionIntro eyebrow="A level for every child" title="Our 8-Level Learning Path" text="Every level includes two live group classes a week (8–10 classes a month). The free trial tells us where your child should start." />
                        <ol className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-6">
                            {LEVELS.map(({ name, text }, i) => (
                                <li key={name} className={`${card} flex gap-4`}>
                                    <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-amber-500 text-lg font-extrabold text-gray-900">{String(i + 1).padStart(2, '0')}</span>
                                    <div>
                                        <h3 className="text-lg font-bold text-white">{name}</h3>
                                        <p className="mt-1 text-gray-400 text-sm sm:text-base">{text}</p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                        <div className="mt-10 rounded-xl bg-gray-800/80 border border-gray-700 p-6 sm:p-8 text-center md:flex md:items-center md:justify-between md:text-left gap-6">
                            <div>
                                <h3 className="text-xl font-bold text-white">Want the fee for your child's level?</h3>
                                <p className="mt-2 text-gray-400">Message us for current plan details and a level recommendation.</p>
                            </div>
                            <a href={whatsappUrl("Hello! I'd like the fee details for your chess classes.")} target="_blank" rel="noopener noreferrer" className="mt-5 md:mt-0 inline-flex flex-shrink-0 items-center justify-center bg-[#25D366] hover:bg-[#128C7E] text-white font-bold py-3 px-6 rounded-lg transition-colors duration-200">
                                <img src="/icons8-whatsapp.svg" alt="" className="mr-2 h-5 w-5" /> Request Plan Details
                            </a>
                        </div>
                    </div>
                </section>
            </AnimatedSection>

            {/* Certificates */}
            <AnimatedSection>
                <section className="py-8 md:py-12 pb-12 md:pb-20">
                    <div className={`${panel} text-center`}>
                        <Medal className="mx-auto h-14 w-14 text-amber-400" />
                        <p className="mt-4 text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-amber-400">Celebrate every milestone</p>
                        <h2 className="mt-3 text-3xl md:text-4xl font-bold text-white">Certificates of Completion</h2>
                        <p className="mt-4 text-gray-400 max-w-2xl mx-auto text-base sm:text-lg">Every student receives a certificate when they complete a level, to recognise their hard work and progress.</p>
                        <AppLink to="book-free-trial" navigate={navigate} className="mt-8 inline-flex items-center cta-button bg-amber-500 hover:bg-amber-400 text-gray-900 font-bold py-3 px-8 rounded-lg text-lg transition-all duration-200 hover:shadow-lg hover:shadow-amber-500/50">
                            Start with a FREE Trial <ArrowRight className="ml-2 h-5 w-5" />
                        </AppLink>
                    </div>
                </section>
            </AnimatedSection>
        </main>
    );
};

const FaqPage = ({ navigate }) => (
    <main className="py-12 md:py-20">
        <section>
            <div className="container mx-auto px-4 sm:px-6 max-w-4xl bg-gray-900/70 backdrop-blur-md rounded-2xl p-6 sm:p-8 md:p-12 border border-gray-700">
                <div className="text-center mb-10 md:mb-12">
                    <h1 className="text-3xl md:text-4xl font-bold text-white">Frequently Asked Questions</h1>
                    <p className="mt-4 text-gray-400">Everything parents usually ask about our online chess classes.</p>
                </div>
                <FaqList />
                <div className="text-center mt-10">
                    <AppLink to="book-free-trial" navigate={navigate} className="inline-block cta-button bg-amber-500 hover:bg-amber-400 text-gray-900 font-bold py-3 px-8 rounded-lg text-lg transition-all duration-200 hover:shadow-lg hover:shadow-amber-500/50">
                        Book a FREE Trial Class
                    </AppLink>
                </div>
            </div>
        </section>
    </main>
);

const HiringPage = () => {
    const formRef = useRef();
    const [status, setStatus] = useState({ message: '', type: '' });
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setStatus({ message: '', type: '' });

        try {
            const applicationData = {
                firstName: formRef.current.firstName.value.trim(),
                lastName: formRef.current.lastName.value.trim(),
                phone: formRef.current.phone.value.trim(),
                email: formRef.current.email.value.trim(),
                fideProfile: formRef.current.fideProfile.value.trim() || 'Not provided',
                address: formRef.current.address.value.trim(),
                city: formRef.current.city.value.trim(),
                state: formRef.current.state.value.trim(),
                country: formRef.current.country.value.trim(),
                coachProfile: formRef.current.coachProfile.value.trim()
            };

            const resumeFile = formRef.current.resume.files[0];
            if (!resumeFile) {
                throw new Error('Please select a resume.');
            }
            if (resumeFile.size > 10 * 1024 * 1024) {
                throw new Error('Resume must be 10 MB or smaller.');
            }

            const cloudinaryFormData = new FormData();
            cloudinaryFormData.append('file', resumeFile);
            cloudinaryFormData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

            const uploadResponse = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/auto/upload`, {
                method: 'POST',
                body: cloudinaryFormData
            });
            const uploadResult = await uploadResponse.json();
            if (!uploadResponse.ok) {
                throw new Error(uploadResult.error?.message || 'Resume upload failed.');
            }
            applicationData.resumeUrl = uploadResult.secure_url;
            applicationData.resumeFileName = resumeFile.name;

            // Sent to our own /api route (Vercel serverless function), which holds the
            // Zoho ZeptoMail secret token and does the actual send. Never call ZeptoMail
            // directly from the browser -- that would expose the secret token to anyone
            // viewing the page source.
            const response = await fetch('/api/hiring-application', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(applicationData)
            });

            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(result.error || `Request failed with status ${response.status}`);
            }

            setStatus({ message: 'Thank you! Your application has been sent.', type: 'success' });
            formRef.current.reset();

        } catch (error) {
            console.error('Detailed Error:', error);
            setStatus({ message: `Oops! Something went wrong. Error: ${error.message || 'Unknown Error'}.`, type: 'error' });
        } finally {
            setIsLoading(false);
        }
    };

    const statusColor = status.type === 'success' ? 'text-green-400' : 'text-red-400';

    return (
        <main className="py-20">
            <section id="hiring">
                <div className="container mx-auto px-4 sm:px-6 max-w-4xl">
                             <div className="bg-gray-900/70 backdrop-blur-md rounded-2xl p-6 sm:p-8 md:p-12 border border-gray-700">
                                 <div className="text-center mb-12">
                                     <h1 className="text-3xl md:text-4xl font-bold text-white">Join Our Team of Coaches</h1>
                                     <p className="mt-4 text-gray-400 max-w-2xl mx-auto">
                                          Our vision is to ignite passion for kids in the world of Chess. If you are passionate about Chess Coaching, start your first move by filling the form.
                                     </p>
                                 </div>
                                 <div className="bg-gray-800/80 p-6 sm:p-8 rounded-lg border border-gray-700">
                                     <form ref={formRef} onSubmit={handleSubmit}>
                                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                             <div>
                                                 <label htmlFor="firstName" className="block text-sm font-medium text-gray-300 mb-2">First Name *</label>
                                                 <input type="text" name="firstName" id="firstName" required className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500"/>
                                             </div>
                                             <div>
                                                 <label htmlFor="lastName" className="block text-sm font-medium text-gray-300 mb-2">Last Name *</label>
                                                 <input type="text" name="lastName" id="lastName" required className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500"/>
                                             </div>
                                             <div className="md:col-span-2">
                                                 <label htmlFor="phone" className="block text-sm font-medium text-gray-300 mb-2">Phone *</label>
                                                 <input type="tel" name="phone" id="phone" required className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500"/>
                                             </div>
                                             <div className="md:col-span-2">
                                                 <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">Email *</label>
                                                 <input type="email" name="email" id="email" required className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500"/>
                                             </div>
                                             <div className="md:col-span-2">
                                                 <label htmlFor="fideProfile" className="block text-sm font-medium text-gray-300 mb-2">FIDE Profile</label>
                                                 <input type="url" name="fideProfile" id="fideProfile" placeholder="e.g. https://ratings.fide.com/profile/..." className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500"/>
                                             </div>
                                             <div className="md:col-span-2">
                                                 <label htmlFor="address" className="block text-sm font-medium text-gray-300 mb-2">Address *</label>
                                                 <input type="text" name="address" id="address" placeholder="Street address" required className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500"/>
                                             </div>
                                             <div>
                                                 <label htmlFor="city" className="block text-sm font-medium text-gray-300 mb-2">City *</label>
                                                 <input type="text" name="city" id="city" placeholder="City" required className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500"/>
                                             </div>
                                             <div>
                                                 <label htmlFor="state" className="block text-sm font-medium text-gray-300 mb-2">State *</label>
                                                 <input type="text" name="state" id="state" placeholder="State" required className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500"/>
                                             </div>
                                             <div className="md:col-span-2">
                                                 <label htmlFor="country" className="block text-sm font-medium text-gray-300 mb-2">Country *</label>
                                                 <input type="text" name="country" id="country" placeholder="Country" required className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500"/>
                                             </div>
                                             <div className="md:col-span-2">
                                                 <label htmlFor="coachProfile" className="block text-sm font-medium text-gray-300 mb-2">Coach Profile *</label>
                                                 <textarea name="coachProfile" id="coachProfile" rows="5" required placeholder="Tell us about your coaching background, achievements, and teaching approach." className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500"></textarea>
                                             </div>
                                             <div className="md:col-span-2">
                                                 <label htmlFor="resume" className="block text-sm font-medium text-gray-300 mb-2">Resume *</label>
                                                 <input type="file" name="resume" id="resume" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" required className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 text-white file:mr-4 file:rounded-md file:border-0 file:bg-amber-500 file:px-4 file:py-2 file:font-semibold file:text-gray-900 hover:file:bg-amber-400" />
                                                 <p className="mt-2 text-sm text-gray-400">PDF or Word document, maximum 10 MB.</p>
                                             </div>
                                         </div>
                                         <div className="mt-8">
                                             <button type="submit" disabled={isLoading} className="w-full md:w-auto cta-button bg-amber-500 hover:bg-amber-400 text-gray-900 font-bold py-3 px-8 rounded-lg text-lg flex items-center justify-center transition-all duration-200 hover:shadow-lg hover:shadow-amber-500/50 disabled:opacity-50 disabled:cursor-not-allowed">
                                                 {isLoading ? <Spinner color="text-gray-900" /> : 'Submit Application'}
                                             </button>
                                         </div>
                                     </form>
                                     {status.message && <div className={`mt-6 text-center text-sm ${statusColor}`}>{status.message}</div>}
                                 </div>
                            </div>
                </div>
            </section>
        </main>
    )
};

const ContactPage = () => (
     <main className="py-20">
        <section id="contact">
            <div className="container mx-auto px-4 sm:px-6">
                <div className="bg-gray-900/70 backdrop-blur-md rounded-2xl p-6 sm:p-8 md:p-12 border border-gray-700">
                    <div className="text-center mb-16">
                        <h1 className="text-3xl md:text-4xl font-bold text-white">Contact Us</h1>
                        <p className="mt-4 text-gray-400 max-w-2xl mx-auto">We are here to help you get started on your chess journey.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                
                        {/* US Office */}
                        <div className="bg-gray-800/80 p-8 rounded-lg border border-gray-700 hover:border-amber-500 hover:bg-gray-800 text-center transition-all duration-300 hover:shadow-lg hover:shadow-amber-500/20 hover:-translate-y-1">
                            <img src="https://flagcdn.com/w160/us.png" alt="USA Flag" className="w-20 h-auto mx-auto mb-6 rounded-md" onError={(e) => { e.target.onerror = null; e.target.src="https://placehold.co/160x85/1f2937/a855f7?text=US+Flag"; }}/>
                            <h3 className="text-xl font-bold text-white mb-2">UNITED STATES</h3>
                            <p className="text-gray-400">
                                Radiance Chess Academy USA, <br/>
500 w Madison Street, Chicago, IL 60661, <br/>United States.
                            </p>
                            <p className="text-gray-300 mt-4">
                                Contact us: <a href="tel:+17325682619" className="text-amber-400 hover:text-amber-300 transition-colors duration-200">+1 (732) 568-2619</a>
                            </p>
                            <p className="text-gray-300 mt-2">
                                Email: <a href="mailto:radiancechessacademy.online@gmail.com" className="text-amber-400 hover:text-amber-300 transition-colors duration-200 break-all">radiancechessacademy.online@gmail.com</a>
                            </p>
                        </div>
                                 {/* India Office */}
                        <div className="bg-gray-800/80 p-8 rounded-lg border border-gray-700 hover:border-amber-500 hover:bg-gray-800 text-center transition-all duration-300 hover:shadow-lg hover:shadow-amber-500/20 hover:-translate-y-1">
                            <img src="https://flagcdn.com/w160/in.png" alt="Indian Flag" className="w-20 h-auto mx-auto mb-6 rounded-md" onError={(e) => { e.target.onerror = null; e.target.src="https://placehold.co/160x107/1f2937/a855f7?text=IN+Flag"; }}/>
                            <h3 className="text-xl font-bold text-white mb-2">INDIA - HEADQUARTERS</h3>
                            <p className="text-gray-400">
                                Radiance Chess Academy, <br />
                                Near Tidel Park, Tharamani,<br/> Chennai – 600113, Tamil Nadu, India.
                            </p>
                            <p className="text-gray-300 mt-4">
                                Contact us: <a href="tel:+919342678754" className="text-amber-400 hover:text-amber-300 transition-colors duration-200">+91-93426 78754</a>
                            </p>
                            <p className="text-gray-300 mt-2">
                                Email: <a href="mailto:radiancechessacademy.online@gmail.com" className="text-amber-400 hover:text-amber-300 transition-colors duration-200 break-all">radiancechessacademy.online@gmail.com</a>
                            </p>
                        </div>
                    </div>
                    {/* <div className="text-center mt-12">
                        <a href={`https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encodeURIComponent(WHATSAPP_PREDEFINED_MESSAGE)}`} target="_blank" rel="noopener noreferrer" className="inline-block cta-button bg-gray-700 hover:bg-gray-600 text-amber-400 font-bold py-3 px-8 rounded-lg border border-gray-600">
                           <MessageCircle className="inline-block mr-2 -mt-1 "/> Message us on WhatsApp
                        </a>
                    </div> */}

                        <div className="text-center mt-12">
      <a
        href={`https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encodeURIComponent(WHATSAPP_PREDEFINED_MESSAGE)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center cta-button bg-[#25D366] hover:bg-[#128C7E] text-white font-bold py-3 px-8 rounded-lg border border-transparent transition-colors duration-300"
      >
        <img
          src="/icons8-whatsapp.svg"
          alt="WhatsApp Icon"
          className="inline-block mr-2 w-6 h-6"
        />
        Message us on WhatsApp
      </a>
    </div>
                </div>
            </div>
        </section>
    </main>
);

{/* --- MODIFIED COMPONENT: FinalCTA --- */}
const FinalCTA = () => {
    const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encodeURIComponent(WHATSAPP_PREDEFINED_MESSAGE)}`;

    // SVG for WhatsApp Icon
    const WhatsAppIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className="mr-2 h-5 w-5">
            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.487 5.235 3.487 8.413 0 6.557-5.338 11.892-11.894 11.892-1.99 0-3.903-.523-5.587-1.474l-6.355 1.666z"/>
        </svg>
    );

    return (
        <AnimatedSection>
                <section className="py-20">
        {/* Increased max-width */}
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
          <div className="bg-gray-800/80 backdrop-blur-md rounded-2xl p-6 sm:p-8 md:p-12 border border-gray-700 text-center shadow-lg">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
              Ready to Begin Your Child's Chess Journey? Start with Radiance!
            </h2>
            <p className="text-lg text-gray-300 max-w-3xl mx-auto mb-8">
              Have questions or need more info about our programs? Just reach out — we're happy to help!
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              // Changed button color and border to green
              className="inline-flex items-center justify-center cta-button bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-8 rounded-lg text-lg transition-colors border border-green-600 shadow-lg"
            >
              <img
                src="/icons8-whatsapp.svg"
                alt="WhatsApp Icon"
                className="inline-block mr-2 w-6 h-6" // Added size and spacing
              />
              Contact Us
            </a>
          </div>
        </div>
      </section>
        </AnimatedSection>
    );
};

const TimedPopup = ({ page }) => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // No popup on the admin page or on the page that already shows the trial form.
        if (page === 'admin' || page === 'book-free-trial' || sessionStorage.getItem('popupShown')) {
            return;
        }

        const timer = setTimeout(() => {
            setIsVisible(true);
            sessionStorage.setItem('popupShown', 'true');
        }, 10000); // 10 seconds

        return () => clearTimeout(timer);
    }, [page]);

    const [isBookingStep, setIsBookingStep] = useState(false);

    const closePopup = () => {
        setIsVisible(false);
    };

    return (
        <div
            id="timed-popup"
            onClick={closePopup}
            className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 transition-all duration-300
                ${isVisible ? 'bg-black/70 backdrop-blur-sm opacity-100' : 'bg-transparent backdrop-blur-none opacity-0 pointer-events-none'}`}
        >
            <div
                id="popup-panel"
                onClick={(e) => e.stopPropagation()}
                className={`relative bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl w-full ${isBookingStep ? 'max-w-3xl p-3 pt-10 sm:p-6 sm:pt-10' : 'max-w-lg p-5 pt-10 sm:p-8'} max-h-[92vh] overflow-y-auto overscroll-contain transition-all duration-300
                    ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
            >
                <button onClick={closePopup} aria-label="Close" className="absolute top-3 right-3 p-1 text-gray-400 hover:text-white transition">
                    <X />
                </button>
                {!isBookingStep && <h2 className="text-xl sm:text-2xl font-bold text-center text-white mb-5 sm:mb-6">Book Your FREE Trial Class!</h2>}
                <TrialForm variant="popup" onBookingStep={() => setIsBookingStep(true)} />
            </div>
        </div>
    );
};

const TermsPage = () => (
    <main className="py-20">
        <section id="terms">
            <div className="container mx-auto px-4 sm:px-6 max-w-4xl">
                <div className="bg-gray-900/70 backdrop-blur-md rounded-2xl p-6 sm:p-8 md:p-12 border border-gray-700">
                    <h1 className="text-3xl font-bold text-white mb-8 text-center">Terms and Policies</h1>

                    <div className="space-y-8 text-gray-300">
                        <div>
                            <h3 className="text-2xl font-semibold text-amber-400 mb-3">1. Terms and Policies</h3>
                            <p className="mb-4">Welcome to Radiance Chess Academy! By using our services, you agree to the following terms:</p>
                             <ul className="list-disc list-inside space-y-2 pl-4">
                                 <li>Classes are conducted online via Zoom or Google Meet.</li>
                                 <li>Payment must be completed in advance via Razorpay payment links.</li>
                                 <li>Misconduct or disruption during classes may result in termination of services without a refund.</li>
                                 <li>Radiance Chess Academy reserves the right to update these terms at any time.</li>
                             </ul>
                        </div>

                        <div>
                            <h3 className="text-2xl font-semibold text-amber-400 mb-3">2. Privacy Policy</h3>
                            <p className="mb-4">At Radiance Chess Academy, we prioritize your privacy.</p>
                             <ul className="list-disc list-inside space-y-2 pl-4">
                                 <li>We collect your name, email, phone number, and payment details for service delivery and communication purposes.</li>
                                 <li>All data is stored securely and used only for processing payments and arranging classes.</li>
                                 <li>We do not share your personal data with third parties, except for payment processing via Razorpay.</li>
                             </ul>
                            <p className="mt-4">For any queries related to data privacy, contact us at <a href="mailto:radiancechessacademy.online@gmail.com" className="text-amber-300 hover:underline">radiancechessacademy.online@gmail.com</a>.</p>
                        </div>

                        <div>
                            <h3 className="text-2xl font-semibold text-amber-400 mb-3">3. Refund and Cancellation Policy</h3>
                            <p className="mb-4">We strive to provide the best experience for our students. However, in certain cases, refunds or cancellations may be required:</p>
                             <ul className="list-disc list-inside space-y-2 pl-4">
                                 <li><strong>Refunds:</strong> Refunds are allowed only if a cancellation request is made within 48 hours of booking a class or package. The refund will be processed within 5-7 working days and credited to the original payment method.</li>
                                 <li><strong>Cancellations:</strong> Cancellations requested less than 24 hours before the class will not be refunded.</li>
                             </ul>
                            <p className="mt-4">For cancellations, contact us at <a href="mailto:radiancechessacademy.online@gmail.com" className="text-amber-300 hover:underline">radiancechessacademy.online@gmail.com</a>.</p>
                        </div>

                        <div>
                            <h3 className="text-2xl font-semibold text-amber-400 mb-3">4. Shipping/Delivery Policy</h3>
                            <p className="mb-4">As our services are fully online, no physical shipping is required.</p>
                            <ul className="list-disc list-inside space-y-2 pl-4">
                                 <li><strong>Delivery Timeline:</strong> Class schedules will be shared within 24 hours of payment confirmation.</li>
                            </ul>
                            <p className="mt-4">For any delays or issues, please contact us immediately.</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    </main>
);

// --- Admin Page Component ---
const AdminPage = () => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [posts, setPosts] = useState([]);
    
    // --- ADDED FOR EDITING ---
    const [editingPost, setEditingPost] = useState(null); 

    const formRef = useRef();
    const [status, setStatus] = useState({ message: '', type: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setUser(user);
            setIsLoading(false);
        });
        return () => unsubscribe();
    }, []);

    useEffect(() => {
        if (!user) return;
        const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        }, (err) => {
             if (err.code === 'permission-denied') {
                 console.log("Permission denied for reading posts. User might not be an admin.");
             }
        });
        return () => unsubscribe();
    }, [user]);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        const email = e.target.email.value;
        const password = e.target.password.value;
        try {
            await signInWithEmailAndPassword(auth, email, password);
        } catch (err) {
            setError('Failed to log in. Please check your credentials.');
        }
    };

    const handleLogout = async () => {
        await signOut(auth);
    };
    
    // --- EDITED FOR UPDATE LOGIC ---
    const handleEditClick = (post) => {
        setEditingPost(post);
        // Scroll to top to see the form
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancelEdit = () => {
        setEditingPost(null);
        // Optional: clear form manually or let key prop handle it
    };

    const handleSavePost = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setStatus({ message: '', type: '' });

        const formData = new FormData(e.target);
        const imageFile = formData.get('studentImageFile');
        
        let imageUrl = editingPost?.studentImageUrl;

        // Image upload logic
        if (imageFile && imageFile.size > 0) {
             try {
                const cloudinaryFormData = new FormData();
                cloudinaryFormData.append('file', imageFile);
                cloudinaryFormData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

                const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/upload`, {
                    method: 'POST',
                    body: cloudinaryFormData
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error.message || 'Cloudinary upload failed');
                imageUrl = data.secure_url;
            } catch (err) {
                console.error(err);
                setStatus({ message: 'Failed to upload image.', type: 'error' });
                setIsSubmitting(false);
                return;
            }
        } else if (!editingPost) {
             // Create mode requires image if not present (in edit mode we keep old one)
             setStatus({ message: 'Please select a student photo.', type: 'error' });
             setIsSubmitting(false);
             return;
        }

        const postData = {
            title: `Smart Kid of the Month - ${formData.get('month')} ${formData.get('year')}`,
            summary: formData.get('summary'),
            studentName: formData.get('studentName'),
            country: formData.get('country').trim(),
            studentImageUrl: imageUrl, // Uses new URL or old URL
            studentBio: formData.get('studentBio'),
            parentFeedback: formData.get('parentFeedback'),
            coachFeedback: formData.get('coachFeedback'),
            month: formData.get('month'),
            year: formData.get('year'),
        };

        try {
            if (editingPost) {
                // UPDATE EXISTING
                await updateDoc(doc(db, "posts", editingPost.id), {
                    ...postData,
                    updatedAt: serverTimestamp() // Track updates
                });
                setStatus({ message: 'Post updated successfully!', type: 'success' });
                setEditingPost(null); // Exit edit mode
            } else {
                // CREATE NEW
                await addDoc(collection(db, "posts"), {
                    ...postData,
                    createdAt: serverTimestamp()
                });
                setStatus({ message: 'Post published successfully!', type: 'success' });
            }
            e.target.reset();

        } catch (err) {
            console.error(err);
            setStatus({ message: 'Operation failed. Please try again.', type: 'error' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeletePost = async (postId) => {
        if(window.confirm("Are you sure you want to delete this post?")) {
             try {
                await deleteDoc(doc(db, "posts", postId));
            } catch (error) {
                console.error("Error deleting post:", error);
            }
        }
    };

    if (isLoading) {
        return <div className="min-h-screen flex items-center justify-center"><Spinner /></div>;
    }

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center px-4">
                <div className="bg-gray-800/80 backdrop-blur-md border border-gray-700 p-8 rounded-lg shadow-2xl w-full max-w-md">
                    <div className="text-center mb-8">
                        <h1 className="text-2xl font-bold text-amber-400">Admin Login</h1>
                    </div>
                    <form onSubmit={handleLogin}>
                        <div className="space-y-6">
                            <input name="email" type="email" placeholder="Email" required className="w-full bg-gray-700 border border-gray-600 rounded-md py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-amber-500" />
                            <input name="password" type="password" placeholder="Password" required className="w-full bg-gray-700 border border-gray-600 rounded-md py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-amber-500" />
                        </div>
                        {error && <p className="text-red-400 text-sm mt-4 text-center">{error}</p>}
                        <button type="submit" className="mt-8 w-full bg-amber-500 hover:bg-amber-400 text-gray-900 font-bold py-3 px-6 rounded-lg transition">Login</button>
                    </form>
                </div>
            </div>
        );
    }

    const statusColor = status.type === 'success' ? 'text-green-400' : 'text-red-400';

    return (
        <main className="py-12">
            <div className="container mx-auto px-4 sm:px-6">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
                    <button onClick={handleLogout} className="bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-4 rounded-lg transition-all duration-200 hover:shadow-lg hover:shadow-red-500/50">Logout</button>

                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Create/Edit Post Form */}
                    <div className="bg-gray-900/70 backdrop-blur-md rounded-2xl p-8 border border-gray-700">
                         <div className="flex justify-between items-center mb-6 border-b border-gray-700 pb-4">
                             <h2 className="text-2xl font-bold text-white">
                                 {editingPost ? 'Edit "Smart Kid of the Month"' : 'Create "Smart Kid of the Month"'}
                             </h2>
                             {editingPost && (
                                 <button onClick={handleCancelEdit} className="text-sm text-gray-400 hover:text-white underline">
                                     Cancel Edit
                                 </button>
                             )}
                         </div>
                         
                         {/* Form with KEY to reset on mode switch */}
                         <form key={editingPost ? editingPost.id : 'create'} ref={formRef} onSubmit={handleSavePost}>
                             <div className="space-y-4">
                                 <div className="grid grid-cols-2 gap-4">
                                     <div>
                                         <label className="block text-sm font-medium text-gray-300 mb-2">Month</label>
                                         <select name="month" defaultValue={editingPost?.month || 'January'} required className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 text-white focus:outline-none focus:ring-2 focus:ring-amber-500">
                                             <option>January</option><option>February</option><option>March</option><option>April</option><option>May</option><option>June</option>
                                             <option>July</option><option>August</option><option>September</option><option>October</option><option>November</option><option>December</option>
                                         </select>
                                     </div>
                                     <div>
                                         <label className="block text-sm font-medium text-gray-300 mb-2">Year</label>
                                         <input name="year" type="number" defaultValue={editingPost?.year || new Date().getFullYear()} required className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 text-white focus:outline-none focus:ring-2 focus:ring-amber-500" />
                                     </div>
                                 </div>
                                 <textarea name="summary" defaultValue={editingPost?.summary} placeholder="Short Summary for the blog grid" required rows="3" className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500"></textarea>
                                 <input name="studentName" defaultValue={editingPost?.studentName} type="text" placeholder="Student's Name (e.g., Aarav S.)" required className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500" />
                                 <div>
                                     <label htmlFor="post-country" className="block text-sm font-medium text-gray-300 mb-2">Student's Country (used in the blog link)</label>
                                     <input id="post-country" name="country" list="post-country-options" defaultValue={editingPost ? postCountry(editingPost) : DEFAULT_COUNTRY} type="text" placeholder="e.g., USA, Singapore" required pattern=".*[A-Za-z].*" title="Enter the country name in English" className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500" />
                                     <datalist id="post-country-options">
                                         {COUNTRIES.map((name) => <option key={name} value={name} />)}
                                     </datalist>
                                 </div>
                                 <div>
                                      <label className="text-sm font-medium text-gray-300 mb-2 block">
                                          {editingPost ? "Update Student's Photo (Optional)" : "Student's Photo *"}
                                      </label>
                                      {editingPost && <p className="text-xs text-gray-500 mb-2">Current image will be kept if you don't upload a new one.</p>}
                                      <input name="studentImageFile" type="file" required={!editingPost} accept="image/*" className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-amber-500/10 file:text-amber-300 hover:file:bg-amber-500/20 cursor-pointer"/>
                                 </div>
                                 <textarea name="studentBio" defaultValue={editingPost?.studentBio} placeholder="Student's Bio / Story" required rows="5" className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500"></textarea>
                                 <textarea name="parentFeedback" defaultValue={editingPost?.parentFeedback} placeholder="Parent's Feedback" required rows="4" className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500"></textarea>
                                 <textarea name="coachFeedback" defaultValue={editingPost?.coachFeedback} placeholder="Coach's Feedback" required rows="4" className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500"></textarea>
                                 <div className="flex gap-4">
                                     <button type="submit" disabled={isSubmitting} className="flex-grow bg-amber-500 hover:bg-amber-400 text-gray-900 font-bold py-3 px-8 rounded-lg transition flex items-center justify-center">
                                         {isSubmitting ? <Spinner color="text-gray-900"/> : (editingPost ? 'Update Post' : 'Publish Post')}
                                     </button>
                                     {editingPost && (
                                         <button type="button" onClick={handleCancelEdit} className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition">
                                             Cancel
                                         </button>
                                     )}
                                 </div>
                                 {status.message && <p className={`mt-4 text-center text-sm ${statusColor}`}>{status.message}</p>}
                             </div>
                         </form>
                    </div>

                    {/* Manage Posts */}
                    <div className="bg-gray-900/70 backdrop-blur-md rounded-2xl p-8 border border-gray-700">
                        <h2 className="text-2xl font-bold text-white mb-6 border-b border-gray-700 pb-4">Manage Posts</h2>
                        <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                            {posts.length > 0 ? posts.map(post => (
                                <div key={post.id} className={`bg-gray-800/80 p-4 rounded-lg flex justify-between items-center transition-colors ${editingPost?.id === post.id ? 'border border-amber-500' : ''}`}>
                                    <div>
                                        <p className="font-bold text-white">{post.title}</p>
                                        <p className="text-sm text-gray-400">{post.studentName}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button onClick={() => handleEditClick(post)} className="text-blue-400 hover:text-blue-300 p-2" title="Edit Post">
                                            <Edit size={20}/>
                                        </button>
                                        <button onClick={() => handleDeletePost(post.id)} className="text-red-500 hover:text-red-400 p-2" title="Delete Post">
                                            <Trash2 size={20}/>
                                        </button>
                                    </div>
                                </div>
                            )) : <p className="text-gray-400">No posts found.</p>}
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
};


// --- Main App Component ---
export default function App() {
    // URL path -> { page, slug }
    const parseLocation = (path) => {
        const clean = path.replace(/\/+$/, '') || '/';
        if (clean === '/blog' || clean === '/blog/all-posts') return { page: 'blog' };
        if (clean.startsWith('/blog/')) return { page: 'blog-detail', slug: decodeURIComponent(clean.slice('/blog/'.length)) };
        const match = Object.entries(PAGE_META).find(([, meta]) => meta.path === clean);
        return { page: match ? match[0] : 'home' };
    };

    const initial = parseLocation(window.location.pathname);
    const [page, setPage] = useState(initial.page);
    const [currentPostSlug, setCurrentPostSlug] = useState(initial.slug || null);
    const [visible, setVisible] = useState(false);

    const scrollToAnchor = (anchor) => {
        // Wait a tick so the target page has rendered.
        setTimeout(() => {
            const el = anchor && document.querySelector(anchor);
            if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    };

    useEffect(() => {
        setVisible(true);
        if (window.location.hash) scrollToAnchor(window.location.hash);
    }, []);

    // Keep <title>, description and canonical in sync with the current page.
    // Blog posts set their own once the post has loaded.
    useEffect(() => {
        if (page === 'blog-detail') return;
        const meta = PAGE_META[page] || PAGE_META.home;
        applyMeta({ title: meta.title, description: meta.description, path: meta.path, noindex: meta.noindex });
    }, [page]);

    const navigate = (newPage, data = null, anchor = '') => {
        const path = pathFor(newPage, data);
        if (newPage === 'blog-detail' && data) setCurrentPostSlug(postSlug(data));
        window.history.pushState({}, '', `${path}${anchor}`);
        setPage(newPage);
        if (anchor) scrollToAnchor(anchor);
        else window.scrollTo(0, 0);
        if (typeof window.fbq === 'function') window.fbq('track', 'PageView');
    };

    // Sync URL to state on back/forward buttons
    useEffect(() => {
        const handlePopState = () => {
            const next = parseLocation(window.location.pathname);
            if (next.slug) setCurrentPostSlug(next.slug);
            setPage(next.page);
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    const renderPage = () => {
        switch (page) {
            case 'book-free-trial':
                return <BookTrialPage navigate={navigate} />;
            case 'services':
                return <ServicesPage navigate={navigate} />;
            case 'faq':
                return <FaqPage navigate={navigate} />;
            case 'hiring':
                return <HiringPage />;
            case 'contact':
                return <ContactPage />;
            case 'terms':
                return <TermsPage />;
            case 'admin':
                return <AdminPage />;
            case 'blog-detail':
                return <BlogDetailPage slug={currentPostSlug} navigate={navigate} />;
            case 'blog':
                return <HomePage view="allPosts" navigate={navigate} />;
            case 'home':
            default:
                return <HomePage view="main" navigate={navigate} />;
        }
    };

    return (
        <>
            <style>{`
                html {
                    scroll-behavior: smooth;
                    scroll-padding-top: 80px;
                }
                @keyframes fadeInDown {
                    from {
                        opacity: 0;
                        transform: translateY(-2rem);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                @keyframes slideUp {
                    from {
                        opacity: 0;
                        transform: translateY(1rem);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                @keyframes scaleIn {
                    from {
                        opacity: 0;
                        transform: scale(0.95);
                    }
                    to {
                        opacity: 1;
                        transform: scale(1);
                    }
                }
                .animate-fade-in-down {
                    animation: fadeInDown 1s ease-out 0.5s forwards;
                }
                .animate-slide-up {
                    animation: slideUp 0.8s ease-out;
                }
                .animate-scale-in {
                    animation: scaleIn 0.5s ease-out;
                }
                input:focus, select:focus, textarea:focus {
                    box-shadow: 0 0 0 3px rgba(217, 119, 6, 0.1);
                }
                ::placeholder {
                    opacity: 0.7;
                }
            `}</style>
            <div className={`bg-gray-900 text-white min-h-screen flex flex-col transition-opacity duration-700 ease-in ${visible ? 'opacity-100' : 'opacity-0'}`} style={{
                backgroundImage: `url('https://images.unsplash.com/photo-1580541832626-2a7131ee809f?q=80&w=2070&auto=format&fit=crop')`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundAttachment: 'fixed',
            }}>
                <Header navigate={navigate} />
                <div className="flex-grow">
                    {renderPage()}
                </div>
                <Footer navigate={navigate} />
                <WhatsAppButton />
                <TimedPopup page={page} />
            </div>
        </>
    );
}