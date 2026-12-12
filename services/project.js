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
