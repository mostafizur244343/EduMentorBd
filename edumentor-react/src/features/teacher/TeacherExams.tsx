import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus,
    Trash2,
    Clock,
    Award,
    ChevronRight,
    ArrowLeft,
    X,
    Edit,
    Save
} from 'lucide-react';
import examService from '../../services/exam.service';
import { Button, Input } from '../../shared/UI';
import toast from 'react-hot-toast';

interface QuestionData {
    questionText: string;
    questionType: string;
    marks: number;
    options: string[];
    correctAnswer: string;
    sortOrder: number;
}

const TeacherExams: React.FC = () => {
    const { courseId: cid } = useParams<{ courseId: string }>();
    const courseId = Number(cid);

    const [exams, setExams] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingExam, setEditingExam] = useState<any>(null);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        examType: 'ClassTest',
        duration: 30,
        totalMarks: 0,
        questions: [] as QuestionData[]
    });

    const loadExams = useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await examService.getExamsByCourse(courseId);
            setExams(data);
        } catch (error) {
            toast.error('Failed to load exams');
        } finally {
            setIsLoading(false);
        }
    }, [courseId]);

    useEffect(() => {
        loadExams();
    }, [loadExams]);

    const handleCreateNew = () => {
        setEditingExam(null);
        setFormData({
            title: '',
            description: '',
            examType: 'ClassTest',
            duration: 30,
            totalMarks: 0,
            questions: [{
                questionText: '',
                questionType: 'MCQ',
                marks: 5,
                options: ['', '', '', ''],
                correctAnswer: '',
                sortOrder: 1
            }]
        });
        setShowForm(true);
    };

    const handleEdit = (exam: any) => {
        setEditingExam(exam);
        setFormData({
            title: exam.title,
            description: exam.description || '',
            examType: exam.examType,
            duration: exam.duration,
            totalMarks: exam.totalMarks,
            questions: exam.questions || [{
                questionText: '',
                questionType: 'MCQ',
                marks: 5,
                options: ['', '', '', ''],
                correctAnswer: '',
                sortOrder: 1
            }]
        });
        setShowForm(true);
    };

    const addQuestion = () => {
        setFormData(prev => ({
            ...prev,
            questions: [
                ...prev.questions,
                {
                    questionText: '',
                    questionType: 'MCQ',
                    marks: 5,
                    options: ['', '', '', ''],
                    correctAnswer: '',
                    sortOrder: prev.questions.length + 1
                }
            ]
        }));
    };

    const removeQuestion = (index: number) => {
        setFormData(prev => ({
            ...prev,
            questions: prev.questions.filter((_, i) => i !== index)
        }));
    };

    const updateQuestion = (index: number, field: keyof QuestionData, value: any) => {
        setFormData(prev => ({
            ...prev,
            questions: prev.questions.map((q, i) => i === index ? { ...q, [field]: value } : q)
        }));
    };

    const updateOption = (qIndex: number, oIndex: number, value: string) => {
        setFormData(prev => ({
            ...prev,
            questions: prev.questions.map((q, i) => i === qIndex ? {
                ...q,
                options: q.options.map((opt, j) => j === oIndex ? value : opt)
            } : q)
        }));
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.title.trim()) return toast.error('Exam title is required');

        const totalMarks = formData.questions.reduce((sum, q) => sum + Number(q.marks), 0);
        const payload = { ...formData, totalMarks, courseId };

        try {
            if (editingExam) {
                await examService.updateExam(editingExam.id, payload);
                toast.success('Exam updated!');
            } else {
                await examService.createExam(payload);
                toast.success('Exam created!');
            }
            setShowForm(false);
            loadExams();
        } catch (error) {
            toast.error('Failed to save exam');
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4" />
                <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Loading assessments...</p>
            </div>
        );
    }

    return (
        <div className="space-y-10 animate-in fade-in duration-700 pb-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                    <Link to={`/teacher/manage-course/${courseId}`}>
                        <Button variant="ghost" size="sm" className="p-2 bg-slate-900 border border-slate-800">
                            <ArrowLeft size={20} />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-black text-white italic">Exam Manager</h1>
                        <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1 tracking-[0.2em]">Course Assessment Center</p>
                    </div>
                </div>
                {!showForm && (
                    <Button variant="primary" className="h-12 px-8 rounded-xl shadow-xl shadow-indigo-600/20" onClick={handleCreateNew}>
                        <Plus size={20} className="mr-2" /> Create New Exam
                    </Button>
                )}
            </div>

            <AnimatePresence mode="wait">
                {!showForm ? (
                    <motion.div
                        key="list"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                    >
                        {exams.map((exam, idx) => (
                            <motion.div
                                key={exam.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: idx * 0.05 }}
                                className="glass-card p-8 group hover:border-indigo-500/30 transition-all cursor-default relative overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Button variant="ghost" size="sm" className="p-2 text-slate-500 hover:text-white" onClick={() => handleEdit(exam)}>
                                        <Edit size={16} />
                                    </Button>
                                </div>
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0">
                                            <Award size={20} />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-white italic line-clamp-1">{exam.title}</h3>
                                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{exam.examType}</span>
                                        </div>
                                    </div>
                                    <p className="text-sm text-slate-400 line-clamp-2 min-h-[40px]">{exam.description || 'No description provided.'}</p>
                                    <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-1.5 text-slate-500 text-[11px] font-black uppercase">
                                                <Clock size={12} /> {exam.duration}m
                                            </div>
                                            <div className="flex items-center gap-1.5 text-slate-500 text-[11px] font-black uppercase">
                                                <Award size={12} /> {exam.totalMarks} Marks
                                            </div>
                                        </div>
                                        <Button variant="ghost" size="sm" onClick={() => handleEdit(exam)} className="text-indigo-400 text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600/10 p-0 h-auto">
                                            Edit Details <ChevronRight size={14} className="ml-1" />
                                        </Button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                ) : (
                    <motion.form
                        key="form"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        onSubmit={handleSave}
                        className="space-y-10"
                    >
                        <div className="glass-card p-10 space-y-8">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-black text-white italic flex items-center gap-2">
                                    {editingExam ? 'Edit Assessment' : 'New Assessment'}
                                </h2>
                                <Button variant="ghost" type="button" onClick={() => setShowForm(false)} className="text-slate-500 hover:text-white">
                                    <X size={20} />
                                </Button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                <div className="md:col-span-2">
                                    <Input
                                        label="Exam Title"
                                        placeholder="e.g., Weekly Quiz #1"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        className="bg-slate-900 h-14 font-bold"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-2">Duration (Minutes)</label>
                                    <Input
                                        type="number"
                                        value={formData.duration}
                                        onChange={(e) => setFormData({ ...formData, duration: Number(e.target.value) })}
                                        className="bg-slate-900 h-14 font-black"
                                        required
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-2">Description</label>
                                    <textarea
                                        className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all font-medium h-32 resize-none"
                                        placeholder="Instructions for students..."
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-2">Exam Type</label>
                                    <select
                                        className="w-full h-14 bg-slate-900 border border-slate-800 rounded-xl px-4 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all font-black appearance-none cursor-pointer"
                                        value={formData.examType}
                                        onChange={(e) => setFormData({ ...formData, examType: e.target.value })}
                                    >
                                        <option value="ClassTest">Class Test</option>
                                        <option value="Weekly">Weekly Quiz</option>
                                        <option value="Monthly">Monthly Exam</option>
                                        <option value="FullMock">Full Mock</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                    Questions ({formData.questions.length})
                                </h3>
                                <Button type="button" variant="ghost" onClick={addQuestion} className="text-indigo-400 text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600/10 h-10 px-4 rounded-xl border border-indigo-500/20">
                                    <Plus size={16} className="mr-2" /> Add Question
                                </Button>
                            </div>

                            <div className="space-y-6">
                                {formData.questions.map((q, qIdx) => (
                                    <motion.div
                                        key={qIdx}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        className="glass-card p-8 border-slate-800 bg-slate-900/40"
                                    >
                                        <div className="flex items-center justify-between mb-6">
                                            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] bg-indigo-500/10 px-3 py-1 rounded-lg border border-indigo-500/20">
                                                Question {qIdx + 1}
                                            </span>
                                            <Button type="button" variant="ghost" size="sm" onClick={() => removeQuestion(qIdx)} className="text-slate-600 hover:text-rose-400 p-2">
                                                <Trash2 size={18} />
                                            </Button>
                                        </div>

                                        <div className="space-y-6">
                                            <Input
                                                placeholder="What is the question?"
                                                value={q.questionText}
                                                onChange={(e) => updateQuestion(qIdx, 'questionText', e.target.value)}
                                                className="bg-slate-950 font-bold text-lg"
                                            />

                                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                                                <div className="space-y-4">
                                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-2">Multiple Choice Options</p>
                                                    <div className="grid grid-cols-1 gap-3">
                                                        {['A', 'B', 'C', 'D'].map((label, oIdx) => (
                                                            <div key={oIdx} className="flex gap-3">
                                                                <div className="w-12 h-12 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0 text-slate-500 font-black">
                                                                    {label}
                                                                </div>
                                                                <Input
                                                                    placeholder={`Option ${label}`}
                                                                    value={q.options[oIdx]}
                                                                    onChange={(e) => updateOption(qIdx, oIdx, e.target.value)}
                                                                    className="bg-slate-950/50"
                                                                />
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="space-y-6">
                                                    <div>
                                                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-2">Correct Answer</label>
                                                        <select
                                                            className="w-full h-12 bg-slate-950 border border-slate-800 rounded-xl px-4 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all font-bold cursor-pointer"
                                                            value={q.correctAnswer}
                                                            onChange={(e) => updateQuestion(qIdx, 'correctAnswer', e.target.value)}
                                                        >
                                                            <option value="">Select Correct Option</option>
                                                            {q.options.map((opt, i) => (
                                                                <option key={i} value={opt}>Option {['A', 'B', 'C', 'D'][i]} {opt ? `: ${opt}` : ''}</option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-2">Marks</label>
                                                        <Input
                                                            type="number"
                                                            value={q.marks}
                                                            onChange={(e) => updateQuestion(qIdx, 'marks', Number(e.target.value))}
                                                            className="bg-slate-950"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-6 pt-10 border-t border-slate-900">
                            <Button type="button" variant="ghost" onClick={() => setShowForm(false)} className="text-slate-500 hover:text-white uppercase font-black text-[10px] tracking-widest h-14 px-8">Cancel</Button>
                            <Button type="submit" className="h-14 px-12 rounded-2xl shadow-2xl shadow-indigo-600/30 flex items-center gap-2">
                                <Save size={20} /> Save Assessment
                            </Button>
                        </div>
                    </motion.form>
                )}
            </AnimatePresence>
        </div>
    );
};

export default TeacherExams;
