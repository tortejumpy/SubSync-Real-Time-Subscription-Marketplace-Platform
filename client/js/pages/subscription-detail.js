/* ─── Subscription Detail Page JS ────────────────────────── */
const CAT_ICONS_SD = {
    Streaming: '🎬', Music: '🎵', Software: '💻',
    Gaming: '🎮', Education: '📚', Cloud: '☁️', News: '📰', Other: '📦',
};

document.addEventListener('DOMContentLoaded', async () => {
    if (!Auth.requireAuth()) return;
    Auth.hydrateNavbar();

    const params = new URLSearchParams(window.location.search);
    const subId = params.get('id');
    if (!subId) { document.getElementById('pageContent').innerHTML = '<div style="padding:4rem;text-align:center"><h2>No subscription ID</h2></div>'; return; }

    const currentUser = Auth.getUser();
    const av = document.getElementById('navAvatar');
    if (av && currentUser) av.textContent = currentUser.name[0].toUpperCase();

    await loadDetail(subId, currentUser);
});

async function loadDetail(subId, currentUser) {
    try {
        const d = await api.get(`/api/subscriptions/${subId}`);
        const s = d.subscription;
        document.title = `${s.serviceName} – SubSync`;
        const icon = CAT_ICONS_SD[s.category] || '📦';
        const filled = s.totalSlots - s.availableSlots;
        const pct = Math.round((filled / s.totalSlots) * 100);
        const isOwner = s.owner?._id === currentUser?._id;
        const isMember = s.members?.some(m => m.user?._id === currentUser?._id);
        const renewDate = s.renewalDate ? new Date(s.renewalDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A';
        const createdDate = new Date(s.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

        document.getElementById('pageContent').innerHTML = `
    <div class="detail-hero">
      <div class="detail-hero-inner">
        <div class="detail-icon">${icon}</div>
        <div>
          <h1 class="detail-title">${s.serviceName}</h1>
          <div class="detail-sub-info">by ${s.owner?.name || 'Unknown'} • Listed ${createdDate}</div>
          <div class="detail-badges">
            <span class="badge badge-primary">${s.planType}</span>
            <span class="badge badge-accent">${s.category}</span>
            <span class="badge ${s.availableSlots > 0 ? 'badge-success' : 'badge-danger'}">${s.availableSlots > 0 ? 'Slots Available' : 'Full'}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="detail-body">
      <div class="detail-grid">
        <div>
          <div class="detail-card" style="margin-bottom:1rem">
            <h2 class="detail-card-title">About this Subscription</h2>
            <p style="color:var(--text-secondary);font-size:0.9rem;line-height:1.7;margin-bottom:1.5rem">${s.description || 'No description provided.'}</p>
            <div class="info-row"><span class="info-label">Service</span><span class="info-value">${s.serviceName}</span></div>
            <div class="info-row"><span class="info-label">Plan</span><span class="info-value">${s.planType}</span></div>
            <div class="info-row"><span class="info-label">Category</span><span class="info-value">${s.category}</span></div>
            <div class="info-row"><span class="info-label">Renewal Date</span><span class="info-value">${renewDate}</span></div>
            <div class="info-row"><span class="info-label">Status</span><span class="info-value">${s.isActive ? '✅ Active' : '❌ Inactive'}</span></div>
          </div>

          <div class="detail-card">
            <h2 class="detail-card-title">Slot Availability</h2>
            <div style="margin-bottom:1rem">
              <div style="display:flex;justify-content:space-between;font-size:0.85rem;color:var(--text-secondary);margin-bottom:8px">
                <span>${filled} of ${s.totalSlots} slots occupied</span><span>${s.availableSlots} available</span>
              </div>
              <div style="height:10px;background:#f0f0f0;border-radius:5px;overflow:hidden">
                <div style="width:${pct}%;height:100%;background:linear-gradient(90deg,var(--primary),var(--accent));border-radius:5px;transition:width 1s"></div>
              </div>
            </div>
            <h3 style="font-size:0.9rem;font-weight:700;margin-bottom:0.75rem;color:var(--text-secondary)">Current Members</h3>
            ${s.members.length ? s.members.map(m => `
              <div class="member-chip">
                <div class="member-chip-avatar">${m.user?.name ? m.user.name[0].toUpperCase() : '?'}</div>
                <div><div class="member-chip-name">${m.user?.name || 'Unknown'}</div><div style="font-size:0.75rem;color:var(--text-secondary)">Joined ${new Date(m.joinedAt).toLocaleDateString()}</div></div>
                <span class="badge badge-accent" style="margin-left:auto">${m.status}</span>
              </div>`).join('') : '<p style="color:var(--text-secondary);font-size:0.85rem">No members yet. Be the first!</p>'}
          </div>
        </div>

        <div>
          <div class="detail-card action-card">
            <div class="price-big">$${s.pricePerUser.toFixed(2)}<small>/user/mo</small></div>
            <div style="font-size:0.8rem;color:var(--text-secondary)">Total plan cost: $${(s.pricePerUser * s.totalSlots).toFixed(2)}/mo</div>
            <hr style="border:none;border-top:1px solid rgba(0,0,0,0.07)" />
            ${isOwner
                ? `<div class="badge badge-primary" style="text-align:center;width:100%;justify-content:center;padding:10px">👑 You own this listing</div>
                 <button class="btn btn-danger" style="width:100%" id="deleteBtn">Delete Listing</button>`
                : isMember
                    ? `<div class="badge badge-success" style="text-align:center;width:100%;justify-content:center;padding:10px">✅ You're a member</div>`
                    : s.availableSlots > 0
                        ? `<button class="btn btn-primary btn-lg" style="width:100%" id="joinBtn">Join Subscription →</button>`
                        : `<button class="btn" style="width:100%;background:#f3f4f6;cursor:not-allowed" disabled>No slots available</button>`
            }
            <a href="/pages/chat.html?id=${s._id}" class="btn btn-accent" style="width:100%;justify-content:center">💬 Open Chat Room</a>
            <div style="font-size:0.78rem;color:var(--text-secondary);text-align:center">Chat with the owner before joining</div>
          </div>

          <div class="detail-card" style="margin-top:1rem">
            <h2 class="detail-card-title">Owner</h2>
            <div style="display:flex;align-items:center;gap:12px">
              <div style="width:44px;height:44px;border-radius:50%;background:linear-gradient(135deg,var(--primary),var(--accent));display:grid;place-items:center;font-size:1.1rem;font-weight:700;color:#fff">${s.owner?.name ? s.owner.name[0].toUpperCase() : '?'}</div>
              <div>
                <div style="font-weight:700">${s.owner?.name || 'Unknown'}</div>
                <div style="font-size:0.8rem;color:var(--text-secondary)">${s.owner?.email || ''}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>`;

        document.getElementById('joinBtn')?.addEventListener('click', () => joinSub(subId));
        document.getElementById('deleteBtn')?.addEventListener('click', () => deleteSub(subId));
    } catch (err) {
        document.getElementById('pageContent').innerHTML = `<div style="padding:4rem;text-align:center"><h2>Failed to load</h2><p>${err.message}</p></div>`;
    }
}

async function joinSub(subId) {
    const btn = document.getElementById('joinBtn');
    btn.disabled = true; btn.textContent = 'Joining...';
    try {
        await api.post(`/api/subscriptions/join/${subId}`);
        toast('Successfully joined! 🎉', 'success');
        setTimeout(() => window.location.reload(), 1000);
    } catch (err) {
        toast(err.message, 'error');
        btn.disabled = false; btn.textContent = 'Join Subscription →';
    }
}

async function deleteSub(subId) {
    if (!confirm('Are you sure you want to delete this listing?')) return;
    try {
        await api.delete(`/api/subscriptions/${subId}`);
        toast('Listing deleted.', 'success');
        setTimeout(() => (window.location.href = '/pages/marketplace.html'), 800);
    } catch (err) {
        toast(err.message, 'error');
    }
}
