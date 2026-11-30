import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Search, Award, User, BookOpen, Calendar, XCircle } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const CertificateVerify: React.FC = () => {
    const [certificateId, setCertificateId] = useState('');
    const [loading, setLoading] = useState(false);
    const [certificate, setCertificate] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!certificateId.trim()) return;

        setLoading(true);
        setError(null);
        setCertificate(null);

        try {
            const { data } = await api.get(`/Certificate/verify/${certificateId}`);
            setCertificate(data);
            toast.success("Certificate verified successfully!");
        } catch (err: any) {
            setError(err.response?.data || "Certificate not found or invalid");
            toast.error("Verification failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-white pt-40 pb-24 px-6 relative overflow-hidden">
            {/* Mesh Gradients */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/5 blur-[120px] rounded-full animate-pulse-slow" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/5 blur-[120px] rounded-full animate-pulse-slow" />

            <div className="max-w-4xl mx-auto relative z-10">
                <div className="text-center mb-20">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-slate-900 text-white text-[10px] font-black uppercase tracking-[0.2em] mb-8 shadow-xl"
                    >
                        <ShieldCheck size={14} />
                        Trusted Verification
                    </motion.div>
                    <h1 className="text-5xl md:text-7xl font-black text-slate-900 mb-6 tracking-tight italic uppercase">Verify <span className="text-indigo-600">Certificate</span></h1>
                    <p className="text-slate-400 text-lg max-w-xl mx-auto font-bold italic leading-relaxed">
                        Validate the authenticity of EduMentorBD certificates instantly. Enter the unique certificate ID to confirm the achievements.
                    </p>
                </div>

                {/* Search Box */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white p-2 rounded-[2.5rem] border border-slate-100 shadow-2xl shadow-slate-200/50 mb-16"
                >
                    <form onSubmit={handleVerify} className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1 group">
                            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors" size={24} />
                            <input
                                type="text"
                                placeholder="Enter Certificate ID (e.g. CERT-123456)"
                                value={certificateId}
                                onChange={(e) => setCertificateId(e.target.value)}
                                className="w-full bg-slate-50 border-none rounded-[2rem] py-6 pl-16 pr-6 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-600/10 transition-all font-black tracking-wider text-lg"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-black py-6 px-12 rounded-[2rem] shadow-2xl shadow-indigo-600/30 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-4 uppercase tracking-[0.3em] text-xs"
                        >
                            {loading ? 'Verifying...' : 'Verify Now'}
                            {!loading && <ShieldCheck size={20} />}
                        </button>
                    </form>
                </motion.div>

                {/* Result Section */}
                <AnimatePresence mode="wait">
                    {certificate && (
                        <motion.div
                            key="success"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-[3rem] border border-slate-100 shadow-3xl shadow-slate-200/50 p-1 pb-16 overflow-hidden"
                        >
                            <div className="h-2 bg-gradient-to-r from-emerald-500 to-teal-500 mb-8" />
                            <div className="px-8 flex flex-col items-center">
                                <div className="w-24 h-24 bg-emerald-50 rounded-[2.5rem] flex items-center justify-center text-emerald-600 border-4 border-emerald-100 mb-8 scale-110 shadow-2xl shadow-emerald-600/10">
                                    <Award size={48} />
                                </div>
                                <h2 className="text-4xl font-black text-slate-900 mb-3 tracking-tight uppercase italic">Verified Achievement</h2>
                                <p className="text-emerald-500 font-black uppercase tracking-[0.3em] text-[10px] mb-12">Technically Authenticated by EduMentorBD</p>

                                <div className="grid md:grid-cols-2 gap-6 w-full max-w-2xl">
                                    <ResultItem icon={User} label="Student Name" value={certificate.studentName} />
                                    <ResultItem icon={BookOpen} label="Course Name" value={certificate.courseTitle} />
                                    <ResultItem icon={Calendar} label="Issue Date" value={new Date(certificate.issuedAt).toLocaleDateString(undefined, { dateStyle: 'long' })} />
                                    <ResultItem icon={ShieldCheck} label="Credential ID" value={certificate.id} highlight />
                                    <ResultItem icon={Award} label="Authorized By" value="Academic Board, EduMentorBD Bangladesh" />
                                </div>

                                <div className="mt-16 p-8 rounded-[2rem] bg-slate-50 border border-slate-100 w-full max-w-2xl text-center">
                                    <p className="text-slate-400 text-sm font-bold italic leading-relaxed">
                                        This certificate confirms that the individual above has successfully satisfied the requirements for completed training and evaluation in the specified curriculum.
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {error && (
                        <motion.div
                            key="error"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-[3rem] border border-slate-100 shadow-3xl shadow-slate-200/50 p-16 text-center"
                        >
                            <div className="w-24 h-24 bg-rose-50 rounded-[2.5rem] flex items-center justify-center text-rose-600 border-4 border-rose-100 mx-auto mb-8 shadow-2xl shadow-rose-600/10">
                                <XCircle size={40} />
                            </div>
                            <h3 className="text-3xl font-black text-slate-900 mb-3 tracking-tight italic uppercase">Invalid Credential</h3>
                            <p className="text-slate-400 font-bold italic">{error}</p>
                            <p className="text-slate-300 text-xs mt-6 font-black uppercase tracking-widest">Please check the certificate ID and try again.</p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

const ResultItem = ({ icon: Icon, label, value, highlight = false }: any) => (
    <div className="p-6 rounded-[1.5rem] bg-slate-50 border border-slate-100 flex items-center gap-6 group hover:bg-white hover:shadow-xl hover:shadow-slate-200/50 transition-all">
        <div className="w-12 h-12 shrink-0 rounded-xl bg-white flex items-center justify-center text-indigo-600 border border-slate-100 shadow-sm transition-transform group-hover:scale-110">
            <Icon size={24} />
        </div>
        <div className="overflow-hidden">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1.5">{label}</p>
            <p className={`text-base font-black truncate italic ${highlight ? 'text-indigo-600' : 'text-slate-900'}`}>{value}</p>
        </div>
    </div>
);

export default CertificateVerify;
