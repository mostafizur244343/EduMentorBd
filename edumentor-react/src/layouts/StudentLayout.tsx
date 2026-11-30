import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../shared/Sidebar';
import {
    LayoutDashboard,
    User,
    BookOpen,
    History,
    ShoppingCart,
    PencilRuler
} from 'lucide-react';

const studentNavItems = [
    { label: 'Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
    { label: 'My Profile', path: '/student/profile', icon: User },
    { label: 'My Courses', path: '/student/my-courses', icon: BookOpen },
    { label: 'Purchase History', path: '/student/my-orders', icon: History },
    { label: 'Buy More', path: '/student/buy-courses', icon: ShoppingCart, badge: 'NEW' },
    { label: 'Exam Site', path: '/student/exams', icon: PencilRuler },
];

const StudentLayout: React.FC = () => {
    return (
        <div className="flex bg-transparent min-h-screen">
            <Sidebar items={studentNavItems} roleName="Student" />
            <main className="flex-1 h-screen overflow-y-auto p-8">
                <div className="max-w-7xl mx-auto">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default StudentLayout;
