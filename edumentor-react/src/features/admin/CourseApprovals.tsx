import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search,
    Filter,
    Trash2,
    MoreVertical,
    Check
} from 'lucide-react';
import adminService from '../../services/admin.service';
import { Button } from '../../shared/UI';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const CourseApprovals: React.FC = () => {
    const [courses, setCourses] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');

    const loadCourses = async () => {
        setIsLoading(true);
        try {
            const data = await adminService.getAdminCourses();
            setCourses(data);
        } catch (error) {
            toast.error('Failed to load courses');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadCourses();
    }, []);

    const handleApprove = async (id: number) => {
        try {
            await adminService.approveCourse(id);
            toast.success('Course published successfully!');
            loadCourses();
        } catch (error) {
            toast.error('Failed to approve course');
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Are you sure you want to delete this course permanently?')) return;
        try {
            await adminService.deleteCourse(id);
            toast.success('Course deleted');
            loadCourses();
        } catch (error) {
            toast.error('Failed to delete course');
        }
    };

    const filteredCourses = courses.filter(c => {
        const matchesSearch = c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (c.courseCode && c.courseCode.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4" />
                <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Filtering curriculum...</p>
            </div>
        );
    }

    return (
        <div className="space-y-10 animate-in fade-in duration-700 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-white italic">Course Approvals</h1>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1 tracking-[0.2em]">Quality Control & Content Management</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex bg-slate-900/50 p-1 rounded-xl border border-slate-800">
                        {['All', 'Pending', 'Published'].map((status) => (
                            <button
                                key={status}
                                onClick={() => setStatusFilter(status)}
                                className={clsx(
                                    "px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                                    statusFilter === status ? "bg-indigo-600 text-white shadow-lg" : "text-slate-500 hover:text-slate-300"
                                )}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="glass-card p-4 flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={18} />
                    <input
                        className="w-full bg-slate-900/50 border border-slate-800 rounded-xl py-4 pl-12 pr-4 text-white placeholder:text-slate-600 outline-none focus:border-indigo-500/50 transition-all font-medium"
                        placeholder="Search courses by title or code..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Course Table */}
            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-slate-900/50 border-b border-slate-800">
                                <th className="px-8 py-5 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Course Information</th>
                                <th className="px-8 py-5 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Instructor</th>
                                <th className="px-8 py-5 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Pricing</th>
                                <th className="px-8 py-5 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Status</th>
                                <th className="px-8 py-5 text-right text-[10px] font-black text-slate-500 uppercase tracking-widest">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                            <AnimatePresence>
                                {filteredCourses.map((course, idx) => (
                                    <motion.tr
                                        key={course.id}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        className="hover:bg-white/[0.02] transition-colors group group-hover:cursor-default"
                                    >
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-5">
                                                <div className="w-16 h-12 rounded-lg bg-slate-800 border border-slate-700 overflow-hidden shrink-0 group-hover:border-indigo-500/30 transition-colors duration-500">
                                                    <img src={course.thumbnailUrl || 'https://via.placeholder.com/100'} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-slate-200 group-hover:text-white transition-colors italic">{course.title}</p>
                                                    <p className="text-[10px] font-black text-slate-600 uppercase mt-1 tracking-widest">{course.courseCode || 'NO-CODE'}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center border border-slate-800 text-indigo-400 font-bold text-[10px]">
                                                    {course.teacherName ? course.teacherName[0] : 'U'}
                                                </div>
                                                <span className="text-xs font-semibold text-slate-400">{course.teacherName || 'Unknown Instructor'}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className="text-sm font-bold text-amber-400 italic">৳{course.price.toLocaleString()}</span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className={clsx(
                                                "px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border flex items-center gap-2 w-fit",
                                                course.status === 'Published' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                                            )}>
                                                <div className={clsx("w-1.5 h-1.5 rounded-full", course.status === 'Published' ? "bg-emerald-400" : "bg-amber-400")} />
                                                {course.status}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center justify-end gap-3">
                                                {course.status !== 'Published' && (
                                                    <Button variant="primary" size="sm" onClick={() => handleApprove(course.id)} className="h-9 px-4 rounded-lg text-[10px] font-black uppercase tracking-widest bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-500/20 border-none">
                                                        <Check size={14} className="mr-1.5" /> Approve
                                                    </Button>
                                                )}
                                                <Button variant="ghost" size="sm" className="p-2 text-slate-600 hover:text-white border border-transparent hover:border-slate-800 rounded-xl transition-all">
                                                    <MoreVertical size={18} />
                                                </Button>
                                                <Button variant="ghost" size="sm" onClick={() => handleDelete(course.id)} className="p-2 text-slate-600 hover:text-rose-500 border border-transparent hover:border-rose-500/10 rounded-xl transition-all">
                                                    <Trash2 size={18} />
                                                </Button>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                        </tbody>
                    </table>
                    {filteredCourses.length === 0 && (
                        <div className="p-20 text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
                            <div className="w-20 h-20 bg-slate-900 border border-slate-800 rounded-3xl flex items-center justify-center mx-auto text-slate-700 mb-6">
                                <Filter size={40} />
                            </div>
                            <h3 className="text-lg font-bold text-slate-400">No courses matching your criteria</h3>
                            <p className="text-sm text-slate-500 mt-2">Try adjusting your search or filters to find what you're looking for.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CourseApprovals;
