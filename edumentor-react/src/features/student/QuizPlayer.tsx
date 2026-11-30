import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ChevronLeft,
    ChevronRight,
    Clock,
    Send,
    AlertCircle,
    Hash
} from 'lucide-react';
import examService from '../../services/exam.service';
import { Button } from '../../shared/UI';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const QuizPlayer: React.FC = () => {
    const { examId } = useParams<{ examId: string }>();
    const navigate = useNavigate();
    const id = Number(examId);

    const [exam, setExam] = useState<any>(null);
    const [currentIdx, setCurrentIdx] = useState(0);
    const [answers, setAnswers] = useState<Record<number, string>>({});
    const [timeLeft, setTimeLeft] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const startTimeRef = useRef(new Date());

    const loadExam = useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await examService.getExam(id);
            setExam(data);
            setTimeLeft(data.duration * 60);
            startTimeRef.current = new Date();
        } catch (error) {
            toast.error('Failed to load exam. It might have already been attempted.');
            navigate('/student/exams');
        } finally {
            setIsLoading(false);
        }
    }, [id, navigate]);

    useEffect(() => {
        loadExam();
    }, [loadExam]);

    useEffect(() => {
        if (timeLeft <= 0 || isLoading || isSubmitting) return;
        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    autoSubmit();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [timeLeft, isLoading, isSubmitting]);

    const autoSubmit = async () => {
        toast.error('Time is up! Auto-submitting your exam...');
        await performSubmit();
    };

    const performSubmit = async () => {
        if (isSubmitting) return;
        setIsSubmitting(true);
        try {
            const submission = {
                examId: id,
                startTime: startTimeRef.current,
                answers: answers
            };
            const res = await examService.submitExam(submission);
            toast.success(`Exam submitted! Score: ${res.score}/${exam.totalMarks}`);
            navigate('/student/exams');
        } catch (error) {
            toast.error('Failed to submit exam');
            setIsSubmitting(false);
        }
    };

    const handleSubmit = () => {
        if (window.confirm('Are you sure you want to finish and submit your exam?')) {
            performSubmit();
        }
    };

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-screen bg-slate-950">
                <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4" />
                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Entering Exam Hall...</p>
            </div>
        );
    }

    const currentQuestion = exam.questions[currentIdx];

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col">
            {/* Header */}
            <header className="h-20 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800 sticky top-0 z-50 px-6 flex items-center justify-between">
                <div>
                    <h1 className="text-lg font-bold text-white leading-tight">{exam.title}</h1>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                        Question {currentIdx + 1} of {exam.questions.length}
                    </p>
                </div>

                <div className="flex items-center gap-6">
                    <div className={clsx(
                        "flex items-center gap-3 px-4 py-2 rounded-2xl border transition-colors",
                        timeLeft < 60 ? "bg-rose-500/10 border-rose-500/20 text-rose-500" : "bg-slate-800/50 border-slate-700 text-slate-300"
                    )}>
                        <Clock size={20} className={clsx(timeLeft < 60 && "animate-pulse")} />
                        <span className="font-mono text-xl font-bold">{formatTime(timeLeft)}</span>
                    </div>
                    <Button variant="danger" size="sm" onClick={handleSubmit} isLoading={isSubmitting}>
                        End Exam
                    </Button>
                </div>
            </header>

            {/* Progress Bar */}
            <div className="h-1 bg-slate-800 w-full overflow-hidden">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${((currentIdx + 1) / exam.questions.length) * 100}%` }}
                    className="h-full bg-indigo-500"
                />
            </div>

            <div className="flex-1 overflow-y-auto p-6 md:p-10 custom-scrollbar">
                <div className="max-w-5xl mx-auto flex flex-col lg:flex-row gap-8">
                    {/* Main Question Card */}
                    <main className="flex-1">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentIdx}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="glass-card p-10 min-h-[400px] flex flex-col"
                            >
                                <div className="flex items-start gap-4 mb-8">
                                    <div className="w-10 h-10 rounded-xl bg-indigo-500 shadow-lg shadow-indigo-500/20 flex items-center justify-center shrink-0 text-white font-bold">
                                        {currentIdx + 1}
                                    </div>
                                    <h2 className="text-2xl font-bold text-white leading-relaxed">
                                        {currentQuestion.questionText}
                                    </h2>
                                </div>

                                <div className="space-y-4 flex-1">
                                    {currentQuestion.options.map((opt: string) => (
                                        <button
                                            key={opt}
                                            onClick={() => setAnswers(prev => ({ ...prev, [currentQuestion.id]: opt }))}
                                            className={clsx(
                                                "w-full text-left p-5 rounded-2xl border transition-all duration-300 group flex items-center gap-4",
                                                answers[currentQuestion.id] === opt
                                                    ? "bg-indigo-600/10 border-indigo-500 text-indigo-400 shadow-[inset_0_0_20px_rgba(99,102,241,0.05)]"
                                                    : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                                            )}
                                        >
                                            <div className={clsx(
                                                "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors",
                                                answers[currentQuestion.id] === opt ? "border-indigo-500" : "border-slate-700 group-hover:border-slate-600"
                                            )}>
                                                {answers[currentQuestion.id] === opt && <div className="w-2.5 h-2.5 bg-indigo-500 rounded-full" />}
                                            </div>
                                            <span className="font-medium">{opt}</span>
                                        </button>
                                    ))}
                                </div>

                                <div className="mt-12 flex items-center justify-between">
                                    <Button
                                        variant="ghost"
                                        disabled={currentIdx === 0}
                                        onClick={() => setCurrentIdx(prev => prev - 1)}
                                        className="border border-slate-800"
                                    >
                                        <ChevronLeft size={20} className="mr-2" /> Previous
                                    </Button>

                                    {currentIdx < exam.questions.length - 1 ? (
                                        <Button onClick={() => setCurrentIdx(prev => prev + 1)}>
                                            Next Question <ChevronRight size={20} className="ml-2" />
                                        </Button>
                                    ) : (
                                        <Button variant="primary" className="bg-emerald-600 hover:bg-emerald-500" onClick={handleSubmit} isLoading={isSubmitting}>
                                            Submit Exam <Send size={20} className="ml-2" />
                                        </Button>
                                    )}
                                </div>
                            </motion.div>
                        </AnimatePresence>

                        <div className="mt-8 flex items-center gap-3 text-slate-500 bg-slate-900/50 p-4 rounded-2xl border border-slate-800">
                            <AlertCircle size={18} className="text-amber-400" />
                            <p className="text-xs font-bold uppercase tracking-wider">Warning: Leaving this page or refreshing might invalidate your attempt.</p>
                        </div>
                    </main>

                    {/* Side Nav */}
                    <aside className="w-full lg:w-72 space-y-6">
                        <div className="glass-card p-6">
                            <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-6 flex items-center gap-2">
                                <Hash size={14} /> Question Navigator
                            </h3>
                            <div className="grid grid-cols-5 gap-3">
                                {exam.questions.map((q: any, i: number) => (
                                    <button
                                        key={q.id}
                                        onClick={() => setCurrentIdx(i)}
                                        className={clsx(
                                            "aspect-square rounded-xl text-xs font-bold transition-all border",
                                            currentIdx === i
                                                ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20"
                                                : answers[q.id]
                                                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                                                    : "bg-slate-800 border-slate-700 text-slate-500 hover:text-white hover:border-slate-500"
                                        )}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="glass-card p-6 bg-indigo-600/5 border-indigo-500/10">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-indigo-400 mb-2">Instructions</h3>
                            <ul className="text-xs text-slate-400 space-y-2 list-disc pl-4 font-medium">
                                <li>Read each question carefully before selecting an answer.</li>
                                <li>You can jump between questions using the navigator.</li>
                                <li>Timer will not stop if you pause.</li>
                                <li>Auto-submit occurs at 0:00.</li>
                            </ul>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
};

export default QuizPlayer;
