import { request } from './api.js';

/**
 * Create an account.
 * POST /api/auth/register
 *
 * @returns {Promise<{ ok: true, message: string, data: { name: string, nickname: string, github_username: string, email: string } }>}
 */
export function register({ name, nickname, github_username, email, password }) {
  return request('/api/auth/register', {
    method: 'POST',
    body: { name, nickname, github_username, email, password },
  });
}

/**
 * Log in with nickname + password.
 * POST /api/auth/login
 *
 * @returns {Promise<{ ok: true, message: string, data: { token: string, expiresIn: number, user: object } }>}
 */
export function login({ nickname, password }) {
  return request('/api/auth/login', {
    method: 'POST',
    body: { nickname, password },
  });
}

/**
 * Get the account belonging to a login token.
 * GET /api/auth/me
 *
 * @param {string} token
 * @returns {Promise<{ data: { name: string, nickname: string, github_username: string, email: string, admin: boolean } }>}
 */
export function getCurrentUser(token) {
  return request('/api/auth/me', { token });
}

/**
 * Update the logged-in user's name, email or GitHub username.
 * PATCH /api/auth/update-profile
 *
 * @param {string} token
 * @param {{ name?: string, email?: string, github_username?: string }} updates
 * @returns {Promise<{ message: string, data: object }>}
 */
export function updateProfile(token, updates) {
  return request('/api/auth/update-profile', {
    method: 'PATCH',
    token,
    body: updates,
  });
}

/**
 * Soft-delete the logged-in user's account.
 * DELETE /api/auth/delete-account
 *
 * @param {string} token
 * @returns {Promise<{ message: string } | null>} null if it was already deleted.
 */
export function deleteAccount(token) {
  return request('/api/auth/delete-account', {
    method: 'DELETE',
    token,
  });
}

/**
 * Check whether a nickname is still free.
 * GET /api/auth/check-nickname?nickname=...
 *
 * @returns {Promise<{ nickname: string, available: boolean }>}
 */
export function checkNickname(nickname) {
  return request('/api/auth/check-nickname', { query: { nickname } });
}

/**
 * Check whether a GitHub username is still free.
 * GET /api/auth/check-github-username?github_username=...
 *
 * @returns {Promise<{ github_username: string, available: boolean }>}
 */
export function checkGithubUsername(github_username) {
  return request('/api/auth/check-github-username', { query: { github_username } });
}
