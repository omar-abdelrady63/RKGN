import React, { createContext, useReducer, useEffect } from 'react';
import api from '../services/api';

const initialState = {
    token: localStorage.getItem('token'),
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
            localStorage.setItem('token', action.payload.token);
            return {
                ...state,
                ...action.payload,
                isAuthenticated: true,
                loading: false
            };
        case 'REGISTER_FAIL':
        case 'AUTH_ERROR':
        case 'LOGIN_FAIL':
        case 'LOGOUT':
            localStorage.removeItem('token');
            return {
                ...state,
                token: null,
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

    useEffect(() => {
        loadUser();
    }, []);

    const loadUser = async () => {
        try {
            console.log('Loading user...');
            const res = await api.get('/auth/user');
            console.log('User loaded successfully');
            dispatch({
                type: 'USER_LOADED',
                payload: res.data
            });
        } catch (err) {
            console.log('Load user failed:', err.response?.data || err.message);
            dispatch({ type: 'AUTH_ERROR' });
        }
    };

    const register = async (username, email, password) => {
        try {
            const res = await api.post('/auth/register', { username, email, password });
            // No token returned yet, just success message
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
            localStorage.setItem('token', res.data.token);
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
            localStorage.setItem('token', res.data.token);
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

    const logout = () => dispatch({ type: 'LOGOUT' });

    return (
        <AuthContext.Provider
            value={{
                token: state.token,
                isAuthenticated: state.isAuthenticated,
                loading: state.loading,
                user: state.user,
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

