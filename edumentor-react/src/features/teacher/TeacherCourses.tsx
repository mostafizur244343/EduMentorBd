import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
    BookOpen,
    Plus,
    Users,
    TrendingUp,
    MoreVertical,
    Search
} from 'lucide-react';
import { Link } from 'react-router-dom';
import teacherService from '../../services/teacher.service';
import { Button, Input } from '../../shared/UI';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const TeacherCourses: React.FC = () => {
    const [courses, setCourses] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    const loadCourses = async () => {
        setIsLoading(true);
        try {
            const data = await teacherService.getMyCourses();
            setCourses(data);
        } catch (error) {
            toast.error('Failed to load your courses');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadCourses();
    }, []);

    const filteredCourses = courses.filter(c =>
        c.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-10 animate-in fade-in duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-white">My Curriculum</h1>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1">Manage and publish your educational content</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="relative w-64">
                        <Input
                            placeholder="Search courses..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            icon={Search}
                            className="bg-slate-900/50 border-slate-800"
                        />
                    </div>
                    <Link to="/teacher/create">
                        <Button className="rounded-2xl h-12">
                            <Plus size={20} className="mr-2" /> New Course
                        </Button>
                    </Link>
                </div>
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="glass-card h-80 animate-pulse border-slate-800/50" />
                    ))}
                </div>
            ) : filteredCourses.length === 0 ? (
                <div className="glass-card py-32 flex flex-col items-center justify-center text-center">
                    <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center text-slate-700 mb-6">
                        <BookOpen size={40} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-300 mb-2">No courses found</h3>
                    <p className="text-slate-500 mb-8 max-w-sm">
                        {searchQuery ? "No courses match your search criteria." : "You haven't created any courses yet. Start your journey as an instructor today!"}
                    </p>
                    {!searchQuery && (
                        <Link to="/teacher/create">
                            <Button variant="primary">Create Your First Course</Button>
                        </Link>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredCourses.map((course, i) => (
                        <motion.div
                            key={course.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.05 }}
                            className="glass-card group hover:border-indigo-500/30 transition-all duration-500 flex flex-col overflow-hidden"
                        >
                            <div className="aspect-video relative overflow-hidden bg-slate-900">
                                <img
                                    src={course.thumbnailUrl || 'https://via.placeholder.com/800x450'}
                                    alt={course.title}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-60 group-hover:opacity-80"
                                />
                                <div className="absolute top-4 left-4">
                                    <span className={clsx(
                                        "px-2 py-1 rounded-md text-[8px] font-black uppercase tracking-widest backdrop-blur-md border",
                                        course.isPublished ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                                    )}>
                                        {course.isPublished ? 'Published' : 'Draft'}
                                    </span>
                                </div>
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60" />
                            </div>

                            <div className="p-6 flex-1 flex flex-col">
                                <div className="flex items-start justify-between mb-2">
                                    <h3 className="text-lg font-bold text-white group-hover:text-indigo-400 transition-colors line-clamp-2 leading-tight">
                                        {course.title}
                                    </h3>
                                    <button className="p-1 hover:bg-white/5 rounded-lg text-slate-500 transition-colors">
                                        <MoreVertical size={18} />
                                    </button>
                                </div>

                                <div className="flex items-center gap-4 mt-auto pt-6 border-t border-slate-900">
                                    <div className="flex items-center gap-1.5">
                                        <Users size={14} className="text-slate-500" />
                                        <span className="text-xs font-black text-slate-400">{course.enrolledCount || 0}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <TrendingUp size={14} className="text-slate-500" />
                                        <span className="text-xs font-black text-slate-400">৳{course.revenue || 0}</span>
                                    </div>
                                    <div className="ml-auto">
                                        <span className="text-lg font-black text-white">৳{course.price || 0}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="p-4 bg-slate-900/50 flex gap-2">
                                <Link to={`/teacher/manage-course/${course.id}`}>
                                    <Button variant="ghost" size="sm" className="font-black text-[10px] uppercase tracking-widest border border-slate-800 h-10 px-4 group-hover:bg-slate-800 transition-colors">
                                        Manage
                                    </Button>
                                </Link>
                                <Link to={`/teacher/students/${course.id}`}>
                                    <Button variant="ghost" size="sm" className="font-black text-[10px] uppercase tracking-widest border border-slate-800 h-10 px-4 group-hover:bg-slate-800 transition-colors">
                                        Students
                                    </Button>
                                </Link>
                                <Link to={`/teacher/exams/${course.id}`}>
                                    <Button variant="ghost" size="sm" className="font-black text-[10px] uppercase tracking-widest border border-slate-800 h-10 px-4 group-hover:bg-slate-800 transition-colors">
                                        Exams
                                    </Button>
                                </Link>
                                <Button variant="ghost" size="sm" className="p-2 text-slate-500 hover:text-white border border-transparent hover:border-slate-800 rounded-xl transition-all">
                                    <MoreVertical size={18} />
                                </Button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )
            }
        </div>
    );
};

export default TeacherCourses;
