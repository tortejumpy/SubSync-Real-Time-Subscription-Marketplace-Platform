/* ─── Chat Page JS ───────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', async () => {
    if (!Auth.requireAuth()) return;
    Auth.hydrateNavbar();

    const params = new URLSearchParams(window.location.search);
    const subId = params.get('id');
    if (!subId) { toast('No subscription ID provided', 'error'); return; }

    const currentUser = Auth.getUser();
    const av = document.getElementById('navAvatar');
    if (av && currentUser) av.textContent = currentUser.name[0].toUpperCase();

    // Set up view details link
    document.getElementById('viewSubBtn').href = `/pages/subscription-detail.html?id=${subId}`;

    // Load subscription info
    try {
        const d = await api.get(`/api/subscriptions/${subId}`);
        const s = d.subscription;
        document.getElementById('chatRoomName').textContent = `${s.serviceName} Chat`;
        document.getElementById('chatRoomSub').textContent = `${s.planType} Plan • ${s.members.length} member${s.members.length !== 1 ? 's' : ''}`;
        document.title = `${s.serviceName} Chat – SubSync`;
    } catch (e) {
        toast('Could not load subscription details', 'warning');
    }

    // Load message history
    try {
        const d = await api.get(`/api/subscriptions/${subId}/messages`);
        const msgs = document.getElementById('chatMessages');
        msgs.innerHTML = '';
        d.messages.forEach(m => appendMessage(m, currentUser));
        scrollToBottom();
    } catch (e) { /* silent */ }

    // Connect socket
    SocketManager.connect();
    SocketManager.joinRoom(subId);

    SocketManager.on('activeUsers', ({ activeUsers }) => renderMembers(activeUsers));
    SocketManager.on('userConnected', ({ activeUsers }) => renderMembers(activeUsers));
    SocketManager.on('userDisconnected', ({ activeUsers }) => renderMembers(activeUsers));

    SocketManager.on('receiveMessage', (msg) => {
        appendMessage(msg, currentUser);
        scrollToBottom();
    });

    // Input handlers
    const input = document.getElementById('msgInput');
    document.getElementById('sendBtn').addEventListener('click', sendMsg);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendMsg(); });

    function sendMsg() {
        const msg = input.value.trim();
        if (!msg) return;
        SocketManager.sendMessage(subId, msg);
        input.value = '';
        input.focus();
    }

    // Leave room on unload
    window.addEventListener('beforeunload', () => SocketManager.leaveRoom(subId));
});

function appendMessage(msg, currentUser) {
    const container = document.getElementById('chatMessages');
    const el = document.createElement('div');
    const isSystem = msg.messageType === 'system';
    const isOwn = !isSystem && msg.sender && msg.sender._id === currentUser?._id;
    const senderName = isSystem ? 'System' : (msg.sender?.name || 'Unknown');
    const initial = senderName[0]?.toUpperCase() || '?';
    const time = msg.timestamp || msg.createdAt;
    const timeStr = time ? new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';

    el.className = `message${isOwn ? ' own' : ''}${isSystem ? ' system' : ''}`;

    if (isSystem) {
        el.innerHTML = `<div class="msg-bubble">${msg.message}</div>`;
    } else {
        el.innerHTML = `
      <div class="msg-avatar">${initial}</div>
      <div class="msg-content">
        ${!isOwn ? `<div class="msg-name">${senderName}</div>` : ''}
        <div class="msg-bubble">${escapeHtml(msg.message)}</div>
        <div class="msg-time">${timeStr}</div>
      </div>`;
    }
    container.appendChild(el);
}

function renderMembers(users) {
    const el = document.getElementById('membersList');
    if (!users || !users.length) {
        el.innerHTML = '<div style="color:rgba(255,255,255,0.3);font-size:0.8rem;padding:0.5rem">No active users</div>';
        return;
    }
    el.innerHTML = users.map(u => `
    <div class="member-item">
      <div class="member-avatar online">${u.name ? u.name[0].toUpperCase() : '?'}</div>
      <div>
        <div class="member-name">${u.name}</div>
        <div class="member-status">Online</div>
      </div>
    </div>`).join('');
}

function scrollToBottom() {
    const c = document.getElementById('chatMessages');
    c.scrollTop = c.scrollHeight;
}

function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
