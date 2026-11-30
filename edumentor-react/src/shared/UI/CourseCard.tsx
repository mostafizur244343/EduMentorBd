import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Users, Star, ArrowRight } from 'lucide-react';
import { Course } from '../../services/course.service';
import api from '../../services/api';

interface CourseCardProps {
    course: Course;
}

const getThumbnailUrl = (thumbnailUrl?: string) => {
    if (!thumbnailUrl) return 'https://via.placeholder.com/400x225?text=No+Thumbnail';
    // If backend sends relative path (like "uploads/xyz.jpg"), prefix API base URL
    if (!thumbnailUrl.startsWith('http')) {
        const base = (api.defaults.baseURL || '').replace(/\/api\/?$/, '');
        return `${base}/${thumbnailUrl.replace(/^\/+/, '')}`;
    }
    return thumbnailUrl;
};

const CourseCard: React.FC<CourseCardProps> = ({ course }) => {
    const thumb = getThumbnailUrl((course as any).thumbnailUrl || (course as any).thumbnail);

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-lg transition-shadow flex flex-col h-full cursor-pointer"
        >
            {/* Thumbnail */}
            <Link to={`/courses/${course.id}`} className="relative h-44 overflow-hidden bg-slate-100">
                <img
                    src={thumb}
                    alt={course.title}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                    loading="lazy"
                />
                {course.category && (
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-white/95 text-indigo-600 text-[10px] font-semibold uppercase tracking-widest shadow-sm">
                        {course.category}
                    </span>
                )}
            </Link>

            {/* Content */}
            <div className="p-4 flex-1 flex flex-direction-col">
                <h3 className="text-[15px] font-semibold text-slate-900 mb-2 line-clamp-2">
                    {course.title}
                </h3>

                <div className="flex items-center gap-2 text-xs text-slate-500 mb-4">
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-indigo-50 text-indigo-600 text-[11px] font-bold">
                        {course.teacherName?.[0] || 'T'}
                    </span>
                    <span className="font-medium">{course.teacherName}</span>
                </div>

                <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500 uppercase tracking-widest">
                        <span className="flex items-center gap-1">
                            <Users size={13} className="text-slate-400" />
                            {course.enrollmentCount || 0}
                        </span>
                        <span className="flex items-center gap-1">
                            <Star size={13} className="text-amber-400" />
                            {course.averageRating || 0}
                        </span>
                    </div>
                    <div className="text-right">
                        <p className="text-[10px] text-slate-400 uppercase tracking-widest mb-1">Price</p>
                        <p className="text-lg font-extrabold text-primary-600">৳{course.price.toLocaleString()}</p>
                    </div>
                </div>

                <div className="mt-3">
                    <Link
                        to={`/courses/${course.id}`}
                        className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary-600 uppercase tracking-widest hover:gap-2 transition-all"
                    >
                        See Details <ArrowRight size={13} />
                    </Link>
                </div>
            </div>
        </motion.div>
    );
};

export default CourseCard;
