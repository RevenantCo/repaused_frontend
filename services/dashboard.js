import { request } from './api.js';

/**
 * Get the logged-in user's graveyards, each with its projects.
 * GET /api/dashboard
 *
 * @param {string} token
 * @returns {Promise<{ data: Array<{ id: string, title: string, description: string, is_public: boolean, projects: Array<object> }> }>}
 */
export function getDashboard(token) {
  return request('/api/dashboard', { token });
}
