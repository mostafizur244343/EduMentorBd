import api from './api';

const contactService = {
    sendMessage: async (data: any) => {
        const response = await api.post('/contact/send', data);
        return response.data;
    },

    getMessages: async () => {
        const response = await api.get<any[]>('/contact');
        return response.data;
    },

    markAsRead: async (id: number) => {
        const response = await api.put(`/contact/${id}/read`, {});
        return response.data;
    },

    deleteMessage: async (id: number) => {
        const response = await api.delete(`/contact/${id}`);
        return response.data;
    }
};

export default contactService;
