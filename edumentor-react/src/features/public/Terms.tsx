import React from 'react';
import { motion } from 'framer-motion';
import { Shield, FileText } from 'lucide-react';

const Terms: React.FC = () => {
    const lastUpdated = "February 25, 2026";

    const sections = [
        {
            title: "1. Agreement to Terms",
            content: "By accessing or using EduMentorBD, you agree to be bound by these Terms and Conditions and our Privacy Policy. If you do not agree, please do not use our services."
        },
        {
            title: "2. Use of License",
            content: "Permission is granted to temporarily access the materials on EduMentorBD for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title."
        },
        {
            title: "3. Disclaimer",
            content: "The materials on EduMentorBD's website are provided on an 'as is' basis. EduMentorBD makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability."
        },
        {
            title: "4. Limitations",
            content: "In no event shall EduMentorBD or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials."
        }
    ];

    return (
        <div className="min-h-screen bg-white pt-40 pb-24 px-6 overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
                <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-500/5 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-500/5 blur-[120px] rounded-full" />
            </div>

            <div className="max-w-4xl mx-auto relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-20"
                >
                    <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-slate-900 text-white text-[10px] font-black uppercase tracking-[0.2em] mb-8 shadow-xl">
                        <Shield size={14} />
                        Legal Policy
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black text-slate-900 mb-6 tracking-tight italic uppercase">Terms & <span className="text-indigo-600">Conditions</span></h1>
                    <p className="text-slate-400 font-bold italic text-sm">Last updated: {lastUpdated}</p>
                </motion.div>

                <div className="space-y-8">
                    {sections.map((section, idx) => (
                        <motion.section
                            key={idx}
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.1 }}
                            className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 group hover:border-indigo-600/30 transition-all"
                        >
                            <div className="flex items-center gap-6 mb-8">
                                <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 border border-indigo-100 group-hover:scale-110 transition-transform">
                                    <FileText size={24} />
                                </div>
                                <h2 className="text-3xl font-black text-slate-900 tracking-tight italic">{section.title}</h2>
                            </div>
                            <p className="text-slate-500 leading-relaxed font-medium text-lg italic">
                                {section.content}
                            </p>
                        </motion.section>
                    ))}
                </div>

                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    className="mt-20 p-12 rounded-[3rem] bg-slate-900 text-center shadow-3xl shadow-slate-900/20 relative overflow-hidden"
                >
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
                    <p className="text-slate-400 font-bold italic mb-4 relative z-10 text-sm">Have questions about our terms?</p>
                    <a href="mailto:support@edumentorbd.com" className="text-3xl font-black text-white hover:text-indigo-400 transition-colors tracking-tight italic underline decoration-indigo-600/50 underline-offset-8 relative z-10">
                        support@edumentorbd.com
                    </a>
                </motion.div>
            </div>
        </div>
    );
};

export default Terms;
