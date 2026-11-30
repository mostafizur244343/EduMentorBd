import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ArrowLeft,
    ChevronRight,
    CheckCircle2,
    Circle,
    Play,
    Info,
    FileBox,
    MessageSquare,
    Star,
    PlayCircle
} from 'lucide-react';
import studentService from '../../services/student.service';
import forumService, { ForumQuestion } from '../../services/forum.service';
import reviewService from '../../services/review.service';
import { Button } from '../../shared/UI';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const CoursePlayer: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const courseId = Number(id);

    const [isLoading, setIsLoading] = useState(true);
    const [courseTitle, setCourseTitle] = useState('');
    const [sections, setSections] = useState<any[]>([]);
    const [currentLesson, setCurrentLesson] = useState<any>(null);
    const [completedLessonIds, setCompletedLessonIds] = useState<Set<number>>(new Set());
    const [activeTab, setActiveTab] = useState<'desc' | 'res' | 'rev' | 'qa'>('desc');

    // Load Data
    const loadCurriculum = useCallback(async () => {
        setIsLoading(true);
        try {
            const [titleData, curriculumData, progressData] = await Promise.all([
                studentService.getCourseDetails(courseId),
                studentService.getCourseCurriculum(courseId),
                studentService.getCompletedLessons(courseId)
            ]);

            setCourseTitle(titleData.title);
            setSections(curriculumData);
            setCompletedLessonIds(new Set(progressData));

            if (curriculumData.length > 0 && curriculumData[0].lessons.length > 0) {
                setCurrentLesson(curriculumData[0].lessons[0]);
            }
        } catch (error) {
            toast.error('Failed to load course content');
        } finally {
            setIsLoading(false);
        }
    }, [courseId]);

    useEffect(() => {
        loadCurriculum();
    }, [loadCurriculum]);

    const toggleComplete = async (lessonId: number, e: React.MouseEvent) => {
        e.stopPropagation();
        const isCurrentlyCompleted = completedLessonIds.has(lessonId);
        try {
            await studentService.updateLessonProgress(lessonId, !isCurrentlyCompleted);
            const newSet = new Set(completedLessonIds);
            if (isCurrentlyCompleted) newSet.delete(lessonId);
            else newSet.add(lessonId);
            setCompletedLessonIds(newSet);
            toast.success(isCurrentlyCompleted ? 'Lesson marked incomplete' : 'Lesson completed!');
        } catch (error) {
            toast.error('Failed to update progress');
        }
    };

    const calculateProgress = () => {
        const totalLessons = sections.reduce((acc, s) => acc + s.lessons.length, 0);
        if (totalLessons === 0) return 0;
        return Math.round((completedLessonIds.size / totalLessons) * 100);
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-screen bg-slate-950">
                <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4" />
                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Preparing your classroom...</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-screen bg-slate-950 overflow-hidden">
            {/* Header */}
            <header className="h-16 flex items-center justify-between px-6 bg-slate-900 border-b border-slate-800 shrink-0">
                <div className="flex items-center gap-4 min-w-0">
                    <Link to="/student/dashboard">
                        <Button variant="ghost" size="sm" className="p-2">
                            <ArrowLeft size={20} />
                        </Button>
                    </Link>
                    <div className="min-w-0">
                        <h1 className="text-sm font-bold text-white truncate max-w-md">{courseTitle}</h1>
                        <div className="flex items-center gap-2 mt-0.5">
                            <div className="w-24 h-1 bg-slate-800 rounded-full overflow-hidden">
                                <div className="h-full bg-emerald-500" style={{ width: `${calculateProgress()}%` }} />
                            </div>
                            <span className="text-[10px] font-black text-slate-500 uppercase">{calculateProgress()}% Complete</span>
                        </div>
                    </div>
                </div>
                <div className="hidden md:flex items-center gap-4">
                    <Button variant="ghost" className="text-slate-400 text-xs font-bold uppercase border border-slate-800">Resources</Button>
                    <Button variant="primary" size="sm" className="shadow-lg shadow-indigo-500/10">Next Lesson <ChevronRight size={18} className="ml-1" /></Button>
                </div>
            </header>

            {/* Main Layout */}
            <div className="flex flex-1 overflow-hidden">
                {/* Play Area */}
                <main className="flex-1 overflow-y-auto bg-slate-950 custom-scrollbar">
                    <div className="aspect-video w-full bg-black relative">
                        {currentLesson?.videoUrl ? (
                            <iframe
                                className="w-full h-full"
                                src={currentLesson.videoUrl.replace('watch?v=', 'embed/')}
                                title={currentLesson.title}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            />
                        ) : (
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600">
                                <PlayCircle size={64} className="mb-4 opacity-20" />
                                <p className="font-bold uppercase tracking-widest text-sm">No video content for this lesson</p>
                            </div>
                        )}
                    </div>

                    <div className="max-w-4xl mx-auto p-8">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                            <div>
                                <h2 className="text-3xl font-black text-white mb-2">{currentLesson?.title}</h2>
                                <p className="text-slate-400 text-sm font-medium">Last updated Oct 2024 • Bi-lingual Support Enabled</p>
                            </div>
                            <Button
                                variant={completedLessonIds.has(currentLesson?.id) ? 'secondary' : 'primary'}
                                className="rounded-2xl h-14 px-8 text-lg hover:scale-105 transition-transform"
                                onClick={(e) => toggleComplete(currentLesson?.id, e)}
                            >
                                {completedLessonIds.has(currentLesson?.id) ? (
                                    <span className="flex items-center gap-2 text-emerald-400"><CheckCircle2 size={24} /> Completed</span>
                                ) : 'Mark as Finished'}
                            </Button>
                        </div>

                        {/* Tabs System */}
                        <div className="glass-card mb-20">
                            <div className="flex border-b border-slate-800 px-2 overflow-x-auto no-scrollbar">
                                <TabButton active={activeTab === 'desc'} onClick={() => setActiveTab('desc')} icon={Info} label="Description" />
                                <TabButton active={activeTab === 'res'} onClick={() => setActiveTab('res')} icon={FileBox} label="Resources" />
                                <TabButton active={activeTab === 'rev'} onClick={() => setActiveTab('rev')} icon={Star} label="Reviews" />
                                <TabButton active={activeTab === 'qa'} onClick={() => setActiveTab('qa')} icon={MessageSquare} label="Questions" />
                            </div>
                            <div className="p-8 min-h-[300px]">
                                <AnimatePresence mode="wait">
                                    {activeTab === 'desc' && (
                                        <motion.div
                                            key="desc"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="text-slate-300 leading-relaxed prose prose-invert max-w-none"
                                            dangerouslySetInnerHTML={{ __html: currentLesson?.content || 'No description provided.' }}
                                        />
                                    )}
                                    {activeTab === 'qa' && <QAPane courseId={courseId} lessonId={currentLesson?.id} />}
                                    {activeTab === 'rev' && <ReviewPane courseId={courseId} />}
                                    {activeTab === 'res' && (
                                        <div className="flex flex-col items-center justify-center py-10 text-slate-500 italic">
                                            No downloadable resources for this lesson.
                                        </div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    </div>
                </main>

                {/* Curriculum Sidebar */}
                <aside className="w-96 bg-slate-900 border-l border-slate-800 hidden lg:flex flex-col shrink-0">
                    <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                        <h3 className="font-black text-xs uppercase tracking-widest text-slate-500">Course Curriculum</h3>
                        <span className="text-[10px] font-bold bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-full border border-indigo-500/20">
                            {sections.reduce((acc, s) => acc + s.lessons.length, 0)} LESSONS
                        </span>
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar">
                        {sections.map((section, sIdx) => (
                            <div key={section.id}>
                                <div className="p-4 bg-slate-800/30 text-[10px] font-black tracking-widest text-slate-600 uppercase border-y border-slate-800 flex justify-between">
                                    <span>Section {sIdx + 1}: {section.title}</span>
                                </div>
                                <div>
                                    {section.lessons.map((lesson: any) => (
                                        <button
                                            key={lesson.id}
                                            onClick={() => setCurrentLesson(lesson)}
                                            className={clsx(
                                                "w-full flex items-center gap-4 p-5 text-left transition-all duration-300 group relative",
                                                currentLesson?.id === lesson.id
                                                    ? "bg-indigo-600/5 text-indigo-400"
                                                    : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                                            )}
                                        >
                                            {currentLesson?.id === lesson.id && <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]" />}
                                            <div className="shrink-0">
                                                {completedLessonIds.has(lesson.id)
                                                    ? <CheckCircle2 size={20} className="text-emerald-500" />
                                                    : <Circle size={20} className="text-slate-600 group-hover:text-slate-400" />
                                                }
                                            </div>
                                            <div className="min-w-0">
                                                <p className={clsx("text-sm font-bold truncate", currentLesson?.id === lesson.id && "text-white")}>{lesson.title}</p>
                                                <div className="flex items-center gap-2 mt-1 opacity-60">
                                                    <Play size={10} />
                                                    <span className="text-[10px] font-bold uppercase tracking-tighter">Video Lesson • 12:45</span>
                                                </div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </aside>
            </div>
        </div>
    );
};

const TabButton = ({ active, onClick, icon: Icon, label }: any) => (
    <button
        onClick={onClick}
        className={clsx(
            "flex items-center gap-2 px-6 py-4 text-xs font-black uppercase tracking-widest border-b-2 transition-all shrink-0",
            active ? "border-indigo-500 text-indigo-400 bg-indigo-500/5" : "border-transparent text-slate-500 hover:text-slate-300"
        )}
    >
        <Icon size={16} /> {label}
    </button>
);

// --- Review Pane Component ---
const ReviewPane = ({ courseId }: { courseId: number }) => {
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (rating === 0) return toast.error('Please select a rating');
        setIsSubmitting(true);
        try {
            await reviewService.submitReview({ courseId, rating, comment });
            toast.success('Thank you for your review!');
            setComment('');
            setRating(0);
        } catch (error) {
            toast.error('Failed to submit review');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="bg-slate-900/50 p-8 rounded-3xl border border-slate-800">
                <h4 className="text-xl font-bold mb-4">Share your experience</h4>
                <div className="flex items-center gap-2 mb-6">
                    {[1, 2, 3, 4, 5].map(star => (
                        <Star
                            key={star}
                            size={32}
                            className={clsx("cursor-pointer transition-all", star <= rating ? "fill-amber-400 text-amber-400 scale-110" : "text-slate-600 hover:text-slate-400")}
                            onClick={() => setRating(star)}
                        />
                    ))}
                    {rating > 0 && <span className="ml-4 font-black text-indigo-400 uppercase tracking-widest text-xs">
                        {['Poor', 'Fair', 'Good', 'Great', 'Excellent'][rating - 1]}
                    </span>}
                </div>
                <textarea
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-6 outline-none focus:border-indigo-500/50 transition-colors text-slate-300 mb-6"
                    rows={4}
                    placeholder="What did you think of this course?"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                />
                <Button size="lg" className="w-full md:w-auto" isLoading={isSubmitting} onClick={handleSubmit}>
                    Post Review
                </Button>
            </div>
        </div>
    );
};

// --- QA Pane Component ---
const QAPane = ({ courseId, lessonId }: { courseId: number, lessonId: number }) => {
    const [questions, setQuestions] = useState<ForumQuestion[]>([]);
    const [newQuestion, setNewQuestion] = useState('');
    const [isAsking, setIsAsking] = useState(false);

    const loadQuestions = useCallback(async () => {
        if (!lessonId) return;
        try {
            const data = await forumService.getCourseQuestions(courseId, lessonId);
            setQuestions(data);
        } catch (error) {
            console.error('QA load fail', error);
        }
    }, [courseId, lessonId]);

    useEffect(() => { loadQuestions(); }, [loadQuestions]);

    const handleAsk = async () => {
        if (!newQuestion.trim()) return;
        setIsAsking(true);
        try {
            await forumService.askQuestion({ courseId, lessonId, content: newQuestion });
            setNewQuestion('');
            toast.success('Question posted!');
            loadQuestions();
        } catch (error) {
            toast.error('Failed to post question');
        } finally {
            setIsAsking(false);
        }
    };

    return (
        <div className="space-y-10 animate-in fade-in duration-500">
            <div className="flex gap-4 items-start">
                <div className="flex-1">
                    <input
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-6 py-4 outline-none focus:border-indigo-500/50 transition-colors"
                        placeholder="Stuck on something? Ask the community..."
                        value={newQuestion}
                        onChange={(e) => setNewQuestion(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleAsk()}
                    />
                </div>
                <Button isLoading={isAsking} onClick={handleAsk}>Ask</Button>
            </div>

            <div className="space-y-6">
                {questions.length === 0 ? (
                    <div className="text-center py-10 text-slate-600 font-medium italic">No questions for this lesson yet. Be the first!</div>
                ) : (
                    questions.map(q => (
                        <div key={q.id} className="glass-card p-6 border-slate-800/50">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xs uppercase">
                                    {q.studentName[0]}
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-200">{q.studentName}</p>
                                    <p className="text-[10px] text-slate-500 font-bold uppercase">{new Date(q.createdAt).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <p className="text-slate-300 text-sm mb-6 leading-relaxed">{q.content}</p>

                            <div className="pl-6 border-l-2 border-slate-800 space-y-4">
                                {q.answers.map(a => (
                                    <div key={a.id} className={clsx("p-4 rounded-2xl", a.isTeacherAnswer ? "bg-indigo-500/10 border border-indigo-500/20" : "bg-slate-900")}>
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className={clsx("text-xs font-bold", a.isTeacherAnswer ? "text-indigo-400" : "text-slate-400")}>{a.userName}</span>
                                            {a.isTeacherAnswer && <span className="text-[8px] font-black bg-indigo-500 text-white px-1.5 py-0.5 rounded uppercase">Instructor</span>}
                                        </div>
                                        <p className="text-xs text-slate-300 leading-relaxed">{a.content}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default CoursePlayer;
