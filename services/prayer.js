import { request } from './api.js';

/**
 * Send a resurrection prayer for a project.
 * POST /api/projects/:id/prayers
 *
 * @param {string} token
 * @param {string} projectId
 * @param {{ message?: string }} payload
 * @returns {Promise<{ data: object }>}
 */
export function createPrayer(token, projectId, { message = '' } = {}) {
  return request(`/api/projects/${projectId}/prayers`, {
    method: 'POST',
    token,
    body: { message },
  });
}

/**
 * Accept or reject a prayer (project owner only).
 * PATCH /api/prayers/:id
 *
 * @param {string} token
 * @param {string} prayerId
 * @param {'accepted'|'rejected'} action
 * @returns {Promise<{ data: object }>}
 */
export function decidePrayer(token, prayerId, action) {
  return request(`/api/prayers/${prayerId}`, {
    method: 'PATCH',
    token,
    body: { action },
  });
}

/**
 * Respond to a prayer the keeper has accepted (requester only).
 * PATCH /api/prayers/:id/respond
 *
 * @param {string} token
 * @param {string} prayerId
 * @param {'resurrect'|'decline'} action
 * @returns {Promise<{ data: { request_id: string, project_id: string, project_name: string,
 *   resurrected?: boolean, status?: string } }>}
 */
export function respondToPrayer(token, prayerId, action) {
  return request(`/api/prayers/${prayerId}/respond`, {
    method: 'PATCH',
    token,
    body: { action },
  });
}
