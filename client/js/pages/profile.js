/* ─── Profile Page JS ────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', async () => {
    if (!Auth.requireAuth()) return;

    const currentUser = Auth.getUser();
    if (currentUser) {
        document.getElementById('navAvatar').textContent = currentUser.name[0].toUpperCase();
        document.getElementById('profileAvatar').textContent = currentUser.name[0].toUpperCase();
        document.getElementById('profileName').textContent = currentUser.name;
        document.getElementById('profileEmail').textContent = currentUser.email;
        document.getElementById('editName').value = currentUser.name;
    }

    document.getElementById('logoutBtn').addEventListener('click', () => Auth.logout());

    try {
        const d = await api.get('/api/users/profile');
        const u = d.user;
        document.getElementById('statOwnedP').textContent = u.createdSubscriptions?.length || 0;
        document.getElementById('statJoinedP').textContent = u.joinedSubscriptions?.length || 0;
        document.getElementById('statMemberSinceP').textContent = new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        document.getElementById('editBio').value = u.bio || '';
    } catch (e) {
        toast('Could not load full profile data', 'warning');
    }

    document.getElementById('profileForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('saveBtn');
        btn.disabled = true; btn.textContent = 'Saving...';
        try {
            const data = await api.put('/api/users/profile', {
                name: document.getElementById('editName').value.trim(),
                bio: document.getElementById('editBio').value.trim(),
            });
            // Update stored user
            const stored = Auth.getUser();
            Auth.save(Auth.getToken(), { ...stored, name: data.user.name });
            document.getElementById('profileName').textContent = data.user.name;
            document.getElementById('profileAvatar').textContent = data.user.name[0].toUpperCase();
            document.getElementById('navAvatar').textContent = data.user.name[0].toUpperCase();
            toast('Profile updated! ✅', 'success');
        } catch (err) {
            toast(err.message, 'error');
        } finally {
            btn.disabled = false; btn.textContent = 'Save Changes';
        }
    });
});
