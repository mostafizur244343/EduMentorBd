import api from './api';

export interface ForumAnswer {
    id: number;
    content: string;
    userName: string;
    isTeacherAnswer: boolean;
    createdAt: string;
}

export interface ForumQuestion {
    id: number;
    content: string;
    studentName: string;
    profilePictureUrl?: string;
    createdAt: string;
    answers: ForumAnswer[];
}

interface AskQuestionDto {
    courseId: number;
    lessonId: number;
    content: string;
}

interface PostAnswerDto {
    questionId: number;
    content: string;
}

const forumService = {
    getCourseQuestions: async (courseId: number, lessonId: number) => {
        const { data } = await api.get<ForumQuestion[]>(`/Forum/lesson/${lessonId}?courseId=${courseId}`);
        return data;
    },

    askQuestion: async (dto: AskQuestionDto) => {
        const { data } = await api.post('/Forum/ask', dto);
        return data;
    },

    postAnswer: async (dto: PostAnswerDto) => {
        const { data } = await api.post('/Forum/answer', dto);
        return data;
    }
};

export default forumService;
