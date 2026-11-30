import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
    Users,
    TrendingUp,
    Star,
    ChevronRight,
    Plus,
    BookOpen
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
import teacherService from '../../services/teacher.service';
import { Button } from '../../shared/UI';
import { Link } from 'react-router-dom';

const StatCard = ({ label, value, subValue, icon: Icon, color, bg, delay = 0 }: any) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay }}
        className="glass-card p-6 flex items-center justify-between group hover:border-indigo-500/30 transition-all cursor-default"
    >
        <div>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{label}</p>
            <h3 className="text-3xl font-black text-white">{value}</h3>
            {subValue && <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-tighter">{subValue}</p>}
        </div>
        <div className={`${bg} ${color} p-4 rounded-2xl group-hover:scale-110 transition-transform`}>
            <Icon size={24} />
        </div>
    </motion.div>
);

const TeacherDashboard: React.FC = () => {
    const [data, setData] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const dashboardData = await teacherService.getDashboardData();
                setData(dashboardData);
            } catch (error) {
                console.error('Failed to fetch dashboard data', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4" />
                <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Loading Instructor Analytics...</p>
            </div>
        );
    }

    return (
        <div className="max-w-[1600px] mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            {/* Professional Header & Breadcrumbs */}
            <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-4 border-b border-slate-100">
                <div className="space-y-4">
                    <nav className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                        <Link to="/teacher" className="hover:text-indigo-600 transition-colors">Home</Link>
                        <ChevronRight size={10} />
                        <span className="text-indigo-600">Dashboard</span>
                    </nav>
                    <div>
                        <h1 className="text-5xl font-black text-slate-900 tracking-tighter italic uppercase">
                            Instructor <span className="text-indigo-600">Dashboard</span>
                        </h1>
                        <p className="text-slate-400 font-bold italic mt-1">Manage your academic performance and student engagement.</p>
                    </div>
                </div>

                <div className="flex items-center gap-6 bg-slate-50 p-4 rounded-[2rem] border border-slate-100 shadow-sm">
                    <div className="text-right">
                        <div className="text-base font-black text-slate-900 tracking-tight">{data?.teacherInfo?.fullName}</div>
                        <div className="text-[10px] font-black text-indigo-500 uppercase tracking-widest leading-none mt-1">
                            {data?.teacherInfo?.specialization || 'Professional Instructor'}
                        </div>
                        {data?.teacherInfo?.qualification && (
                            <div className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter mt-1 italic">
                                {data.teacherInfo.qualification}
                            </div>
                        )}
                    </div>
                    <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-xl font-black shadow-lg shadow-indigo-600/20 border-2 border-white">
                        {data?.teacherInfo?.fullName?.charAt(0) || 'T'}
                    </div>
                </div>
            </header>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                <StatCard
                    label="Total Courses"
                    value={data?.stats?.totalCourses || 0}
                    subValue={`${data?.stats?.publishedCourses || 0} Published Courses`}
                    icon={BookOpen}
                    color="text-blue-600"
                    bg="bg-blue-50"
                    delay={0}
                />
                <StatCard
                    label="Total Students"
                    value={data?.stats?.totalStudents || 0}
                    subValue="Active Leaners"
                    icon={Users}
                    color="text-indigo-600"
                    bg="bg-indigo-50"
                    delay={0.1}
                />
                <StatCard
                    label="Total Earnings"
                    value={`৳${data?.stats?.totalRevenue?.toLocaleString() || 0}`}
                    subValue={`Rating: ${data?.stats?.averageRating || '4.8'} ⭐`}
                    icon={TrendingUp}
                    color="text-emerald-600"
                    bg="bg-emerald-50"
                    delay={0.2}
                />
                <StatCard
                    label="Total Lessons"
                    value={data?.stats?.totalLessons || 0}
                    subValue="Dynamic Contents"
                    icon={Star}
                    color="text-amber-600"
                    bg="bg-amber-50"
                    delay={0.3}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Revenue Chart */}
                <div className="lg:col-span-2 glass-card p-10">
                    <div className="flex items-center justify-between mb-10">
                        <div>
                            <h3 className="text-2xl font-black text-slate-900 italic uppercase tracking-tighter">Revenue Overview</h3>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Annual performance metrics</p>
                        </div>
                        <div className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-[10px] font-black text-slate-500 uppercase tracking-widest">
                            This Year
                        </div>
                    </div>

                    <div className="h-[400px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data?.revenueData?.monthlyBreakdown || []}>
                                <defs>
                                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                <XAxis
                                    dataKey="month"
                                    stroke="#94a3b8"
                                    fontSize={10}
                                    fontWeight="900"
                                    axisLine={false}
                                    tickLine={false}
                                    dy={15}
                                />
                                <YAxis
                                    stroke="#94a3b8"
                                    fontSize={10}
                                    fontWeight="900"
                                    axisLine={false}
                                    tickLine={false}
                                    dx={-15}
                                    tickFormatter={(value) => `৳${value}`}
                                />
                                <Tooltip
                                    cursor={{ stroke: '#6366f1', strokeWidth: 2 }}
                                    contentStyle={{
                                        backgroundColor: '#fff',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '1.5rem',
                                        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
                                        padding: '1rem'
                                    }}
                                    itemStyle={{ color: '#4f46e5', fontSize: '12px', fontWeight: '900', textTransform: 'uppercase' }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="revenue"
                                    stroke="#6366f1"
                                    strokeWidth={4}
                                    fillOpacity={1}
                                    fill="url(#colorRevenue)"
                                    animationDuration={2000}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Recent Enrollments */}
                <div className="glass-card p-10 flex flex-col">
                    <div className="flex items-center justify-between mb-10">
                        <div>
                            <h3 className="text-2xl font-black text-slate-900 italic uppercase tracking-tighter">Recent Students</h3>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Latest enrollment insights</p>
                        </div>
                        <Link to="/teacher/my-courses" className="text-[10px] font-black text-indigo-600 uppercase tracking-widest border-b-2 border-indigo-600/20 hover:border-indigo-600 transition-all">
                            View All
                        </Link>
                    </div>

                    <div className="space-y-6 flex-1 overflow-y-auto no-scrollbar pr-2 mr-[-10px]">
                        {data?.recentEnrollments?.length > 0 ? (
                            data.recentEnrollments.map((item: any, idx: number) => (
                                <div key={idx} className="flex items-center gap-5 group cursor-pointer p-4 rounded-2xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100">
                                    <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black text-sm overflow-hidden group-hover:scale-110 transition-transform uppercase">
                                        {item.studentName?.charAt(0) || 'S'}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="text-sm font-black text-slate-900 truncate">{item.studentName}</h4>
                                        <p className="text-[10px] font-black text-indigo-600 uppercase tracking-tighter truncate mt-0.5">{item.courseTitle}</p>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <div className="text-[12px] font-black text-slate-900">{item.progress}%</div>
                                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                                            {new Date(item.enrolledAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                        </p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center text-center p-10 bg-slate-50 rounded-[2rem] border border-dashed border-slate-200">
                                <Users size={40} className="text-slate-200 mb-4" />
                                <p className="text-sm font-bold text-slate-400 italic">No recent enrollments to show.</p>
                            </div>
                        )}
                    </div>

                    <Button variant="ghost" className="w-full mt-10 text-[10px] font-black uppercase tracking-[0.3em] border border-slate-200 h-14 rounded-2xl flex items-center justify-center group hover:bg-slate-900 hover:text-white transition-all">
                        Instructor Directory <ChevronRight size={14} className="ml-2 group-hover:translate-x-1 transition-transform" />
                    </Button>
                </div>
            </div>

            {/* Course Performance Table */}
            <div className="glass-card overflow-hidden">
                <div className="p-10 border-b border-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h3 className="text-2xl font-black text-slate-900 italic uppercase tracking-tighter">Course Performance Analytics</h3>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Complete curriculum performance report</p>
                    </div>
                    <Link to="/teacher/create">
                        <Button variant="primary" className="h-12 px-8 rounded-xl shadow-xl shadow-indigo-600/10 text-[10px] font-black uppercase tracking-widest">
                            <Plus size={16} className="mr-2" /> New Course
                        </Button>
                    </Link>
                </div>
                <div className="overflow-x-auto no-scrollbar">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="p-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Course Details</th>
                                <th className="p-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Students</th>
                                <th className="p-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Revenue</th>
                                <th className="p-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Curriculum</th>
                                <th className="p-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Progress</th>
                                <th className="p-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Created</th>
                                <th className="p-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {data?.courseAnalytics?.map((course: any, idx: number) => (
                                <tr key={idx} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="p-8">
                                        <div className="flex items-center gap-6">
                                            <div className="w-20 h-14 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                                                <img
                                                    src={course.thumbnailUrl ? (course.thumbnailUrl.startsWith('http') ? course.thumbnailUrl : `https://localhost:7196${course.thumbnailUrl}`) : 'https://via.placeholder.com/200x120'}
                                                    className="w-full h-full object-cover"
                                                    onError={(e: any) => e.target.src = 'https://via.placeholder.com/200x120'}
                                                />
                                            </div>
                                            <div className="min-w-0">
                                                <span className="text-sm font-black text-slate-900 line-clamp-1 italic uppercase tracking-tight">{course.courseTitle}</span>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">ID: #{course.courseId}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-8 text-center">
                                        <div className="inline-flex items-center px-4 py-1 rounded-full bg-indigo-50 text-indigo-600 text-[11px] font-black uppercase tracking-widest">
                                            {course.enrolledStudents}
                                        </div>
                                    </td>
                                    <td className="p-8">
                                        <div className="text-sm font-black text-emerald-600">৳{course.revenue?.toLocaleString()}</div>
                                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Net Total</p>
                                    </td>
                                    <td className="p-8">
                                        <div className="flex flex-col gap-1">
                                            <div className="text-[11px] font-black text-slate-900 uppercase tracking-tighter">
                                                {course.totalLessons} Lessons
                                            </div>
                                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                                {course.totalExams} Exams
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-8">
                                        <div className="flex items-center gap-4 w-40">
                                            <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden shadow-inner">
                                                <div
                                                    className="h-full bg-indigo-600 rounded-full shadow-lg shadow-indigo-600/30"
                                                    style={{ width: `${course.averageProgress || 0}%` }}
                                                />
                                            </div>
                                            <span className="text-[11px] font-black text-slate-900">{Math.round(course.averageProgress || 0)}%</span>
                                        </div>
                                    </td>
                                    <td className="p-8">
                                        <div className="text-[11px] font-black text-slate-600 uppercase tracking-tighter">
                                            {new Date(course.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                        </div>
                                    </td>
                                    <td className="p-8">
                                        <div className="flex justify-end gap-3">
                                            <Link to={`/teacher/students/${course.courseId}`}>
                                                <Button variant="ghost" size="sm" className="font-black text-[9px] uppercase tracking-widest border border-slate-100 h-9 px-4 no-scrollbar hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200">
                                                    Students
                                                </Button>
                                            </Link>
                                            <Link to={`/teacher/manage-course/${course.courseId}`}>
                                                <Button variant="ghost" size="sm" className="font-black text-[9px] uppercase tracking-widest border border-slate-100 h-9 px-4 no-scrollbar hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200">
                                                    Manage
                                                </Button>
                                            </Link>
                                            <Link to={`/teacher/manage-exams/${course.courseId}`}>
                                                <Button variant="ghost" size="sm" className="font-black text-[9px] uppercase tracking-widest border border-slate-100 h-9 px-4 no-scrollbar hover:bg-amber-50 hover:text-amber-600 hover:border-amber-200">
                                                    Exams
                                                </Button>
                                            </Link>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default TeacherDashboard;
