import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    ArrowLeft,
    Upload,
    ChevronRight,
    Book
} from 'lucide-react';
import teacherService from '../../services/teacher.service';
import { Button, Input } from '../../shared/UI';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';

const CreateCourse: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);

    const [formData, setFormData] = useState({
        title: '',
        code: '',
        categoryId: '',
        departmentId: '',
        price: 0,
        description: ''
    });

    const [thumbnail, setThumbnail] = useState<File | null>(null);
    const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);

    const [categories, setCategories] = useState<any[]>([]);
    const [allDepartments, setAllDepartments] = useState<any[]>([]);
    const [filteredDepartments, setFilteredDepartments] = useState<any[]>([]);

    useEffect(() => {
        const loadData = async () => {
            try {
                const [cats, depts] = await Promise.all([
                    teacherService.getCategories(),
                    teacherService.getDepartments()
                ]);
                setCategories(cats);
                setAllDepartments(depts);
            } catch (error) {
                toast.error('Failed to load form data');
            }
        };
        loadData();
    }, []);

    useEffect(() => {
        if (formData.categoryId) {
            setFilteredDepartments(allDepartments.filter(d => d.categoryId === Number(formData.categoryId)));
        } else {
            setFilteredDepartments([]);
        }
    }, [formData.categoryId, allDepartments]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setThumbnail(file);
            const reader = new FileReader();
            reader.onloadend = () => setThumbnailPreview(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.title || !formData.categoryId || !formData.departmentId) {
            return toast.error('Please fill in all required fields');
        }

        setIsLoading(true);
        try {
            const data = new FormData();
            data.append('title', formData.title);
            data.append('Code', formData.code || `CSC-${Math.floor(Math.random() * 10000)}`);
            data.append('price', formData.price.toString());
            data.append('description', formData.description);
            data.append('categoryId', formData.categoryId);
            data.append('departmentId', formData.departmentId);

            if (user?.id) data.append('teacherId', user.id);
            if (thumbnail) data.append('thumbnail', thumbnail);

            const res = await teacherService.createCourse(data);
            toast.success('Course created! Let\'s add some content.');
            navigate(`/teacher/manage-course/${res.id}`);
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to create course');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center gap-6">
                <Link to="/teacher/courses">
                    <Button variant="ghost" size="sm" className="p-2 bg-slate-900 border border-slate-800 rounded-xl">
                        <ArrowLeft size={20} />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-black text-white">Create New Course</h1>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1">Start building your educational masterpiece</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
                <div className="glass-card p-10 space-y-8">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
                            <Book size={18} />
                        </div>
                        <h3 className="text-xl font-bold text-white">Course Basics</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-1.5 md:col-span-2">
                            <Input
                                label="Course Title"
                                placeholder="e.g., Master React with Advanced Patterns"
                                required
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                className="h-14 text-lg font-bold"
                            />
                        </div>

                        <div className="space-y-4">
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Category</label>
                            <select
                                className="w-full h-12 bg-slate-900 border border-slate-800 rounded-xl px-4 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all font-bold appearance-none cursor-pointer"
                                value={formData.categoryId}
                                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                            >
                                <option value="">Select Category</option>
                                {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                            </select>
                        </div>

                        <div className="space-y-4">
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Department</label>
                            <select
                                className="w-full h-12 bg-slate-900 border border-slate-800 rounded-xl px-4 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all font-bold appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                value={formData.departmentId}
                                onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                                disabled={!formData.categoryId}
                            >
                                <option value="">Select Department</option>
                                {filteredDepartments.map(dept => <option key={dept.id} value={dept.id}>{dept.name}</option>)}
                            </select>
                        </div>

                        <Input
                            label="Course Code (Optional)"
                            placeholder="e.g., REACT-202"
                            value={formData.code}
                            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                        />

                        <Input
                            label="Price (৳)"
                            type="number"
                            placeholder="0"
                            value={formData.price}
                            onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-2">Description</label>
                        <textarea
                            className="w-full min-h-[150px] bg-slate-900 border border-slate-800 rounded-2xl p-6 text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all font-medium no-scrollbar resize-none"
                            placeholder="Describe what students will learn in this course..."
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        />
                    </div>
                </div>

                <div className="glass-card p-10">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                            <Upload size={18} />
                        </div>
                        <h3 className="text-xl font-bold text-white">Course Media</h3>
                    </div>

                    <div className="flex flex-col md:flex-row gap-10 items-center">
                        <div className="w-full md:w-1/2 aspect-video rounded-2xl border-2 border-dashed border-slate-800 bg-slate-900/50 flex flex-col items-center justify-center relative overflow-hidden group">
                            {thumbnailPreview ? (
                                <>
                                    <img src={thumbnailPreview} className="w-full h-full object-cover" alt="Preview" />
                                    <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <Button variant="ghost" onClick={() => { setThumbnail(null); setThumbnailPreview(null); }} className="text-white hover:text-rose-400">Remove Image</Button>
                                    </div>
                                </>
                            ) : (
                                <label className="cursor-pointer w-full h-full flex flex-col items-center justify-center p-8 text-center hover:bg-white/5 transition-all">
                                    <Upload size={32} className="text-slate-600 mb-4" />
                                    <p className="text-sm font-bold text-slate-400">Click to upload thumbnail</p>
                                    <p className="text-[10px] text-slate-600 mt-2 uppercase font-black">PNG, JPG up to 5MB</p>
                                    <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                                </label>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-end gap-6 pt-6">
                    <Link to="/teacher/courses">
                        <Button variant="ghost" className="text-slate-500 hover:text-white uppercase font-black text-[10px] tracking-widest no-scrollbar h-14">Cancel</Button>
                    </Link>
                    <Button
                        className="h-14 px-12 rounded-2xl shadow-2xl shadow-indigo-600/30 font-black text-md tracking-tighter group w-full md:w-auto"
                        type="submit"
                        isLoading={isLoading}
                    >
                        Create Course <ChevronRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default CreateCourse;
