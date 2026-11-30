import api from '../services/api';

export interface Exam {
    id: number;
    title: string;
    examType: string;
    totalMarks: number;
    duration: number;
    courseId: number;
    courseTitle?: string;
}

export interface ExamAttempt {
    attemptId: number;
    examId: number;
    score: number;
    submittedAt: string;
    status: string;
}

export interface Question {
    id: number;
    text: string;
    options: Option[];
    marks: number;
}

export interface Option {
    id: number;
    text: string;
}

const examService = {
    getExamsByCourse: async (courseId: number) => {
        const { data } = await api.get<Exam[]>(`/Exams/course/${courseId}`);
        return data;
    },

    getHistory: async () => {
        const { data } = await api.get<any[]>('/Exams/history');
        return data;
    },

    getExam: async (id: number) => {
        const { data } = await api.get<Exam>(`/Exams/${id}`);
        return data;
    },

    submitExam: async (submission: any) => {
        const { data } = await api.post('/Exams/submit', submission);
        return data;
    },

    getReview: async (attemptId: number) => {
        const { data } = await api.get<any>(`/Exams/review/${attemptId}`);
        return data;
    },

    createExam: async (exam: any) => {
        const { data } = await api.post('/Exams', exam);
        return data;
    },

    updateExam: async (id: number, exam: any) => {
        const { data } = await api.put(`/Exams/${id}`, exam);
        return data;
    }
};

export default examService;
