import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    UserCheck,
    UserX,
    RefreshCw,
    Search,
    MoreVertical,
    CheckCircle,
    Crown,
    Users
} from 'lucide-react';
import adminService from '../../services/admin.service';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../shared/UI';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const UserManagement: React.FC = () => {
    const { user: currentUser } = useAuth();
    const [users, setUsers] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('All');

    const loadUsers = async () => {
        setIsLoading(true);
        try {
            const data = await adminService.getStaffUsers();
            setUsers(data);
        } catch (error) {
            toast.error('Failed to load users');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const handleToggleStatus = async (userId: string, fullName: string, isActive: boolean) => {
        if (userId === currentUser?.id) {
            toast.error('You cannot block yourself!');
            return;
        }

        const action = isActive ? 'block' : 'activate';
        if (!window.confirm(`Are you sure you want to ${action} ${fullName}?`)) return;

        try {
            await adminService.toggleUserStatus(userId);
            toast.success(`User ${isActive ? 'blocked' : 'activated'} successfully`);
            setUsers(users.map(u => u.id === userId ? { ...u, isActive: !isActive } : u));
        } catch (error) {
            toast.error('Failed to change user status');
        }
    };

    const handleVerifyTeacher = async (userId: string, fullName: string) => {
        if (!window.confirm(`Verify and approve ${fullName} as an instructor?`)) return;

        try {
            await adminService.verifyTeacher(userId);
            toast.success('Teacher verified successfully!');
            loadUsers();
        } catch (error) {
            toast.error('Failed to verify teacher');
        }
    };

    const filteredUsers = users.filter(u => {
        const matchesSearch = u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole = roleFilter === 'All' || u.roles.includes(roleFilter);
        return matchesSearch && matchesRole;
    });

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4" />
                <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Retrieving secure records...</p>
            </div>
        );
    }

    return (
        <div className="space-y-10 animate-in fade-in duration-700 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-white italic">User Management</h1>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1 tracking-[0.2em]">Platform Staff & Security Control</p>
                </div>
                <div className="flex items-center gap-4">
                    <Button variant="ghost" onClick={loadUsers} className="h-12 border border-slate-800 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white">
                        <RefreshCw size={14} className="mr-2" /> Refresh
                    </Button>
                </div>
            </div>

            {/* Filters */}
            <div className="glass-card p-6 flex flex-col md:flex-row gap-6">
                <div className="flex-1 relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={18} />
                    <input
                        className="w-full bg-slate-900/50 border border-slate-800 rounded-xl py-4 pl-12 pr-4 text-white placeholder:text-slate-600 outline-none focus:border-indigo-500/50 transition-all font-medium"
                        placeholder="Search by name or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex bg-slate-900/50 p-1 rounded-xl border border-slate-800">
                    {['All', 'Admin', 'Teacher'].map((role) => (
                        <button
                            key={role}
                            onClick={() => setRoleFilter(role)}
                            className={clsx(
                                "px-8 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                                roleFilter === role ? "bg-indigo-600 text-white shadow-lg" : "text-slate-500 hover:text-slate-300"
                            )}
                        >
                            {role}
                        </button>
                    ))}
                </div>
            </div>

            {/* User List */}
            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-slate-900/50 border-b border-slate-800">
                                <th className="px-8 py-5 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Identiy</th>
                                <th className="px-8 py-5 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Roles</th>
                                <th className="px-8 py-5 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Status</th>
                                <th className="px-8 py-5 text-right text-[10px] font-black text-slate-500 uppercase tracking-widest">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                            <AnimatePresence>
                                {filteredUsers.map((user, idx) => (
                                    <motion.tr
                                        key={user.id}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.03 }}
                                        className={clsx(
                                            "hover:bg-white/[0.02] transition-colors group",
                                            user.isSuperAdmin && "bg-amber-500/[0.03]"
                                        )}
                                    >
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="relative">
                                                    <div className="w-12 h-12 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-black text-indigo-400 text-sm overflow-hidden">
                                                        {user.profilePictureUrl ? (
                                                            <img src={user.profilePictureUrl} alt="" className="w-full h-full object-cover" />
                                                        ) : (
                                                            user.fullName[0].toUpperCase()
                                                        )}
                                                    </div>
                                                    {user.isSuperAdmin && (
                                                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-amber-500 rounded-full flex items-center justify-center text-slate-950 border-2 border-slate-950">
                                                            <Crown size={10} fill="currentColor" />
                                                        </div>
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-slate-200 flex items-center gap-2">
                                                        {user.fullName}
                                                    </p>
                                                    <p className="text-[11px] text-slate-500 font-medium">{user.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-wrap gap-2">
                                                {user.roles.map((role: string) => (
                                                    <span key={role} className={clsx(
                                                        "px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border",
                                                        role === 'Admin' ? "bg-rose-500/10 text-rose-500 border-rose-500/20" :
                                                            role === 'Teacher' ? "bg-indigo-500/10 text-indigo-500 border-indigo-500/20" :
                                                                "bg-slate-500/10 text-slate-400 border-slate-500/20"
                                                    )}>
                                                        {role}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className={clsx(
                                                "px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border flex items-center gap-2 w-fit",
                                                user.isActive ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                                            )}>
                                                <div className={clsx("w-1.5 h-1.5 rounded-full", user.isActive ? "bg-emerald-400 animate-pulse" : "bg-rose-400")} />
                                                {user.isActive ? 'Active' : 'Blocked'}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center justify-end gap-3 text-white">
                                                {/* Verify Teacher Action */}
                                                {!user.isActive && user.roles.includes('Teacher') && (
                                                    <Button
                                                        variant="primary"
                                                        size="sm"
                                                        onClick={() => handleVerifyTeacher(user.id, user.fullName)}
                                                        className="h-9 px-4 rounded-lg text-[10px] font-black uppercase tracking-widest bg-emerald-600 hover:bg-emerald-500 border-none shadow-lg shadow-emerald-500/20"
                                                    >
                                                        <CheckCircle size={14} className="mr-1.5" /> Approve
                                                    </Button>
                                                )}

                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    disabled={user.isSuperAdmin || user.id === currentUser?.id}
                                                    onClick={() => handleToggleStatus(user.id, user.fullName, user.isActive)}
                                                    className={clsx(
                                                        "h-9 px-4 rounded-lg text-[10px] font-black uppercase tracking-widest border transition-all",
                                                        user.isActive
                                                            ? "text-rose-400 border-rose-500/10 hover:bg-rose-500/10"
                                                            : "text-emerald-400 border-emerald-500/10 hover:bg-emerald-500/10"
                                                    )}
                                                >
                                                    {user.isActive ? (
                                                        <><UserX size={14} className="mr-1.5" /> Block</>
                                                    ) : (
                                                        <><UserCheck size={14} className="mr-1.5" /> Activate</>
                                                    )}
                                                </Button>

                                                <Button variant="ghost" size="sm" className="p-2 text-slate-600 hover:text-white border border-transparent hover:border-slate-800 rounded-xl transition-all">
                                                    <MoreVertical size={18} />
                                                </Button>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                        </tbody>
                    </table>
                </div>
                {filteredUsers.length === 0 && (
                    <div className="p-20 text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <div className="w-20 h-20 bg-slate-900 border border-slate-800 rounded-3xl flex items-center justify-center mx-auto text-slate-700 mb-6">
                            <Users size={40} />
                        </div>
                        <h3 className="text-lg font-bold text-slate-400">No users found</h3>
                        <p className="text-sm text-slate-500 mt-2">Adjust your parameters to expand your search area.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default UserManagement;
