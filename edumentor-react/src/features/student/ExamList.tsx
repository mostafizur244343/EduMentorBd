import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
    ClipboardList,
    RotateCcw,
    Play,
    Clock,
    Award
} from 'lucide-react';
import examService, { Exam, ExamAttempt } from '../../services/exam.service';
import studentService from '../../services/student.service';
import { Button } from '../../shared/UI';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const ExamList: React.FC = () => {
    const [exams, setExams] = useState<Exam[]>([]);
    const [history, setHistory] = useState<ExamAttempt[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const loadData = async () => {
        setIsLoading(true);
        try {
            const [courses, attemptHistory] = await Promise.all([
                studentService.getMyCourses(),
                examService.getHistory()
            ]);

            setHistory(attemptHistory);

            const allExamsPromises = courses.map(async (course) => {
                const courseExams = await examService.getExamsByCourse(course.courseId);
                return courseExams.map(exam => ({
                    ...exam,
                    courseTitle: course.courseTitle
                }));
            });

            const allExamsResults = await Promise.all(allExamsPromises);
            setExams(allExamsResults.flat());
        } catch (error) {
            toast.error('Failed to load exams');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const getAttemptStatus = (examId: number) => {
        const attempt = history.find(a => a.examId === examId);
        if (!attempt) return { label: 'Pending', color: 'text-amber-400 bg-amber-400/10' };
        return { label: 'Completed', color: 'text-emerald-400 bg-emerald-400/10', attemptId: attempt.attemptId };
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                        My Assessments
                    </h1>
                    <p className="text-slate-500 font-medium">Exams and quizzes for your enrolled courses</p>
                </div>
                <Button variant="ghost" onClick={loadData} isLoading={isLoading} className="border border-slate-800">
                    <RotateCcw size={18} className={clsx("mr-2", isLoading && "animate-spin")} /> Refresh
                </Button>
            </div>

            <div className="glass-card shadow-2xl overflow-hidden border-slate-800/50">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-900/50 border-b border-slate-800">
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500">Exam Details</th>
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500">Course</th>
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500">Duration</th>
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500">Status</th>
                                <th className="px-8 py-5 text-right text-[10px] font-black uppercase tracking-widest text-slate-500">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} className="px-8 py-20 text-center">
                                        <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mx-auto" />
                                    </td>
                                </tr>
                            ) : exams.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-8 py-20 text-center text-slate-500">
                                        <ClipboardList className="mx-auto mb-4 opacity-20" size={48} />
                                        No assessments available for your enrolled courses.
                                    </td>
                                </tr>
                            ) : (
                                exams.map((exam, i) => {
                                    const status = getAttemptStatus(exam.id);
                                    return (
                                        <motion.tr
                                            key={exam.id}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: i * 0.05 }}
                                            className="hover:bg-white/5 transition-colors group"
                                        >
                                            <td className="px-8 py-6">
                                                <p className="font-bold text-slate-200 group-hover:text-indigo-400 transition-colors">{exam.title}</p>
                                                <p className="text-[10px] font-black text-slate-500 uppercase mt-1 tracking-tighter">
                                                    {exam.examType} • {exam.totalMarks} Marks
                                                </p>
                                            </td>
                                            <td className="px-6 py-6 font-medium text-slate-400 text-sm">{exam.courseTitle}</td>
                                            <td className="px-6 py-6 text-slate-400">
                                                <div className="flex items-center gap-2 text-sm">
                                                    <Clock size={14} className="text-slate-600" />
                                                    {exam.duration} mins
                                                </div>
                                            </td>
                                            <td className="px-6 py-6">
                                                <span className={clsx("px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider", status.color)}>
                                                    {status.label}
                                                </span>
                                            </td>
                                            <td className="px-8 py-6 text-right">
                                                {status.attemptId ? (
                                                    <Link to={`/student/exam-result/${status.attemptId}`}>
                                                        <Button variant="ghost" size="sm" className="group/btn hover:bg-emerald-500/10 text-emerald-400 hover:text-emerald-300">
                                                            <Award size={18} className="mr-2" /> View Result
                                                        </Button>
                                                    </Link>
                                                ) : (
                                                    <Link to={`/student/quiz/${exam.id}`}>
                                                        <Button size="sm" className="shadow-lg shadow-indigo-500/20">
                                                            <Play size={16} className="mr-2" /> Start Now
                                                        </Button>
                                                    </Link>
                                                )}
                                            </td>
                                        </motion.tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ExamList;
