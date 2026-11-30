import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    ArrowLeft,
    CheckCircle2,
    XCircle,
    Info,
    Trophy,
    Target,
    Clock
} from 'lucide-react';
import examService from '../../services/exam.service';
import { Button } from '../../shared/UI';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const ExamResult: React.FC = () => {
    const { attemptId } = useParams<{ attemptId: string }>();
    const [data, setData] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    const loadResult = useCallback(async () => {
        setIsLoading(true);
        try {
            const result = await examService.getReview(Number(attemptId));
            setData(result);
        } catch (error) {
            toast.error('Failed to load exam results');
        } finally {
            setIsLoading(false);
        }
    }, [attemptId]);

    useEffect(() => {
        loadResult();
    }, [loadResult]);

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh]">
                <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4" />
                <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Analyzing performance...</p>
            </div>
        );
    }

    if (!data) return null;

    const percentage = Math.round((data.obtainedScore / data.totalScore) * 100);
    const isPassed = percentage >= 40;

    return (
        <div className="max-w-5xl mx-auto py-10 px-6 space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center justify-between">
                <Link to="/student/exams">
                    <Button variant="ghost" className="border border-slate-800">
                        <ArrowLeft size={18} className="mr-2" /> Back to Exams
                    </Button>
                </Link>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Attempt ID: #{attemptId}</span>
            </div>

            {/* Summary Header Card */}
            <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="glass-card overflow-hidden"
            >
                <div className="grid grid-cols-1 md:grid-cols-3">
                    <div className="md:col-span-2 p-10 border-r border-slate-800/50">
                        <h1 className="text-4xl font-black text-white mb-2">{data.examTitle}</h1>
                        <p className="text-slate-400 font-medium flex items-center gap-2 mb-8">
                            <Clock size={16} /> Attempted on {new Date(data.submittedAt).toLocaleString()}
                        </p>

                        <div className="flex gap-12">
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Final Score</p>
                                <h3 className="text-3xl font-black text-white">{data.obtainedScore} <span className="text-slate-600 font-normal">/ {data.totalScore}</span></h3>
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Accuracy</p>
                                <h3 className={clsx("text-3xl font-black", isPassed ? "text-emerald-400" : "text-rose-400")}>{percentage}%</h3>
                            </div>
                        </div>
                    </div>

                    <div className={clsx(
                        "p-10 flex flex-col items-center justify-center text-center",
                        isPassed ? "bg-emerald-500/5" : "bg-rose-500/5"
                    )}>
                        <div className={clsx(
                            "w-20 h-20 rounded-full flex items-center justify-center mb-4 transition-transform hover:scale-110 duration-500 shadow-2xl",
                            isPassed ? "bg-emerald-500/20 text-emerald-400 shadow-emerald-500/20" : "bg-rose-500/20 text-rose-400 shadow-rose-500/20"
                        )}>
                            {isPassed ? <Trophy size={40} /> : <Target size={40} />}
                        </div>
                        <h2 className={clsx("text-2xl font-black uppercase tracking-widest", isPassed ? "text-emerald-500" : "text-rose-500")}>
                            {isPassed ? 'Passed' : 'Failed'}
                        </h2>
                        <p className="text-slate-500 text-xs font-bold mt-2 uppercase tracking-tighter">
                            {isPassed ? 'Congratulations on your success!' : 'Keep practicing to improve.'}
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* Questions Breakdown */}
            <div className="space-y-6">
                <h2 className="text-2xl font-bold flex items-center gap-3">
                    <Info className="text-indigo-400" /> Question Breakdown
                </h2>

                {data.questions.map((q: any, i: number) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 + (i * 0.1) }}
                        className="glass-card overflow-hidden"
                    >
                        <div className="px-8 py-5 border-b border-slate-800/50 flex items-center justify-between">
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Question {i + 1}</span>
                            <span className={clsx(
                                "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider",
                                q.isCorrect ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
                            )}>
                                {q.isCorrect ? 'Correct' : 'Incorrect'} ({q.isCorrect ? q.marks : 0}/{q.marks})
                            </span>
                        </div>

                        <div className="p-8">
                            <h3 className="text-xl font-bold text-white mb-6 leading-relaxed">{q.questionText}</h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {q.options.map((opt: string) => (
                                    <div
                                        key={opt}
                                        className={clsx(
                                            "p-4 rounded-2xl border flex items-center justify-between transition-all group",
                                            opt === q.correctAnswer
                                                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                                                : opt === q.studentAnswer && !q.isCorrect
                                                    ? "bg-rose-500/10 border-rose-500/30 text-rose-500"
                                                    : "bg-slate-900 border-slate-800 text-slate-500"
                                        )}
                                    >
                                        <span className="text-sm font-medium">{opt}</span>
                                        <div className="shrink-0 scale-75 md:scale-100">
                                            {opt === q.correctAnswer && <CheckCircle2 size={24} className="text-emerald-500" />}
                                            {opt === q.studentAnswer && !q.isCorrect && <XCircle size={24} className="text-rose-500" />}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {!q.isCorrect && (
                                <div className="mt-8 p-6 bg-emerald-500/5 rounded-2xl border border-emerald-500/10 flex items-center gap-4 animate-in zoom-in duration-500">
                                    <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                                        <CheckCircle2 size={20} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-emerald-500/70 mb-1">Correct Answer</p>
                                        <p className="text-sm font-bold text-emerald-400">{q.correctAnswer}</p>
                                    </div>
                                </div>
                            )}

                            {q.explanation && (
                                <div className="mt-6 p-6 bg-indigo-500/5 rounded-2xl border-l-4 border-indigo-500 flex items-start gap-4">
                                    <div className="mt-1 text-indigo-400">
                                        <Info size={20} />
                                    </div>
                                    <div>
                                        <h6 className="text-xs font-black uppercase tracking-widest text-indigo-400 mb-2">Explanation</h6>
                                        <p className="text-slate-400 text-sm leading-relaxed italic">{q.explanation}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default ExamResult;
