import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
    Play,
    Award,
    Search,
    BookMarked
} from 'lucide-react';
import studentService from '../../services/student.service';
import certificateService, { Certificate } from '../../services/certificate.service';
import { Button } from '../../shared/UI';
import toast from 'react-hot-toast';

const MyCourses: React.FC = () => {
    const [courses, setCourses] = useState<any[]>([]);
    const [certs, setCerts] = useState<Record<number, Certificate>>({});
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const loadData = async () => {
        setIsLoading(true);
        try {
            const [coursesData, certsData] = await Promise.all([
                studentService.getMyCourses(),
                certificateService.getMyCertificates()
            ]);

            setCourses(coursesData);
            const certMap: Record<number, Certificate> = {};
            certsData.forEach(c => { certMap[c.courseId] = c; });
            setCerts(certMap);
        } catch (error) {
            toast.error('Failed to load courses');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const filteredCourses = courses.filter(c =>
        c.courseTitle.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-bold text-white">My Learning Path</h1>
                    <p className="text-slate-500 font-medium">Continue where you left off</p>
                </div>

                <div className="relative w-full md:w-80">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <input
                        type="text"
                        placeholder="Search your courses..."
                        className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-12 pr-6 py-3 text-slate-300 outline-none focus:border-indigo-500/50 transition-colors"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="glass-card aspect-[4/5] animate-pulse" />
                    ))}
                </div>
            ) : filteredCourses.length === 0 ? (
                <div className="glass-card py-20 flex flex-col items-center justify-center text-center">
                    <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center text-slate-700 mb-6">
                        <BookMarked size={40} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-300 mb-2">No courses found</h3>
                    <p className="text-slate-500 mb-8 max-w-sm">
                        {searchTerm ? `No matches for "${searchTerm}"` : "You haven't enrolled in any courses yet."}
                    </p>
                    <Link to="/student/buy-courses">
                        <Button>Explore Courses</Button>
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {filteredCourses.map((course, i) => (
                        <motion.div
                            key={course.courseId}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="glass-card group flex flex-col overflow-hidden hover:border-indigo-500/30 transition-all active:scale-[0.98]"
                        >
                            <div className="aspect-video w-full bg-slate-900 relative overflow-hidden">
                                <img
                                    src={course.thumbnailUrl || 'https://via.placeholder.com/400x225?text=EduMentor+BD'}
                                    alt={course.courseTitle}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent opacity-60" />
                                <div className="absolute bottom-4 left-4 right-4">
                                    <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-tighter text-white mb-2">
                                        <span>Progress</span>
                                        <span>25%</span>
                                    </div>
                                    <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden">
                                        <div className="h-full bg-indigo-500" style={{ width: '25%' }} />
                                    </div>
                                </div>
                            </div>

                            <div className="p-6 flex-1 flex flex-col">
                                <h3 className="font-bold text-lg text-white mb-6 line-clamp-2 leading-snug group-hover:text-indigo-400 transition-colors">
                                    {course.courseTitle}
                                </h3>

                                <div className="mt-auto space-y-3">
                                    <Link to={`/student/learn/${course.courseId}`} className="block">
                                        <Button variant="primary" className="w-full px-0">
                                            <Play size={18} className="mr-2" /> Go to Class
                                        </Button>
                                    </Link>

                                    {certs[course.courseId] && (
                                        <Link to={`/student/view-certificate/${certs[course.courseId].id}`} className="block">
                                            <Button variant="secondary" className="w-full px-0 text-emerald-400 bg-emerald-500/5 border-emerald-500/20 hover:bg-emerald-500/10">
                                                <Award size={18} className="mr-2" /> Claim Certificate
                                            </Button>
                                        </Link>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyCourses;
