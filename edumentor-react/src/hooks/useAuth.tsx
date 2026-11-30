import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { jwtDecode } from 'jwt-decode';
import api from '../services/api';
import { User, AuthState, LoginResponse } from '../types/auth.types';

interface AuthContextType extends AuthState {
    login: (credentials: any) => Promise<User | null>;
    logout: () => void;
    hasRole: (role: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, setState] = useState<AuthState>({
        user: null,
        token: null,
        isLoading: true,
    });

    const decodeToken = useCallback((token: string): User | null => {
        try {
            const raw: any = jwtDecode(token);
            return {
                ...raw,
                id: raw.sub,
                username: raw.FullName || raw.unique_name || raw.sub || raw.email,
                role: raw['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || raw.role,
            };
        } catch (error) {
            console.error('Token decode error:', error);
            return null;
        }
    }, []);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            const user = decodeToken(token);
            const isExpired = user?.exp ? (user.exp * 1000) < Date.now() : false;

            if (user && !isExpired) {
                setState({ user, token, isLoading: false });
            } else {
                localStorage.removeItem('token');
                setState({ user: null, token: null, isLoading: false });
            }
        } else {
            setState((prev) => ({ ...prev, isLoading: false }));
        }
    }, [decodeToken]);

    const login = async (credentials: any) => {
        const { data } = await api.post<LoginResponse>('/auth/login', credentials);
        if (data.token) {
            localStorage.setItem('token', data.token);
            const user = decodeToken(data.token);
            setState({ user, token: data.token, isLoading: false });
            return user;
        }
        return null;
    };

    const logout = () => {
        localStorage.removeItem('token');
        setState({ user: null, token: null, isLoading: false });
    };

    const hasRole = (reqRole: string): boolean => {
        if (!state.user?.role) return false;
        if (Array.isArray(state.user.role)) {
            return state.user.role.includes(reqRole);
        }
        return state.user.role === reqRole;
    };

    return (
        <AuthContext.Provider value={{ ...state, login, logout, hasRole }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
