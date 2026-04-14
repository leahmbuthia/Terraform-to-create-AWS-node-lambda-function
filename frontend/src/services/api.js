import axios from 'axios';

// Replace this with your API Gateway Invoke URL after terraform apply
const BASE_URL = process.env.REACT_APP_API_URL;

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' }
});

// ── Auth calls ────────────────────────────────────────────────────
export const signup = (email, password) =>
  api.post('/signup', { email, password });

export const login = (email, password) =>
  api.post('/login', { email, password });

export const forgotPassword = (email) =>
  api.post('/forgot-password', { email });

export const changePassword = (email, oldPassword, newPassword) =>
  api.post('/change-password', { email, oldPassword, newPassword });

export const resetPassword = (token, newPassword) =>
  api.post('/reset-password', { token, newPassword });

export const checkWelcomeEmails = () =>
  api.post('/check-welcome-emails');