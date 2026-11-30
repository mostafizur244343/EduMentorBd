import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    MessageSquare,
    Mail,
    Trash2,
    CheckCircle,
    Search,
    RefreshCw,
    Clock,
    User,
    ChevronRight
} from 'lucide-react';
import contactService from '../../services/contact.service';
import { Button } from '../../shared/UI';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const AdminMessages: React.FC = () => {
    const [messages, setMessages] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [selectedMessage, setSelectedMessage] = useState<any>(null);

    const loadMessages = async () => {
        setIsLoading(true);
        try {
            const data = await contactService.getMessages();
            setMessages(data);
        } catch (error) {
            toast.error('Failed to load messages');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadMessages();
    }, []);

    const handleMarkAsRead = async (id: number) => {
        try {
            await contactService.markAsRead(id);
            setMessages(messages.map(m => m.id === id ? { ...m, isRead: true } : m));
            if (selectedMessage?.id === id) {
                setSelectedMessage({ ...selectedMessage, isRead: true });
            }
            toast.success('Message marked as read');
        } catch (error) {
            toast.error('Failed to update message');
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Delete this message permanently?')) return;
        try {
            await contactService.deleteMessage(id);
            setMessages(messages.filter(m => m.id !== id));
            if (selectedMessage?.id === id) setSelectedMessage(null);
            toast.success('Message deleted');
        } catch (error) {
            toast.error('Failed to delete message');
        }
    };

    const filteredMessages = messages.filter(m => {
        const matchesSearch = m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            m.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            m.message.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'All' ||
            (statusFilter === 'Read' && m.isRead) ||
            (statusFilter === 'Unread' && !m.isRead);
        return matchesSearch && matchesStatus;
    });

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4" />
                <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Retrieving user inquiries...</p>
            </div>
        );
    }

    return (
        <div className="animate-in fade-in duration-700 pb-20">
            <div className="max-w-6xl mx-auto space-y-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-white italic">User Messages</h1>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1 tracking-[0.2em]">Platform Communication Management</p>
                </div>
                <div className="flex items-center gap-4">
                    <Button variant="ghost" onClick={loadMessages} className="h-12 border border-slate-800 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white transition-all">
                        <RefreshCw size={14} className="mr-2" /> Refresh
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Filters & Message List */}
                <div className="lg:col-span-5 flex flex-col gap-6">
                    <div className="glass-card p-4 space-y-4">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={18} />
                            <input
                                className="w-full bg-slate-900/50 border border-slate-800 rounded-xl py-4 pl-12 pr-4 text-white placeholder:text-slate-600 outline-none focus:border-indigo-500/50 transition-all font-medium text-sm"
                                placeholder="Search sender or content..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="flex bg-slate-900/50 p-1 rounded-xl border border-slate-800">
                            {['All', 'Unread', 'Read'].map((status) => (
                                <button
                                    key={status}
                                    onClick={() => setStatusFilter(status)}
                                    className={clsx(
                                        "flex-1 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                                        statusFilter === status ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20" : "text-slate-500 hover:text-slate-300"
                                    )}
                                >
                                    {status}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="glass-card overflow-hidden flex flex-col max-h-[600px]">
                        <div className="overflow-y-auto custom-scrollbar">
                            <AnimatePresence>
                                {filteredMessages.map((msg, idx) => (
                                    <motion.div
                                        key={idx}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.03 }}
                                        onClick={() => setSelectedMessage(msg)}
                                        className={clsx(
                                            "p-6 cursor-pointer border-b border-slate-800/50 transition-all relative group",
                                            selectedMessage?.id === msg.id ? "bg-indigo-600/10 border-l-4 border-l-indigo-500" : "hover:bg-white/[0.02]",
                                            !msg.isRead && "bg-slate-900/40"
                                        )}
                                    >
                                        {!msg.isRead && (
                                            <div className="absolute top-6 right-6 w-2 h-2 bg-indigo-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
                                        )}
                                        <div className="flex items-center gap-4 mb-3">
                                            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-black text-indigo-400 text-xs border border-slate-700">
                                                {msg.name[0].toUpperCase()}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className={clsx("text-sm truncate transition-colors italic", msg.isRead ? "text-slate-400 font-bold" : "text-white font-black group-hover:text-indigo-400")}>{msg.name}</h4>
                                                <p className="text-[10px] text-slate-500 font-bold uppercase truncate">{msg.email}</p>
                                            </div>
                                        </div>
                                        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{msg.message}</p>
                                        <div className="flex items-center justify-between mt-4">
                                            <div className="flex items-center gap-1.5 text-[10px] text-slate-600 font-black uppercase">
                                                <Clock size={10} /> {new Date(msg.createdAt).toLocaleDateString()}
                                            </div>
                                            <ChevronRight size={14} className={clsx("transition-transform", selectedMessage?.id === msg.id ? "text-indigo-500 translate-x-1" : "text-slate-800")} />
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                            {filteredMessages.length === 0 && (
                                <div className="p-12 text-center">
                                    <div className="w-16 h-16 bg-slate-900 border border-slate-800 rounded-3xl flex items-center justify-center mx-auto text-slate-700 mb-4">
                                        <Mail size={32} />
                                    </div>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">No signals detected</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Message Detail */}
                <div className="lg:col-span-7 flex flex-col">
                    <AnimatePresence mode="wait">
                        {selectedMessage ? (
                            <motion.div
                                key={selectedMessage.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="glass-card flex flex-col h-full min-h-[500px]"
                            >
                                <div className="p-8 border-b border-slate-800 flex items-center justify-between bg-slate-900/20">
                                    <div className="flex items-center gap-5">
                                        <div className="w-16 h-16 rounded-3xl bg-indigo-600/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20">
                                            <User size={32} />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-black text-white italic">{selectedMessage.name}</h2>
                                            <p className="text-indigo-400 font-bold text-sm">{selectedMessage.email}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Button
                                            variant="ghost"
                                            onClick={() => handleMarkAsRead(selectedMessage.id)}
                                            disabled={selectedMessage.isRead}
                                            className={clsx(
                                                "h-10 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all",
                                                selectedMessage.isRead ? "text-slate-600 border-slate-800" : "text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/10"
                                            )}
                                        >
                                            <CheckCircle size={14} className="mr-2" /> {selectedMessage.isRead ? 'Already Read' : 'Mark Read'}
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            onClick={() => handleDelete(selectedMessage.id)}
                                            className="h-10 w-10 p-0 flex items-center justify-center rounded-xl text-rose-400 border border-rose-500/10 hover:bg-rose-500/10 transition-all"
                                        >
                                            <Trash2 size={18} />
                                        </Button>
                                    </div>
                                </div>
                                <div className="p-8 flex-1">
                                    <div className="bg-slate-900/50 rounded-2xl p-8 border border-slate-800/50 min-h-[300px] shadow-inner">
                                        <p className="text-slate-300 leading-relaxed italic text-lg whitespace-pre-wrap">
                                            "{selectedMessage.message}"
                                        </p>
                                    </div>
                                </div>
                                <div className="p-8 border-t border-slate-800 bg-slate-900/10 flex items-center justify-between">
                                    <div className="flex items-center gap-4 text-slate-500 text-[10px] font-black uppercase tracking-widest">
                                        <div className="flex items-center gap-2">
                                            <Clock size={12} /> Received: {new Date(selectedMessage.createdAt).toLocaleString()}
                                        </div>
                                        <div className="w-1 h-1 rounded-full bg-slate-800" />
                                        <div className="flex items-center gap-2">
                                            <Mail size={12} /> Direct Contact
                                        </div>
                                    </div>
                                    <Button variant="primary" className="h-12 px-8 rounded-xl text-[10px] font-black uppercase tracking-widest italic shadow-lg shadow-indigo-500/20">
                                        Reply via Email <Mail size={14} className="ml-2" />
                                    </Button>
                                </div>
                            </motion.div>
                        ) : (
                            <div className="glass-card flex-1 flex flex-col items-center justify-center p-20 text-center space-y-6">
                                <div className="w-24 h-24 bg-slate-900 border border-slate-800 rounded-[2rem] flex items-center justify-center text-slate-800">
                                    <MessageSquare size={48} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-slate-400 italic uppercase">Terminal Idle</h3>
                                    <p className="text-sm text-slate-500 font-bold mt-2 uppercase tracking-wide">Select an inquiry from the uplink to begin transmission.</p>
                                </div>
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
            </div>
        </div>
    );
};

export default AdminMessages;
