import { request } from './api.js';

/**
 * Get the public featured projects displayed in the Home hero.
 * GET /api/home
 */
export function getHome() {
  return request('/api/home');
}