/* ─── Socket.io Client Wrapper ───────────────────────────── */
const SocketManager = {
    socket: null,

    connect() {
        const token = Auth.getToken();
        if (!token) return;

        this.socket = io(window.location.origin, {
            auth: { token },
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
        });

        this.socket.on('connect', () => {
            console.log('🔌 Socket connected:', this.socket.id);
        });

        this.socket.on('connect_error', (err) => {
            console.warn('Socket connection error:', err.message);
        });

        this.socket.on('disconnect', (reason) => {
            console.log('Socket disconnected:', reason);
        });

        // Global notifications
        this.socket.on('notification', (data) => {
            if (window.incrementNotifBadge) incrementNotifBadge();
            toast(`🔔 ${data.message || 'New notification'}`, 'info');
        });

        return this.socket;
    },

    joinRoom(subscriptionId) {
        if (!this.socket) this.connect();
        this.socket.emit('joinRoom', { subscriptionId });
    },

    leaveRoom(subscriptionId) {
        if (this.socket) this.socket.emit('leaveRoom', { subscriptionId });
    },

    sendMessage(subscriptionId, message) {
        if (this.socket) this.socket.emit('sendMessage', { subscriptionId, message });
    },

    watchNotifications(subscriptionId) {
        if (!this.socket) this.connect();
        this.socket.emit('watchNotifications', { subscriptionId });
    },

    on(event, cb) {
        if (this.socket) this.socket.on(event, cb);
    },

    disconnect() {
        if (this.socket) { this.socket.disconnect(); this.socket = null; }
    },
};

window.SocketManager = SocketManager;
