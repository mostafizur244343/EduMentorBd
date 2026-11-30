import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
    History,
    ShoppingBag,
    CheckCircle2,
    Clock,
    XCircle,
    Hash,
    ArrowRight
} from 'lucide-react';
import orderService, { Order } from '../../services/order.service';
import { Button } from '../../shared/UI';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const OrderHistory: React.FC = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const loadOrders = async () => {
        setIsLoading(true);
        try {
            const data = await orderService.getMyOrders();
            setOrders(data);
        } catch (error) {
            toast.error('Failed to load purchase history');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadOrders();
    }, []);

    const getStatusConfig = (status: string) => {
        switch (status) {
            case 'Approved': return { icon: CheckCircle2, color: 'text-emerald-400 bg-emerald-400/10', label: 'Completed' };
            case 'Pending': return { icon: Clock, color: 'text-amber-400 bg-amber-400/10', label: 'Processing' };
            case 'Rejected': return { icon: XCircle, color: 'text-rose-400 bg-rose-400/10', label: 'Failed' };
            default: return { icon: Hash, color: 'text-slate-400 bg-slate-400/10', label: status };
        }
    };

    return (
        <div className="space-y-10 animate-in fade-in duration-700">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white">Purchase History</h1>
                    <p className="text-slate-500 font-medium">Manage your enrollments and payments</p>
                </div>
                <div className="w-12 h-12 bg-indigo-600/10 text-indigo-400 rounded-2xl flex items-center justify-center border border-indigo-500/20 shadow-lg shadow-indigo-500/5">
                    <History size={24} />
                </div>
            </div>

            {isLoading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="glass-card h-32 animate-pulse" />
                    ))}
                </div>
            ) : orders.length === 0 ? (
                <div className="glass-card py-24 flex flex-col items-center justify-center text-center">
                    <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center text-slate-700 mb-6">
                        <ShoppingBag size={40} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-300 mb-2">No orders found</h3>
                    <p className="text-slate-500 mb-8 max-w-sm">You haven't made any purchases yet. Your course enrollments will appear here.</p>
                    <Button>Browse Courses</Button>
                </div>
            ) : (
                <div className="grid gap-6">
                    {orders.map((order, i) => {
                        const config = getStatusConfig(order.status);
                        return (
                            <motion.div
                                key={order.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="glass-card group hover:border-indigo-500/30 transition-all overflow-hidden"
                            >
                                <div className="flex flex-col md:flex-row items-stretch">
                                    <div className="w-full md:w-48 aspect-video md:aspect-auto bg-slate-900 relative">
                                        <img
                                            src={order.courseThumbnail || 'https://via.placeholder.com/400x225'}
                                            alt=""
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-60"
                                        />
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <div className={clsx("px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest backdrop-blur-md border", config.color, "border-white/10")}>
                                                {config.label}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex-1 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Order #{order.id} • {new Date(order.orderDate).toLocaleDateString()}</p>
                                            <h3 className="text-lg font-bold text-white group-hover:text-indigo-400 transition-colors">{order.courseTitle}</h3>
                                            <div className="flex items-center gap-4 text-xs font-bold text-slate-400 pt-2 uppercase tracking-tighter">
                                                <span className="flex items-center gap-1"><Hash size={12} /> {order.paymentMethod}</span>
                                                <span className="flex items-center gap-1">TXID: <span className="text-indigo-400/80">{order.transactionId}</span></span>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between md:flex-col md:items-end gap-2 shrink-0">
                                            <p className="text-2xl font-black text-white">৳{order.totalAmount}</p>
                                            {order.status === 'Approved' ? (
                                                <Button variant="ghost" size="sm" className="group/btn text-indigo-400">
                                                    Invoice <ArrowRight size={14} className="ml-1 group-hover/btn:translate-x-1 transition-transform" />
                                                </Button>
                                            ) : order.statusReason ? (
                                                <p className="text-[10px] text-rose-400 font-bold max-w-[150px] text-right truncate italic">{order.statusReason}</p>
                                            ) : null}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default OrderHistory;
