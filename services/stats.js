import { request } from './api.js';

/**
 * Get public project and flower totals.
 * GET /api/stats
 */
export function getStats() {
  return request('/api/stats');
}