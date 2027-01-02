const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');
const TOKEN_KEY = 'timo_token';
const USER_KEY = 'timo_user';

export class ApiError extends Error {
  constructor(message, { status = 500, errors = null, data = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
    this.data = data;
  }
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredSession(token, user) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  }
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearStoredSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

function buildUrl(path, params) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const fullPath = `${API_BASE_URL}${normalizedPath}`;

  if (!params) return fullPath;

  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, String(value));
    }
  });

  const qs = searchParams.toString();
  return qs ? `${fullPath}?${qs}` : fullPath;
}

/**
 * Wrapper fetch standar untuk komunikasi REST API Laravel TIMO.
 */
export async function apiRequest(path, options = {}) {
  const {
    method = 'GET',
    body,
    params,
    headers = {},
    skipAuth = false,
    responseType = 'json',
  } = options;

  const token = getStoredToken();
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  const requestHeaders = {
    Accept: 'application/json',
    ...(!isFormData && body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(!skipAuth && token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };

  let response;
  try {
    response = await fetch(buildUrl(path, params), {
      method,
      headers: requestHeaders,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      'Tidak dapat terhubung ke server API. Pastikan backend Laravel berjalan.',
      { status: 0 }
    );
  }

  if (response.ok && responseType === 'blob') {
    return response.blob();
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json().catch(() => null);
  } else {
    const text = await response.text().catch(() => '');
    data = text ? { message: text } : null;
  }

  if (!response.ok) {
    if (response.status === 401 && !skipAuth) {
      clearStoredSession();
      window.dispatchEvent(new CustomEvent('timo:unauthorized'));
    }

    const firstFieldError =
      data?.errors && typeof data.errors === 'object'
        ? Object.values(data.errors).flat()[0]
        : null;

    throw new ApiError(
      firstFieldError || data?.message || `Terjadi kesalahan (HTTP ${response.status}).`,
      {
        status: response.status,
        errors: data?.errors || null,
        data,
      }
    );
  }

  return data;
}
