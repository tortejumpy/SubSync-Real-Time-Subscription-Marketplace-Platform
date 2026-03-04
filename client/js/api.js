/* ─── SubSync API Wrapper ─────────────────────────────────── */
const BASE_URL = '';  // same origin

const api = {
    async request(method, endpoint, data = null) {
        const token = localStorage.getItem('subsync_token');
        const opts = {
            method,
            headers: { 'Content-Type': 'application/json' },
        };
        if (token) opts.headers['Authorization'] = `Bearer ${token}`;
        if (data) opts.body = JSON.stringify(data);

        try {
            const res = await fetch(`${BASE_URL}${endpoint}`, opts);
            const json = await res.json();
            if (!res.ok) throw new Error(json.message || 'Request failed');
            return json;
        } catch (err) {
            throw err;
        }
    },
    get: (url) => api.request('GET', url),
    post: (url, d) => api.request('POST', url, d),
    put: (url, d) => api.request('PUT', url, d),
    delete: (url) => api.request('DELETE', url),
};

window.api = api;
