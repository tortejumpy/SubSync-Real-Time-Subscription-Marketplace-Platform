/* ─── Marketplace Page JS ────────────────────────────────── */
const CAT_ICONS = {
    Streaming: '🎬', Music: '🎵', Software: '💻',
    Gaming: '🎮', Education: '📚', Cloud: '☁️', News: '📰', Other: '📦',
};

let allSubs = [];

document.addEventListener('DOMContentLoaded', async () => {
    if (!Auth.requireAuth()) return;
    Auth.hydrateNavbar();
    SocketManager.connect();
    setMinRenewalDate();
    await loadSubscriptions();
    bindFilters();
    bindCreate();
    document.getElementById('logoutBtn')?.addEventListener('click', () => Auth.logout());
});

function setMinRenewalDate() {
    const inp = document.getElementById('f-renewal');
    if (inp) inp.min = new Date().toISOString().split('T')[0];
}

async function loadSubscriptions(params = '') {
    const grid = document.getElementById('cardsGrid');
    const count = document.getElementById('cardsCount');
    grid.innerHTML = '<div style="grid-column:1/-1;padding:3rem;text-align:center"><div class="spinner" style="margin:0 auto"></div></div>';
    try {
        const data = await api.get('/api/subscriptions' + params);
        allSubs = data.subscriptions || [];
        count.textContent = `${allSubs.length} listing${allSubs.length !== 1 ? 's' : ''} found`;
        renderCards(allSubs);
    } catch (e) {
        grid.innerHTML = '<div class="empty-state"><div class="empty-icon">😕</div><h3>Failed to load</h3><p>' + e.message + '</p></div>';
    }
}

function renderCards(subs) {
    const grid = document.getElementById('cardsGrid');
    if (!subs.length) {
        grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">📭</div><h3>No subscriptions found</h3><p>Be the first to create a listing!</p><a href="#" class="btn btn-primary" onclick="document.getElementById(\'createModal\').style.display=\'flex\'">+ Create Listing</a></div>';
        return;
    }
    grid.innerHTML = subs.map(s => cardHTML(s)).join('');
    grid.querySelectorAll('.sub-card').forEach(card => {
        card.addEventListener('click', () => {
            window.location.href = `/pages/subscription-detail.html?id=${card.dataset.id}`;
        });
    });
}

function cardHTML(s) {
    const icon = CAT_ICONS[s.category] || '📦';
    const catClass = 'cat-' + (s.category || 'other').toLowerCase();
    const filled = s.totalSlots - s.availableSlots;
    const pct = Math.round((filled / s.totalSlots) * 100);
    const ownerName = s.owner?.name || 'Unknown';
    const daysLeft = s.renewalDate ? Math.ceil((new Date(s.renewalDate) - Date.now()) / 86400000) : null;
    return `
  <div class="sub-card" data-id="${s._id}">
    <div class="sub-card-header">
      <div style="display:flex;align-items:flex-start;gap:12px;flex:1">
        <div class="sub-card-icon ${catClass}">${icon}</div>
        <div>
          <div class="sub-card-title">${s.serviceName}</div>
          <div class="sub-card-plan">${s.planType} Plan</div>
        </div>
      </div>
      <span class="badge ${s.availableSlots > 0 ? 'badge-accent' : 'badge-danger'}">${s.availableSlots > 0 ? 'Open' : 'Full'}</span>
    </div>
    <div class="sub-card-body">
      <p class="sub-card-desc">${s.description || 'Join this shared subscription and save money!'}</p>
      <div class="slots-bar">
        <div class="slots-label"><span>${filled}/${s.totalSlots} slots filled</span><span>${s.availableSlots} left</span></div>
        <div class="slots-track"><div class="slots-fill" style="width:${pct}%"></div></div>
      </div>
      <div class="sub-card-meta">
        <div class="meta-item">👤 ${ownerName}</div>
        <div class="meta-item">🏷️ ${s.category || 'Other'}</div>
        ${daysLeft !== null ? `<div class="meta-item">📅 Renews in ${daysLeft}d</div>` : ''}
      </div>
    </div>
    <div class="sub-card-footer">
      <div class="sub-card-price">$${s.pricePerUser.toFixed(2)}<span>/user/mo</span></div>
      <button class="btn btn-primary btn-sm" onclick="event.stopPropagation();window.location='/pages/subscription-detail.html?id=${s._id}'">View →</button>
    </div>
  </div>`;
}

function bindFilters() {
    let debounce;
    const go = () => {
        clearTimeout(debounce);
        debounce = setTimeout(applyFilters, 300);
    };
    document.getElementById('searchInput').addEventListener('input', go);
    document.getElementById('categoryFilter').addEventListener('change', applyFilters);
    document.getElementById('planFilter').addEventListener('change', applyFilters);
}

function applyFilters() {
    const search = document.getElementById('searchInput').value.trim();
    const category = document.getElementById('categoryFilter').value;
    const planType = document.getElementById('planFilter').value;
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category) params.set('category', category);
    if (planType) params.set('planType', planType);
    const qs = params.toString() ? '?' + params.toString() : '';
    loadSubscriptions(qs);
}

function bindCreate() {
    document.getElementById('createBtn').addEventListener('click', () => {
        document.getElementById('createModal').style.display = 'flex';
    });
    document.getElementById('closeModal').addEventListener('click', () => {
        document.getElementById('createModal').style.display = 'none';
    });
    document.getElementById('createModal').addEventListener('click', (e) => {
        if (e.target === e.currentTarget) e.currentTarget.style.display = 'none';
    });

    document.getElementById('createForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('createSubBtn');
        btn.disabled = true; btn.textContent = 'Creating...';
        try {
            await api.post('/api/subscriptions', {
                serviceName: document.getElementById('f-serviceName').value,
                category: document.getElementById('f-category').value,
                planType: document.getElementById('f-planType').value,
                pricePerUser: parseFloat(document.getElementById('f-price').value),
                totalSlots: parseInt(document.getElementById('f-slots').value),
                renewalDate: document.getElementById('f-renewal').value,
                description: document.getElementById('f-desc').value,
            });
            toast('Listing created! 🎉', 'success');
            document.getElementById('createModal').style.display = 'none';
            document.getElementById('createForm').reset();
            await loadSubscriptions();
        } catch (err) {
            toast(err.message, 'error');
        } finally {
            btn.disabled = false; btn.textContent = 'Create Listing';
        }
    });
}
