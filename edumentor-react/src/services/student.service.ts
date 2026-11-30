import api from './api';

export interface EnrolledCourse {
    courseId: number;
    courseTitle: string;
    thumbnailUrl: string;
    enrolledAt: string;
    completionPercentage: number;
    [key: string]: any;
}

export interface StudentDashboardData {
    studentInfo: {
        fullName: string;
        email: string;
        studentId: string;
        classLevel?: string;
        board?: string;
        examYear?: string;
        profilePictureUrl?: string;
    };
    examResults: {
        totalAttempts: number;
        averageScore: number;
        recentAttempts: any[];
    };
    enrollmentStats: {
        totalEnrolled: number;
        completedCourses: number;
        inProgressCourses: number;
        averageProgress: number;
    };
}

const studentService = {
    getMyCourses: async () => {
        const { data } = await api.get<EnrolledCourse[]>('/Enrollments/my-courses');
        return data;
    },

    getDashboardData: async () => {
        const { data } = await api.get<StudentDashboardData>('/Dashboard/student');
        return data;
    },

    getCourseDetails: async (courseId: number) => {
        const { data } = await api.get<any>(`/Courses/${courseId}`);
        return data;
    },

    getCourseCurriculum: async (courseId: number) => {
        const { data } = await api.get<any[]>(`/CourseLearning/curriculum/${courseId}`);
        return data;
    },

    getCompletedLessons: async (courseId: number) => {
        const { data } = await api.get<number[]>(`/CourseLearning/progress/${courseId}`);
        return data;
    },

    updateLessonProgress: async (lessonId: number, isCompleted: boolean) => {
        const { data } = await api.post('/CourseLearning/progress', { lessonId, isCompleted });
        return data;
    },

    getProfile: async () => {
        const { data } = await api.get('/Students/profile');
        return data;
    },

    updateProfile: async (student: any) => {
        const { data } = await api.put('/Students/update-profile', student);
        return data;
    }
};

export default studentService;
