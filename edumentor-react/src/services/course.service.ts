import api from './api';

export interface Course {
    id: number;
    title: string;
    description: string;
    thumbnailUrl: string;
    price: number;
    category: string;
    teacherName: string; // Matched with backend CourseResponseDto
    teacherId: string;   // Matched with backend CourseResponseDto
    enrollmentCount?: number;
    averageRating?: number;
    status?: string;
}

export interface Category {
    id: number;
    name: string;
    icon?: string;
    color?: string;
}

export interface PublicStats {
    students: number;
    teachers: number;
    lessons: number;
    courses: number;
}

const courseService = {
    getCourses: async () => {
        const { data } = await api.get<Course[]>('/courses');
        return data;
    },

    getCourseById: async (id: number) => {
        const { data } = await api.get<any>(`/courses/${id}`);
        return data;
    },

    getPublicStats: async () => {
        const { data } = await api.get<PublicStats>('/dashboard/public-stats');
        return data;
    },

    getCategories: async () => {
        const { data } = await api.get<Category[]>('/courses/categories');
        return data;
    },

    getDepartments: async () => {
        const { data } = await api.get<any[]>('/courses/departments');
        return data;
    }
};

export default courseService;
