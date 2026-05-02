import axios from 'axios';
import { toast } from 'react-toastify';

const api = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api/v1`,
    withCredentials: true, // Crucial for HTTPOnly cookie exchanges
    timeout: 30000, // Increased to 30s for production cold starts (Render/Vercel)
    headers: {
        'Content-Type': 'application/json',
    }
});

// Toast throttling to prevent spam during cold starts
let lastToastTime = 0;
const TOAST_THROTTLE_MS = 15000;

const throttledToast = (message, type = 'error') => {
    const now = Date.now();
    if (now - lastToastTime > TOAST_THROTTLE_MS) {
        toast[type](message);
        lastToastTime = now;
    }
};

// Interceptor to inject fallback token for iOS Safari
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Interceptor to handle global 401s (Unauth) and generic errors with retry logic
api.interceptors.response.use(
    (response) => {
        // Clear waking state on success
        window.dispatchEvent(new CustomEvent('app:server-ready'));
        return response;
    },
    async (error) => {
        const originalRequest = error.config;

        // --- Temporary Debug Log ---
        if (import.meta.env.DEV) {
            console.group('API Request Failed');
            console.log('URL:', originalRequest?.url);
            console.log('Method:', originalRequest?.method);
            console.log('Status:', error.response?.status);
            console.log('Message:', error.message);
            console.log('Code:', error.code);
            console.groupEnd();
        }

        // Retry logic for cold starts (only for GET requests to preserve idempotency)
        const isRetryableError = error.code === 'ECONNABORTED' || error.message.includes('timeout') || !error.response;
        
        if (isRetryableError && originalRequest.method === 'get') {
            originalRequest._retryCount = (originalRequest._retryCount || 0) + 1;
            
            if (originalRequest._retryCount <= 2) {
                // Notify UI that we are in "waking" mode
                window.dispatchEvent(new CustomEvent('app:server-waking'));
                
                // Wait before retrying (exponential backoff or fixed 2s)
                const delay = originalRequest._retryCount * 2000;
                await new Promise(resolve => setTimeout(resolve, delay));
                return api(originalRequest);
            }
        }

        if (error.response) {
            const status = error.response.status;
            if (status === 401) {
                const clearItems = ['isAuthenticated', 'user', 'token', 'rememberMePref'];
                clearItems.forEach(item => {
                    localStorage.removeItem(item);
                    sessionStorage.removeItem(item);
                });
            } else if (status === 403) {
                throttledToast("SECURITY: Access denied for this operation.");
            } else if (status >= 500) {
                throttledToast('System synchronization error. Please try again.');
            }
        } else if (error.request) {
            const isOptionalRequest = ['/cart', '/wishlist', '/coupons/active', '/products', '/auth/me', '/health'].some(route => originalRequest?.url?.includes(route));

            if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
                throttledToast('Waking server, please wait...', 'info');
            } else if (!isOptionalRequest) {
                throttledToast('Network error. Check your connection.');
            }
        }

        return Promise.reject(error);
    }
);

export default api;
