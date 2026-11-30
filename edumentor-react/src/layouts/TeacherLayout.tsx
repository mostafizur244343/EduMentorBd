import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../shared/Sidebar';
import {
    LayoutDashboard,
    BookOpen,
    PlusCircle,
    Users,
    ClipboardList,
    UserCircle
} from 'lucide-react';

const TeacherLayout: React.FC = () => {
    const teacherNavItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/teacher/dashboard' },
        { icon: BookOpen, label: 'My Courses', path: '/teacher/courses' },
        { icon: PlusCircle, label: 'Create Course', path: '/teacher/create' },
        { icon: Users, label: 'Students', path: '/teacher/students' },
        { icon: ClipboardList, label: 'Manage Exams', path: '/teacher/exams' },
        { icon: UserCircle, label: 'Profile', path: '/teacher/profile' },
    ];

    return (
        <div className="flex min-h-screen bg-white text-slate-900 overflow-hidden">
            <Sidebar items={teacherNavItems} roleName="Instructor" />

            <main className="flex-1 lg:ml-64 relative overflow-y-auto custom-scrollbar h-screen bg-white">
                <div className="p-4 md:p-8 lg:p-10 max-w-7xl mx-auto">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default TeacherLayout;
