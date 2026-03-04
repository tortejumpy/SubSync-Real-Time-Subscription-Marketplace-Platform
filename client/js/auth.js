/* ─── Auth Utilities ─────────────────────────────────────── */
const Auth = {
    getToken() { return localStorage.getItem('subsync_token'); },
    getUser() {
        try { return JSON.parse(localStorage.getItem('subsync_user')); }
        catch { return null; }
    },
    isLoggedIn() { return !!this.getToken(); },

    save(token, user) {
        localStorage.setItem('subsync_token', token);
        localStorage.setItem('subsync_user', JSON.stringify(user));
    },

    logout() {
        localStorage.removeItem('subsync_token');
        localStorage.removeItem('subsync_user');
        window.location.href = '/pages/login.html';
    },

    requireAuth() {
        if (!this.isLoggedIn()) {
            window.location.href = '/pages/login.html';
            return false;
        }
        return true;
    },

    redirectIfAuth() {
        if (this.isLoggedIn()) {
            window.location.href = '/pages/dashboard.html';
        }
    },

    // Hydrate navbar with user info
    hydrateNavbar() {
        const user = this.getUser();
        if (!user) return;
        const avatarEls = document.querySelectorAll('.nav-avatar');
        avatarEls.forEach((el) => {
            el.textContent = user.name ? user.name[0].toUpperCase() : 'U';
            el.title = user.name;
        });
    },
};

window.Auth = Auth;
