const API_BASE_URL = "http://localhost:8080/api";

// Helper function to prepare request options with the Authorization header
const getRequestOptions = (method, body = null, tokenRequired = true) => {
  const headers = {
    "Content-Type": "application/json",
  };

  if (tokenRequired) {
    const token = localStorage.getItem("token");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  const options = {
    method,
    headers,
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  return options;
};

// Generic response handler
const handleResponse = async (response) => {
  if (!response.ok) {
    // If unauthorized, clear local storage session
    if (response.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("auth-expired"));
    }
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Request failed with status ${response.status}`);
  }
  
  // Handle empty responses (like void return type)
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return await response.json();
  }
  return null;
};

export const api = {
  // Authentication API calls
  auth: {
    login: async (username, password) => {
      const response = await fetch(
        `${API_BASE_URL}/auth/login`,
        getRequestOptions("POST", { username, password }, false)
      );
      return handleResponse(response);
    },
    register: async (username, email, password, role) => {
      const response = await fetch(
        `${API_BASE_URL}/auth/register`,
        getRequestOptions("POST", { username, email, password, role }, false)
      );
      return handleResponse(response);
    },
  },

  // Printing Products API calls
  products: {
    getAll: async () => {
      const response = await fetch(
        `${API_BASE_URL}/products`,
        getRequestOptions("GET", null, false) // Publicly accessible
      );
      return handleResponse(response);
    },
    create: async (productData) => {
      const response = await fetch(
        `${API_BASE_URL}/products`,
        getRequestOptions("POST", productData, true) // Requires ADMIN token
      );
      return handleResponse(response);
    },
    update: async (id, productData) => {
      const response = await fetch(
        `${API_BASE_URL}/products/${id}`,
        getRequestOptions("PUT", productData, true) // Requires ADMIN token
      );
      return handleResponse(response);
    },
    delete: async (id) => {
      const response = await fetch(
        `${API_BASE_URL}/products/${id}`,
        getRequestOptions("DELETE", null, true) // Requires ADMIN token
      );
      return handleResponse(response);
    },
  },

  // Orders API calls
  orders: {
    place: async (orderData) => {
      const response = await fetch(
        `${API_BASE_URL}/orders`,
        getRequestOptions("POST", orderData, true) // Requires Customer token
      );
      return handleResponse(response);
    },
    getMyOrders: async () => {
      const response = await fetch(
        `${API_BASE_URL}/orders`,
        getRequestOptions("GET", null, true) // Requires Customer token
      );
      return handleResponse(response);
    },
    getAllOrders: async () => {
      const response = await fetch(
        `${API_BASE_URL}/orders/all`,
        getRequestOptions("GET", null, true) // Requires ADMIN token
      );
      return handleResponse(response);
    },
    updateStatus: async (orderId, status) => {
      const response = await fetch(
        `${API_BASE_URL}/orders/all/${orderId}/status?status=${status}`,
        getRequestOptions("PUT", null, true) // Requires ADMIN token
      );
      return handleResponse(response);
    },
  },
};
