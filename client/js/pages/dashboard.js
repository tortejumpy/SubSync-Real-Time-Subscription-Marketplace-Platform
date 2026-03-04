/* ─── Dashboard Page JS ──────────────────────────────────── */
const CAT_ICONS_D = {
    Streaming: '🎬', Music: '🎵', Software: '💻', Gaming: '🎮',
    Education: '📚', Cloud: '☁️', News: '📰', Other: '📦',
};

document.addEventListener('DOMContentLoaded', async () => {
    if (!Auth.requireAuth()) return;
    Auth.hydrateNavbar();
    SocketManager.connect();

    const user = Auth.getUser();
    document.getElementById('userName').textContent = user?.name || 'User';
    const av = document.getElementById('navAvatar');
    if (av && user) av.textContent = user.name[0].toUpperCase();

    document.getElementById('logoutBtn').addEventListener('click', () => Auth.logout());
    await loadDashboard();
});

async function loadDashboard() {
    try {
        const data = await api.get('/api/users/dashboard');
        const s = data.stats;

        document.getElementById('statOwned').textContent = s.ownedCount;
        document.getElementById('statJoined').textContent = s.joinedCount;
        document.getElementById('statSpend').textContent = '$' + s.monthlySpending;
        document.getElementById('statRenewals').textContent = s.upcomingRenewals;

        renderOwnedList(data.ownedSubscriptions);
        renderJoinedList(data.joinedSubscriptions);
        renderRenewalList(data.upcomingRenewals);
    } catch (err) {
        toast('Failed to load dashboard: ' + err.message, 'error');
    }
}

function renderOwnedList(subs) {
    const el = document.getElementById('ownedList');
    if (!subs.length) {
        el.innerHTML = '<p style="color:var(--text-secondary);font-size:0.9rem">You have no listings yet. <a href="/pages/marketplace.html" style="color:var(--primary);font-weight:600">Create one →</a></p>';
        return;
    }
    el.innerHTML = subs.map(s => itemHTML(s, true)).join('');
}

function renderJoinedList(subs) {
    const el = document.getElementById('joinedList');
    if (!subs.length) {
        el.innerHTML = '<p style="color:var(--text-secondary);font-size:0.9rem">You haven\'t joined any plans. <a href="/pages/marketplace.html" style="color:var(--primary);font-weight:600">Browse marketplace →</a></p>';
        return;
    }
    el.innerHTML = subs.map(s => itemHTML(s, false)).join('');
}

function renderRenewalList(subs) {
    const el = document.getElementById('renewalList');
    if (!subs.length) {
        el.innerHTML = '<p style="color:var(--text-secondary);font-size:0.9rem">No renewals in the next 30 days.</p>';
        return;
    }
    el.innerHTML = subs.map(s => {
        const days = Math.ceil((new Date(s.renewalDate) - Date.now()) / 86400000);
        return `<div class="sub-list-item">
      <div class="sub-list-logo">${CAT_ICONS_D[s.category] || '📦'}</div>
      <div class="sub-list-info">
        <div class="sub-list-name">${s.serviceName}</div>
        <div class="sub-list-meta">${s.planType} • Renews in <strong>${days} day${days !== 1 ? 's' : ''}</strong></div>
      </div>
      <span class="badge ${days <= 7 ? 'badge-danger' : 'badge-warning'}">${days}d</span>
    </div>`;
    }).join('');
}

function itemHTML(s, isOwner) {
    const icon = CAT_ICONS_D[s.category] || '📦';
    const filled = s.totalSlots - s.availableSlots;
    return `<div class="sub-list-item">
    <div class="sub-list-logo">${icon}</div>
    <div class="sub-list-info">
      <div class="sub-list-name">${s.serviceName}</div>
      <div class="sub-list-meta">${s.planType} • ${filled}/${s.totalSlots} slots ${isOwner ? 'occupied' : 'filled'}</div>
    </div>
    <div style="display:flex;align-items:center;gap:0.75rem">
      <div class="sub-list-price">$${s.pricePerUser.toFixed(2)}/mo</div>
      <a href="/pages/subscription-detail.html?id=${s._id}" class="btn btn-outline btn-sm">View</a>
      <a href="/pages/chat.html?id=${s._id}" class="btn btn-accent btn-sm">💬</a>
    </div>
  </div>`;
}
