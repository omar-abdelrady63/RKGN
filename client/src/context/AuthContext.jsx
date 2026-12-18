import React, { createContext, useReducer, useEffect } from 'react';
import api from '../services/api';

const initialState = {
    isAuthenticated: null,
    loading: true,
    user: null
};

const AuthContext = createContext(initialState);

const authReducer = (state, action) => {
    switch (action.type) {
        case 'USER_LOADED':
            return {
                ...state,
                isAuthenticated: true,
                loading: false,
                user: action.payload
            };
        case 'REGISTER_SUCCESS':
        case 'LOGIN_SUCCESS':
            return {
                ...state,
                isAuthenticated: true,
                loading: false
            };
        case 'REGISTER_FAIL':
        case 'AUTH_ERROR':
        case 'LOGIN_FAIL':
        case 'LOGOUT':
            return {
                ...state,
                isAuthenticated: false,
                loading: false,
                user: null
            };
        default:
            return state;
    }
};

export const AuthProvider = ({ children }) => {
    const [state, dispatch] = useReducer(authReducer, initialState);

    const loadUser = async () => {
        try {
            const res = await api.get('/auth/user');
            dispatch({
                type: 'USER_LOADED',
                payload: res.data
            });
        } catch {
            dispatch({ type: 'AUTH_ERROR' });
        }
    };

    useEffect(() => {
        loadUser();
    }, []);

    const register = async (username, email, password) => {
        try {
            const res = await api.post('/auth/register', { username, email, password });
            // No session yet; the user verifies their email first.
            return res.data;
        } catch (err) {
            dispatch({
                type: 'REGISTER_FAIL',
                payload: err.response?.data?.msg || 'Registration failed'
            });
            throw err.response?.data?.msg || 'Registration failed';
        }
    };

    const verify = async (email, code) => {
        try {
            const res = await api.post('/auth/verify', { email, code });
            dispatch({
                type: 'LOGIN_SUCCESS',
                payload: res.data
            });
            loadUser();
            return res.data;
        } catch (err) {
            dispatch({
                type: 'LOGIN_FAIL',
                payload: err.response?.data?.msg || 'Verification failed'
            });
            throw err.response?.data?.msg || 'Verification failed';
        }
    };

    const resendVerification = async (email) => {
        try {
            const res = await api.post('/auth/resend-verification', { email });
            return res.data;
        } catch (err) {
            throw err.response?.data?.msg || 'Failed to resend code';
        }
    };

    const forgotPassword = async (email) => {
        try {
            const res = await api.post('/auth/forgot-password', { email });
            return res.data;
        } catch (err) {
            throw err.response?.data?.msg || 'Failed to send reset email';
        }
    };

    const resetPassword = async (token, password) => {
        try {
            const res = await api.put(`/auth/reset-password/${token}`, { password });
            return res.data;
        } catch (err) {
            throw err.response?.data?.msg || 'Failed to reset password';
        }
    };

    const login = async (email, password) => {
        try {
            const res = await api.post('/auth/login', { email, password });
            dispatch({
                type: 'LOGIN_SUCCESS',
                payload: res.data
            });
            loadUser();
        } catch (err) {
            dispatch({
                type: 'LOGIN_FAIL',
                payload: err.response?.data?.msg || 'Login failed'
            });
            throw err.response?.data?.msg || 'Login failed';
        }
    };

    const logout = () => {
        dispatch({ type: 'LOGOUT' });
        api.post('/auth/logout').catch(() => {
            // The local state is already cleared; the cookie expires server-side.
        });
    };

    return (
        <AuthContext.Provider
            value={{
                isAuthenticated: state.isAuthenticated,
                loading: state.loading,
                user: state.user,
                loadUser,
                register,
                login,
                verify,
                resendVerification,
                forgotPassword,
                resetPassword,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
