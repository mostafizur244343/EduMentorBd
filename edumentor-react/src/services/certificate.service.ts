import api from './api';

export interface Certificate {
    id: number;
    courseId: number;
    studentName: string;
    courseTitle: string;
    issuedAt: string;
    certificateUrl: string;
}

const certificateService = {
    getMyCertificates: async () => {
        const { data } = await api.get<Certificate[]>('/Certificates/my');
        return data;
    },

    getCertificate: async (id: number) => {
        const { data } = await api.get<Certificate>(`/Certificates/${id}`);
        return data;
    }
};

export default certificateService;
