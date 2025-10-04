// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5051/api'

// API endpoints
export const API_ENDPOINTS = {
  // Activity endpoints
  GET_ACTIVITIES: `${API_BASE_URL}/activity/getActivity?include_expired=true`,
  REGISTER_PARTICIPANT: `${API_BASE_URL}/activity/register`,
  
  // Search endpoints
  SEARCH_ARTICLES: `${API_BASE_URL}/active/article/search`,

  // Add more endpoints as needed
  // USER_LOGIN: `${API_BASE_URL}/auth/login`,
  // USER_REGISTER: `${API_BASE_URL}/auth/register`,
}

// Export base URL for custom endpoints
export { API_BASE_URL }

// Default fetch options
export const DEFAULT_FETCH_OPTIONS = {
  headers: {
    'Content-Type': 'application/json',
  },
}

// Helper function to build URL with query parameters
export const buildUrl = (baseUrl, params = {}) => {
  const url = new URL(baseUrl)
  Object.keys(params).forEach(key => {
    if (params[key] !== undefined && params[key] !== null) {
      url.searchParams.append(key, params[key])
    }
  })
  return url.toString()
}