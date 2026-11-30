import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ShoppingCart,
    Search,
    Check,
    X,
    RefreshCw,
    Calendar,
    User,
    CreditCard
} from 'lucide-react';
import adminService, { Order } from '../../services/admin.service';
import { Button } from '../../shared/UI';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const AdminOrders: React.FC = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');

    const loadOrders = async () => {
        setIsLoading(true);
        try {
            const data = await adminService.getAllOrders();
            setOrders(data);
        } catch (error) {
            toast.error('Failed to load orders');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadOrders();
    }, []);

    const handleProcessOrder = async (orderId: number, approve: boolean) => {
        const action = approve ? 'approve' : 'reject';
        let reason = undefined;

        if (!approve) {
            reason = window.prompt('Please enter the reason for rejection (optional):') || undefined;
        }

        if (!window.confirm(`Are you sure you want to ${action} this enrollment?`)) return;

        try {
            await adminService.approveOrder(orderId, approve, reason);
            toast.success(`Order ${action}d successfully!`);

            // Update local state
            setOrders(orders.map(o =>
                o.id === orderId
                    ? { ...o, status: approve ? 'Approved' : 'Rejected', statusReason: reason }
                    : o
            ));
        } catch (error) {
            toast.error(`Failed to ${action} order`);
        }
    };

    const filteredOrders = orders.filter(o => {
        const matchesSearch = o.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            o.transactionId.toLowerCase().includes(searchTerm.toLowerCase()) ||
            o.courseTitle.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'All' || o.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4" />
                <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Verifying financial records...</p>
            </div>
        );
    }

    return (
        <div className="space-y-10 animate-in fade-in duration-700 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-white italic">Manage Enrollments</h1>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1 tracking-[0.2em]">Transaction Verification & Fulfillment</p>
                </div>
                <div className="flex items-center gap-4">
                    <Button variant="ghost" onClick={loadOrders} className="h-12 border border-slate-800 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white">
                        <RefreshCw size={14} className="mr-2" /> Refresh
                    </Button>
                </div>
            </div>

            {/* Filters */}
            <div className="glass-card p-6 flex flex-col md:flex-row gap-6">
                <div className="flex-1 relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={18} />
                    <input
                        className="w-full bg-slate-900/50 border border-slate-800 rounded-xl py-4 pl-12 pr-4 text-white placeholder:text-slate-600 outline-none focus:border-indigo-500/50 transition-all font-medium"
                        placeholder="Search by student, TrxID, or course..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex bg-slate-900/50 p-1 rounded-xl border border-slate-800">
                    {['All', 'Pending', 'Approved', 'Rejected'].map((status) => (
                        <button
                            key={status}
                            onClick={() => setStatusFilter(status)}
                            className={clsx(
                                "px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                                statusFilter === status ? "bg-indigo-600 text-white shadow-lg" : "text-slate-500 hover:text-slate-300"
                            )}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </div>

            {/* Orders Table */}
            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-white">
                        <thead>
                            <tr className="bg-slate-900/50 border-b border-slate-800">
                                <th className="px-8 py-5 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Student</th>
                                <th className="px-8 py-5 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Payment Proof</th>
                                <th className="px-8 py-5 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Course details</th>
                                <th className="px-8 py-5 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Status</th>
                                <th className="px-8 py-5 text-right text-[10px] font-black text-slate-500 uppercase tracking-widest">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                            <AnimatePresence>
                                {filteredOrders.map((order, idx) => (
                                    <motion.tr
                                        key={order.id}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.03 }}
                                        className="hover:bg-white/[0.02] transition-colors group"
                                    >
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-black text-indigo-400 text-sm overflow-hidden shrink-0">
                                                    {order.profilePictureUrl ? (
                                                        <img src={order.profilePictureUrl} alt="" className="w-full h-full object-cover" />
                                                    ) : (
                                                        <User size={20} />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-slate-200">{order.studentName}</p>
                                                    <p className="text-[11px] text-slate-500 font-medium">{order.studentEmail}</p>
                                                    <p className="text-[10px] text-slate-600 font-black uppercase mt-0.5">{order.studentPhone}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="space-y-1.5">
                                                <span className="px-2 py-1 rounded-md bg-indigo-500/10 text-indigo-400 text-[10px] font-black uppercase border border-indigo-500/20 flex items-center w-fit gap-1.5">
                                                    <CreditCard size={10} /> {order.paymentMethod}
                                                </span>
                                                <p className="text-xs font-bold text-slate-300">TrxID: <span className="text-indigo-400 font-black">{order.transactionId}</span></p>
                                                <p className="text-[10px] font-black text-slate-500 uppercase">From: {order.senderNumber}</p>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div>
                                                <p className="text-sm font-bold text-slate-200 italic line-clamp-1">{order.courseTitle}</p>
                                                <div className="flex items-center gap-3 mt-1.5">
                                                    <span className="text-emerald-400 font-black text-xs italic">৳{order.totalAmount.toLocaleString()}</span>
                                                    <div className="w-1 h-1 rounded-full bg-slate-800" />
                                                    <div className="flex items-center gap-1 text-[10px] font-black text-slate-600 uppercase">
                                                        <Calendar size={10} /> {new Date(order.orderDate).toLocaleDateString()}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col gap-2">
                                                <span className={clsx(
                                                    "px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border flex items-center gap-2 w-fit",
                                                    order.status === 'Approved' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                                                        order.status === 'Rejected' ? "bg-rose-500/10 text-rose-400 border-rose-500/20" :
                                                            "bg-amber-500/10 text-amber-400 border-amber-500/20"
                                                )}>
                                                    <div className={clsx("w-1.5 h-1.5 rounded-full",
                                                        order.status === 'Approved' ? "bg-emerald-400" :
                                                            order.status === 'Rejected' ? "bg-rose-400" :
                                                                "bg-amber-400 animate-pulse"
                                                    )} />
                                                    {order.status}
                                                </span>
                                                {order.status === 'Rejected' && order.statusReason && (
                                                    <p className="text-[10px] text-rose-500 font-medium max-w-[150px] italic">Reason: {order.statusReason}</p>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center justify-end gap-3 text-white">
                                                {order.status === 'Pending' ? (
                                                    <>
                                                        <Button
                                                            variant="primary"
                                                            size="sm"
                                                            onClick={() => handleProcessOrder(order.id, true)}
                                                            className="h-9 px-4 rounded-lg text-[10px] font-black uppercase tracking-widest bg-emerald-600 hover:bg-emerald-500 border-none shadow-lg shadow-emerald-500/20"
                                                        >
                                                            <Check size={14} className="mr-1.5" /> Approve
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleProcessOrder(order.id, false)}
                                                            className="h-9 w-9 p-0 flex items-center justify-center rounded-lg text-rose-400 border border-rose-500/10 hover:bg-rose-500/10 transition-all"
                                                        >
                                                            <X size={16} />
                                                        </Button>
                                                    </>
                                                ) : (
                                                    <span className={clsx(
                                                        "text-[10px] font-black uppercase tracking-widest flex items-center gap-2",
                                                        order.status === 'Approved' ? "text-emerald-400" : "text-rose-400"
                                                    )}>
                                                        {order.status === 'Approved' ? 'Verified' : 'Dismissed'}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                        </tbody>
                    </table>
                </div>
                {filteredOrders.length === 0 && (
                    <div className="p-20 text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <div className="w-20 h-20 bg-slate-900 border border-slate-800 rounded-3xl flex items-center justify-center mx-auto text-slate-700 mb-6">
                            <ShoppingCart size={40} />
                        </div>
                        <h3 className="text-lg font-bold text-slate-400">No enrollment records found</h3>
                        <p className="text-sm text-slate-500 mt-2">Adjust your filters or search for something else.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminOrders;
