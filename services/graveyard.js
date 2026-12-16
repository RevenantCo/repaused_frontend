import { request } from './api.js';

/**
 * List every public graveyard (title, description, owner, project count).
 * GET /api/graveyards
 *
 * @param {{ filter?: string, page?: number, limit?: number, sort?: 'created_at'|'title'|'count', order?: 'asc'|'desc', signal?: AbortSignal }} options
 * @returns {Promise<{ message: string, data: Array<{
 *   _id: string,
 *   title: string,
 *   description: string,
 *   owner: { name: string, nickname: string, initials: string, handle: string },
 *   count: number,
 * }>, pagination: { page: number, limit: number, total: number, hasMore: boolean } }>}
 */
export function getGraveyards(options = {}) {
  const queryParams = new URLSearchParams();
  if (options.filter) queryParams.append('filter', options.filter);
  if (options.page) queryParams.append('page', options.page);
  if (options.limit) queryParams.append('limit', options.limit);
  if (options.sort) queryParams.append('sort', options.sort);
  if (options.order) queryParams.append('order', options.order);

  return request(`/api/graveyards?${queryParams.toString()}`, { signal: options.signal });
}

/**
 * Get one public graveyard with its projects.
 * GET /api/graveyards/:id
 *
 * @returns {Promise<{ message: string, data: { title: string, description: string, projects: Array<{
 *   id: string,
 *   name: string,
 *   epitaph: string,
 *   description: string,
 *   period: string,
 *   resurrected: boolean,
 *   author: { initials: string, handle: string } | undefined,
 *   flowers: number,
 *   github: object,
 * }> } }>}
 */
export function getGraveyardById(id) {
  return request(`/api/graveyards/${id}`);
}

/**
 * Create a graveyard owned by the logged-in user.
 * POST /api/graveyards
 *
 * @param {string} token
 * @param {{ title: string, description: string, is_public: boolean }} graveyard
 * @returns {Promise<{ message: string, data: object }>}
 */
export function createGraveyard(token, { title, description, is_public }) {
  return request('/api/graveyards', {
    method: 'POST',
    token,
    body: { title, description, is_public },
  });
}

/**
 * Update a graveyard you own.
 * PATCH /api/graveyards/:id
 *
 * @param {string} token
 * @param {string} id
 * @param {{ title?: string, description?: string, is_public?: boolean }} updates
 * @returns {Promise<{ message: string, data: object }>}
 */
export function updateGraveyard(token, id, updates) {
  return request(`/api/graveyards/${id}`, {
    method: 'PATCH',
    token,
    body: updates,
  });
}

/**
 * Add a project to one of your graveyards.
 * POST /api/graveyards/:id/projects
 *
 * @param {string} token
 * @param {string} graveyardId
 * @param {{ name: string, epitaph: string, description: string, github?: object }} project
 * @returns {Promise<{ message: string, data: object }>}
 */
export function addProjectToGraveyard(token, graveyardId, project) {
  return request(`/api/graveyards/${graveyardId}/projects`, {
    method: 'POST',
    token,
    body: project,
  });
}
