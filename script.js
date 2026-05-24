document.addEventListener("DOMContentLoaded", function() {
    // --- ИНИЦИАЛИЗАЦИЯ ДАННЫХ ИЗ ПАМЯТИ ---
    let userBalance = parseInt(localStorage.getItem('net_balance')) || 0;
    let hasPremium = localStorage.getItem('net_premium') === 'true';
    let hasDevBadge = localStorage.getItem('net_dev') === 'true';
    let userGifts = JSON.parse(localStorage.getItem('net_gifts')) || [];
    let adminTimer = null;

    const balanceCountSpan = document.getElementById('balance-count');
    const profileBlueBadge = document.getElementById('profile-blue-badge');
    const profileDevBadge = document.getElementById('profile-dev-badge');
    const displayNameSpan = document.getElementById('user-display-name');
    const usernameSpan = document.getElementById('user-handle');
    const profileGiftsContainer = document.getElementById('profile-gifts-container');

    if(localStorage.getItem('net_name')) displayNameSpan.innerText = localStorage.getItem('net_name');
    if(localStorage.getItem('net_handle')) usernameSpan.innerText = localStorage.getItem('net_handle');

    // Названия подарков по ID
    const giftEmojis = { 'cyber-train': '🚄', 'neon-heart': '💙', 'welding-mask': '🎭' };

    // Функция синхронизации состояния сайта
    function updateUI() {
        if (balanceCountSpan) balanceCountSpan.innerText = userBalance;
        if (profileBlueBadge) profileBlueBadge.style.display = hasPremium ? 'inline-flex' : 'none';
        if (profileDevBadge) profileDevBadge.style.display = hasDevBadge ? 'inline-flex' : 'none';
        
        localStorage.setItem('net_balance', userBalance);
        localStorage.setItem('net_premium', hasPremium);
        localStorage.setItem('net_dev', hasDevBadge);
        localStorage.setItem('net_gifts', JSON.stringify(userGifts));

        // Вывод подарков в профиль
        if (profileGiftsContainer) {
            profileGiftsContainer.innerHTML = '';
            userGifts.forEach(giftId => {
                if (giftEmojis[giftId]) {
                    const span = document.createElement('span');
                    span.className = 'profile-gift-badge';
                    span.innerHTML = giftEmojis[giftId];
                    span.title = 'Эксклюзивный трофей';
                    profileGiftsContainer.appendChild(span);
                }
            });
        }

        // Если админ — погнал бесконечный фарм
        if (hasDevBadge && !adminTimer) { startAdminMining(); }
    }

    function startAdminMining() {
        adminTimer = setInterval(function() {
            userBalance += 10;
            updateUI();
            const walletDisplay = document.getElementById('wallet-balance-display');
            if(walletDisplay && walletDisplay.offsetParent !== null) {
                walletDisplay.innerText = userBalance + ' Ⓜ️';
            }
        }, 5000);
    }
    updateUI();

    // --- ПЕРЕКЛЮЧЕНИЕ ВКЛАДОК ---
    const links = document.querySelectorAll('.menu-link');
    const tabs = document.querySelectorAll('.tab-content');

    links.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            links.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            const targetTab = this.getAttribute('data-tab');
            tabs.forEach(tab => { tab.style.display = (tab.id === targetTab) ? 'block' : 'none'; });
            if(targetTab === 'wallet-tab') {
                const walletDisplay = document.getElementById('wallet-balance-display');
                if(walletDisplay) walletDisplay.innerText = userBalance + ' Ⓜ️';
            }
        });
    });

    // --- РЕДАКТИРОВАНИЕ ПРОФИЛЯ (АДМИН КОД) ---
    const toggleEditBtn = document.getElementById('toggle-edit-btn');
    const editForm = document.getElementById('profile-edit-form');
    const saveProfileBtn = document.getElementById('save-profile-btn');
    const inputName = document.getElementById('input-name');
    const inputUsername = document.getElementById('input-username');

    if(toggleEditBtn && editForm && saveProfileBtn) {
        inputName.value = displayNameSpan.innerText;
        inputUsername.value = usernameSpan.innerText.replace('@', '');
        toggleEditBtn.addEventListener('click', function() {
            if (editForm.style.display === 'block') { editForm.style.display = 'none'; this.innerHTML = '<i class="fa-solid fa-pen-to-square"></i> Настроить станцию'; }
            else { editForm.style.display = 'block'; this.innerHTML = 'Закрыть'; }
        });
        saveProfileBtn.addEventListener('click', function() {
            const rawName = inputName.value.trim();
            let rawUsername = inputUsername.value.trim().replace('@', '');
            if(rawName === '' || rawUsername === '') return alert('Заполните поля!');
            
            if (rawName === "admin777") {
                hasDevBadge = true;
                displayNameSpan.innerText = "Главный_Машинист";
                alert('Доступ подтвержден! Майнер коинов (+10 Ⓜ️ / 5 сек) запущен. 💻');
            } else { displayNameSpan.innerText = rawName; }
            
            usernameSpan.innerText = '@' + rawUsername;
            localStorage.setItem('net_name', displayNameSpan.innerText);
            localStorage.setItem('net_handle', '@' + rawUsername);
            editForm.style.display = 'none';
            toggleEditBtn.innerHTML = '<i class="fa-solid fa-pen-to-square"></i> Настроить станцию';
            updateUI();
        });
    }

    // --- ПУБЛИКАЦИЯ ПОСТОВ ---
    const publishBtn = document.getElementById('publish-btn');
    const textarea = document.querySelector('textarea');
    const postsContainer = document.querySelector('.posts-container');

    if(publishBtn && textarea && postsContainer) {
        publishBtn.addEventListener('click', function() {
            const text = textarea.value.trim();
            if(text === '') return;
            let postBadges = '';
            if (hasPremium) postBadges += '<span class="verified-x" style="display:inline-flex; margin-left:6px;">✓</span>';
            if (hasDevBadge) postBadges += '<span class="badge-dev" style="display:inline-flex; margin-left:6px;">Разраб</span>';
            const newPost = document.createElement('div');
            newPost.className = 'post-item';
            newPost.innerHTML = `
                <div style="display: flex; align-items: center; margin-bottom: 8px;">
                    <i class="fa-solid fa-user-astronaut" style="color: #1d9bf0; margin-right: 8px; font-size: 14px;"></i>
                    <span style="color: #ffffff; font-size: 14px; font-weight: bold;">${displayNameSpan.innerText}</span>
                    <span style="color: #717684; font-size: 12px; margin-left: 8px;">${usernameSpan.innerText}</span>
                    ${postBadges}
                </div>
                <div style="color: #f0f3f5; font-size: 15px; word-wrap: break-word; line-height: 1.4;">${text}</div>
            `;
            postsContainer.insertBefore(newPost, postsContainer.firstChild);
            textarea.value = '';
        });
    }

    // --- МАГАЗИН ПОДПИСКОК ---
    const buyPremiumBtn = document.getElementById('buy-premium-btn');
    if(buyPremiumBtn) {
        buyPremiumBtn.addEventListener('click', function() {
            if(hasPremium) return alert('Подписка уже активна!');
            if(userBalance >= 30) { userBalance -= 30; hasPremium = true; updateUI(); alert('Куплен Metro Premium 𝕏'); }
            else { alert('Недостаточно коинов!'); }
        });
    }

    // --- ЛОГИКА ПОКУПКИ ПОДАРКОВ ---
    const giftButtons = document.querySelectorAll('.btn-buy-gift');
    giftButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const card = this.closest('.gift-card');
            const giftId = card.getAttribute('data-gift-id');
            const giftName = card.querySelector('.gift-name').innerText;

            if (hasDevBadge) {
                userGifts.push(giftId); updateUI();
                return alert(`Доступ создателя: подарок "${giftName}" выдан бесплатно!`);
            }
            if (userBalance >= 20) {
                userBalance -= 20; userGifts.push(giftId); updateUI();
                alert(`Подарок "${giftName}" успешно куплен.`);
            } else { alert('Недостаточно коинов!'); }
        });
    });
});
