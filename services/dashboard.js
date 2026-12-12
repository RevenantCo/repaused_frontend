import { request } from './api.js';

/**
 * Get the logged-in user's graveyards, each with its projects.
 * GET /api/dashboard
 *
 * @param {string} token
 * @returns {Promise<{ data: Array<{
 *   id: string,
 *   title: string,
 *   description: string,
 *   is_public: boolean,
 *   projects: Array<{
 *     id: string,
 *     name: string,
 *     epitaph: string,
 *     description: string,
 *     period: string,
 *     resurrected: boolean,
 *     author: { initials: string, handle: string } | undefined,
 *     flowers: number,
 *     github: object,
 *   }>
 * }> }>}
 */
export function getDashboard(token) {
  return request('/api/dashboard', { token });
}
