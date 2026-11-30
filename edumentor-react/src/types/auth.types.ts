export interface User {
    id: string;
    username: string;
    email: string;
    role: string | string[];
    exp?: number;
    [key: string]: any;
}

export interface AuthState {
    user: User | null;
    token: string | null;
    isLoading: boolean;
}

export interface LoginResponse {
    token: string;
    message?: string;
}
