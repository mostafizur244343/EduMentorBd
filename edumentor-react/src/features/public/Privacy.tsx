import React from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, Fingerprint, Lock } from 'lucide-react';

const Privacy: React.FC = () => {
    const lastUpdated = "February 25, 2026";

    const sections = [
        {
            title: "Information Collection",
            icon: <Fingerprint size={20} />,
            content: "We collect information you provide directly to us when you create an account, enroll in a course, or communicate with us. This may include your name, email, phone number, and payment information."
        },
        {
            title: "Data Security",
            icon: <Lock size={20} />,
            content: "We take reasonable measures to help protect information about you from loss, theft, misuse, and unauthorized access, disclosure, alteration, and destruction."
        },
        {
            title: "Usage of Data",
            icon: <ShieldAlert size={20} />,
            content: "We use the information we collect to provide, maintain, and improve our services, and to communicate with you about your account and our offerings."
        }
    ];

    return (
        <div className="min-h-screen bg-white pt-40 pb-24 px-6 overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-500/5 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-500/5 blur-[120px] rounded-full" />
            </div>

            <div className="max-w-4xl mx-auto relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-20"
                >
                    <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-slate-900 text-white text-[10px] font-black uppercase tracking-[0.2em] mb-8 shadow-xl">
                        <Lock size={14} />
                        Data Privacy
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black text-slate-900 mb-6 tracking-tight italic uppercase">Privacy <span className="text-purple-600">Policy</span></h1>
                    <p className="text-slate-400 font-bold italic text-sm">Last updated: {lastUpdated}</p>
                </motion.div>

                <div className="grid gap-8">
                    {sections.map((section, idx) => (
                        <motion.section
                            key={idx}
                            initial={{ opacity: 0, scale: 0.95 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.1 }}
                            className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 group hover:border-purple-600/30 transition-all flex flex-col md:flex-row gap-8 items-start"
                        >
                            <div className="w-20 h-20 shrink-0 rounded-[2rem] bg-purple-50 flex items-center justify-center text-purple-600 border border-purple-100 group-hover:scale-110 transition-transform">
                                {section.icon}
                            </div>
                            <div>
                                <h2 className="text-3xl font-black text-slate-900 tracking-tight italic mb-4">{section.title}</h2>
                                <p className="text-slate-500 leading-relaxed font-medium text-lg italic">
                                    {section.content}
                                </p>
                            </div>
                        </motion.section>
                    ))}
                </div>

                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    className="mt-20 p-12 lg:p-20 rounded-[3rem] bg-indigo-600 flex flex-col items-center text-center text-white relative overflow-hidden group shadow-3xl shadow-indigo-600/30"
                >
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20" />
                    <h3 className="text-4xl md:text-5xl font-black mb-8 relative z-10 tracking-tight leading-none italic uppercase">Your Trust is Our <br /><span className="text-indigo-200">Greatest Asset</span></h3>
                    <p className="text-indigo-100 font-bold italic mb-10 relative z-10 max-w-lg text-lg leading-relaxed">
                        We are committed to being transparent about our data practices and giving you control over your information.
                    </p>
                    <button className="px-10 py-5 bg-white text-indigo-600 rounded-2xl font-black uppercase text-xs tracking-[0.3em] shadow-2xl hover:scale-105 active:scale-95 transition-all relative z-10">
                        View Full Policy
                    </button>
                </motion.div>
            </div>
        </div>
    );
};

export default Privacy;
