import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus,
    GripVertical,
    Trash2,
    Video,
    Eye,
    ChevronUp,
    Layout,
    ArrowLeft,
    X,
    Edit
} from 'lucide-react';
import teacherService from '../../services/teacher.service';
import { Button, Input } from '../../shared/UI';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const CourseManager: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const courseId = Number(id);

    const [course, setCourse] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [activeSectionId, setActiveSectionId] = useState<number | null>(null);
    const [showSectionForm, setShowSectionForm] = useState(false);

    const [sectionTitle, setSectionTitle] = useState('');
    const [lessonData, setLessonData] = useState({ title: '', videoUrl: '', isFreePreview: false });

    const loadCourse = useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await teacherService.getCourseById(courseId);
            setCourse(data);
        } catch (error) {
            toast.error('Failed to load course details');
        } finally {
            setIsLoading(false);
        }
    }, [courseId]);

    useEffect(() => {
        loadCourse();
    }, [loadCourse]);

    const handleAddSection = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!sectionTitle.trim()) return;

        try {
            const payload = {
                courseId,
                title: sectionTitle,
                orderIndex: course?.sections ? course.sections.length + 1 : 1
            };
            await teacherService.createSection(payload);
            toast.success('Section added successfully');
            setSectionTitle('');
            setShowSectionForm(false);
            loadCourse();
        } catch (error) {
            toast.error('Failed to create section');
        }
    };

    const handleAddLesson = async (sectionId: number) => {
        if (!lessonData.title.trim() || !lessonData.videoUrl.trim()) {
            return toast.error('Please fill in lesson title and video URL');
        }

        try {
            const payload = {
                sectionId,
                ...lessonData,
                orderIndex: 1
            };
            await teacherService.addLesson(payload);
            toast.success('Lesson added successfully');
            setLessonData({ title: '', videoUrl: '', isFreePreview: false });
            setActiveSectionId(null);
            loadCourse();
        } catch (error) {
            toast.error('Failed to add lesson');
        }
    };

    const handleDeleteLesson = async (lessonId: number) => {
        if (!confirm('Are you sure you want to remove this lesson?')) return;
        try {
            await teacherService.deleteLesson(lessonId);
            toast.success('Lesson removed');
            loadCourse();
        } catch (error) {
            toast.error('Failed to delete lesson');
        }
    };

    const handlePublish = async () => {
        if (!confirm('Ready to publish this course?')) return;
        try {
            await teacherService.publishCourse(courseId);
            toast.success('Course Published Successfully!');
            loadCourse();
        } catch (error) {
            toast.error('Publishing failed');
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4" />
                <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Loading curriculum...</p>
            </div>
        );
    }

    return (
        <div className="space-y-10 animate-in fade-in duration-700 pb-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                    <Link to="/teacher/courses">
                        <Button variant="ghost" size="sm" className="p-2 bg-slate-900 border border-slate-800">
                            <ArrowLeft size={20} />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-black text-white line-clamp-1">{course.title}</h1>
                        <div className="flex items-center gap-4 mt-1">
                            <span className={clsx(
                                "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-[0.2em] border",
                                course.isPublished ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                            )}>
                                {course.isPublished ? 'Published' : 'Draft Mode'}
                            </span>
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                                <Layout size={12} /> {course.sections?.length || 0} Sections
                            </span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    {!course.isPublished && (
                        <Button variant="primary" className="h-12 px-8 rounded-xl shadow-xl shadow-indigo-600/20" onClick={handlePublish}>
                            Publish Course
                        </Button>
                    )}
                    <Button variant="ghost" className="h-12 border border-slate-800 text-slate-400 hover:text-white uppercase font-black text-[10px] tracking-widest px-6 no-scrollbar">
                        Preview
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-10 items-start">
                <div className="lg:col-span-3 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            Course Contents
                        </h2>
                        <Button variant="ghost" onClick={() => setShowSectionForm(true)} className="text-indigo-400 text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600/10 h-10 px-4 rounded-xl">
                            <Plus size={16} className="mr-2" /> Add Section
                        </Button>
                    </div>

                    <AnimatePresence>
                        {showSectionForm && (
                            <motion.form
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                onSubmit={handleAddSection}
                                className="glass-card p-6 border-indigo-500/30 bg-indigo-500/5 flex items-end gap-6"
                            >
                                <div className="flex-1">
                                    <Input
                                        label="New Section Title"
                                        placeholder="e.g., Introduction to React"
                                        value={sectionTitle}
                                        onChange={(e) => setSectionTitle(e.target.value)}
                                        className="bg-slate-900"
                                    />
                                </div>
                                <div className="flex gap-2">
                                    <Button variant="ghost" type="button" onClick={() => setShowSectionForm(false)} className="h-12 w-12 rounded-xl border border-slate-800 p-0 text-slate-500">
                                        <X size={20} />
                                    </Button>
                                    <Button type="submit" className="h-12 px-6 rounded-xl">Add Section</Button>
                                </div>
                            </motion.form>
                        )}
                    </AnimatePresence>

                    <div className="space-y-4">
                        {course.sections?.map((section: any, sIdx: number) => (
                            <div key={section.id} className="glass-card overflow-hidden group">
                                <div className="p-6 bg-slate-900/50 flex items-center justify-between border-b border-slate-900">
                                    <div className="flex items-center gap-4">
                                        <div className="text-xs font-black text-slate-600 uppercase tracking-tighter">S{sIdx + 1}</div>
                                        <h3 className="text-md font-bold text-white">{section.title}</h3>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button variant="ghost" size="sm" onClick={() => setActiveSectionId(activeSectionId === section.id ? null : section.id)} className="text-slate-500 hover:text-indigo-400">
                                            {activeSectionId === section.id ? <ChevronUp size={18} /> : <Plus size={18} />}
                                        </Button>
                                    </div>
                                </div>

                                <div className="p-2 space-y-1">
                                    {section.lessons?.map((lesson: any, lIdx: number) => (
                                        <div key={lesson.id} className="flex items-center gap-4 p-4 rounded-xl hover:bg-white/5 transition-all group">
                                            <div className="shrink-0 text-slate-700 group-hover:text-slate-500 cursor-move">
                                                <GripVertical size={16} />
                                            </div>
                                            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center text-[10px] font-black shrink-0">
                                                L{lIdx + 1}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-bold text-slate-300 truncate transition-colors group-hover:text-white">{lesson.title}</p>
                                                <div className="flex items-center gap-3 mt-1">
                                                    <span className="text-[10px] font-black text-slate-600 uppercase flex items-center gap-1"><Video size={10} /> Video</span>
                                                    {lesson.isFreePreview && <span className="text-[10px] font-black text-emerald-500 uppercase flex items-center gap-1"><Eye size={10} /> Preview</span>}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Button variant="ghost" size="sm" className="p-2 text-slate-500 hover:text-white">
                                                    <Edit size={16} />
                                                </Button>
                                                <Button variant="ghost" size="sm" onClick={() => handleDeleteLesson(lesson.id)} className="p-2 text-slate-500 hover:text-rose-400">
                                                    <Trash2 size={16} />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}

                                    <AnimatePresence>
                                        {activeSectionId === section.id && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                className="overflow-hidden"
                                            >
                                                <div className="p-6 bg-slate-900/30 rounded-2xl mx-2 my-2 border border-slate-800/50 space-y-4">
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                        <Input
                                                            label="Lesson Title"
                                                            placeholder="Introduction video"
                                                            value={lessonData.title}
                                                            onChange={(e) => setLessonData({ ...lessonData, title: e.target.value })}
                                                        />
                                                        <Input
                                                            label="Video URL"
                                                            placeholder="https://youtube.com/..."
                                                            value={lessonData.videoUrl}
                                                            onChange={(e) => setLessonData({ ...lessonData, videoUrl: e.target.value })}
                                                        />
                                                    </div>
                                                    <div className="flex items-center justify-between pt-2">
                                                        <div className="flex items-center gap-2">
                                                            {/* Placeholder for checkbox */}
                                                        </div>
                                                        <div className="flex gap-2">
                                                            <Button variant="ghost" onClick={() => setActiveSectionId(null)} className="text-[10px] font-black uppercase tracking-widest px-4 h-10 no-scrollbar">Cancel</Button>
                                                            <Button size="sm" className="h-10 px-6 rounded-xl" onClick={() => handleAddLesson(section.id)}>Add Lesson</Button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="space-y-8">
                    <div className="glass-card p-6 divide-y divide-slate-900">
                        <div className="pb-6">
                            <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-4">Course Info</h4>
                            <div className="aspect-video rounded-xl overflow-hidden border border-slate-800 bg-slate-950 mb-4">
                                <img src={course.thumbnailUrl || 'https://via.placeholder.com/400x225'} className="w-full h-full object-cover opacity-60" />
                            </div>
                            <Button variant="ghost" className="w-full text-xs font-bold border border-slate-900 rounded-xl h-10 no-scrollbar">Change Thumbnail</Button>
                        </div>
                        <div className="py-6 space-y-4">
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">Price</span>
                                <span className="text-white font-black">৳{course.price}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">Students</span>
                                <span className="text-white font-black">{course.enrolledStudents || 0}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">Revenue</span>
                                <span className="text-emerald-400 font-black">৳{course.revenue || 0}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CourseManager;
