const API_URL = '';

function getToken() {
  return localStorage.getItem('token');
}

function getAuthHeaders() {
  const token = getToken();
  return token ? { 'Authorization': `Bearer ${token}` } : {};
}

export async function apiRequest(endpoint, options = {}) {
  const url = `${API_URL}${endpoint}`;
  
  const headers = {
    ...(!options.isFormData && { 'Content-Type': 'application/json' }),
    ...getAuthHeaders(),
    ...options.headers
  };

  const config = {
    method: options.method || 'GET',
    headers,
    ...(!options.isFormData && options.body && { body: JSON.stringify(options.body) }),
    ...(options.isFormData && options.body && { body: options.body })
  };

  try {
    const response = await fetch(url, config);
    
    if (response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.hash = '#/login';
      throw new Error('Session expired. Please login again.');
    }

    const data = await response.json().catch(() => null);
    
    if (!response.ok) {
      throw new Error(data?.error || `HTTP ${response.status}`);
    }

    return data;
  } catch (error) {
    throw error;
  }
}

// Auth API
export const auth = {
  register: (data) => apiRequest('/api/auth/register', { method: 'POST', body: data }),
  login: (data) => apiRequest('/api/auth/login', { method: 'POST', body: data }),
  me: () => apiRequest('/api/auth/me'),
  updateProfile: (data) => apiRequest('/api/auth/profile', { method: 'PUT', body: data })
};

// Listings API
export const listings = {
  getAll: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/api/listings?${queryString}`);
  },
  getById: (id) => apiRequest(`/api/listings/${id}`),
  create: (formData) => apiRequest('/api/listings', { method: 'POST', body: formData, isFormData: true }),
  update: (id, formData) => apiRequest(`/api/listings/${id}`, { method: 'PUT', body: formData, isFormData: true }),
  delete: (id) => apiRequest(`/api/listings/${id}`, { method: 'DELETE' }),
  getMyListings: () => apiRequest('/api/listings/my/listings')
};

// Requests API
export const requests = {
  create: (data) => apiRequest('/api/requests', { method: 'POST', body: data }),
  getFarmerRequests: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/api/requests/farmer?${queryString}`);
  },
  getOwnerRequests: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/api/requests/owner?${queryString}`);
  },
  updateStatus: (id, status) => apiRequest(`/api/requests/${id}/status`, { method: 'PUT', body: { status } }),
  completeWork: (id) => apiRequest(`/api/requests/${id}/complete`, { method: 'PUT' }),
  cancelWork: (id) => apiRequest(`/api/requests/${id}/cancel`, { method: 'PUT' }),
  getDetails: (id) => apiRequest(`/api/requests/${id}`),
  getDashboardStats: () => apiRequest('/api/requests/stats/dashboard')
};
