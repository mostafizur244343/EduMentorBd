import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
    Users,
    BookOpen,
    Award,
    DollarSign,
    Activity,
    ArrowUpRight,
    ChevronRight
} from 'lucide-react';
import {
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area
} from 'recharts';
import adminService, { AdminDashboardData } from '../../services/admin.service';
import { Button } from '../../shared/UI';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const AdminDashboard: React.FC = () => {
    const [data, setData] = useState<AdminDashboardData | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            try {
                const dashboardData = await adminService.getDashboardData();
                setData(dashboardData);
            } catch (error) {
                toast.error('Failed to load dashboard data');
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, []);

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4" />
                <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Loading Admin Insights...</p>
            </div>
        );
    }

    const { platformStats, recentUsers, topCourses } = data!;

    const stats = [
        { label: 'Total Revenue', value: `৳${platformStats.totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
        { label: 'Subscribers', value: platformStats.totalUsers.toLocaleString(), icon: Users, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
        { label: 'Active Courses', value: platformStats.publishedCourses, icon: BookOpen, color: 'text-amber-400', bg: 'bg-amber-500/10' },
        { label: 'Certifications', value: platformStats.totalExams, icon: Award, color: 'text-purple-400', bg: 'bg-purple-500/10' },
    ];

    return (
        <div className="animate-in fade-in duration-700 pb-20">
            <div className="max-w-6xl mx-auto space-y-10">
            {/* Header */}
            <div>
                <h1 className="text-4xl font-black text-white italic">Platform Overview</h1>
                <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1 tracking-[0.2em]">Platform Administration & Analytics</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, idx) => (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="glass-card p-8 group hover:border-indigo-500/30 transition-all"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                                <stat.icon size={24} />
                            </div>
                            <span className="flex items-center text-[10px] font-black text-emerald-400 gap-1 bg-emerald-500/10 px-2 py-1 rounded-lg">
                                +12% <ArrowUpRight size={10} />
                            </span>
                        </div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-2">{stat.label}</p>
                        <h3 className="text-2xl font-black text-white italic tracking-tight">{stat.value}</h3>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Revenue Analytics */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="lg:col-span-2 glass-card p-8"
                >
                    <div className="flex items-center justify-between mb-10">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                                <Activity size={24} />
                            </div>
                            <div>
                                <h2 className="text-xl font-black text-white italic uppercase tracking-tight">Growth Analytics</h2>
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Enrollment & Revenue trends</p>
                            </div>
                        </div>
                    </div>

                    <div className="h-[350px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={topCourses.slice(0, 6)}>
                                <defs>
                                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                <XAxis
                                    dataKey="title"
                                    stroke="#475569"
                                    fontSize={10}
                                    tickLine={false}
                                    axisLine={false}
                                    tickFormatter={(val) => val.split(' ')[0]}
                                />
                                <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                                    itemStyle={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                                />
                                <Area type="monotone" dataKey="revenue" stroke="#6366f1" fillOpacity={1} fill="url(#colorRev)" strokeWidth={4} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Top Performing Courses */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="glass-card p-8"
                >
                    <h2 className="text-xl font-black text-white italic uppercase tracking-tight mb-8">Top Programs</h2>
                    <div className="space-y-6">
                        {topCourses.slice(0, 5).map((course) => (
                            <div key={course.courseId} className="flex items-center justify-between group cursor-pointer">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-slate-800 overflow-hidden border border-slate-700 shrink-0">
                                        <img src={course.thumbnailUrl || 'https://via.placeholder.com/100'} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-bold text-slate-200 line-clamp-1 italic">{course.title}</h4>
                                        <div className="flex items-center gap-3 mt-1">
                                            <p className="text-[10px] font-black text-slate-500 uppercase">{course.enrollmentCount} STU</p>
                                            <div className="w-1 h-1 rounded-full bg-slate-700" />
                                            <p className="text-[10px] font-black text-emerald-400 uppercase">৳{course.revenue.toLocaleString()}</p>
                                        </div>
                                    </div>
                                </div>
                                <ChevronRight className="text-slate-700 group-hover:text-indigo-400 transition-colors" size={16} />
                            </div>
                        ))}
                    </div>
                    <Button variant="ghost" className="w-full mt-10 h-12 border border-slate-700 text-[10px] font-black uppercase tracking-widest hover:border-indigo-500/50">
                        View All Courses
                    </Button>
                </motion.div>
            </div>

            {/* Recent Users Table */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card overflow-hidden"
            >
                <div className="p-8 border-b border-slate-800 flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-black text-white italic uppercase tracking-tight">Recent Signups</h2>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Latest platform users</p>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-slate-900/50">
                                <th className="px-8 py-5 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">User</th>
                                <th className="px-8 py-5 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Role</th>
                                <th className="px-8 py-5 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Joined On</th>
                                <th className="px-8 py-5 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Status</th>
                                <th className="px-8 py-5 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                            {recentUsers.slice(0, 5).map((user) => (
                                <tr key={user.userId} className="hover:bg-white/[0.02] transition-colors group">
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-black text-indigo-400 text-xs">
                                                {user.fullName[0]}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-200">{user.fullName}</p>
                                                <p className="text-[11px] text-slate-500 font-medium">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <span className={clsx(
                                            "px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border",
                                            user.role === 'Admin' ? "bg-amber-500/10 text-amber-500 border-amber-500/20" :
                                                user.role === 'Teacher' ? "bg-indigo-500/10 text-indigo-500 border-indigo-500/20" :
                                                    "bg-slate-500/10 text-slate-400 border-slate-500/20"
                                        )}>
                                            {user.role || 'Student'}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6 text-[11px] font-bold text-slate-500">
                                        {new Date(user.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="px-8 py-6">
                                        <span className={clsx(
                                            "flex items-center gap-2 text-[10px] font-black uppercase tracking-widest",
                                            user.isActive ? "text-emerald-400" : "text-rose-400"
                                        )}>
                                            <div className={clsx("w-1.5 h-1.5 rounded-full animate-pulse", user.isActive ? "bg-emerald-400" : "bg-rose-400")} />
                                            {user.isActive ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6">
                                        <Button variant="ghost" size="sm" className="text-slate-500 hover:text-indigo-400 uppercase font-black text-[10px]">
                                            Details
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>
            </div>
        </div>
    );
};

export default AdminDashboard;
