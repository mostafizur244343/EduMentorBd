import api from './api';

export interface TeacherStats {
    totalCourses: number;
    publishedCourses: number;
    totalStudents: number;
    totalRevenue: number;
    averageRating: number;
    totalLessons: number;
}

export interface TeacherDashboardData {
    teacherInfo: {
        fullName: string;
        specialization?: string;
    };
    stats: TeacherStats;
    revenueData: {
        totalRevenue: number;
        monthlyBreakdown: Array<{ month: string; revenue: number }>;
    };
    recentEnrollments: Array<{
        studentName: string;
        courseTitle: string;
        progress: number;
        enrolledAt: string;
    }>;
    courseAnalytics: Array<{
        courseId: number;
        courseTitle: string;
        thumbnailUrl: string;
        enrolledStudents: number;
        revenue: number;
        averageProgress: number;
        createdAt: string;
    }>;
}

const teacherService = {
    getDashboardData: async () => {
        const { data } = await api.get<TeacherDashboardData>('/TeacherDashboard');
        return data;
    },

    getMyCourses: async () => {
        const { data } = await api.get<any[]>('/Courses/my-courses');
        return data;
    },

    getCourseById: async (id: number) => {
        const { data } = await api.get<any>(`/Courses/${id}`);
        return data;
    },

    createCourse: async (formData: FormData) => {
        const { data } = await api.post('/Courses', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return data;
    },

    publishCourse: async (id: number) => {
        const { data } = await api.put(`/Courses/${id}/publish`, {});
        return data;
    },

    createSection: async (section: { courseId: number; title: string; orderIndex: number }) => {
        const { data } = await api.post('/CourseContent/section', section);
        return data;
    },

    addLesson: async (lesson: any) => {
        const { data } = await api.post('/CourseContent/lesson', lesson);
        return data;
    },

    deleteLesson: async (id: number) => {
        const { data } = await api.delete(`/CourseContent/lesson/${id}`);
        return data;
    },

    getDepartments: async () => {
        const { data } = await api.get<any[]>('/Courses/departments');
        return data;
    },

    getCategories: async () => {
        const { data } = await api.get<any[]>('/Courses/categories');
        return data;
    },

    getCourseStudents: async (courseId: number) => {
        const { data } = await api.get<any[]>(`/Enrollments/course/${courseId}/students`);
        return data;
    }
};

export default teacherService;
