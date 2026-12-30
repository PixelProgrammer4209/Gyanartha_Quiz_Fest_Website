// API client for Gyanartha Quiz Fest 2027.
// All requests go through credentials: "include" so session cookies are sent.
// By default API_BASE_URL is empty, meaning requests go to same-origin `/api/*`
// (Vite dev proxy locally, Nginx proxy in Docker/production).

const API_BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

async function parseError(response) {
  let data = null;
  try {
    data = await response.json();
  } catch {
    // Non-JSON response body
  }

  const message =
    data?.error ||
    data?.message ||
    (response.status === 413
      ? "The uploaded file is too large."
      : `Request failed (${response.status})`);

  const error = new Error(message);
  error.status = response.status;
  error.details = data?.details || null;
  return error;
}

async function request(path, options = {}) {
  const { headers, ...rest } = options;
  const isFormData =
    typeof FormData !== "undefined" && rest.body instanceof FormData;

  const finalHeaders = { ...(headers || {}) };
  if (rest.body !== undefined && !isFormData && !finalHeaders["Content-Type"]) {
    finalHeaders["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "include",
    ...rest,
    headers: finalHeaders,
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  if (response.status === 204) return null;
  return response.json();
}

const api = {
  // Public
  getHealth: () => request("/api/health"),
  getQuizzes: async () => {
    const data = await request("/api/quizzes");
    return data.quizzes || [];
  },
  getSettings: async () => {
    const data = await request("/api/settings");
    return data.settings || {};
  },

  registerTeam: (formData) =>
    request("/api/registrations", {
      method: "POST",
      body: formData,
    }),

  // Auth
  login: async (credentials) => {
    const data = await request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    return data.user;
  },
  logout: () => request("/api/auth/logout", { method: "POST" }),
  getMe: async () => {
    const data = await request("/api/auth/me");
    return data.user;
  },

  // Admin — registrations
  getRegistrations: async ({ status = "", search = "" } = {}) => {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (search) params.set("search", search);
    const qs = params.toString();
    const data = await request(
      `/api/admin/registrations${qs ? `?${qs}` : ""}`
    );
    return data.registrations || [];
  },

  // Protected screenshot: fetch as blob with cookies, then show via object URL
  getScreenshotBlob: async (id) => {
    const response = await fetch(
      `${API_BASE_URL}/api/admin/registrations/${id}/screenshot`,
      { credentials: "include" }
    );
    if (!response.ok) {
      throw await parseError(response);
    }
    return response.blob();
  },

  verifyRegistration: (id, payload) =>
    request(`/api/admin/registrations/${id}/verify`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  checkInRegistration: (id, checkedIn) =>
    request(`/api/admin/registrations/${id}/checkin`, {
      method: "PATCH",
      body: JSON.stringify({ checked_in: checkedIn }),
    }),

  // Admin — settings & quizzes
  getAdminSettings: async () => {
    const data = await request("/api/admin/settings");
    return data.settings || {};
  },

  updateAdminSettings: (payload) =>
    request("/api/admin/settings", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  updateQuiz: async (id, payload) => {
    const data = await request(`/api/admin/quizzes/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    return data.quiz;
  },
};

export default api;
