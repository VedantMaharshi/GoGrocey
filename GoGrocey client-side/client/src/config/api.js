// This file is kept for backwards compatibility
// Use environment variables instead: import.meta.env.VITE_BACKEND_URL
// Example: axios.defaults.baseURL = import.meta.env.VITE_BACKEND_URL;

const BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

export default BASE_URL;