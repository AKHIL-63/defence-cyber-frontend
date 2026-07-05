import axios from "axios";

// VITE_API_URL is set in a .env file locally, and as an environment
// variable on Render for the deployed site. If it is not set at all,
// this falls back to the local backend address so "npm run dev" keeps
// working out of the box.
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api"
});

export default api;
