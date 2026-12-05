
import {
    useState,
    type ReactNode,
} from 'react';

import api from '../../../lib/axios';
import { AuthContext, type AuthUser } from './auth-context';

interface AuthResponse {
    accessToken: string;
    tokenType: string;
    expiresAtUtc: string;
    email: string;
    role: string;
}

function getStoredUser(): AuthUser | null {
    const storage = localStorage.getItem('assethub_token')
        ? localStorage
        : sessionStorage;

    const token = storage.getItem('assethub_token');
    const email = storage.getItem('assethub_email');
    const role = storage.getItem('assethub_role');
    const expiresAtUtc = storage.getItem('assethub_expires_at');

    if (!token || !email || !role || !expiresAtUtc) {
        return null;
    }

    if (new Date(expiresAtUtc).getTime() <= Date.now()) {
        localStorage.clear();
        sessionStorage.clear();
        return null;
    }

    return { token, email, role, expiresAtUtc };
}

interface AuthProviderProps {
    children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<AuthUser | null>(getStoredUser);

    const login = async (
        email: string,
        password: string,
        rememberMe: boolean
    ) => {
        const response = await api.post<AuthResponse>('/auth/login', {
            email: email.trim(),
            password,
        });

        const data = response.data;

        const newUser: AuthUser = {
            token: data.accessToken,
            email: data.email,
            role: data.role,
            expiresAtUtc: data.expiresAtUtc,
        };

        const keys = [
            'assethub_token',
            'assethub_email',
            'assethub_role',
            'assethub_expires_at',
        ];

        keys.forEach((key) => {
            localStorage.removeItem(key);
            sessionStorage.removeItem(key);
        });

        const storage = rememberMe ? localStorage : sessionStorage;

        storage.setItem('assethub_token', data.accessToken);
        storage.setItem('assethub_email', data.email);
        storage.setItem('assethub_role', data.role);
        storage.setItem('assethub_expires_at', data.expiresAtUtc);

        setUser(newUser);
    };

    const logout = () => {
        const keys = [
            'assethub_token',
            'assethub_email',
            'assethub_role',
            'assethub_expires_at',
        ];

        keys.forEach((key) => {
            localStorage.removeItem(key);
            sessionStorage.removeItem(key);
        });

        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated: Boolean(user),
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
