import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, LayoutDashboard, LogOut } from 'lucide-react';
import { Button } from '../UI';
import { useAuth } from '../../hooks/useAuth';

const Navbar: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const getDashboardPath = () => {
        if (!user?.role) return '/';
        if (user.role === 'Admin') return '/admin/dashboard';
        if (user.role === 'Teacher') return '/teacher/dashboard';
        return '/student/dashboard';
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className="fixed top-0 w-full z-[100] bg-white/95 backdrop-blur-xl border-b border-slate-100 shadow-sm">
            <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between w-full">
                <Link to="/" className="flex items-center gap-2 group cursor-pointer">
                    <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-600/10 group-hover:scale-110 transition-transform">
                        <GraduationCap className="text-white" size={24} />
                    </div>
                    <span className="text-xl font-black text-slate-900 uppercase tracking-tighter">
                        <span className="text-emerald-500">Edu</span>Mentor<span className="text-slate-900">BD</span>
                    </span>
                </Link>

                <div className="hidden md:flex items-center gap-8 text-[11px] font-black uppercase tracking-widest text-slate-500">
                    <Link to="/" className="hover:text-emerald-600 transition-colors">Home</Link>
                    <Link to="/courses" className="hover:text-emerald-600 transition-colors">Courses</Link>
                </div>

                {user ? (
                    <div className="flex items-center gap-4">
                        <span className="hidden sm:inline text-[11px] font-black uppercase tracking-widest text-slate-500">
                            {user.username}
                        </span>
                        <Button
                            variant="primary"
                            size="sm"
                            className="bg-emerald-600 hover:bg-emerald-700 rounded-full shadow-emerald-600/20 shadow-lg px-5 flex items-center gap-2"
                            onClick={() => navigate(getDashboardPath())}
                        >
                            <LayoutDashboard size={16} /> Dashboard
                        </Button>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-rose-500 transition-colors"
                        >
                            <LogOut size={14} /> Logout
                        </button>
                    </div>
                ) : (
                    <div className="flex items-center gap-6">
                        <Link to="/login" className="text-[11px] font-black uppercase tracking-widest text-slate-500 hover:text-emerald-600 transition-colors">
                            Log in
                        </Link>
                        <Link to="/register">
                            <Button variant="primary" size="sm" className="bg-emerald-600 hover:bg-emerald-700 rounded-full shadow-emerald-600/20 shadow-xl px-8">
                                Register
                            </Button>
                        </Link>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
