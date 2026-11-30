import api from './api';

export interface ReviewSubmitDto {
    courseId: number;
    rating: number;
    comment: string;
}

const reviewService = {
    submitReview: async (review: ReviewSubmitDto) => {
        const { data } = await api.post('/Review/submit', review);
        return data;
    },

    getCourseReviews: async (courseId: number) => {
        const { data } = await api.get<any[]>(`/Review/course/${courseId}`);
        return data;
    }
};

export default reviewService;
