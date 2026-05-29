"use client";

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { StudentInterface, TeacherInterface } from '../lib/interface';
import { useWeeklyRatingReset } from '../hooks/useStudents/useWeeklyRatingReset';

export const createDataResetEvent = () => new Event('resetData');

interface AuthContextType {
    user: any | null;
    login: (userData: any) => void;
    logout: () => void;
    isLoading: boolean;
    updateUser: (updatedData: Partial<User>) => void;
}

type User = StudentInterface | TeacherInterface;
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    //useWeeklyRatingReset();

    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                if (parsedUser && parsedUser.id && parsedUser.name && parsedUser.role) {
                    setUser(parsedUser);
                } else {
                    localStorage.removeItem('user');
                }
            } catch {
                localStorage.removeItem('user');
            }
        }
        setIsLoading(false);
    }, []);

    const login = (userData: any) => {
        const normalizedUser: User = {
            id: userData.id,
            email: userData.email,
            name: userData.name,
            password: userData.password,
            role: userData.role,
            avatar: userData.avatar,
            ...(userData.role === 'student' ? {
                cheack: userData.cheack || 0,
                weekly_cheack: userData.weekly_cheack || 0,
                achievements: userData.achievements,
                rang: userData.rang
            } : {})
        };

        setUser(normalizedUser);
        localStorage.setItem('user', JSON.stringify(normalizedUser));
        window.dispatchEvent(createDataResetEvent());
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');

        window.dispatchEvent(createDataResetEvent());
    };

    const updateUser = (updatedData: Partial<User>) => {
        setUser(prevUser => {
            if (!prevUser) return prevUser; // если не залогинен – ничего не делаем
            const newUser = { ...prevUser, ...updatedData };
            localStorage.setItem('user', JSON.stringify(newUser));
            window.dispatchEvent(createDataResetEvent());
            return newUser; // возвращаем новое состояние
        });
    };


    return (
        <AuthContext.Provider value={{ user, login, logout, isLoading, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}