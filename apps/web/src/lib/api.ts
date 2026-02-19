import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

declare module "axios" {
    interface InternalAxiosRequestConfig {
        _retriedWithFallbackBaseUrl?: boolean;
    }
}

const runtimeHost = typeof window !== "undefined" ? window.location.hostname : "localhost";
const primaryBaseUrl = `http://${runtimeHost}:4000/api`;
const fallbackBaseUrl = `http://${runtimeHost}:3000/api`;
const shouldTryFallbackBaseUrl = true;

export const api = axios.create({
    baseURL: primaryBaseUrl,
    withCredentials: true, // Send Cookies (Refresh Token)
});

// Request Interceptor for Auth Header
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Response Interceptor for Error Handling
api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const requestConfig = error.config as InternalAxiosRequestConfig | undefined;
        const isNetworkError = !error.response;
        const canRetryWithFallback =
            isNetworkError &&
            shouldTryFallbackBaseUrl &&
            !!requestConfig &&
            !requestConfig._retriedWithFallbackBaseUrl &&
            requestConfig.baseURL !== fallbackBaseUrl;

        if (canRetryWithFallback && requestConfig) {
            requestConfig._retriedWithFallbackBaseUrl = true;
            requestConfig.baseURL = fallbackBaseUrl;
            return api.request(requestConfig);
        }

        // Basic error log
        console.error("API Error:", error.response?.data || error.message);
        return Promise.reject(error);
    }
);
