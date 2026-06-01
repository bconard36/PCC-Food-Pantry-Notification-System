document.addEventListener('DOMContentLoaded', () => {
    // We select all open-preferences-btn elements in case of multiple menus
    const openBtns = document.querySelectorAll('#open-preferences-btn, .open-preferences-btn');
    const modal = document.getElementById('preferencesModalOverlay');
    const closeBtn = document.getElementById('close-preferences-modal');
    const userMenu = document.getElementById('user-menu');

    const profileForm = document.getElementById('preferences-profile-form');
    const listsForm = document.getElementById('preferences-lists-form');
    const deleteBtn = document.getElementById('delete-account-btn');

    const prefError = document.getElementById('pref-error-message');
    const prefSuccess = document.getElementById('pref-success-message');
    const subsSuccess = document.getElementById('subs-success-message');

    const deleteAccountModal = document.getElementById('deleteAccountModalOverlay');
    const closeDeleteModal = document.getElementById('close-delete-modal');
    const cancelDeleteBtn = document.getElementById('cancel-delete-btn');
    const confirmDeleteBtn = document.getElementById('confirm-delete-account-btn');
    const deleteError = document.getElementById('delete-error-message');
    const deletePasswordInput = document.getElementById('delete-confirm-password');

    if (!modal) return;

    const openModalLogic = async (e) => {
        if(e) e.preventDefault();
        
        if (userMenu) userMenu.setAttribute('hidden', 'true');
        
        modal.style.display = 'flex';
        prefError.textContent = '';
        prefSuccess.textContent = '';
        subsSuccess.textContent = '';

        try {
            const res = await fetch('/api/user/profile');
            if (res.ok) {
                const data = await res.json();
                document.getElementById('pref-username').value = data.username || '';
                document.getElementById('pref-email').value = data.email || '';
                document.getElementById('pref-phone').value = data.phone || '';
                document.getElementById('pref-sms-optin').checked = data.smsOptIn || false;
                
                if (data.preferences && Array.isArray(data.preferences)) {
                    document.querySelectorAll('input[name="subs"]').forEach(cb => {
                        cb.checked = data.preferences.includes(cb.value);
                    });
                }
            }
        } catch (err) {
            console.error("Could not fetch user data", err);
        }
    };

    openBtns.forEach(btn => btn.addEventListener('click', openModalLogic));

    if (closeBtn) closeBtn.addEventListener('click', () => modal.style.display = 'none');
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.style.display = 'none';
    });

    if (profileForm) profileForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        prefError.textContent = '';
        prefSuccess.textContent = '';

        const password = document.getElementById('pref-password').value;
        const confirmPassword = document.getElementById('pref-confirm-password').value;

        if (password || confirmPassword) {
            if (password !== confirmPassword) {
                prefError.textContent = 'Passwords do not match.';
                return;
            }
        }

        const payload = {
            username: document.getElementById('pref-username').value,
            email: document.getElementById('pref-email').value,
            phone: document.getElementById('pref-phone').value,
            smsOptIn: document.getElementById('pref-sms-optin').checked,
            password: password
        };

        try {
            const res = await fetch('/api/user/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();

            if (!res.ok) {
                prefError.textContent = data.error || 'Update failed.';
            } else {
                prefSuccess.textContent = 'Profile updated successfully!';
                document.getElementById('pref-password').value = ''; 
                document.getElementById('pref-confirm-password').value = ''; 
            }
        } catch (err) {
            prefError.textContent = 'Server error occurred.';
        }
    });

    if (listsForm) listsForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        subsSuccess.textContent = '';
        
        const checkboxes = document.querySelectorAll('input[name="subs"]:checked');
        const subscriptions = Array.from(checkboxes).map(cb => cb.value);

        try {
            const res = await fetch('/api/user/subscriptions', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ subscriptions })
            });
            if (res.ok) {
                subsSuccess.textContent = 'Subscriptions saved!';
            } else {
                subsSuccess.style.color = 'red';
                subsSuccess.textContent = 'Failed to save subscriptions.';
            }
        } catch (err) {
            console.error("Failed to update subscriptions");
        }
    });

    if (deleteBtn) deleteBtn.addEventListener('click', () => {
        modal.style.display = 'none'; 
        deleteAccountModal.style.display = 'flex'; 
        deleteError.textContent = '';
        deletePasswordInput.value = '';
    });

    const hideDeleteModal = () => {
        deleteAccountModal.style.display = 'none';
    };

    if (closeDeleteModal) closeDeleteModal.addEventListener('click', hideDeleteModal);
    if (cancelDeleteBtn) cancelDeleteBtn.addEventListener('click', hideDeleteModal);
    if (deleteAccountModal) deleteAccountModal.addEventListener('click', (e) => {
        if (e.target === deleteAccountModal) hideDeleteModal();
    });

    if (confirmDeleteBtn) confirmDeleteBtn.addEventListener('click', async () => {
        const password = deletePasswordInput.value;
        
        if (!password) {
            deleteError.textContent = 'Please enter your password.';
            return;
        }

        try {
            const res = await fetch('/api/user/account', { 
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password })
            });
            const data = await res.json();
            
            if (res.ok) {
                alert("Account successfully deleted.");
                window.location.href = "/";
            } else {
                deleteError.textContent = data.error || "Could not delete account.";
            }
        } catch (err) {
            deleteError.textContent = "Server error occurred during deletion.";
        }
    });
});