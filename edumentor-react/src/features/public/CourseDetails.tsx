import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion as m, AnimatePresence } from 'framer-motion';
import {
    Video, Star, Users, CheckCircle, ArrowRight,
    Phone, PlayCircle, Clock, Info, ShieldCheck, X, BookOpen
} from 'lucide-react';
import courseService from '../../services/course.service';
import reviewService from '../../services/review.service';
import { useAuth } from '../../hooks/useAuth';
import toast from 'react-hot-toast';

const CourseDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [course, setCourse] = useState<any>(null);
    const [reviews, setReviews] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showEnrollModal, setShowEnrollModal] = useState(false);
    const [agreedToTerms, setAgreedToTerms] = useState(false);

    const features = [
        'Full Syllabus Coverage',
        'Live Interactive Classes',
        'PDF Lecture Notes',
        'Chapter-wise Exams',
        'Solve Classes'
    ];

    useEffect(() => {
        const loadData = async () => {
            if (!id) return;
            try {
                const [courseData, reviewsData] = await Promise.all([
                    courseService.getCourseById(Number(id)),
                    reviewService.getCourseReviews(Number(id))
                ]);
                setCourse(courseData);
                setReviews(reviewsData);
            } catch (error) {
                console.error('Failed to load course details:', error);
                toast.error("Failed to load course details");
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [id]);

    const handleEnrollClick = () => {
        if (!user) {
            toast.error("Please login to enroll");
            navigate('/login', { state: { from: `/courses/${id}` } });
            return;
        }
        setShowEnrollModal(true);
    };

    const handleProceedToPayment = () => {
        setShowEnrollModal(false);
        navigate(`/student/payment/${id}`);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />
                    <p className="text-slate-500 font-medium animate-pulse">Loading Course Details...</p>
                </div>
            </div>
        );
    }

    if (!course) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white text-slate-900">
                <div className="text-center">
                    <h2 className="text-3xl font-black mb-4">Course Not Found</h2>
                    <Link to="/courses" className="text-indigo-600 font-black hover:underline uppercase tracking-widest text-sm">Back to Courses</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white pb-20">
            {/* Hero Section */}
            <div className="relative pt-32 pb-24 overflow-hidden bg-slate-50/50">
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute top-0 right-0 w-[50%] h-[50%] bg-indigo-600/5 blur-[120px] rounded-full" />
                    <img
                        src={course.thumbnailUrl || 'https://via.placeholder.com/1920x1080'}
                        className="absolute inset-0 w-full h-full object-cover opacity-[0.03] filter blur-xl scale-110"
                        alt=""
                    />
                </div>

                <div className="max-w-7xl mx-auto px-6 relative z-10">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <m.div
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                        >
                            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-600 text-xs font-black uppercase tracking-widest mb-6 border border-indigo-100">
                                <BookOpen size={14} />
                                {course.category}
                            </span>
                            <h1 className="text-4xl md:text-6xl font-black text-slate-900 mb-6 leading-tight tracking-tight italic">
                                {course.title}
                            </h1>
                            <p className="text-slate-500 text-lg md:text-xl font-medium mb-8 leading-relaxed max-w-xl italic">
                                Complete Academic Solution | Batch 2026. Empowering the next generation of scholars.
                            </p>

                            <div className="flex flex-wrap gap-6 text-slate-400 font-black text-[10px] uppercase tracking-[0.2em]">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                                        <Video size={16} />
                                    </div>
                                    <span>50+ HD Videos</span>
                                </div>
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-500">
                                        <Star size={16} />
                                    </div>
                                    <span>{course.averageRating?.toFixed(1) || '0.0'} ({reviews.length} Reviews)</span>
                                </div>
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-500">
                                        <Users size={16} />
                                    </div>
                                    <span>{course.enrollmentCount || 0}+ Enrolled</span>
                                </div>
                            </div>
                        </m.div>

                        <m.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="hidden lg:block aspect-video rounded-3xl overflow-hidden border border-slate-200 shadow-2xl relative group cursor-pointer"
                        >
                            <img
                                src={course.thumbnailUrl || 'https://via.placeholder.com/800x450'}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                alt={course.title}
                            />
                            <div className="absolute inset-0 bg-slate-900/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-[2px]">
                                <div className="w-20 h-20 bg-white shadow-2xl rounded-full flex items-center justify-center text-indigo-600 scale-90 group-hover:scale-100 transition-transform">
                                    <PlayCircle size={48} />
                                </div>
                            </div>
                        </m.div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-6 mt-12">
                <div className="grid lg:grid-cols-3 gap-12">
                    {/* Left Column */}
                    <div className="lg:col-span-2 space-y-12">
                        {/* Description */}
                        <m.section
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm"
                        >
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                                    <Info size={20} />
                                </div>
                                <h3 className="text-2xl font-black text-slate-900 tracking-tight italic">About This Course</h3>
                            </div>
                            <p className="text-slate-500 leading-relaxed font-medium text-lg italic">
                                {course.description}
                            </p>
                        </m.section>

                        {/* Instructors */}
                        <m.section
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm"
                        >
                            <div className="flex items-center gap-3 mb-8">
                                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                                    <Users size={20} />
                                </div>
                                <h3 className="text-2xl font-black text-slate-900 tracking-tight italic">Course Instructors</h3>
                            </div>
                            <div className="grid sm:grid-cols-2 gap-6">
                                {(course.teachers || [{ fullName: course.teacherName }]).map((t: any, i: number) => (
                                    <div key={i} className="flex items-center gap-4 p-5 rounded-[2rem] bg-slate-50 border border-slate-100 hover:border-indigo-200 hover:bg-white transition-all duration-300 group">
                                        <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center text-indigo-600 border border-slate-200 shadow-sm group-hover:scale-110 transition-transform">
                                            <ShieldCheck size={32} />
                                        </div>
                                        <div>
                                            <h4 className="text-slate-900 font-black text-lg italic tracking-tight">{t.fullName || 'Senior Mentor'}</h4>
                                            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">Subject Expert</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </m.section>

                        {/* Helpline */}
                        <m.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            className="bg-indigo-600 rounded-[2.5rem] p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl shadow-indigo-600/20"
                        >
                            <div>
                                <p className="text-indigo-100 text-[10px] font-black uppercase tracking-[0.3em] mb-3">Need help enrolling?</p>
                                <h3 className="text-4xl font-black text-white flex items-center gap-4 italic tracking-tight">
                                    <Phone className="text-white/80 animate-bounce" size={32} />
                                    01601929244
                                </h3>
                            </div>
                            <div className="text-center md:text-right bg-white/10 backdrop-blur-md px-8 py-4 rounded-2xl border border-white/10">
                                <p className="text-white font-black text-lg uppercase tracking-widest leading-none mb-1">Sat - Thu Available</p>
                                <span className="text-indigo-100 font-bold text-xs">10 AM - 10 PM</span>
                            </div>
                        </m.div>

                        {/* Reviews */}
                        {reviews.length > 0 && (
                            <m.section
                                initial={{ opacity: 0 }}
                                whileInView={{ opacity: 1 }}
                                className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm"
                            >
                                <div className="flex items-center justify-between mb-10">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-500">
                                            <Star size={20} />
                                        </div>
                                        <h3 className="text-2xl font-black text-slate-900 tracking-tight italic">Student Testimonials</h3>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-3xl font-black text-slate-900 italic">{course.averageRating?.toFixed(1)}</span>
                                        <span className="text-slate-400 font-black text-sm ml-1">/ 5.0</span>
                                    </div>
                                </div>
                                <div className="space-y-6">
                                    {reviews.map((r, i) => (
                                        <div key={i} className="p-8 rounded-[2rem] bg-slate-50 border border-slate-100 relative group transition-all hover:bg-white hover:shadow-xl hover:shadow-slate-200/50">
                                            <div className="flex items-center gap-4 mb-5">
                                                <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 overflow-hidden flex items-center justify-center shadow-sm">
                                                    {r.profilePictureUrl ? <img src={r.profilePictureUrl} className="w-full h-full object-cover" /> : <Users size={28} className="text-slate-300" />}
                                                </div>
                                                <div>
                                                    <h5 className="text-slate-900 font-black italic tracking-tight text-lg">{r.studentName}</h5>
                                                    <div className="flex gap-1 mt-0.5">
                                                        {[...Array(5)].map((_, idx) => (
                                                            <Star key={idx} size={12} className={idx < r.rating ? "text-amber-500 fill-amber-500" : "text-slate-200"} />
                                                        ))}
                                                    </div>
                                                </div>
                                                <span className="ml-auto text-[10px] font-black text-slate-400 uppercase tracking-widest">{new Date(r.createdAt).toLocaleDateString()}</span>
                                            </div>
                                            <p className="text-slate-500 font-medium italic leading-relaxed text-lg">"{r.comment}"</p>
                                        </div>
                                    ))}
                                </div>
                            </m.section>
                        )}
                    </div>

                    {/* Right Column / Sticky Enrollment */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-32 space-y-6">
                            <m.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-2xl shadow-slate-200/50 overflow-hidden group"
                            >
                                <div className="relative aspect-video rounded-2xl overflow-hidden mb-8 border border-slate-100 lg:hidden">
                                    <img src={course.thumbnailUrl} className="w-full h-full object-cover" alt="" />
                                </div>

                                <div className="space-y-8">
                                    <div className="flex items-center justify-between">
                                        <span className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px]">Enrollment Fee</span>
                                        <span className="text-4xl font-black text-slate-900 italic tracking-tight">৳{course.price.toLocaleString()}</span>
                                    </div>

                                    <button
                                        onClick={handleEnrollClick}
                                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-5 rounded-[2rem] shadow-2xl shadow-indigo-600/30 transition-all active:scale-95 flex items-center justify-center gap-4 uppercase tracking-[0.2em] text-xs"
                                    >
                                        Enroll Now <ArrowRight size={20} />
                                    </button>

                                    <div className="space-y-6 pt-8 border-t border-slate-50">
                                        <h4 className="text-slate-900 font-black text-[10px] uppercase tracking-[0.3em] flex items-center gap-3">
                                            <div className="w-6 h-6 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                                                <CheckCircle size={14} />
                                            </div>
                                            What you get:
                                        </h4>
                                        <ul className="space-y-4">
                                            {features.map((feat, i) => (
                                                <li key={i} className="flex items-center gap-4 text-slate-500 text-sm font-black italic tracking-tight group-hover:text-slate-700 transition-colors">
                                                    <div className="w-2 h-2 rounded-full bg-indigo-600 shadow-[0_0_10px_rgba(79,70,229,0.5)]" />
                                                    {feat}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            </m.div>

                            <div className="bg-white p-6 rounded-3xl border border-slate-100 flex items-center gap-5 hover:border-indigo-200 transition-all cursor-pointer shadow-sm">
                                <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 border border-indigo-100">
                                    <Clock size={28} />
                                </div>
                                <div>
                                    <p className="text-slate-900 font-black text-[10px] uppercase tracking-[0.2em] mb-0.5">Lifetime Access</p>
                                    <p className="text-slate-400 text-xs font-black italic tracking-tight">Enroll once, learn forever.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Enrollment Modal */}
            <AnimatePresence>
                {showEnrollModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                        <m.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowEnrollModal(false)}
                            className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
                        />
                        <m.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="bg-white max-w-lg w-full p-10 relative z-10 border border-slate-100 rounded-[3rem] shadow-3xl"
                        >
                            <button
                                onClick={() => setShowEnrollModal(false)}
                                className="absolute right-8 top-8 text-slate-300 hover:text-slate-900 transition-colors"
                            >
                                <X size={28} />
                            </button>

                            <h2 className="text-4xl font-black text-slate-900 mb-8 italic tracking-tight uppercase">Confirm Enrollment</h2>

                            <div className="flex gap-6 p-6 rounded-[2rem] bg-slate-50 border border-slate-100 mb-10">
                                <img
                                    src={course.thumbnailUrl || 'https://via.placeholder.com/100x100'}
                                    className="w-24 h-24 object-cover rounded-2xl shadow-lg border border-white"
                                    alt=""
                                />
                                <div className="flex-1">
                                    <h5 className="text-slate-900 font-black italic tracking-tight text-lg mb-2">{course.title}</h5>
                                    <span className="inline-block px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-[0.2em] mb-3 border border-indigo-100">
                                        {course.category}
                                    </span>
                                    <p className="text-indigo-600 font-black italic text-xl tracking-tight">৳{course.price.toLocaleString()}</p>
                                </div>
                            </div>

                            <div className="space-y-4 mb-10">
                                <div className="flex justify-between items-center text-slate-400 font-black uppercase tracking-[0.2em] text-[10px] pb-5 border-b border-slate-50">
                                    <span>Course Fee:</span>
                                    <span className="text-slate-900">৳{course.price.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center text-2xl font-black italic tracking-tight">
                                    <span className="text-slate-400">Total Payable:</span>
                                    <span className="text-indigo-600 underline underline-offset-8 decoration-indigo-600/20">৳{course.price.toLocaleString()}</span>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <label className="flex items-start gap-4 cursor-pointer group">
                                    <div className="relative mt-1">
                                        <input
                                            type="checkbox"
                                            checked={agreedToTerms}
                                            onChange={() => setAgreedToTerms(!agreedToTerms)}
                                            className="peer sr-only"
                                        />
                                        <div className="w-6 h-6 border-2 border-slate-200 rounded-lg transition-all peer-checked:bg-indigo-600 peer-checked:border-indigo-600 flex items-center justify-center shadow-sm">
                                            {agreedToTerms && <CheckCircle size={14} className="text-white" />}
                                        </div>
                                    </div>
                                    <span className="text-slate-400 text-sm font-black italic tracking-tight leading-relaxed transition-colors group-hover:text-slate-600">
                                        By clicking "Proceed to Payment", I agree to the <Link to="/terms" className="text-indigo-600 hover:underline">Terms of Service</Link> and <Link to="/privacy" className="text-indigo-600 hover:underline">Privacy Policy</Link>.
                                    </span>
                                </label>

                                <button
                                    disabled={!agreedToTerms}
                                    onClick={handleProceedToPayment}
                                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-black py-5 rounded-[2rem] shadow-2xl shadow-indigo-600/30 transition-all flex items-center justify-center gap-4 uppercase tracking-[0.2em] text-xs"
                                >
                                    Proceed to Payment <ArrowRight size={20} />
                                </button>
                            </div>
                        </m.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default CourseDetails;
