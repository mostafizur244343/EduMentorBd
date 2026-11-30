import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Facebook, Twitter, Instagram, Youtube, Mail, Phone, MapPin } from 'lucide-react';

const Footer: React.FC = () => {
    return (
        <footer className="bg-slate-900 text-slate-300 pt-20 pb-10">
            <div className="max-w-7xl mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
                    {/* Brand Section */}
                    <div className="space-y-6">
                        <Link to="/" className="flex items-center gap-2 group cursor-pointer">
                            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-600/20 group-hover:scale-110 transition-transform">
                                <GraduationCap className="text-white" size={24} />
                            </div>
                            <span className="text-xl font-black text-white uppercase tracking-tighter">
                                <span className="text-emerald-500">Edu</span>Mentor<span className="text-white">BD</span>
                            </span>
                        </Link>
                        <p className="text-sm leading-relaxed text-slate-400 font-medium">
                            Bangladesh's premium mentored learning platform. We provide high-quality courses with dedicated mentors to ensure your success in academic and professional life.
                        </p>
                        <div className="flex items-center gap-4">
                            {[Facebook, Twitter, Instagram, Youtube].map((Icon, i) => (
                                <a key={i} href="#" className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-emerald-600 hover:border-emerald-600 hover:text-white transition-all duration-300">
                                    <Icon size={18} />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="text-white font-black uppercase tracking-widest text-xs mb-8">Quick Links</h4>
                        <ul className="space-y-4">
                            {['Home', 'Courses', 'About Us', 'Contact', 'Become a Teacher'].map((link) => (
                                <li key={link}>
                                    <Link to={link === 'Home' ? '/' : `/${link.toLowerCase().replace(' ', '-')}`} className="text-sm hover:text-emerald-500 transition-colors flex items-center gap-2 group">
                                        <div className="w-1.5 h-1.5 rounded-full bg-slate-700 group-hover:bg-emerald-500 transition-colors" />
                                        {link}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h4 className="text-white font-black uppercase tracking-widest text-xs mb-8">Support</h4>
                        <ul className="space-y-4">
                            {['Help Center', 'Terms of Service', 'Privacy Policy', 'Refund Policy', 'Career'].map((link) => (
                                <li key={link}>
                                    <Link to={`/${link.toLowerCase().replace(/ /g, '-')}`} className="text-sm hover:text-emerald-500 transition-colors">
                                        {link}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div className="space-y-6">
                        <h4 className="text-white font-black uppercase tracking-widest text-xs mb-8">Contact Info</h4>
                        <div className="space-y-4">
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                                    <MapPin size={18} className="text-emerald-500" />
                                </div>
                                <p className="text-sm">Mirpur-10, Dhaka - 1216, Bangladesh</p>
                            </div>
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                                    <Phone size={18} className="text-emerald-500" />
                                </div>
                                <p className="text-sm">+880 1601-929244</p>
                            </div>
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                                    <Mail size={18} className="text-emerald-500" />
                                </div>
                                <p className="text-sm">support@edumentorbd.com</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-10 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6">
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">
                        © {new Date().getFullYear()} EduMentorBD. All Rights Reserved.
                    </p>
                    <div className="flex items-center gap-8 text-[10px] font-black uppercase tracking-widest text-slate-500">
                        <Link to="/terms" className="hover:text-emerald-500 transition-colors">Terms</Link>
                        <Link to="/privacy" className="hover:text-emerald-500 transition-colors">Privacy</Link>
                        <Link to="/cookies" className="hover:text-emerald-500 transition-colors">Cookies</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
