import { request } from './api.js';

/**
 * Create a project. `graveyard` (or `graveyard_id`) must be in the payload.
 * POST /api/projects
 *
 * @param {string} token
 * @param {{ graveyard: string, name: string, epitaph: string, description: string, github?: object }} project
 * @returns {Promise<{ message: string, data: object }>}
 */
export function createProject(token, project) {
  return request('/api/projects', {
    method: 'POST',
    token,
    body: project,
  });
}

/**
 * Get one project and its GitHub details (public).
 * GET /api/projects/:id
 *
 * @returns {Promise<{ data: { id: string, name: string, epitaph: string, description: string,
 *   period: string, resurrected: boolean,
 *   author: { initials: string, handle: string } | undefined,
 *   flowers: number, github: object } }>}
 */
export function getProjectById(id) {
  return request(`/api/projects/${id}`);
}

/**
 * Update a project you own.
 * PATCH /api/projects/:id
 *
 * @param {string} token
 * @param {string} id
 * @param {{ name?: string, epitaph?: string, description?: string, github?: object }} updates
 * @returns {Promise<{ message: string, data: object }>}
 */
export function updateProject(token, id, updates) {
  return request(`/api/projects/${id}`, {
    method: 'PATCH',
    token,
    body: updates,
  });
}

/**
 * Get all projects with their information.
 * GET /api/projects
 *
 * @param {string} filter - Optional project-name substring filter
 * @param {number} page - 1-based page number
 * @param {number} limit - Results per page (backend caps this at 100)
 * @param {{ resurrected?: boolean, sort?: 'created_at'|'flowers'|'name', order?: 'asc'|'desc', signal?: AbortSignal }} options
 * @returns {Promise<{ data: Array<object>, pagination: { page: number, limit: number, total: number, hasMore: boolean } }>}
 */
export function getProjects(filter, page, limit, options = {}) {
  const queryParams = new URLSearchParams();
  if (filter) queryParams.append('filter', filter);
  if (page) queryParams.append('page', page);
  if (limit) queryParams.append('limit', limit);
  if (options.resurrected !== undefined) {
    queryParams.append('resurrected', options.resurrected);
  }
  if (options.sort) queryParams.append('sort', options.sort);
  if (options.order) queryParams.append('order', options.order);

  return request(`/api/projects?${queryParams.toString()}`, { signal: options.signal });
}

/**
 * Give one flower to a project (idempotent per user).
 * POST /api/projects/:id/flowers
 *
 * @param {string} token
 * @param {string} id
 * @returns {Promise<{ data: { project_id: string, flowered: boolean, already_given: boolean, flower_count: number } }>}
 */
export function giveProjectFlower(token, id) {
  return request(`/api/projects/${id}/flowers`, {
    method: 'POST',
    token,
  });
}

/**
 * Delete a project you own (exhume its grave).
 * DELETE /api/projects/:id
 *
 * @param {string} token
 * @param {string} id
 * @returns {Promise<{ message: string }>}
 */
export function deleteProject(token, id) {
  return request(`/api/projects/${id}`, {
    method: 'DELETE',
    token,
  });
}

/**
 * List resurrection prayers for a project you own.
 * GET /api/projects/:id/prayers
 *
 * @param {string} token
 * @param {string} id
 * @returns {Promise<{ data: Array<{ id: string, requester: { nickname: string|null },
 *   message: string, status: 'pending'|'accepted'|'rejected',
 *   created_at: string, decided_at: string|null }> }>}
 */
export function getProjectPrayers(token, id) {
  return request(`/api/projects/${id}/prayers`, {
    method: 'GET',
    token,
  });
}
