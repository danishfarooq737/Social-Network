import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach JWT token to every request if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const registerUser = (data) => api.post("/auth/register", data);
export const loginUser = (data) => api.post("/auth/login", data);
export const getMe = () => api.get("/auth/me");

// Users
export const getUserProfile = (id) => api.get(`/users/${id}`);
export const updateProfile = (data) => api.put("/users/me", data);
export const searchUsers = (query) => api.get("/users/search", { params: { query } });

// Posts
export const getFeed = () => api.get("/posts/feed");
export const getUserPosts = (userId) => api.get(`/posts/user/${userId}`);
export const createPost = (data) => api.post("/posts", data);
export const uploadMedia = (formData) =>
  api.post("/posts/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const toggleLike = (postId) => api.put(`/posts/${postId}/like`);
export const addComment = (postId, text) => api.post(`/posts/${postId}/comment`, { text });
export const deletePost = (postId) => api.delete(`/posts/${postId}`);

// Friends
export const getFriends = () => api.get("/friends");
export const getPendingRequests = () => api.get("/friends/requests");
export const sendFriendRequest = (userId) => api.post(`/friends/request/${userId}`);
export const respondToFriendRequest = (requestId, action) =>
  api.put(`/friends/respond/${requestId}`, { action });
export const removeFriend = (userId) => api.delete(`/friends/${userId}`);

// Notifications
export const getNotifications = () => api.get("/notifications");
export const markNotificationRead = (id) => api.put(`/notifications/${id}/read`);
export const markAllNotificationsRead = () => api.put("/notifications/read-all");

export default api;
