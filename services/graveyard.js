import { request } from './api.js';

/**
 * List every public graveyard (title, description, owner, project count).
 * GET /api/graveyards
 *
 * @returns {Promise<{ message: string, data: Array<{
 *   _id: string,
 *   title: string,
 *   description: string,
 *   owner: { name: string, nickname: string, initials: string, handle: string },
 *   count: number,
 * }> }>}
 */
export function getGraveyards() {
  return request('/api/graveyards');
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
 * @param {{ title: string, description: string }} graveyard
 * @returns {Promise<{ message: string, data: object }>}
 */
export function createGraveyard(token, { title, description }) {
  return request('/api/graveyards', {
    method: 'POST',
    token,
    body: { title, description },
  });
}

/**
 * Update a graveyard you own.
 * PATCH /api/graveyards/:id
 *
 * @param {string} token
 * @param {string} id
 * @param {{ title?: string, description?: string }} updates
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
