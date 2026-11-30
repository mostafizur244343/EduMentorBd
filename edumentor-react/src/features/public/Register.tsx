import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { User, ArrowRight, UserCheck, ShieldAlert } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const Register: React.FC = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [role, setRole] = useState<'Student' | 'Teacher'>('Student');
    const [formData, setFormData] = useState({
        fullName: '',
        userIdentifier: '',
        password: '',
        confirmPassword: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (formData.password !== formData.confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }

        setIsLoading(true);
        try {
            const payload = {
                fullName: formData.fullName,
                userIdentifier: formData.userIdentifier,
                password: formData.password,
                role: role
            };

            const response = await api.post('/auth/register', payload);

            if (role === 'Teacher') {
                toast.success(response.data.message || "Applied successfully! Wait for admin approval.");
                setFormData({ fullName: '', userIdentifier: '', password: '', confirmPassword: '' });
            } else {
                toast.success("Registration successful! Please login.");
                navigate('/login');
            }
        } catch (error: any) {
            const msg = error.response?.data?.message || error.response?.data || "Registration failed";
            toast.error(msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col md:flex-row bg-white relative overflow-hidden">
            {/* Left Side: Visual/Branding */}
            <div className="hidden md:flex md:w-1/2 relative bg-slate-900 overflow-hidden items-center justify-center p-20">
                <div className="absolute inset-0 z-0">
                    <img
                        src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=2070&auto=format&fit=crop"
                        className="w-full h-full object-cover opacity-30 grayscale"
                        alt="Background"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />
                </div>

                <div className="relative z-10 text-white max-w-lg">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <h2 className="text-6xl font-black mb-8 leading-tight tracking-tight italic">
                            Join our <span className="text-emerald-500 text-7xl block">Community</span>
                        </h2>
                        <p className="text-slate-300 text-xl font-bold italic leading-relaxed">
                            Access premium batches, track your progress with interactive exams, and get mentored by industry experts.
                        </p>

                        <div className="mt-12 space-y-6">
                            {[
                                "50+ Premium Courses",
                                "Expert Mentorship",
                                "Lifetime Access",
                                "Verified Certificates"
                            ].map((item, i) => (
                                <div key={i} className="flex items-center gap-4 text-slate-400 font-black uppercase tracking-[0.2em] text-[10px]">
                                    <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    </div>
                                    {item}
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Right Side: Form */}
            <div className="flex-1 flex items-center justify-center p-8 md:p-12 lg:px-20 py-24 relative overflow-y-auto">
                <div className="absolute top-0 right-0 w-full h-full overflow-hidden -z-10 opacity-50">
                    <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-500/10 blur-[120px] rounded-full" />
                    <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/10 blur-[120px] rounded-full" />
                </div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="w-full max-w-md"
                >
                    <div className="text-left mb-10">
                        <h1 className="text-5xl font-black text-slate-900 mb-4 tracking-tight uppercase italic">Sign Up</h1>
                        <p className="text-slate-400 font-bold italic">Start your transformation today.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Role Selector */}
                        <div className="flex p-1.5 bg-slate-50 rounded-2xl border border-slate-100 mb-8">
                            <button
                                type="button"
                                onClick={() => setRole('Student')}
                                className={`flex-1 flex items-center justify-center gap-3 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${role === 'Student'
                                    ? 'bg-white text-emerald-600 shadow-sm border border-slate-100'
                                    : 'text-slate-400 hover:text-slate-600'
                                    }`}
                            >
                                <User size={14} /> Student
                            </button>
                            <button
                                type="button"
                                onClick={() => setRole('Teacher')}
                                className={`flex-1 flex items-center justify-center gap-3 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${role === 'Teacher'
                                    ? 'bg-white text-emerald-600 shadow-sm border border-slate-100'
                                    : 'text-slate-400 hover:text-slate-600'
                                    }`}
                            >
                                <UserCheck size={14} /> Teacher
                            </button>
                        </div>

                        <div className="space-y-5">
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Full Name</label>
                                <input
                                    type="text"
                                    name="fullName"
                                    required
                                    placeholder="e.g. Ferdous Wahid"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-6 pr-4 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500/20 transition-all font-bold"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Email or Phone</label>
                                <input
                                    type="text"
                                    name="userIdentifier"
                                    required
                                    placeholder="e.g. 017xxxxxxxx"
                                    value={formData.userIdentifier}
                                    onChange={handleChange}
                                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-6 pr-4 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500/20 transition-all font-bold"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Password</label>
                                    <input
                                        type="password"
                                        name="password"
                                        required
                                        placeholder="••••••••"
                                        value={formData.password}
                                        onChange={handleChange}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-6 pr-4 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500/20 transition-all font-bold"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Confirm</label>
                                    <input
                                        type="password"
                                        name="confirmPassword"
                                        required
                                        placeholder="••••••••"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-6 pr-4 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500/20 transition-all font-bold"
                                    />
                                </div>
                            </div>
                        </div>

                        {role === 'Teacher' && (
                            <div className="p-5 bg-amber-50 border border-amber-100 rounded-2xl flex items-start gap-4">
                                <ShieldAlert size={18} className="text-amber-500 shrink-0" />
                                <p className="text-amber-800 text-[10px] font-black italic uppercase leading-relaxed tracking-wider">
                                    Teacher accounts require manual verification by administrators.
                                </p>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-5 rounded-2xl shadow-xl shadow-emerald-600/20 transition-all active:scale-95 flex items-center justify-center gap-4 uppercase tracking-[0.3em] text-xs disabled:opacity-40"
                        >
                            {isLoading ? 'Processing...' : (role === 'Teacher' ? 'Apply Now' : 'Register Now')}
                            {!isLoading && <ArrowRight size={20} />}
                        </button>
                    </form>

                    <div className="mt-12 text-center text-sm">
                        <span className="text-slate-400 font-bold italic">Already have an account? </span>
                        <Link to="/login" className="text-emerald-600 font-black hover:underline ml-2 uppercase tracking-widest text-xs">Sign In here</Link>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Register;
