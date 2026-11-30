import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
    GraduationCap,
    ArrowRight,
    Zap,
    Globe,
    ChevronRight,
    Calculator,
    School,
    Rocket,
    Laptop,
    Briefcase,
    Phone,
    Mail,
    Send,
    Search
} from 'lucide-react';
import { Button, CourseCard } from '../../shared';
import courseService, { Course, Category, PublicStats } from '../../services/course.service';
import contactService from '../../services/contact.service';
import toast from 'react-hot-toast';
import clsx from 'clsx';



const slides = [
    {
        badge: '🎯 NEW BATCH',
        title: 'SSC 2026 PREPARATION',
        desc: 'Best teachers · HD Videos · Chapter-wise MCQ Tests',
        cta: 'Enroll Now',
        bg: 'bg-indigo-600/10',
        deco: 'SSC'
    },
    {
        badge: '🔥 HOT',
        title: 'HSC 2026 MASTERCLASS',
        desc: 'Physics · Chemistry · Biology · Math — All subjects covered',
        cta: 'Browse Courses',
        bg: 'bg-purple-600/10',
        deco: 'HSC'
    },
    {
        badge: '🏆 TOP',
        title: 'ADMISSION TARGET 2026',
        desc: 'BUET · Medical · DU — Strategic mentored preparation',
        cta: 'Start Learning',
        bg: 'bg-emerald-600/10',
        deco: 'ADM'
    },
    {
        badge: '💡 SKILL',
        title: 'SKILL DEVELOPMENT',
        desc: 'Web Dev · Graphic Design · Freelancing Masterclasses',
        cta: 'Level Up',
        bg: 'bg-sky-600/10',
        deco: 'SKILL'
    }
];

const Home: React.FC = () => {
    const [courses, setCourses] = useState<Course[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [stats, setStats] = useState<PublicStats>({ students: 0, teachers: 0, lessons: 0, courses: 0 });
    const [isLoading, setIsLoading] = useState(true);
    const [currentSlide, setCurrentSlide] = useState(0);
    const [contactData, setContactData] = useState({ name: '', contactInfo: '', message: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const loadPageData = async () => {
            console.log('DEBUG: Starting Home Page data load...');

            // Safety timeout to prevent infinite loading
            const timeoutId = setTimeout(() => {
                console.warn('DEBUG: Data load timed out, forcing isLoading to false');
                setIsLoading(false);
            }, 8000);

            try {
                // Use the service to fetch public data with internal catch handlers
                const coursesPromise = courseService.getCourses()
                    .then(res => { console.log('DEBUG: Courses fetched successfully'); return res; })
                    .catch(err => { console.error('DEBUG: Courses FETCH FAILED', err); return []; });

                const categoriesPromise = courseService.getCategories()
                    .then(res => { console.log('DEBUG: Categories fetched successfully'); return res; })
                    .catch(err => { console.error('DEBUG: Categories FETCH FAILED', err); return []; });

                const statsPromise = courseService.getPublicStats()
                    .then(res => { console.log('DEBUG: Stats fetched successfully', res); return res; })
                    .catch(err => { console.error('DEBUG: Stats FETCH FAILED', err); return null; });

                const [coursesData, categoriesData, statsData] = await Promise.all([
                    coursesPromise,
                    categoriesPromise,
                    statsPromise
                ]);

                if (statsData) {
                    // Defensive mapping for .NET PascalCase vs JS camelCase
                    setStats({
                        students: (statsData as any).students ?? (statsData as any).Students ?? 0,
                        teachers: (statsData as any).teachers ?? (statsData as any).Teachers ?? 0,
                        lessons: (statsData as any).lessons ?? (statsData as any).Lessons ?? 0,
                        courses: (statsData as any).courses ?? (statsData as any).Courses ?? 0
                    });
                }

                console.log('DEBUG: Mapping courses and categories...');
                const mappedCourses = (Array.isArray(coursesData) ? coursesData : []).map((c: any) => ({
                    ...c,
                    id: c.id ?? c.Id,
                    title: c.title ?? c.Title,
                    description: c.description ?? c.Description,
                    thumbnailUrl: c.thumbnailUrl ?? c.ThumbnailUrl,
                    price: c.price ?? c.Price,
                    category: c.category ?? c.Category,
                    teacherName: c.teacherName ?? c.TeacherName
                }));

                const mappedCategories = (Array.isArray(categoriesData) ? categoriesData : []).map((cat: any) => ({
                    ...cat,
                    id: cat.id ?? cat.Id,
                    name: cat.name ?? cat.Name
                }));

                setCourses(mappedCourses);
                setCategories(mappedCategories);
                console.log('DEBUG: Home Page data set completed successfully');
            } catch (error) {
                console.error('DEBUG: Failed to load home data (Global catch)', error);
            } finally {
                clearTimeout(timeoutId);
                console.log('DEBUG: Finally setting isLoading to false');
                setIsLoading(false);
            }
        };

        loadPageData();

        const timer = setInterval(() => {
            setCurrentSlide(prev => (prev + 1) % slides.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    const handleContactSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await contactService.sendMessage(contactData);
            toast.success('Thank you! Your message has been sent.');
            setContactData({ name: '', contactInfo: '', message: '' });
        } catch (error) {
            toast.error('Failed to send message. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const formatStat = (num: number) => {
        if (num >= 1000) return (num / 1000).toFixed(1) + 'K+';
        return num.toString() + '+';
    };

    const getCoursesByCategory = (categoryName: string) => {
        return courses.filter(c => c.category && c.category.includes(categoryName)).slice(0, 4);
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen">
                <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4" />
                <p className="text-slate-500 font-black uppercase tracking-[0.3em] text-[10px]">Initializing Excellence...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white">
            {/* Hero Section - centered like Angular hero-section */}
            <section className="relative max-w-5xl mx-auto mt-10 px-4 md:px-6">
                <div className="rounded-3xl shadow-[0_18px_60px_rgba(15,23,42,0.18)] overflow-hidden bg-slate-900 relative">
                    <div className="relative h-[400px] flex items-center justify-center">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentSlide}
                                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 1.1, y: -20 }}
                                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                                className="space-y-10"
                            >
                                {/* Status Badge */}
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 }}
                                    className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-[0.4em] shadow-2xl border border-white/10"
                                >
                                    <Zap size={14} className="text-amber-400 fill-amber-400" /> {slides[currentSlide].badge}
                                </motion.div>

                                {/* Title */}
                                <h1 className="text-3xl md:text-4xl font-black leading-tight tracking-tight text-white">
                                    {slides[currentSlide].title}
                                </h1>

                                {/* Description */}
                                <p className="text-base md:text-lg text-slate-200 max-w-xl leading-relaxed font-medium">
                                    {slides[currentSlide].desc}
                                </p>

                                {/* Actions */}
                                <div className="flex flex-wrap justify-center gap-6 pt-4">
                                    <Link to="/courses">
                                        <Button size="lg" className="px-10 py-4 text-sm font-black uppercase tracking-[0.2em] shadow-2xl shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95 bg-indigo-500 hover:bg-indigo-600">
                                            {slides[currentSlide].cta} <ArrowRight className="ml-2" size={20} />
                                        </Button>
                                    </Link>
                                    <Link to="/courses">
                                        <Button variant="ghost" size="lg" className="px-10 py-4 text-sm font-black uppercase tracking-[0.2em] border border-slate-200 hover:bg-white/90 backdrop-blur-sm transition-all hover:scale-105 active:scale-95 text-slate-100">
                                            Watch Demo
                                        </Button>
                                    </Link>
                                </div>
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    {/* Trust Indicators */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1 }}
                        className="pt-16 flex flex-wrap justify-center items-center gap-x-16 gap-y-8"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 border border-indigo-100 italic font-black">50+</div>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Partner Institutions</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 border border-emerald-100 italic font-black">24/7</div>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Expert Mentorship</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 border border-amber-100 italic font-black">AI</div>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Smart Learning Tech</span>
                        </div>
                    </motion.div>
                    {/* Slider dots */}
                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
                        {slides.map((_, i) => (
                            <button
                                key={i}
                                onClick={() => setCurrentSlide(i)}
                                className={clsx(
                                    "h-2 rounded-full transition-all",
                                    i === currentSlide ? "w-8 bg-white" : "w-2 bg-white/50 hover:bg-white/80"
                                )}
                            />
                        ))}
                    </div>
                </div>
            </section>

            {/* Stats Section - centered stripe like Angular stats-section */}
            <section className="mt-10 mb-12 bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 py-10 px-4">
                <div className="max-w-4xl mx-auto">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-16">
                        <PublicStat label="Active Students" value={formatStat(stats.students)} color="emerald" />
                        <PublicStat label="HD Lectures" value={formatStat(stats.lessons)} color="indigo" />
                        <PublicStat label="Expert Mentors" value={formatStat(stats.teachers)} color="amber" />
                        <PublicStat label="Premium Courses" value={formatStat(stats.courses)} color="rose" />
                    </div>
                </div>
            </section>

            {/* Categories Grid - section-wrap style */}
            <section className="py-12">
                <div className="max-w-5xl mx-auto px-4">
                    <div className="text-center space-y-4 mb-24">
                            <motion.h2
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight"
                            >
                                আমাদের ক্যাটাগরিসমূহ
                            </motion.h2>
                            <p className="text-slate-500 mt-2">
                                তোমার ক্লাস বা লক্ষ্য বেছে নাও
                            </p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {categories.map((cat, i) => {
                            return (
                                <motion.div
                                    key={cat.id}
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    whileHover={{ y: -12, scale: 1.05 }}
                                    className="group"
                                >
                                    <Link to={`/courses?category=${cat.name}`} className="block h-full">
                                        <div className="h-full p-10 rounded-[2.5rem] bg-white/40 backdrop-blur-xl border border-white/20 shadow-2xl shadow-slate-200/50 transition-all duration-500 hover:bg-white group-hover:shadow-indigo-600/10 group-hover:border-indigo-600/20 text-center flex flex-col items-center overflow-hidden relative">
                                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/0 to-indigo-50/0 group-hover:from-indigo-50/50 group-hover:to-white/0 transition-colors" />
                                            <div className="w-20 h-20 rounded-3xl bg-slate-50/80 backdrop-blur-md flex items-center justify-center mb-8 border border-white/40 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-500 group-hover:rotate-6 relative z-10 shadow-lg">
                                                <CategoryIcon name={cat.name} size={36} />
                                            </div>
                                            <h3 className="font-black text-slate-900 text-xl mb-3 uppercase tracking-tight italic relative z-10">{cat.name}</h3>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity relative z-10">Launch Path</p>
                                        </div>
                                    </Link>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Courses Sections */}
            {categories.map((cat, i) => (
                getCoursesByCategory(cat.name).length > 0 && (
                    <section key={cat.id} className={clsx("py-24", i % 2 !== 0 ? "bg-slate-50" : "bg-white")}>
                        <div className="max-w-5xl mx-auto px-4">
                            <div className="flex flex-col items-center justify-center text-center mb-20">
                                <div className="space-y-4">
                                    <div className="flex flex-col items-center gap-4">
                                        <div className="h-2 w-24 bg-indigo-600 rounded-full" />
                                        <h3 className="text-4xl md:text-5xl font-black text-slate-900 italic uppercase tracking-tighter">{cat.name} Mastery</h3>
                                    </div>
                                    <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-[10px]">Top rated courses in this track</p>
                                </div>
                                <Link to={`/courses?category=${cat.name}`} className="mt-8">
                                    <Button variant="ghost" className="px-10 py-6 border-2 border-slate-200 hover:border-indigo-600 text-slate-600 font-black uppercase tracking-widest text-xs rounded-2xl">
                                        View All <ChevronRight size={18} className="ml-2" />
                                    </Button>
                                </Link>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
                                {getCoursesByCategory(cat.name).map((course) => (
                                    <CourseCard key={course.id} course={course} />
                                ))}
                            </div>
                        </div>
                    </section>
                )
            ))}

            {/* Premium Support / Contact Section */}
            <section id="contact" className="py-40 px-6 bg-white overflow-hidden relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[100%] h-[100%] bg-indigo-600/5 blur-[150px] rounded-full -z-10" />
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
                        <div className="space-y-16">
                            <div className="space-y-6">
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    className="text-indigo-600 font-black uppercase tracking-[0.4em] text-xs"
                                >
                                    Get in Touch
                                </motion.div>
                                <h2 className="text-6xl font-black text-slate-900 italic uppercase tracking-tighter leading-tight">Expert Support<br />At Your Service</h2>
                                <p className="text-xl text-slate-500 max-w-md font-medium leading-relaxed italic">Our academic counselors are available to guide you through your career journey.</p>
                            </div>

                            <div className="space-y-10">
                                <ContactInfo icon={Phone} title="Direct Hotline" content="+880 1601-929244" />
                                <ContactInfo icon={Mail} title="Support Email" content="support@edumentorbd.com" />
                                <ContactInfo icon={Globe} title="Regional Office" content="Mirpur-10, Dhaka - 1216" />
                            </div>
                        </div>

                        <motion.form
                            initial={{ opacity: 0, scale: 0.95 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            onSubmit={handleContactSubmit}
                            className="bg-white p-12 rounded-[3.5rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.12)] border border-slate-100 space-y-8"
                        >
                            <div className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                                        <input
                                            required
                                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-5 text-slate-900 focus:bg-white focus:border-indigo-600 outline-none transition-all placeholder:text-slate-300 font-bold"
                                            placeholder="Noman"
                                            value={contactData.name}
                                            onChange={e => setContactData({ ...contactData, name: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Contact Info</label>
                                        <input
                                            required
                                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-5 text-slate-900 focus:bg-white focus:border-indigo-600 outline-none transition-all placeholder:text-slate-300 font-bold"
                                            placeholder="Email or Phone"
                                            value={contactData.contactInfo}
                                            onChange={e => setContactData({ ...contactData, contactInfo: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Message</label>
                                    <textarea
                                        required
                                        rows={4}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-5 text-slate-900 focus:bg-white focus:border-indigo-600 outline-none transition-all placeholder:text-slate-300 font-bold resize-none"
                                        placeholder="How can we help?"
                                        value={contactData.message}
                                        onChange={e => setContactData({ ...contactData, message: e.target.value })}
                                    />
                                </div>
                            </div>
                            <Button
                                type="submit"
                                size="lg"
                                className="w-full py-8 group shadow-2xl shadow-indigo-600/30 font-black uppercase tracking-widest"
                                isLoading={isSubmitting}
                            >
                                Send Message <Send className="ml-3 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" size={20} />
                            </Button>
                        </motion.form>
                    </div>
                </div>
            </section>
        </div>
    );
};

const PublicStat = ({ label, value, color }: { label: string, value: string, color: string }) => (
    <div className="text-center group">
        <h4 className={clsx(
            "text-6xl md:text-7xl font-black italic tracking-tighter mb-2 transition-transform group-hover:scale-110",
            color === 'emerald' ? 'text-emerald-500' :
                color === 'indigo' ? 'text-indigo-500' :
                    color === 'amber' ? 'text-amber-500' : 'text-rose-500'
        )}>
            {value}
        </h4>
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] font-secondary">{label}</p>
    </div>
);

const ContactInfo = ({ icon: Icon, title, content }: { icon: any, title: string, content: string }) => (
    <div className="flex items-center gap-10 group cursor-default">
        <div className="w-20 h-20 rounded-3xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 shadow-2xl shadow-slate-200/50 group-hover:bg-indigo-600 group-hover:text-white group-hover:rotate-6 transition-all duration-500">
            <Icon size={32} />
        </div>
        <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">{title}</p>
            <p className="text-2xl font-black text-slate-900 tracking-tighter italic">{content}</p>
        </div>
    </div>
);

const CategoryIcon = ({ name, size }: { name: string, size?: number }) => {
    switch (name) {
        case 'JSC': return <Calculator size={size} />;
        case 'SSC': return <School size={size} />;
        case 'HSC': return <GraduationCap size={size} />;
        case 'Admission': return <Rocket size={size} />;
        case 'Skill Development':
        case 'Computer Programming': return <Laptop size={size} />;
        case 'Job Preparation':
        case 'Graphics Design': return <Briefcase size={size} />;
        case 'Web Design': return <Globe size={size} />;
        case 'Digital Marketing': return <Zap size={size} />;
        case 'SEO': return <Search size={size} />;
        default: return <GraduationCap size={size} />;
    }
};

export default Home;
