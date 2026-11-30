import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
    TrendingUp,
    ChevronRight,
    BarChart3,
    Calendar,
    ArrowUpRight,
    TrendingDown,
    RefreshCw,
    DollarSign
} from 'lucide-react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell
} from 'recharts';
import adminService from '../../services/admin.service';
import { Button } from '../../shared/UI';
import toast from 'react-hot-toast';

const AdminRevenue: React.FC = () => {
    const [stats, setStats] = useState<any>(null);
    const [chartData, setChartData] = useState<any[]>([]);
    const [breakdown, setBreakdown] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const loadData = async () => {
        setIsLoading(true);
        try {
            const [s, c, b] = await Promise.all([
                adminService.getRevenueStats(),
                adminService.getRevenueChartData(),
                adminService.getCourseRevenueBreakdown()
            ]);
            setStats(s);
            setChartData(c);
            setBreakdown(b);
        } catch (error) {
            toast.error('Failed to load revenue analytics');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4" />
                <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Processing financial transactions...</p>
            </div>
        );
    }

    const summaryCards = [
        { label: 'Total Revenue', value: stats?.totalRevenue, sub: 'Lifetime Earnings', icon: DollarSign, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
        { label: 'Monthly Revenue', value: stats?.monthlyRevenue, sub: 'Last 30 Days', icon: TrendingUp, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
        { label: 'Total Sales', value: stats?.totalOrders, sub: 'Verified Enrollments', icon: BarChart3, color: 'text-amber-400', bg: 'bg-amber-500/10' },
        { label: 'Pending Volume', value: stats?.pendingOrders, sub: 'Available for approval', icon: Calendar, color: 'text-purple-400', bg: 'bg-purple-500/10' },
    ];

    return (
        <div className="space-y-10 animate-in fade-in duration-700 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-white italic">Financial Insights</h1>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1 tracking-[0.2em]">Revenue Analytics & Growth Trends</p>
                </div>
                <div className="flex items-center gap-4">
                    <Button variant="ghost" onClick={loadData} className="h-12 border border-slate-800 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white">
                        <RefreshCw size={14} className="mr-2" /> Refresh
                    </Button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {summaryCards.map((card, idx) => (
                    <motion.div
                        key={card.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="glass-card p-8 group hover:border-indigo-500/30 transition-all"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className={`p-3 rounded-xl ${card.bg} ${card.color}`}>
                                <card.icon size={24} />
                            </div>
                            <span className="flex items-center text-[10px] font-black text-emerald-400 gap-1 bg-emerald-500/10 px-2 py-1 rounded-lg">
                                +8.2% <ArrowUpRight size={10} />
                            </span>
                        </div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{card.label}</p>
                        <h3 className="text-2xl font-black text-white italic tracking-tight">
                            {typeof card.value === 'number' ? `৳${card.value.toLocaleString()}` : card.value}
                        </h3>
                        <p className="text-[10px] text-slate-500 font-bold mt-2 uppercase">{card.sub}</p>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Sales Trend Chart */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="lg:col-span-2 glass-card p-8"
                >
                    <div className="flex items-center justify-between mb-10">
                        <div>
                            <h2 className="text-xl font-black text-white italic uppercase tracking-tight">Revenue Trend</h2>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Daily performance (Last 30 Days)</p>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase">
                            Total Monthly: ৳{stats?.monthlyRevenue?.toLocaleString() || 0}
                        </div>
                    </div>

                    <div className="h-[400px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                <XAxis
                                    dataKey="date"
                                    stroke="#475569"
                                    fontSize={10}
                                    tickLine={false}
                                    axisLine={false}
                                    tickFormatter={(val) => val.split('/')[0]}
                                />
                                <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                                <Tooltip
                                    cursor={{ fill: '#ffffff05' }}
                                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                                    itemStyle={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                                />
                                <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                                    {chartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.amount > 0 ? "#6366f1" : "#1e293b"} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                        {chartData.length === 0 && (
                            <div className="absolute inset-0 flex items-center justify-center bg-slate-950/20 rounded-2xl backdrop-blur-[2px]">
                                <p className="text-slate-500 font-black uppercase text-[10px] tracking-widest">Insufficient data for visualization</p>
                            </div>
                        )}
                    </div>
                </motion.div>

                {/* Course Breakdown */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="glass-card p-8 flex flex-col"
                >
                    <h2 className="text-xl font-black text-white italic uppercase tracking-tight mb-8">Asset Performance</h2>
                    <div className="space-y-8 flex-1">
                        {breakdown.slice(0, 8).map((item, idx) => (
                            <div key={idx} className="group">
                                <div className="flex items-center justify-between mb-2">
                                    <h4 className="text-xs font-bold text-slate-300 truncate max-w-[180px] group-hover:text-white transition-colors italic">{item.courseTitle}</h4>
                                    <span className="text-xs font-black text-indigo-400 italic">৳{item.revenue.toLocaleString()}</span>
                                </div>
                                <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${(item.revenue / (stats?.totalRevenue || 1)) * 100}%` }}
                                        transition={{ duration: 1, delay: 0.5 + (idx * 0.1) }}
                                        className="h-full bg-gradient-to-r from-indigo-500 to-indigo-400 rounded-full"
                                    />
                                </div>
                                <div className="flex items-center justify-between mt-2">
                                    <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest">{item.salesCount} SUCCESSFUL SALES</p>
                                    <ChevronRight size={10} className="text-slate-800 group-hover:text-indigo-500 transition-colors" />
                                </div>
                            </div>
                        ))}
                    </div>
                    {breakdown.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-20 text-slate-700">
                            <TrendingDown size={40} className="mb-4 opacity-50" />
                            <p className="text-[10px] font-black uppercase tracking-widest">No active assets found</p>
                        </div>
                    )}
                    <Button variant="ghost" className="w-full mt-10 h-12 border border-slate-700 text-[10px] font-black uppercase tracking-widest hover:border-indigo-500/50">
                        Detailed Audit Log
                    </Button>
                </motion.div>
            </div>
        </div>
    );
};

export default AdminRevenue;
