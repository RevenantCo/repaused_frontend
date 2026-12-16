import { request } from './api.js';

/**
 * Get the logged-in user's latest notifications.
 * GET /api/notifications
 *
 * @param {string} token
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<{ data: Array<object>, unread_count: number }>}
 */
export function getNotifications(token, options = {}) {
  return request('/api/notifications', { token, signal: options.signal });
}

/**
 * Mark one notification as read or unread.
 * PATCH /api/notifications/:id
 *
 * @param {string} token
 * @param {string} id
 * @param {{ read: boolean }} updates
 * @returns {Promise<{ data: { id: string, read: boolean } }>}
 */
export function updateNotification(token, id, updates) {
  return request(`/api/notifications/${id}`, {
    method: 'PATCH',
    token,
    body: updates,
  });
}

/**
 * Mark all of the logged-in user's notifications as read.
 * POST /api/notifications/read-all
 *
 * @param {string} token
 * @returns {Promise<{ data: { updated: number } }>}
 */
export function markAllNotificationsRead(token) {
  return request('/api/notifications/read-all', {
    method: 'POST',
    token,
  });
}
