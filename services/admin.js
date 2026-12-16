import { request } from './api.js';

function withListQuery(path, { filter, status, page, limit, sort, order } = {}) {
  const query = new URLSearchParams();
  if (filter) query.append('filter', filter);
  if (status && status !== 'all') query.append('status', status);
  if (page) query.append('page', page);
  if (limit) query.append('limit', limit);
  if (sort) query.append('sort', sort);
  if (order) query.append('order', order);
  const suffix = query.toString();
  return suffix ? `${path}?${suffix}` : path;
}

/**
 * Get admin counts shown on the overview tiles.
 * GET /api/admin/overview
 *
 * @param {string} token
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<{ data: { users: number, graveyards: { total: number, active: number,
 *   hidden: number, archived: number }, projects: { total: number, active: number,
 *   hidden: number, archived: number } } }>}
 */
export function getAdminOverview(token, options = {}) {
  return request('/api/admin/overview', { token, signal: options.signal });
}

/**
 * List users for admin discovery.
 * GET /api/admin/users
 *
 * @param {string} token
 * @param {{ filter?: string, page?: number, limit?: number, sort?: string,
 *   order?: 'asc'|'desc', signal?: AbortSignal }} [options]
 */
export function getAdminUsers(token, options = {}) {
  return request(withListQuery('/api/admin/users', options), {
    token,
    signal: options.signal,
  });
}

/**
 * Grant or remove admin access for a user.
 * PATCH /api/admin/users/:id/admin
 *
 * @param {string} token
 * @param {string} userId
 * @param {boolean} admin
 * @returns {Promise<{ data: { id: string, nickname: string, admin: boolean } }>}
 */
export function setUserAdmin(token, userId, admin) {
  return request(`/api/admin/users/${userId}/admin`, {
    method: 'PATCH',
    token,
    body: { admin },
  });
}

/**
 * List every graveyard, including hidden and archived ones.
 * GET /api/admin/graveyards
 *
 * @param {string} token
 * @param {{ filter?: string, status?: 'all'|'active'|'hidden'|'archived',
 *   page?: number, limit?: number, sort?: string, order?: 'asc'|'desc',
 *   signal?: AbortSignal }} [options]
 */
export function getAdminGraveyards(token, options = {}) {
  return request(withListQuery('/api/admin/graveyards', options), {
    token,
    signal: options.signal,
  });
}

/**
 * List every project, including hidden and archived ones.
 * GET /api/admin/projects
 *
 * @param {string} token
 * @param {{ filter?: string, status?: 'all'|'active'|'hidden'|'archived',
 *   page?: number, limit?: number, sort?: string, order?: 'asc'|'desc',
 *   signal?: AbortSignal }} [options]
 */
export function getAdminProjects(token, options = {}) {
  return request(withListQuery('/api/admin/projects', options), {
    token,
    signal: options.signal,
  });
}

/**
 * Change the moderation status of a graveyard or project.
 * PATCH /api/admin/moderate
 *
 * @param {string} token
 * @param {{ target_type: 'graveyard'|'project', target_id: string,
 *   action: 'active'|'hidden'|'archived' }} payload
 * @returns {Promise<{ data: { target_type: string, target_id: string,
 *   moderation: { status: string, moderated_at: string|null } } }>}
 */
export function moderateTarget(token, payload) {
  return request('/api/admin/moderate', {
    method: 'PATCH',
    token,
    body: payload,
  });
}
