import axios from 'axios';

const baseURL = (import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? 'http://localhost:3001' : '')).replace(/\/+$/, '');

export function apiErrors(err) {
  const status = err.response?.status;
  const message = err.response?.data?.error?.message;
  let errors;
  if (Array.isArray(message)) errors = message.filter(value => typeof value === 'string');
  else if (typeof message === 'string' && message) errors = [message];
  else if (err.code === 'ECONNABORTED') errors = ['The server is taking longer than expected. Please try again.'];
  else if (status === 401) errors = ['Please log in again.'];
  else if (status >= 500 || !err.response) errors = ['The server is temporarily unavailable. Please try again.'];
  else errors = ['The request could not be completed. Please try again.'];
  if (!errors.length) errors = ['The request could not be completed.'];
  errors.status = status;
  return errors;
}

class WatchlistAPI {
  static async request(endpoint, paramsOrData = {}, method = 'get', options = {}) {
    if (!baseURL) throw ['The movie server is not configured. Contact the site administrator.'];
    const { _token, ...data } = paramsOrData;
    const requiresAuth = /^(users\/|watchlist\/)/.test(endpoint) || options.requiresAuth;
    const token = requiresAuth ? (_token || localStorage.getItem('user-token')) : null;
    try {
      const result = await axios({
        method,
        url: `${baseURL}/${endpoint}`,
        [method === 'get' ? 'params' : 'data']: data,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        // Free Render instances need time to wake from sleep.
        timeout: 90000,
        signal: options.signal
      });
      return result.data;
    } catch (error) {
      if (axios.isCancel(error)) throw error;
      throw apiErrors(error);
    }
  }

  static login(data) { return this.request('login', data, 'post'); }
  static register(data) { return this.request('users', data, 'post'); }
  static async getUser(id, data) { return (await this.request(`users/${id}`, data)).user; }
  static async updateUser(id, data) { return (await this.request(`users/${id}`, data, 'patch')).user; }
  static async deleteUser(id, token) { return (await this.request(`users/${id}`, { _token: token }, 'delete')).message; }
  static async getMovie(id) { return (await this.request(`movies/${id}`)).movie; }
  static addWatchlist(userId, data) { return this.request(`watchlist/${userId}/add`, data, 'post'); }
  static getWatchlist(id) { return this.request(`watchlist/${id}`); }
  static deleteWatchlist(userId, movieId) { return this.request(`watchlist/${userId}/${movieId}`, {}, 'delete'); }
  static getTrending() { return this.request('api/trending'); }
  static getPopular(page = 1, signal) { return this.request('api/popular', { page }, 'get', { signal }); }
  static search(query, page = 1, signal) { return this.request('api/search', { query, page }, 'get', { signal }); }
  static getById(id, signal) { return this.request(`api/${encodeURIComponent(id)}`, {}, 'get', { signal }); }
  static getMovieCredits(id, signal) { return this.request(`api/credits/${encodeURIComponent(id)}`, {}, 'get', { signal }); }
}

export default WatchlistAPI;
