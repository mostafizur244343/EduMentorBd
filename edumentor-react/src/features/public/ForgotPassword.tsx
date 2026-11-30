import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ShieldCheck, ArrowRight, KeyRound, RefreshCcw } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const ForgotPassword: React.FC = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [userId, setUserId] = useState('');
    const [identifier, setIdentifier] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');

    const handleRequestOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const { data } = await api.post('/auth/request-otp', { identifier });
            setUserId(data.userId);
            setStep(2);
            toast.success("OTP sent! Check console for debug info.");
            console.log('DEV MODE OTP:', data.debugOtp);
        } catch (error: any) {
            toast.error(error.response?.data || "User not found");
        } finally {
            setIsLoading(false);
        }
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await api.post('/auth/reset-password', {
                userId,
                otp,
                newPassword
            });
            toast.success("Password reset successfully!");
            navigate('/login');
        } catch (error: any) {
            toast.error(error.response?.data || "Invalid OTP or request failed");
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
                        src="https://images.unsplash.com/photo-1454165833767-13143896b369?q=80&w=2070&auto=format&fit=crop"
                        className="w-full h-full object-cover opacity-30 grayscale"
                        alt="Background"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />
                </div>

                <div className="relative z-10 text-white max-w-lg text-center">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8 }}
                    >
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                            className="w-32 h-32 bg-white/10 backdrop-blur-xl rounded-full flex items-center justify-center mb-10 border border-white/10 mx-auto"
                        >
                            <ShieldCheck size={48} className="text-white" />
                        </motion.div>
                        <h2 className="text-6xl font-black mb-8 leading-tight tracking-tight italic uppercase">
                            Secure <span className="text-emerald-500 text-7xl block">Recovery</span>
                        </h2>
                        <p className="text-slate-300 text-xl font-bold italic leading-relaxed">
                            Don't worry, even expert mentors forget sometimes. We'll help you get back to your dashboard in no time.
                        </p>
                    </motion.div>
                </div>
            </div>

            {/* Right Side: Form */}
            <div className="flex-1 flex items-center justify-center p-8 md:p-12 lg:p-20 relative">
                <div className="absolute top-0 right-0 w-full h-full overflow-hidden -z-10 opacity-50">
                    <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-500/10 blur-[120px] rounded-full" />
                    <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/10 blur-[120px] rounded-full" />
                </div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="w-full max-w-md"
                >
                    <div className="text-left mb-12">
                        <h1 className="text-5xl font-black text-slate-900 mb-4 tracking-tight uppercase italic">Reset</h1>
                        <p className="text-slate-400 font-bold italic">
                            {step === 1 ? "Enter your email or phone to receive an OTP code." : "Enter the code sent to you & set your new password."}
                        </p>
                    </div>

                    <AnimatePresence mode="wait">
                        {step === 1 ? (
                            <motion.form
                                key="step1"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                onSubmit={handleRequestOtp}
                                className="space-y-8"
                            >
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Account Identifier</label>
                                    <div className="relative group">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-600 transition-colors" size={18} />
                                        <input
                                            type="text"
                                            required
                                            placeholder="Email or Phone Number"
                                            value={identifier}
                                            onChange={(e) => setIdentifier(e.target.value)}
                                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500/20 transition-all font-bold"
                                        />
                                    </div>
                                </div>
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-5 rounded-2xl shadow-xl shadow-emerald-600/20 transition-all active:scale-95 flex items-center justify-center gap-4 uppercase tracking-[0.3em] text-xs disabled:opacity-40"
                                >
                                    {isLoading ? 'Sending...' : 'Send OTP Code'}
                                    {!isLoading && <ArrowRight size={20} />}
                                </button>
                            </motion.form>
                        ) : (
                            <motion.form
                                key="step2"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                onSubmit={handleResetPassword}
                                className="space-y-6"
                            >
                                <div className="space-y-5">
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">OTP Code</label>
                                        <div className="relative group">
                                            <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-600 transition-colors" size={18} />
                                            <input
                                                type="text"
                                                required
                                                placeholder="6-digit code"
                                                value={otp}
                                                onChange={(e) => setOtp(e.target.value)}
                                                className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500/20 transition-all font-black tracking-[0.5em] text-center"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">New Password</label>
                                        <div className="relative group">
                                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-600 transition-colors" size={18} />
                                            <input
                                                type="password"
                                                required
                                                placeholder="••••••••"
                                                value={newPassword}
                                                onChange={(e) => setNewPassword(e.target.value)}
                                                className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500/20 transition-all font-bold"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-5 rounded-2xl shadow-xl shadow-emerald-600/20 transition-all active:scale-95 flex items-center justify-center gap-4 uppercase tracking-[0.3em] text-xs disabled:opacity-40"
                                >
                                    {isLoading ? 'Resetting...' : 'Set New Password'}
                                    {!isLoading && <ShieldCheck size={20} />}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setStep(1)}
                                    className="w-full text-slate-400 hover:text-emerald-600 font-black text-[9px] tracking-[0.3em] uppercase flex items-center justify-center gap-3 transition-colors pt-4"
                                >
                                    <RefreshCcw size={14} /> Resend OTP
                                </button>
                            </motion.form>
                        )}
                    </AnimatePresence>

                    <div className="mt-12 text-center text-sm">
                        <span className="text-slate-400 font-bold italic">Remembered it? </span>
                        <Link to="/login" className="text-emerald-600 font-black hover:underline ml-2 uppercase tracking-widest text-xs transition-colors">Back to Login</Link>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default ForgotPassword;
