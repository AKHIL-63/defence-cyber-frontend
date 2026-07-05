import { io } from "socket.io-client";

// VITE_SOCKET_URL is set in a .env file locally, and as an environment
// variable on Render for the deployed site. If it is not set at all,
// this falls back to the local backend address so "npm run dev" keeps
// working out of the box.
const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:3000", {
    transports: ["websocket", "polling"]
});

export default socket;
