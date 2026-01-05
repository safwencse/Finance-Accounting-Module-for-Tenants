
'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Tenant } from '@/lib/types';

interface AuthContextType {
    user: (User & { tenants: { name: string } | null }) | null;
    login: (user: User & { tenants: { name: string } | null }) => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<(User & { tenants: { name: string } | null }) | null>(null);

    useEffect(() => {
        const stored = localStorage.getItem('finance_user');
        if (stored) {
            setUser(JSON.parse(stored));
        }
    }, []);

    const login = (newUser: User & { tenants: { name: string } | null }) => {
        setUser(newUser);
        localStorage.setItem('finance_user', JSON.stringify(newUser));
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('finance_user');
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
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
