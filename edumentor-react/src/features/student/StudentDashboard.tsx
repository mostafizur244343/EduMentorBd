import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
    BookOpen,
    ClipboardCheck,
    BarChart3,
    CheckCircle2,
    ArrowRight,
    TrendingUp,
    Clock
} from 'lucide-react';
import studentService, { EnrolledCourse, StudentDashboardData } from '../../services/student.service';
import { Button } from '../../shared/UI';
import { Link } from 'react-router-dom';

const StudentDashboard: React.FC = () => {
    const [courses, setCourses] = useState<EnrolledCourse[]>([]);
    const [stats, setStats] = useState<StudentDashboardData | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            try {
                const [courseData, dashboardData] = await Promise.all([
                    studentService.getMyCourses(),
                    studentService.getDashboardData()
                ]);
                setCourses(courseData);
                setStats(dashboardData);
            } catch (error) {
                console.error('Failed to load dashboard', error);
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, []);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
            </div>
        );
    }

    const statCards = [
        { label: 'Enrolled Courses', value: stats?.enrollmentStats.totalEnrolled || 0, icon: BookOpen, color: 'text-blue-400', bg: 'bg-blue-400/10' },
        { label: 'Exams Attempted', value: stats?.examResults.totalAttempts || 0, icon: ClipboardCheck, color: 'text-amber-400', bg: 'bg-amber-400/10' },
        { label: 'Average Score', value: `${Math.round(stats?.examResults.averageScore || 0)}%`, icon: BarChart3, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
        { label: 'Completed', value: stats?.enrollmentStats.completedCourses || 0, icon: CheckCircle2, color: 'text-purple-400', bg: 'bg-purple-400/10' },
    ];

    return (
        <div className="space-y-10 animate-in fade-in duration-700">
            {/* Welcome Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">Welcome Back, {stats?.studentInfo.fullName}!</h1>
                <p className="text-slate-400">You have completed {stats?.enrollmentStats.averageProgress}% of your total learning goals.</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((card, i) => (
                    <motion.div
                        key={card.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="glass-card p-6 flex items-center justify-between"
                    >
                        <div>
                            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">{card.label}</p>
                            <h3 className="text-3xl font-bold text-white">{card.value}</h3>
                        </div>
                        <div className={`w-14 h-14 ${card.bg} ${card.color} rounded-2xl flex items-center justify-center`}>
                            <card.icon size={28} />
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Running Courses */}
            <section>
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold flex items-center gap-3">
                        <TrendingUp className="text-indigo-400" /> Running Courses
                    </h2>
                    <Link to="/student/my-courses" className="text-indigo-400 hover:text-indigo-300 text-sm font-bold inline-flex items-center gap-2">
                        View All <ArrowRight size={16} />
                    </Link>
                </div>

                {courses.length === 0 ? (
                    <div className="glass-card p-12 text-center">
                        <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
                            <BookOpen size={40} className="text-slate-600" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">No Courses Enrolled Yet</h3>
                        <p className="text-slate-400 mb-8 max-w-sm mx-auto">Explore our wide range of courses and start your learning journey today.</p>
                        <Button size="lg">Explore Courses</Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {courses.map((course, i) => (
                            <motion.div
                                key={course.courseId}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.2 + (i * 0.1) }}
                                className="glass-card overflow-hidden flex flex-col group"
                            >
                                <div className="relative h-48 overflow-hidden">
                                    <img
                                        src={course.thumbnailUrl || '/assets/images/default-course.webp'}
                                        alt={course.courseTitle}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent" />
                                </div>
                                <div className="p-6 flex-1 flex flex-col">
                                    <h3 className="text-lg font-bold mb-4 line-clamp-1 group-hover:text-indigo-400 transition-colors">
                                        {course.courseTitle}
                                    </h3>

                                    <div className="mt-auto space-y-4">
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between text-xs font-bold">
                                                <span className="text-slate-500 uppercase">Progress</span>
                                                <span className="text-indigo-400">{course.completionPercentage}%</span>
                                            </div>
                                            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${course.completionPercentage}%` }}
                                                    transition={{ duration: 1, delay: 0.5 }}
                                                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                                                />
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 text-slate-500 text-xs">
                                            <Clock size={14} />
                                            <span>Joined {new Date(course.enrolledAt).toLocaleDateString()}</span>
                                        </div>

                                        <Link to={`/student/learn/${course.courseId}`}>
                                            <Button className="w-full" variant={course.completionPercentage === 100 ? 'secondary' : 'primary'}>
                                                {course.completionPercentage === 100 ? 'Review Course' : 'Continue Learning'}
                                            </Button>
                                        </Link>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </section>

            {/* Upcoming Exams (Placeholder as per Angular) */}
            <section>
                <h2 className="text-2xl font-bold mb-6">Upcoming Exams / Routine</h2>
                <div className="glass-card p-8 border-dashed border-slate-800 bg-transparent flex items-center justify-center">
                    <p className="text-slate-500 font-medium italic">No exams scheduled for this week.</p>
                </div>
            </section>
        </div>
    );
};

export default StudentDashboard;
