// API client for the application
// Uses credentials: 'include' for cookies (session auth)

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const api = {
  // Generic fetch wrapper with credentials
  fetch: async (endpoint, options = {}) => {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || `API Error: ${response.status}`
      );
    }

    return response.json();
  },

  // Quiz endpoints
  getQuizzes: () => api.fetch("/quizzes"),

  // Registration endpoints
  registerTeam: (data) =>
    api.fetch("/registrations", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // Auth endpoints
  login: (data) => api.fetch("/login", { method: "POST", body: JSON.stringify(data) }),
  logout: () => api.fetch("/logout", { method: "POST" }),
  getMe: () => api.fetch("/me"),

  // Admin endpoints
  getRegistrations: () => api.fetch("/admin/registrations"),
  verifyRegistration: (id) =>
    api.fetch(`/admin/registrations/${id}/verify`, { method: "PATCH" }),
  checkInRegistration: (id) =>
    api.fetch(`/admin/registrations/${id}/check-in`, { method: "PATCH" }),

  // Upload endpoints
  uploadScreenshot: (formData) =>
    api.fetch("/upload", {
      method: "POST",
      body: formData,
    }),
};

export default api;