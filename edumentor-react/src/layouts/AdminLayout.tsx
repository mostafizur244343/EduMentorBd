import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../shared/Sidebar';
import {
    LayoutDashboard,
    Users,
    UserCheck,
    ShoppingCart,
    MessageSquare,
    ClipboardCheck,
    TrendingUp
} from 'lucide-react';

const AdminLayout: React.FC = () => {
    const adminNavItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/admin/dashboard' },
        { icon: ClipboardCheck, label: 'Approvals', path: '/admin/approvals' },
        { icon: TrendingUp, label: 'Revenue', path: '/admin/revenue' },
        { icon: Users, label: 'Students', path: '/admin/students' },
        { icon: UserCheck, label: 'Teachers', path: '/admin/teachers' },
        { icon: ShoppingCart, label: 'Orders', path: '/admin/orders' },
        { icon: MessageSquare, label: 'Messages', path: '/admin/messages' },
    ];

    return (
        <div className="flex min-h-screen bg-white text-slate-900 overflow-hidden">
            <Sidebar items={adminNavItems} roleName="Administrator" />

            <main className="flex-1 lg:ml-64 relative overflow-y-auto custom-scrollbar h-screen bg-white">
                <div className="p-4 md:p-8 lg:p-10 max-w-7xl mx-auto">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;
