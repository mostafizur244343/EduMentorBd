import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users,
    Search,
    Download,
    ArrowLeft,
    Mail,
    Calendar,
    ChevronRight,
    Award,
    BookOpen,
    X
} from 'lucide-react';
import teacherService from '../../services/teacher.service';
import { Button, Input } from '../../shared/UI';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const TeacherStudents: React.FC = () => {
    const { courseId: cid } = useParams<{ courseId: string }>();
    const courseId = cid ? Number(cid) : null;

    const [students, setStudents] = useState<any[]>([]);
    const [filteredStudents, setFilteredStudents] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [selectedStudent, setSelectedStudent] = useState<any>(null);

    const loadStudents = useCallback(async () => {
        setIsLoading(true);
        try {
            // If courseId is provided, get students for that course, else maybe a general list
            // For now, mirroring Angular's course-specific view
            if (courseId) {
                const data = await teacherService.getCourseStudents(courseId);
                setStudents(data);
                setFilteredStudents(data);
            } else {
                // Handle general student list if backend supports it, or show course selector
                setStudents([]);
            }
        } catch (error) {
            toast.error('Failed to load students');
        } finally {
            setIsLoading(false);
        }
    }, [courseId]);

    useEffect(() => {
        loadStudents();
    }, [loadStudents]);

    useEffect(() => {
        let result = students;
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            result = result.filter(s =>
                s.studentName.toLowerCase().includes(term) ||
                s.studentEmail.toLowerCase().includes(term)
            );
        }
        if (filterStatus === 'completed') {
            result = result.filter(s => s.isCompleted);
        } else if (filterStatus === 'in-progress') {
            result = result.filter(s => !s.isCompleted);
        }
        setFilteredStudents(result);
    }, [searchTerm, filterStatus, students]);

    const exportToCSV = () => {
        const headers = ['Student Name', 'Email', 'Enrolled Date', 'Progress (%)', 'Completed Lessons', 'Avg Exam Score (%)', 'Status'];
        const rows = filteredStudents.map(s => [
            s.studentName,
            s.studentEmail,
            new Date(s.enrolledAt).toLocaleDateString(),
            s.progressPercentage,
            `${s.completedLessons}/${s.totalLessons}`,
            getAverageExamScore(s.examScores),
            s.isCompleted ? 'Completed' : 'In Progress'
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(r => r.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `students_${courseId || 'all'}.csv`;
        link.click();
    };

    const getAverageExamScore = (examScores: any[]) => {
        if (!examScores || examScores.length === 0) return 0;
        const total = examScores.reduce((sum, exam) => {
            return sum + (exam.score / exam.totalMarks * 100);
        }, 0);
        return Math.round(total / examScores.length);
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4" />
                <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Loading student directory...</p>
            </div>
        );
    }

    if (!courseId) {
        return (
            <div className="text-center py-20 space-y-6 animate-in fade-in duration-700">
                <div className="w-20 h-20 bg-slate-900 border border-slate-800 rounded-3xl flex items-center justify-center mx-auto text-indigo-400">
                    <Users size={40} />
                </div>
                <div>
                    <h2 className="text-2xl font-black text-white">Select a Course</h2>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-2">Please go to My Courses and select 'Students' for a specific course</p>
                </div>
                <Link to="/teacher/courses">
                    <Button variant="primary" className="h-12 px-8 rounded-xl">Go to Courses</Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-10 animate-in fade-in duration-700 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                    <Link to="/teacher/courses">
                        <Button variant="ghost" size="sm" className="p-2 bg-slate-900 border border-slate-800">
                            <ArrowLeft size={20} />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-black text-white">Student Management</h1>
                        <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1 italic">Tracking engagement & performance</p>
                    </div>
                </div>
                <Button variant="ghost" className="h-12 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/10 uppercase font-black text-[10px] tracking-widest px-6 no-scrollbar" onClick={exportToCSV}>
                    <Download size={16} className="mr-2" /> Export to CSV
                </Button>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
                <div className="md:col-span-2">
                    <Input
                        placeholder="Search by name or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        icon={Search}
                        className="bg-slate-900"
                    />
                </div>
                <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-2">Completion Status</label>
                    <select
                        className="w-full h-12 bg-slate-900 border border-slate-800 rounded-xl px-4 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all font-bold appearance-none cursor-pointer"
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                    >
                        <option value="all">All Students</option>
                        <option value="in-progress">In Progress</option>
                        <option value="completed">Completed</option>
                    </select>
                </div>
                <div className="flex justify-end p-3">
                    <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest bg-indigo-500/5 border border-indigo-500/20 px-3 py-1 rounded-full">
                        {filteredStudents.length} Students Found
                    </span>
                </div>
            </div>

            {/* Students Table */}
            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto no-scrollbar">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-900/50 border-b border-slate-900">
                                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Student</th>
                                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Enrollment</th>
                                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Progress</th>
                                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Performance</th>
                                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                            {filteredStudents.map((student, idx) => (
                                <tr key={idx} className="hover:bg-white/5 transition-colors group">
                                    <td className="p-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center text-slate-400 font-black shrink-0 overflow-hidden group-hover:border-indigo-500/50 transition-colors">
                                                {student.studentName?.charAt(0) || 'S'}
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-bold text-white mb-0.5">{student.studentName}</h4>
                                                <div className="flex items-center gap-1.5 text-slate-500">
                                                    <Mail size={10} />
                                                    <span className="text-[10px] font-bold tracking-tight">{student.studentEmail}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-6">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-1.5 text-slate-400">
                                                <Calendar size={12} />
                                                <span className="text-xs font-bold">{new Date(student.enrolledAt).toLocaleDateString()}</span>
                                            </div>
                                            <span className={clsx(
                                                "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border",
                                                student.isCompleted ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-slate-500/10 text-slate-400 border-slate-500/20"
                                            )}>
                                                {student.isCompleted ? 'Finished' : 'Learning'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="p-6">
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between">
                                                <span className="text-[10px] font-black text-slate-500 uppercase flex items-center gap-1"><BookOpen size={10} /> {student.completedLessons}/{student.totalLessons}</span>
                                                <span className="text-xs font-black text-white">{student.progressPercentage}%</span>
                                            </div>
                                            <div className="w-32 h-1.5 bg-slate-900 rounded-full overflow-hidden">
                                                <div
                                                    className={clsx(
                                                        "h-full rounded-full transition-all duration-1000",
                                                        student.progressPercentage >= 80 ? "bg-emerald-500" : student.progressPercentage >= 40 ? "bg-indigo-500" : "bg-slate-700"
                                                    )}
                                                    style={{ width: `${student.progressPercentage}%` }}
                                                />
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-indigo-500/5 border border-indigo-500/10 flex flex-col items-center justify-center shrink-0">
                                                <Award size={14} className="text-indigo-400 mb-0.5" />
                                                <span className="text-[10px] font-black text-white">{getAverageExamScore(student.examScores)}%</span>
                                            </div>
                                            <div className="hidden xl:block">
                                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Exams Taken</p>
                                                <p className="text-xs font-black text-white">{student.examScores?.length || 0}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-6 text-right">
                                        <Button variant="ghost" size="sm" onClick={() => setSelectedStudent(student)} className="font-black text-[10px] uppercase tracking-widest border border-slate-800 h-10 px-4 no-scrollbar">
                                            Details <ChevronRight size={14} className="ml-1" />
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredStudents.length === 0 && (
                        <div className="py-20 text-center space-y-4">
                            <div className="w-16 h-16 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-center mx-auto text-slate-700">
                                <Search size={32} />
                            </div>
                            <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">No students found matching your criteria</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Student Details Modal */}
            <AnimatePresence>
                {selectedStudent && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
                            onClick={() => setSelectedStudent(null)}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl"
                        >
                            <div className="p-8 border-b border-slate-800 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center text-slate-400 font-black">
                                        {selectedStudent.studentName?.charAt(0)}
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-white">{selectedStudent.studentName}</h3>
                                        <p className="text-xs font-bold text-slate-500">{selectedStudent.studentEmail}</p>
                                    </div>
                                </div>
                                <Button variant="ghost" size="sm" onClick={() => setSelectedStudent(null)} className="text-slate-500 hover:text-white p-2">
                                    <X size={20} />
                                </Button>
                            </div>
                            <div className="p-8 space-y-8">
                                <div>
                                    <h4 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                                        <Award size={14} /> Exam History
                                    </h4>
                                    <div className="space-y-3">
                                        {selectedStudent.examScores?.length > 0 ? (
                                            selectedStudent.examScores.map((exam: any, i: number) => (
                                                <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-slate-950/50 border border-slate-800">
                                                    <div>
                                                        <p className="text-sm font-bold text-white">{exam.examTitle}</p>
                                                        <p className="text-[10px] font-black text-slate-600 uppercase mt-0.5">{new Date(exam.submittedAt).toLocaleString()}</p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-sm font-black text-white">{exam.score}/{exam.totalMarks}</p>
                                                        <span className={clsx(
                                                            "text-[10px] font-black uppercase tracking-tighter",
                                                            (exam.score / exam.totalMarks) * 100 >= 70 ? "text-emerald-400" : "text-amber-400"
                                                        )}>
                                                            {Math.round((exam.score / exam.totalMarks) * 100)}%
                                                        </span>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="text-center py-6 text-slate-600">
                                                <p className="text-[10px] font-black uppercase tracking-widest">No exams taken yet</p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/10">
                                        <p className="text-[10px] font-black text-slate-500 uppercase mb-1">Learning Status</p>
                                        <p className="text-lg font-black text-white">{selectedStudent.isCompleted ? 'Completed' : 'In Progress'}</p>
                                    </div>
                                    <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10">
                                        <p className="text-[10px] font-black text-slate-500 uppercase mb-1">Average Score</p>
                                        <p className="text-lg font-black text-white">{getAverageExamScore(selectedStudent.examScores)}%</p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default TeacherStudents;
