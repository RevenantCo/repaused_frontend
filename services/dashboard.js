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
export function getDashboard(token, options = {}) {
  return request('/api/dashboard', { token, signal: options.signal });
}

function buildDashboardListUrl(path, options = {}) {
  const params = new URLSearchParams();
  if (options.filter) params.append('filter', options.filter);
  if (options.page) params.append('page', options.page);
  if (options.limit) params.append('limit', options.limit);
  if (options.sort) params.append('sort', options.sort);
  if (options.order) params.append('order', options.order);
  if (options.resurrected !== undefined) {
    params.append('resurrected', options.resurrected);
  }
  return `/api/dashboard/${path}?${params.toString()}`;
}

/**
 * Get one page of projects in graveyards owned by the signed-in user.
 * @param {string} token
 * @param {{ filter?: string, page?: number, limit?: number, resurrected?: boolean, sort?: 'created_at'|'flowers'|'name', order?: 'asc'|'desc', signal?: AbortSignal }} options
 */
export function getDashboardProjects(token, options = {}) {
  return request(buildDashboardListUrl('projects', options), {
    token,
    signal: options.signal,
  });
}

/**
 * Get one page of graveyards owned by the signed-in user.
 * @param {string} token
 * @param {{ filter?: string, page?: number, limit?: number, sort?: 'created_at'|'title'|'count', order?: 'asc'|'desc', signal?: AbortSignal }} options
 * @returns {Promise<{ data: Array<object>, pagination: { page: number, limit: number, total: number, hasMore: boolean } }>}
 */
export function getDashboardGraveyards(token, options = {}) {
  return request(buildDashboardListUrl('graveyards', options), {
    token,
    signal: options.signal,
  });
}
