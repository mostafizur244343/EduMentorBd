import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Button, Input } from '../../shared/UI';
import toast from 'react-hot-toast';

const Login: React.FC = () => {
    const { login, user } = useAuth();
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [credentials, setCredentials] = useState({ email: '', password: '' });

    useEffect(() => {
        if (!user) return;

        if (user.role === 'Admin') {
            navigate('/admin/dashboard', { replace: true });
        } else if (user.role === 'Teacher') {
            navigate('/teacher/dashboard', { replace: true });
        } else {
            navigate('/student/dashboard', { replace: true });
        }
    }, [user, navigate]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const user = await login(credentials);
            toast.success('Welcome back to EduMentorBD!');

            // Role-based redirection
            if (user?.role === 'Admin') {
                navigate('/admin');
            } else if (user?.role === 'Teacher') {
                navigate('/teacher');
            } else {
                navigate('/student/dashboard');
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Invalid credentials. Please try again.');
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
                        src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop"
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
                            Welcome <span className="text-emerald-500 text-7xl block">Back!</span>
                        </h2>
                        <p className="text-slate-300 text-xl font-bold italic leading-relaxed">
                            Log in to access your dashboard, track progress, and continue learning with the best mentored courses in Bangladesh.
                        </p>
                    </motion.div>
                </div>
            </div>

            {/* Right Side: Form */}
            <div className="flex-1 flex items-center justify-center p-8 md:p-12 lg:p-20 relative">
                {/* Ambient Glows for light mode */}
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
                        <h1 className="text-5xl font-black text-slate-900 mb-4 tracking-tight uppercase italic">Sign In</h1>
                        <p className="text-slate-400 font-bold italic">Enter your credentials to access your account.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Email or Phone Number</label>
                            <Input
                                type="email"
                                placeholder="e.g. admin@edumentor.com"
                                icon={Mail}
                                required
                                value={credentials.email}
                                onChange={(e) => setCredentials(prev => ({ ...prev, email: e.target.value }))}
                                className="bg-slate-50 border-slate-100 focus:bg-white text-slate-900"
                            />
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-end px-1">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Password</label>
                                <Link to="/forgot-password" title="Forgot Password?" className="text-[9px] font-black uppercase tracking-widest text-emerald-600 hover:underline">Forgot Password?</Link>
                            </div>
                            <Input
                                type="password"
                                placeholder="••••••••"
                                icon={Lock}
                                required
                                value={credentials.password}
                                onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
                                className="bg-slate-50 border-slate-100 focus:bg-white text-slate-900"
                            />
                        </div>

                        <Button
                            type="submit"
                            className="w-full bg-emerald-600 hover:bg-emerald-700 shadow-2xl shadow-emerald-600/20 py-6 rounded-2xl uppercase tracking-[0.3em] text-xs font-black"
                            size="lg"
                            isLoading={isLoading}
                        >
                            Login
                        </Button>
                    </form>

                    <div className="mt-12 text-center text-sm">
                        <span className="text-slate-400 font-bold italic">Don't have an account? </span>
                        <Link to="/register" className="text-emerald-600 font-black hover:underline ml-2 uppercase tracking-widest text-xs">Register here</Link>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Login;
