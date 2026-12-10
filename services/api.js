// Shared HTTP client for the Repaused API.
//
// Every service in this folder is a thin wrapper around `request`, so the base
// URL, JSON handling, auth header and error format live in one place.
//
// Set VITE_API_URL in repaused_frontend/.env to target another backend.
// It defaults to the local dev server.

const BASE_URL = (import.meta.env?.VITE_API_URL || 'http://localhost:3000').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, { status = 0, code, fields, body } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields;
    this.body = body;
  }
}

function buildUrl(path, query) {
  const url = new URL(`${BASE_URL}${path}`);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, value);
      }
    }
  }

  return url;
}

async function parseBody(response) {
  if (response.status === 204) return null;

  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/**
 * Call one API endpoint and return its parsed JSON body.
 *
 * @param {string} path            Path after the base URL, e.g. "/api/dashboard".
 * @param {object} [options]
 * @param {string} [options.method]
 * @param {string} [options.token] JWT from login; sent as "Authorization: Bearer ...".
 * @param {object} [options.body]  Serialized to JSON.
 * @param {object} [options.query] Appended as query-string parameters.
 * @param {AbortSignal} [options.signal]
 * @returns {Promise<any>} Parsed response body, or null for 204 responses.
 * @throws {ApiError} On network failure or a non-2xx response.
 */
export async function request(path, { method = 'GET', token, body, query, signal } = {}) {
  const headers = { Accept: 'application/json' };

  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    throw new ApiError('Could not reach the server. Is the backend running?', { body: error });
  }

  const payload = await parseBody(response);

  if (!response.ok) {
    const error = payload?.error ?? payload;
    throw new ApiError(
      (typeof error === 'object' && error?.message) || `Request failed with status ${response.status}`,
      {
        status: response.status,
        code: typeof error === 'object' ? error?.code : undefined,
        fields: typeof error === 'object' ? error?.fields : undefined,
        body: payload,
      },
    );
  }

  return payload;
}

// Small verb helpers for one-off calls; services use `request` directly.
export const api = {
  get: (path, options = {}) => request(path, { ...options, method: 'GET' }),
  post: (path, body, options = {}) => request(path, { ...options, method: 'POST', body }),
  patch: (path, body, options = {}) => request(path, { ...options, method: 'PATCH', body }),
  delete: (path, options = {}) => request(path, { ...options, method: 'DELETE' }),
};
