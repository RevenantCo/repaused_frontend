import { request } from './api.js';

/**
 * Import a public repository's README and metadata from a GitHub URL.
 * GET /api/github/repository?url=...
 *
 * @param {string} token
 * @param {string} url GitHub repository URL, e.g. https://github.com/owner/repo
 * @returns {Promise<{ message: string, data: { github: {
 *   repository_url: string,
 *   repo_name: string,
 *   readme: string,
 *   description: string,
 *   stars: number,
 *   main_language: string,
 *   last_commit_date: string | null,
 *   creation_date: string | null,
 * } } }>}
 */
export function importGithubRepository(token, url) {
  return request('/api/github/repository', { token, query: { url } });
}
