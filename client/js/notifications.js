/* ─── Toast Notification System ──────────────────────────── */
(function () {
    const container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);

    const ICONS = { success: '✅', error: '❌', warning: '⚠️', info: '💡' };
    const DURATIONS = { success: 3500, error: 5000, warning: 4000, info: 3500 };

    window.toast = function (message, type = 'info') {
        const el = document.createElement('div');
        el.className = `toast toast-${type}`;
        el.innerHTML = `<span class="toast-icon">${ICONS[type] || 'ℹ️'}</span><span>${message}</span>`;
        container.appendChild(el);

        el.addEventListener('click', () => dismiss(el));
        setTimeout(() => dismiss(el), DURATIONS[type]);
    };

    function dismiss(el) {
        if (!el.parentNode) return;
        el.classList.add('fade-out');
        el.addEventListener('animationend', () => el.remove());
    }

    // In-page notification bell badge counter
    let notifCount = 0;
    window.incrementNotifBadge = function () {
        notifCount++;
        const badge = document.querySelectorAll('.notif-badge');
        badge.forEach((b) => (b.textContent = notifCount));
    };
    window.clearNotifBadge = function () {
        notifCount = 0;
        const badge = document.querySelectorAll('.notif-badge');
        badge.forEach((b) => (b.textContent = '0'));
    };
})();
