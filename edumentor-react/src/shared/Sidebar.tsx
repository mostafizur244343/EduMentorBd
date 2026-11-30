import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    LogOut,
    GraduationCap
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import clsx from 'clsx';

interface SidebarItem {
    label: string;
    path: string;
    icon: React.ElementType;
    badge?: string;
}

interface SidebarProps {
    items: SidebarItem[];
    roleName: string;
}

const Sidebar: React.FC<SidebarProps> = ({ items, roleName }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <motion.div
            initial={{ x: -250 }}
            animate={{ x: 0 }}
            className="w-64 h-screen bg-white flex flex-col border-r border-slate-200 shadow-sm"
        >
            <div className="p-6 border-b border-slate-200 flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-md shadow-indigo-500/20">
                    <GraduationCap className="text-white" size={24} />
                </div>
                <div>
                    <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">
                        EduMentor
                    </h1>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Bangladesh Edition</p>
                </div>
            </div>

            <div className="p-4 border-b border-slate-200">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                    <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-500 font-bold border border-indigo-100">
                        {user?.username ? user.username[0].toUpperCase() : 'U'}
                    </div>
                    <div className="overflow-hidden">
                        <p className="text-sm font-semibold text-slate-900 truncate">{user?.username}</p>
                        <p className="text-[10px] font-bold text-slate-500 uppercase">{roleName}</p>
                    </div>
                </div>
            </div>

            <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1 bg-white">
                {items.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => clsx(
                            "flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-300 text-sm",
                            isActive
                                ? "bg-indigo-50 text-indigo-600 border border-indigo-100"
                                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        )}
                    >
                        <item.icon size={20} />
                        <span className="flex-1">{item.label}</span>
                        {item.badge && (
                            <span className="px-2 py-0.5 text-[10px] font-bold bg-pink-500/10 text-pink-500 rounded-full border border-pink-500/20">
                                {item.badge}
                            </span>
                        )}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-slate-200 bg-white">
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-rose-500 hover:bg-rose-50 transition-all duration-300 group text-sm"
                >
                    <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" />
                    <span>Sign Out</span>
                </button>
            </div>
        </motion.div>
    );
};

export default Sidebar;
