import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [loading, setLoading] = useState(!!localStorage.getItem('token'));

    // Configure axios default
    if (token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }

    useEffect(() => {
        const verifyToken = async () => {
            if (!token) {
                setLoading(false);
                return;
            }
            try {
                const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
                const res = await axios.get(`${API_URL}/api/auth/verify`);
                setUser(res.data.user);
            } catch (e) {
                console.log("Token verification failed, logging out...");
                logout();
            } finally {
                setLoading(false);
            }
        };
        verifyToken();
    }, [token]);

    const login = async (username, password) => {
        try {
            // Use Docker URL if running in docker (but browser runs on host). 
            // Development: localhost:5000. 
            // Ideally use ENV variable.
            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
            const res = await axios.post(`${API_URL}/api/auth/login`, { username, password });

            const { token: newToken, user: newUser } = res.data;

            localStorage.setItem('token', newToken);
            setToken(newToken);
            setUser(newUser);
            axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
            return { success: true, user: newUser };
        } catch (e) {
            console.error(e);
            return { success: false, message: e.response?.data?.message || 'Login failed' };
        }
    };

    const register = async (username, password) => {
        try {
            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
            await axios.post(`${API_URL}/api/auth/register`, { username, password });
            return { success: true };
        } catch (e) {
            return { success: false, message: e.response?.data?.error || 'Registration failed' };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
        delete axios.defaults.headers.common['Authorization'];
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, register, isAuthenticated: !!token, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
