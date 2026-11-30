import api from './api';

export interface PlatformStats {
    totalUsers: number;
    totalStudents: number;
    totalTeachers: number;
    totalAdmins: number;
    activeUsers: number;
    totalCourses: number;
    publishedCourses: number;
    totalEnrollments: number;
    totalExams: number;
    totalExamAttempts: number;
    totalRevenue: number;
}

export interface RecentUser {
    userId: string;
    fullName: string;
    email: string;
    role?: string;
    roles?: string[];
    profilePictureUrl?: string;
    createdAt: string;
    isActive: boolean;
    isSuperAdmin?: boolean;
}

export interface TopCourse {
    courseId: number;
    title: string;
    teacherName: string;
    enrollmentCount: number;
    revenue: number;
    averageRating: number;
    thumbnailUrl?: string;
}

export interface AdminDashboardData {
    platformStats: PlatformStats;
    recentUsers: RecentUser[];
    topCourses: TopCourse[];
    systemHealth: {
        status: string;
        uptimePercentage: number;
    };
}

export interface Order {
    id: number;
    userId: string;
    studentName: string;
    studentEmail: string;
    studentPhone: string;
    profilePictureUrl?: string;
    courseTitle: string;
    paymentMethod: string;
    transactionId: string;
    senderNumber: string;
    totalAmount: number;
    status: string;
    statusReason?: string;
    orderDate: string;
}

const adminService = {
    getDashboardData: async () => {
        const { data } = await api.get<AdminDashboardData>('/dashboard/admin');
        return data;
    },

    getStudents: async () => {
        const { data } = await api.get<RecentUser[]>('/AdminUsers/students');
        return data;
    },

    getTeachers: async () => {
        const { data } = await api.get<RecentUser[]>('/AdminUsers/teachers');
        return data;
    },

    getStaffUsers: async () => {
        const { data } = await api.get<any[]>('/AdminUsers/staff');
        return data;
    },

    toggleUserStatus: async (userId: string) => {
        const { data } = await api.post(`/AdminUsers/toggle-status/${userId}`, {});
        return data;
    },

    verifyTeacher: async (teacherId: string) => {
        const { data } = await api.post(`/AdminUsers/verify-teacher/${teacherId}`, {});
        return data;
    },

    getAllOrders: async () => {
        const { data } = await api.get<Order[]>('/Order/all');
        return data;
    },

    approveOrder: async (orderId: number, isApproved: boolean, statusReason?: string) => {
        const { data } = await api.post('/Order/approve', { orderId, isApproved, statusReason });
        return data;
    },

    getAdminCourses: async () => {
        const { data } = await api.get<any[]>('/Courses/admin-all');
        return data;
    },

    approveCourse: async (id: number) => {
        const { data } = await api.post(`/Courses/${id}/approve`, {});
        return data;
    },

    deleteCourse: async (id: number) => {
        const { data } = await api.delete(`/Courses/${id}`);
        return data;
    },

    getRevenueStats: async () => {
        const { data } = await api.get<any>('/Revenue/stats');
        return data;
    },

    getRevenueChartData: async () => {
        const { data } = await api.get<any[]>('/Revenue/chart-data');
        return data;
    },

    getCourseRevenueBreakdown: async () => {
        const { data } = await api.get<any[]>('/Revenue/course-breakdown');
        return data;
    }
};

export default adminService;
