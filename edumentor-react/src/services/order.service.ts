import api from './api';

export interface Order {
    id: number;
    courseTitle: string;
    courseThumbnail: string;
    paymentMethod: string;
    transactionId: string;
    totalAmount: number;
    status: string;
    statusReason?: string;
    orderDate: string;
}

const orderService = {
    getMyOrders: async () => {
        const { data } = await api.get<Order[]>('/Order/my-orders');
        return data;
    }
};

export default orderService;
