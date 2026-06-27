let currentModalType = '';
let currentEditId = null;
let currentUser = null;

const PARTICLE_EMOJIS = ['⭐', '✨', '🌸', '💫', '🎀', '🎈', '🍀', '🌺', '🌈', '💖'];

class SoundManager {
    constructor() {
        this.audioContext = null;
        this.enabled = true;
        this.init();
    }

    init() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.warn('Web Audio API not supported');
        }
    }

    playTone(frequency, duration, type = 'sine', volume = 0.1) {
        if (!this.enabled || !this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
        
        gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    playClick() {
        this.playTone(800, 0.05, 'sine', 0.05);
    }

    playSuccess() {
        this.playTone(523, 0.1, 'sine', 0.1);
        setTimeout(() => this.playTone(659, 0.1, 'sine', 0.1), 100);
        setTimeout(() => this.playTone(784, 0.15, 'sine', 0.1), 200);
    }

    playError() {
        this.playTone(200, 0.15, 'sawtooth', 0.1);
        setTimeout(() => this.playTone(150, 0.2, 'sawtooth', 0.1), 150);
    }

    playAdd() {
        this.playTone(600, 0.08, 'triangle', 0.08);
        setTimeout(() => this.playTone(800, 0.1, 'triangle', 0.08), 80);
    }

    playRemove() {
        this.playTone(400, 0.1, 'square', 0.05);
    }

    playGameStart() {
        this.playTone(392, 0.1, 'sine', 0.1);
        setTimeout(() => this.playTone(494, 0.1, 'sine', 0.1), 100);
        setTimeout(() => this.playTone(587, 0.15, 'sine', 0.1), 200);
        setTimeout(() => this.playTone(659, 0.2, 'sine', 0.15), 300);
    }

    playGameOver() {
        this.playTone(659, 0.15, 'triangle', 0.1);
        setTimeout(() => this.playTone(587, 0.15, 'triangle', 0.1), 150);
        setTimeout(() => this.playTone(494, 0.15, 'triangle', 0.1), 300);
        setTimeout(() => this.playTone(392, 0.25, 'triangle', 0.15), 450);
    }

    playScore() {
        this.playTone(1000, 0.05, 'sine', 0.08);
        setTimeout(() => this.playTone(1200, 0.08, 'sine', 0.08), 50);
    }

    playMatch() {
        this.playTone(880, 0.1, 'sine', 0.1);
        setTimeout(() => this.playTone(1100, 0.15, 'sine', 0.1), 100);
        setTimeout(() => this.playTone(1320, 0.2, 'sine', 0.15), 200);
    }

    playUnlock() {
        this.playTone(440, 0.1, 'sine', 0.1);
        setTimeout(() => this.playTone(554, 0.1, 'sine', 0.1), 100);
        setTimeout(() => this.playTone(659, 0.1, 'sine', 0.1), 200);
        setTimeout(() => this.playTone(880, 0.2, 'sine', 0.2), 300);
    }

    playWhack() {
        this.playTone(200, 0.05, 'square', 0.1);
        setTimeout(() => this.playTone(150, 0.05, 'square', 0.05), 50);
    }

    playFishCatch() {
        this.playTone(400, 0.1, 'sine', 0.08);
        setTimeout(() => this.playTone(600, 0.1, 'sine', 0.08), 100);
        setTimeout(() => this.playTone(800, 0.15, 'sine', 0.1), 200);
    }

    playDrop() {
        this.playTone(300, 0.03, 'sine', 0.05);
    }

    playClear() {
        this.playTone(523, 0.08, 'square', 0.1);
        setTimeout(() => this.playTone(659, 0.08, 'square', 0.1), 80);
        setTimeout(() => this.playTone(784, 0.08, 'square', 0.1), 160);
        setTimeout(() => this.playTone(1047, 0.2, 'square', 0.15), 240);
    }

    setEnabled(enabled) {
        this.enabled = enabled;
    }
}

const soundManager = new SoundManager();

function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = 'toast toast-' + type;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    toast.style.animation = 'toastIn 0.3s ease-out';
    
    setTimeout(() => {
        toast.style.animation = 'toastOut 0.3s ease-in forwards';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 2000);
}

const GAME_ACHIEVEMENTS = [
    { id: 'fishing_10', name: '钓鱼新手', description: '钓到10条鱼', icon: '🎣', condition: { game: 'fishing', value: 10 } },
    { id: 'fishing_50', name: '钓鱼达人', description: '钓到50条鱼', icon: '🏆', condition: { game: 'fishing', value: 50 } },
    { id: 'mole_20', name: '打鼠能手', description: '打地鼠得分20+', icon: '🔨', condition: { game: 'mole', value: 20 } },
    { id: 'mole_50', name: '打鼠大师', description: '打地鼠得分50+', icon: '🌟', condition: { game: 'mole', value: 50 } },
    { id: 'tetris_1000', name: '方块新手', description: '俄罗斯方块得分1000+', icon: '🧊', condition: { game: 'tetris', value: 1000 } },
    { id: 'tetris_5000', name: '方块大师', description: '俄罗斯方块得分5000+', icon: '💎', condition: { game: 'tetris', value: 5000 } },
    { id: 'memory_complete', name: '记忆大师', description: '完成记忆翻牌游戏', icon: '🧠', condition: { game: 'memory', value: 1 } },
    { id: 'store_100', name: '小店长', description: '便利店得分100+', icon: '🏪', condition: { game: 'store', value: 100 } },
    { id: 'store_500', name: '商业天才', description: '便利店得分500+', icon: '💰', condition: { game: 'store', value: 500 } },
    { id: 'daily_checkin', name: '每日打卡', description: '连续打卡7天', icon: '📅', condition: { game: 'checkin', value: 7 } }
];

function checkAchievement(game, value) {
    const unlocked = getStoredData('unlockedAchievements') || [];
    
    GAME_ACHIEVEMENTS.forEach(achievement => {
        if (achievement.condition.game === game && 
            value >= achievement.condition.value && 
            !unlocked.includes(achievement.id)) {
            
            unlocked.push(achievement.id);
            saveData('unlockedAchievements', unlocked);
            
            showAchievementNotification(achievement);
            soundManager.playUnlock();
        }
    });
}

function showAchievementNotification(achievement) {
    const notification = document.createElement('div');
    notification.className = 'achievement-notification';
    notification.innerHTML = `
        <div class="achievement-icon">${achievement.icon}</div>
        <div class="achievement-content">
            <div class="achievement-title">🏅 解锁成就！</div>
            <div class="achievement-name">${achievement.name}</div>
            <div class="achievement-desc">${achievement.description}</div>
        </div>
    `;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'achievementOut 0.5s ease-out forwards';
        setTimeout(() => {
            notification.remove();
        }, 500);
    }, 3000);
}

function createParticles() {
    const container = document.getElementById('particles-container');
    if (!container) return;
    
    container.innerHTML = '';
    
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.textContent = PARTICLE_EMOJIS[Math.floor(Math.random() * PARTICLE_EMOJIS.length)];
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 8 + 's';
        particle.style.fontSize = (16 + Math.random() * 20) + 'px';
        container.appendChild(particle);
    }
    
    for (let i = 0; i < 15; i++) {
        const sparkle = document.createElement('div');
        sparkle.className = 'sparkle';
        sparkle.style.left = Math.random() * 100 + '%';
        sparkle.style.top = Math.random() * 100 + '%';
        sparkle.style.animationDelay = Math.random() * 2 + 's';
        sparkle.style.width = (4 + Math.random() * 8) + 'px';
        sparkle.style.height = sparkle.style.width;
        container.appendChild(sparkle);
    }
}

const LUCKY_COLORS = [
    { name: '红色', color: '#FF6B6B' },
    { name: '橙色', color: '#FFA500' },
    { name: '黄色', color: '#FFD700' },
    { name: '绿色', color: '#4CAF50' },
    { name: '蓝色', color: '#2196F3' },
    { name: '紫色', color: '#9C27B0' },
    { name: '粉色', color: '#FF69B4' },
    { name: '白色', color: '#FFFFFF' }
];

const LUCKY_WORDS = [
    '幸运', '平安', '快乐', '成功', '健康', '财富', '爱情', '智慧',
    '勇气', '幸福', '好运', '吉祥', '如意', '顺利', '喜悦', '美好'
];

const WEATHER_CONDITIONS = [
    { icon: '☀️', desc: '晴天', temp: '28°', location: '福州市', humidity: '65%', clothing: '轻薄短袖', uv: '强' },
    { icon: '🌤️', desc: '多云', temp: '26°', location: '福州市', humidity: '70%', clothing: '薄长袖', uv: '中' },
    { icon: '🌧️', desc: '小雨', temp: '24°', location: '福州市', humidity: '85%', clothing: '薄外套', uv: '弱' },
    { icon: '⛅', desc: '阴天', temp: '23°', location: '福州市', humidity: '80%', clothing: '长袖', uv: '弱' },
    { icon: '🌥️', desc: '晴转多云', temp: '27°', location: '福州市', humidity: '68%', clothing: '短袖', uv: '强' },
    { icon: '🌩️', desc: '雷阵雨', temp: '29°', location: '福州市', humidity: '90%', clothing: '短袖+雨具', uv: '弱' },
    { icon: '☁️', desc: '阴转多云', temp: '25°', location: '福州市', humidity: '75%', clothing: '薄长袖', uv: '弱' },
    { icon: '🌙', desc: '夜间晴', temp: '22°', location: '福州市', humidity: '60%', clothing: '长袖', uv: '无' }
];

function generateLuckyData() {
    const today = new Date();
    const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
    
    const luckyColor = LUCKY_COLORS[seed % LUCKY_COLORS.length];
    const luckyWord = LUCKY_WORDS[seed % LUCKY_WORDS.length];
    const luckyNumber = Math.floor(Math.random() * 90) + 1;
    
    const luckyNumbers = [];
    for (let i = 0; i < 6; i++) {
        luckyNumbers.push(String(Math.floor(Math.random() * 33) + 1).padStart(2, '0'));
    }
    luckyNumbers.push(String(Math.floor(Math.random() * 16) + 1).padStart(2, '0'));
    
    const luckyLevel = ['⭐', '⭐⭐', '⭐⭐⭐', '⭐⭐⭐⭐', '⭐⭐⭐⭐⭐'][seed % 5];
    
    return {
        color: luckyColor,
        word: luckyWord,
        number: luckyNumber,
        numbers: luckyNumbers,
        level: luckyLevel,
        date: `${today.getMonth() + 1}月${today.getDate()}日`
    };
}

function renderWeatherCard() {
    const card = document.getElementById('weather-card');
    if (!card) return;
    
    const weather = WEATHER_CONDITIONS[new Date().getDay() % WEATHER_CONDITIONS.length];
    
    card.innerHTML = `
        <div class="weather-icon">${weather.icon}</div>
        <div class="weather-info">
            <div class="weather-temp">${weather.temp}</div>
            <div class="weather-desc">${weather.desc}</div>
            <div class="weather-location">📍 ${weather.location}</div>
        </div>
        <div class="weather-details">
            <div class="weather-detail-item">
                <span class="weather-detail-icon">💧</span>
                <span class="weather-detail-value">${weather.humidity}</span>
            </div>
            <div class="weather-detail-item">
                <span class="weather-detail-icon">👕</span>
                <span class="weather-detail-value">${weather.clothing}</span>
            </div>
            <div class="weather-detail-item">
                <span class="weather-detail-icon">☀️</span>
                <span class="weather-detail-value">${weather.uv}</span>
            </div>
        </div>
    `;
}

function renderLuckyCard() {
    const card = document.getElementById('lucky-card');
    if (!card) return;
    
    const luckyData = generateLuckyData();
    
    card.innerHTML = `
        <div class="lucky-header">
            <span class="lucky-icon">🍀</span>
            <span class="lucky-title">今日运势 · ${luckyData.date}</span>
        </div>
        <div class="lucky-content">
            <div class="lucky-item">
                <div class="lucky-item-label">幸运色</div>
                <div class="lucky-item-value lucky-color">
                    <div class="lucky-color-dot" style="background: ${luckyData.color.color};"></div>
                    <span>${luckyData.color.name}</span>
                </div>
            </div>
            <div class="lucky-item">
                <div class="lucky-item-label">幸运词</div>
                <div class="lucky-item-value">${luckyData.word}</div>
            </div>
            <div class="lucky-item">
                <div class="lucky-item-label">幸运指数</div>
                <div class="lucky-item-value">${luckyData.level}</div>
            </div>
            <div class="lucky-item">
                <div class="lucky-item-label">幸运数字</div>
                <div class="lucky-item-value">${luckyData.number}</div>
            </div>
        </div>
        <div style="margin-top: 12px; text-align: center;">
            <div style="font-size: 12px; color: var(--color-text-light); margin-bottom: 4px;">🎰 今日号码</div>
            <div class="lucky-item-value lucky-numbers">${luckyData.numbers.join(' ')}</div>
        </div>
    `;
}

function initUsers() {
    const users = getStoredData('users');
    if (!users || users.length === 0) {
        const defaultUsers = [
            {
                id: Date.now(),
                phone: '18173478312',
                password: '123456',
                nickname: '测试用户',
                createdAt: new Date().toISOString()
            }
        ];
        saveData('users', defaultUsers);
        console.log('初始化默认用户数据');
    }
}

function getUsers() {
    return getStoredData('users') || [];
}

function showLogin() {
    document.getElementById('login-container').style.display = 'flex';
    document.getElementById('app-container').classList.remove('show');
}

function hideLogin() {
    document.getElementById('login-container').style.display = 'none';
    document.getElementById('app-container').classList.add('show');
}

function handleLogin() {
    const phone = document.getElementById('login-phone').value.trim();
    const password = document.getElementById('login-password').value.trim();
    
    if (!phone) {
        alert('请输入手机号');
        return;
    }
    if (!password) {
        alert('请输入密码');
        return;
    }
    
    const users = getUsers();
    const user = users.find(u => u.phone === phone && u.password === password);
    
    if (user) {
        currentUser = user;
        localStorage.setItem('currentUserId', user.id.toString());
        hideLogin();
        alert('登录成功！');
    } else {
        alert('手机号或密码错误');
    }
}

function showRegisterForm() {
    document.getElementById('register-modal').classList.add('show');
}

function closeRegisterModal() {
    document.getElementById('register-modal').classList.remove('show');
    document.getElementById('register-nickname').value = '';
    document.getElementById('register-phone').value = '';
    document.getElementById('register-password').value = '';
    document.getElementById('register-confirm-password').value = '';
}

function handleRegister() {
    const nickname = document.getElementById('register-nickname').value.trim();
    const phone = document.getElementById('register-phone').value.trim();
    const password = document.getElementById('register-password').value.trim();
    const confirmPassword = document.getElementById('register-confirm-password').value.trim();
    
    if (!nickname) {
        alert('请输入昵称');
        return;
    }
    if (!phone) {
        alert('请输入手机号');
        return;
    }
    if (!/^1[3-9]\d{9}$/.test(phone)) {
        alert('请输入正确的手机号格式');
        return;
    }
    if (!password) {
        alert('请输入密码');
        return;
    }
    if (password.length < 6) {
        alert('密码长度不能少于6位');
        return;
    }
    if (password !== confirmPassword) {
        alert('两次输入的密码不一致');
        return;
    }
    
    const users = getUsers();
    const existingUser = users.find(u => u.phone === phone);
    
    if (existingUser) {
        alert('该手机号已被注册');
        return;
    }
    
    const newUser = {
        id: Date.now(),
        phone,
        password,
        nickname,
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    saveData('users', users);
    
    closeRegisterModal();
    alert('注册成功！请登录');
    
    document.getElementById('login-phone').value = phone;
    document.getElementById('login-password').value = password;
}

function checkLoginStatus() {
    const userId = localStorage.getItem('currentUserId');
    if (userId) {
        const users = getUsers();
        const user = users.find(u => u.id.toString() === userId);
        if (user) {
            currentUser = user;
            hideLogin();
            return true;
        }
    }
    return false;
}

function handleExit() {
    if (confirm('确定要退出应用吗？数据会保存在浏览器中')) {
        alert('已退出应用');
    }
}

function showSettingsModal() {
    const content = `
        <div style="padding: 20px;">
            <h3 style="text-align: center; margin-bottom: 24px; font-family: 'Pixelify Sans', sans-serif; font-size: 24px;">⚙️ 设置</h3>
            
            <div style="display: flex; flex-direction: column; gap: 12px;">
                <button class="confirm-btn" onclick="exportData()" style="margin-bottom: 8px;">
                    📤 导出数据
                </button>
                <button class="confirm-btn" onclick="importData()" style="margin-bottom: 8px;">
                    📥 导入数据
                </button>
                <button class="confirm-btn" onclick="clearAllData()" style="background: #ff6b6b; margin-bottom: 16px;">
                    🗑️ 清空所有数据
                </button>
            </div>
            
            <div style="background: var(--color-bg-primary); padding: 16px; border-radius: 12px; border: 2px solid var(--color-border-pixel);">
                <div style="font-size: 13px; color: var(--color-text-light); line-height: 1.6;">
                    <div style="font-weight: 600; color: var(--color-text-main); margin-bottom: 8px;">💡 数据存储说明</div>
                    <p>您的数据保存在浏览器的本地存储中，关闭浏览器后数据不会丢失。</p>
                    <p>建议定期导出数据进行备份，以防浏览器数据被清除。</p>
                    <p style="font-size: 11px; margin-top: 8px; opacity: 0.8;">清除浏览器缓存或使用无痕模式可能导致数据丢失</p>
                </div>
            </div>
        </div>
    `;
    
    const modal = document.createElement('div');
    modal.id = 'settings-modal';
    modal.className = 'modal pixel-collection-modal';
    modal.innerHTML = `
        <div class="modal-header">
            <button class="close-btn" onclick="closeSettingsModal()">&times;</button>
            <h3 id="settings-modal-title">设置</h3>
        </div>
        <div id="settings-modal-body" class="modal-body">${content}</div>
        <div class="modal-footer">
            <button class="confirm-btn" onclick="closeSettingsModal()">关闭</button>
        </div>
    `;
    
    document.body.appendChild(modal);
    document.getElementById('modal-overlay').style.display = 'block';
    modal.style.display = 'block';
}

function closeSettingsModal() {
    document.getElementById('modal-overlay').style.display = 'none';
    const modal = document.getElementById('settings-modal');
    if (modal) {
        modal.remove();
    }
}

function clearAllData() {
    if (!confirm('确定要清空所有数据吗？此操作不可撤销！')) {
        return;
    }
    
    const keys = ['countdowns', 'subscriptions', 'plans', 'lifeRecords', 'dailyPosts', 'assets', 'unlockedPixels'];
    keys.forEach(key => {
        localStorage.removeItem(key);
    });
    
    initDefaultData();
    loadData();
    closeSettingsModal();
    alert('所有数据已清空');
}

document.addEventListener('DOMContentLoaded', function() {
    initUsers();
    
    createParticles();
    renderWeatherCard();
    renderLuckyCard();
    
    const isLoggedIn = checkLoginStatus();
    
    initDefaultData();
    initNavigation();
    
    if (isLoggedIn) {
        loadData();
    }
});

function initNavigation() {
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', function() {
            const sectionId = this.getAttribute('data-section');
            showSection(sectionId);
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');
}

function loadData() {
    loadHome();
    loadCountdowns();
    loadAssets();
    loadLifeRecords();
    loadDailyPosts();
    loadSubscriptions();
    loadPlans();
}

function getStoredData(key) {
    try {
        let data = localStorage.getItem(key);
        
        if (!data) {
            data = sessionStorage.getItem(key);
        }
        
        if (data) {
            try {
                const parsed = JSON.parse(data);
                console.log(`读取数据成功: ${key}, 长度: ${Array.isArray(parsed) ? parsed.length : '对象'}`);
                return parsed;
            } catch (e) {
                console.error('JSON解析失败:', key, e);
            }
        }
    } catch (e) {
        console.error('读取数据失败:', key, e);
    }
    console.log(`数据不存在或为空: ${key}`);
    return [];
}

function saveData(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        sessionStorage.setItem(key, JSON.stringify(data));
        console.log(`保存数据成功: ${key}, 长度: ${Array.isArray(data) ? data.length : '对象'}`);
    } catch (e) {
        console.error('保存数据失败:', key, e);
        try {
            sessionStorage.setItem(key, JSON.stringify(data));
            console.log('已降级到sessionStorage存储');
        } catch (e2) {
            console.error('sessionStorage也保存失败:', e2);
            alert('数据保存失败，浏览器存储可能被禁用');
        }
    }
}

function initDefaultData() {
    const defaultKeys = ['countdowns', 'subscriptions', 'plans', 'lifeRecords', 'dailyPosts', 'assets', 'unlockedPixels'];
    const initializedKey = '__app_initialized__';
    
    const isInitialized = localStorage.getItem(initializedKey) === 'true';
    
    if (!isInitialized) {
        console.log('首次加载应用，初始化数据结构');
        defaultKeys.forEach(key => {
            const existing = localStorage.getItem(key);
            if (!existing) {
                localStorage.setItem(key, JSON.stringify([]));
            }
            const sessionExisting = sessionStorage.getItem(key);
            if (!sessionExisting) {
                sessionStorage.setItem(key, JSON.stringify([]));
            }
        });
        localStorage.setItem(initializedKey, 'true');
        sessionStorage.setItem(initializedKey, 'true');
    } else {
        console.log('应用已初始化过，检查数据完整性');
        defaultKeys.forEach(key => {
            const existing = localStorage.getItem(key);
            if (!existing) {
                const sessionData = sessionStorage.getItem(key);
                if (sessionData) {
                    localStorage.setItem(key, sessionData);
                    console.log(`从sessionStorage恢复数据: ${key}`);
                } else {
                    localStorage.setItem(key, JSON.stringify([]));
                }
            }
        });
    }
    
    checkStorageStatus();
}

function checkStorageStatus() {
    try {
        const testKey = '__storage_test__';
        localStorage.setItem(testKey, 'test');
        localStorage.removeItem(testKey);
        console.log('localStorage 可用');
    } catch (e) {
        console.error('localStorage 不可用:', e);
        alert('⚠️ 警告：浏览器存储可能被禁用，数据可能无法持久保存！');
    }
}

function exportData() {
    const allData = {
        countdowns: getStoredData('countdowns'),
        subscriptions: getStoredData('subscriptions'),
        plans: getStoredData('plans'),
        lifeRecords: getStoredData('lifeRecords'),
        dailyPosts: getStoredData('dailyPosts'),
        assets: getStoredData('assets'),
        unlockedPixels: getStoredData('unlockedPixels'),
        exportTime: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(allData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `生活记录备份_${new Date().toLocaleDateString().replace(/\//g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    alert('数据已导出！');
}

function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(event) {
            try {
                const data = JSON.parse(event.target.result);
                
                if (data.countdowns !== undefined) saveData('countdowns', data.countdowns);
                if (data.subscriptions !== undefined) saveData('subscriptions', data.subscriptions);
                if (data.plans !== undefined) saveData('plans', data.plans);
                if (data.lifeRecords !== undefined) saveData('lifeRecords', data.lifeRecords);
                if (data.dailyPosts !== undefined) saveData('dailyPosts', data.dailyPosts);
                if (data.assets !== undefined) saveData('assets', data.assets);
                if (data.unlockedPixels !== undefined) saveData('unlockedPixels', data.unlockedPixels);
                
                alert('数据导入成功！');
                loadData();
            } catch (e) {
                alert('导入失败，请确保文件格式正确');
            }
        };
        reader.readAsText(file);
    };
    input.click();
}

function loadHome() {
    const countdowns = getStoredData('countdowns');
    const subscriptions = getStoredData('subscriptions');
    const plans = getStoredData('plans');
    const container = document.getElementById('home-list');
    
    const allItems = [];
    
    countdowns.forEach(item => {
        const { days, label } = calculateDays(item, item.displayType);
        const calendarIcon = item.calendar === 'lunar' ? '🌙' : '☀️';
        let itemLabel = label;
        if (item.displayType === 'yearly') {
            itemLabel = '天';
        } else if (item.displayType === 'positive') {
            itemLabel = '天';
        }
        allItems.push({
            type: 'countdown',
            id: item.id,
            title: item.title,
            days: days,
            label: itemLabel,
            date: item.date,
            icon: calendarIcon,
            color: item.color || '#333333',
            isColor: true
        });
    });
    
    subscriptions.forEach(item => {
        const days = calculateDaysUntil(item.date);
        const isExpired = days < 0;
        allItems.push({
            type: 'subscription',
            id: item.id,
            title: item.name,
            days: Math.abs(days),
            label: isExpired ? '已过期' : '天后过期',
            date: item.date,
            icon: '💳',
            color: isExpired ? 'expired' : 'subscription'
        });
    });
    
    plans.forEach(item => {
        const completed = item.tasks.filter(t => t.completed).length;
        const total = item.tasks.length;
        allItems.push({
            type: 'plan',
            id: item.id,
            title: item.name,
            days: completed,
            label: total > 0 ? `/${total} 已完成` : '暂无任务',
            date: '',
            icon: '📋',
            color: 'plan'
        });
    });
    
    const lifeRecords = getStoredData('lifeRecords');
    lifeRecords.forEach(item => {
        const progress = item.target ? Math.min(100, (item.count / item.target) * 100) : null;
        allItems.push({
            type: 'life',
            id: item.id,
            title: item.name,
            days: item.count,
            label: item.target ? `/${item.target} 次` : '累计',
            date: '',
            icon: '✅',
            color: 'life'
        });
    });
    
    if (allItems.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <img src="xiaomao.jfif" class="empty-icon" alt="小猫">
                <p>还没有添加事件哦 ~</p>
            </div>
        `;
        return;
    }
    
    allItems.sort((a, b) => a.days - b.days);
    
    container.innerHTML = allItems.slice(0, 10).map(item => `
        <div class="home-card" onclick="handleHomeClick('${item.type}', ${item.id})">
            <div class="home-left">
                <span class="home-icon">${item.icon}</span>
            </div>
            <div class="home-center">
                <div class="home-title">${item.title}</div>
                <div class="home-date">${item.date || ''}</div>
            </div>
            <div class="home-right">
                <span class="home-days" ${item.isColor ? `style="color: ${item.color};"` : ''}>${item.days}</span>
                <span class="home-label">${item.label}</span>
            </div>
        </div>
    `).join('');
}

function handleHomeClick(type, id) {
    closeModal();
    switch(type) {
        case 'countdown':
            showCountdownDetail(id);
            break;
        case 'subscription':
            showSubscriptionDetail(id);
            break;
        case 'plan':
            showPlanDetail(id);
            break;
        case 'life':
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            document.querySelector('[data-section="life"]').classList.add('active');
            showSection('life');
            break;
    }
}

function showAddTypeModal() {
    const content = `
        <div class="add-type-header">
            <h3>每一迹</h3>
            <p>生活值得你记录</p>
            <img src="xiaomao.jfif" class="add-type-icon" alt="小猫">
        </div>
        <div class="add-type-label">请选择添加的类型</div>
        <div class="add-type-list">
            <div class="add-type-item" onclick="closeModal(); showCountdownModal();">
                <div class="type-icon-wrapper"><span class="type-icon">📅</span></div>
                <div class="type-info">
                    <div class="type-name">倒正数日</div>
                    <div class="type-desc">记录交租日、发工资、早晚安、固定打卡等</div>
                </div>
                <i class="fas fa-chevron-right"></i>
            </div>
            <div class="add-type-item" onclick="closeModal(); showCountdownModal();">
                <div class="type-icon-wrapper"><span class="type-icon">🎂</span></div>
                <div class="type-info">
                    <div class="type-name">生日</div>
                    <div class="type-desc">记录生日，自动计算显示年龄、生肖、星座</div>
                </div>
                <i class="fas fa-chevron-right"></i>
            </div>
            <div class="add-type-item" onclick="closeModal(); showCountdownModal();">
                <div class="type-icon-wrapper"><span class="type-icon">📸</span></div>
                <div class="type-info">
                    <div class="type-name">纪念日</div>
                    <div class="type-desc">记录纪念日等，自由切换正/倒计时显示</div>
                </div>
                <i class="fas fa-chevron-right"></i>
            </div>
            <div class="add-type-item" onclick="closeModal(); showPlanModal();">
                <div class="type-icon-wrapper"><span class="type-icon">📍</span></div>
                <div class="type-info">
                    <div class="type-name">计划记录</div>
                    <div class="type-desc">按照年/长期计划添加，记录待办的事项</div>
                </div>
                <i class="fas fa-chevron-right"></i>
            </div>
            <div class="add-type-item" onclick="closeModal(); showAssetModal();">
                <div class="type-icon-wrapper"><span class="type-icon">💻</span></div>
                <div class="type-info">
                    <div class="type-name">资产记录</div>
                    <div class="type-desc">记录买下物品，自动汇总换算的价格</div>
                </div>
                <i class="fas fa-chevron-right"></i>
            </div>
            <div class="add-type-item" onclick="closeModal(); showSubscriptionModal();">
                <div class="type-icon-wrapper"><span class="type-icon">💳</span></div>
                <div class="type-info">
                    <div class="type-name">订阅记录</div>
                    <div class="type-desc">记录各大App购买的会员，自动计算价格</div>
                </div>
                <i class="fas fa-chevron-right"></i>
            </div>
            <div class="add-type-item" onclick="closeModal(); showDailyModal();">
                <div class="type-icon-wrapper"><span class="type-icon">📝</span></div>
                <div class="type-info">
                    <div class="type-name">日常动态</div>
                    <div class="type-desc">记录日常生活，分享精彩瞬间</div>
                </div>
                <i class="fas fa-chevron-right"></i>
            </div>
            <div class="add-type-item" onclick="closeModal(); showLifeModal();">
                <div class="type-icon-wrapper"><span class="type-icon">❤️</span></div>
                <div class="type-info">
                    <div class="type-name">打卡记录</div>
                    <div class="type-desc">记录生活习惯，追踪打卡次数</div>
                </div>
                <i class="fas fa-chevron-right"></i>
            </div>
        </div>
    `;
    showModal('addType', '', content);
}

function showModal(type, title, content, editId = null) {
    currentModalType = type;
    currentEditId = editId;
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = content;
    document.getElementById('modal-overlay').style.display = 'block';
    document.getElementById('modal').style.display = 'block';
}

function closeModal() {
    document.getElementById('modal-overlay').style.display = 'none';
    document.getElementById('modal').style.display = 'none';
    currentModalType = '';
    currentEditId = null;
}

function showDetailModal(title, content) {
    document.getElementById('detail-title').textContent = title;
    document.getElementById('detail-body').innerHTML = content;
    document.getElementById('modal-overlay').style.display = 'block';
    document.getElementById('detail-modal').style.display = 'block';
}

function closeDetailModal() {
    document.getElementById('modal-overlay').style.display = 'none';
    document.getElementById('detail-modal').style.display = 'none';
}

function submitModal() {
    switch(currentModalType) {
        case 'addType':
            closeModal();
            break;
        case 'countdown':
            saveCountdown();
            break;
        case 'asset':
            saveAsset();
            break;
        case 'life':
            saveLifeRecord();
            break;
        case 'daily':
            saveDailyPost();
            break;
        case 'subscription':
            saveSubscription();
            break;
        case 'plan':
            savePlan();
            break;
        case 'task':
            saveTask();
            break;
    }
}

function showCountdownModal(editItem = null) {
    const title = editItem ? '编辑倒数日' : '添加倒数日';
    const displayType = editItem?.displayType || 'countdown';
    const reminder = editItem?.reminder || 'off';
    const color = editItem?.color || '#333333';
    const tags = editItem?.tags || ['全部'];
    const currentTag = editItem?.tag || '全部';
    
    const content = `
        <div class="countdown-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-tag"></i>
                    <span>标签</span>
                </div>
                <div class="tag-select-wrapper">
                    <select id="countdown-tag" class="form-select">
                        ${tags.map(t => `<option value="${t}" ${currentTag === t ? 'selected' : ''}>${t}</option>`).join('')}
                    </select>
                    <button class="add-tag-btn" onclick="showAddTagModal()">+</button>
                </div>
            </div>
        </div>
        
        <div class="countdown-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-file-text"></i>
                    <span>标题</span>
                </div>
                <input type="text" id="countdown-title" class="form-input" value="${editItem?.title || ''}" placeholder="请输入标题">
            </div>
        </div>
        
        <div class="countdown-form-section">
            <div class="form-row calendar-row">
                <div class="form-label">
                    <i class="fas fa-calendar"></i>
                    <span>日期</span>
                </div>
                <div class="calendar-select-wrapper">
                    <select id="countdown-calendar" class="calendar-select">
                        <option value="solar" ${editItem?.calendar === 'solar' || !editItem ? 'selected' : ''}>公历</option>
                        <option value="lunar" ${editItem?.calendar === 'lunar' ? 'selected' : ''}>农历</option>
                    </select>
                    <input type="date" id="countdown-date" class="date-input" value="${editItem?.date || ''}">
                </div>
            </div>
        </div>
        
        <div class="countdown-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-clock"></i>
                    <span>时间显示方式</span>
                </div>
                <select id="countdown-display" class="form-select">
                    <option value="countdown" ${displayType === 'countdown' ? 'selected' : ''}>倒计时（一次性）</option>
                    <option value="positive" ${displayType === 'positive' ? 'selected' : ''}>正计时（出生日期等）</option>
                    <option value="yearly" ${displayType === 'yearly' ? 'selected' : ''}>倒计时（生日/纪念日）</option>
                </select>
            </div>
        </div>
        
        <div class="countdown-form-hint" id="countdown-display-hint" style="padding: 0 16px 12px 16px; font-size: 12px; color: #7F8C8D;">
            ${displayType === 'positive' ? '✓ 从该日期计算到今天过了多少天，适用于出生日期等' : 
              displayType === 'yearly' ? '✓ 每年重复计算，适用于生日、结婚纪念日等' : 
              '✓ 从今天计算距离目标日期还有多少天，适用于考试、假期等一次性事件'}
        </div>
        
        <div class="countdown-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-bell"></i>
                    <span>提醒</span>
                </div>
                <select id="countdown-reminder" class="form-select">
                    <option value="off" ${reminder === 'off' ? 'selected' : ''}>未开启</option>
                    <option value="on" ${reminder === 'on' ? 'selected' : ''}>开启</option>
                </select>
            </div>
        </div>
        
        <div class="countdown-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-palette"></i>
                    <span>天数颜色</span>
                </div>
                <div class="color-picker-wrapper">
                    <input type="color" id="countdown-color" value="${color}" class="color-picker">
                    <div class="color-options">
                        <button class="color-option" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);" onclick="setColor('#667eea')"></button>
                        <button class="color-option" style="background: #333333;" onclick="setColor('#333333')"></button>
                        <button class="color-option" style="background: #4CAF50;" onclick="setColor('#4CAF50')"></button>
                        <button class="color-option" style="background: #f5576c;" onclick="setColor('#f5576c')"></button>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="countdown-form-section">
            <textarea id="countdown-note" class="form-textarea" placeholder="备注...">${editItem?.note || ''}</textarea>
        </div>
    `;
    showModal('countdown', title, content, editItem?.id);
    
    document.getElementById('countdown-display').addEventListener('change', function() {
        const hint = document.getElementById('countdown-display-hint');
        const selectedValue = this.value;
        const hints = {
            'positive': '✓ 从该日期计算到今天过了多少天，适用于出生日期等',
            'yearly': '✓ 每年重复计算，适用于生日、结婚纪念日等',
            'countdown': '✓ 从今天计算距离目标日期还有多少天，适用于考试、假期等一次性事件'
        };
        if (hint) {
            hint.textContent = hints[selectedValue] || hints['countdown'];
        }
    });
}

function showAddTagModal() {
    const newTag = prompt('请输入新标签名称：');
    if (newTag && newTag.trim()) {
        const select = document.getElementById('countdown-tag');
        const option = document.createElement('option');
        option.value = newTag.trim();
        option.textContent = newTag.trim();
        option.selected = true;
        select.appendChild(option);
    }
}

function setColor(color) {
    document.getElementById('countdown-color').value = color;
}

function saveCountdown() {
    const title = document.getElementById('countdown-title').value;
    const calendar = document.getElementById('countdown-calendar').value;
    const date = document.getElementById('countdown-date').value;
    const tag = document.getElementById('countdown-tag').value;
    const displayType = document.getElementById('countdown-display').value;
    const reminder = document.getElementById('countdown-reminder').value;
    const color = document.getElementById('countdown-color').value;
    const note = document.getElementById('countdown-note').value;
    
    if (!title || !date) {
        alert('请填写标题和日期');
        return;
    }

    const countdowns = getStoredData('countdowns');
    if (currentEditId) {
        const index = countdowns.findIndex(c => c.id === currentEditId);
        if (index !== -1) {
            countdowns[index] = { ...countdowns[index], title, calendar, date, tag, displayType, reminder, color, note };
        }
    } else {
        countdowns.push({
            id: Date.now(),
            title,
            calendar,
            date,
            tag,
            displayType,
            reminder,
            color,
            note
        });
    }
    saveData('countdowns', countdowns);
    closeModal();
    loadCountdowns();
    loadHome();
}

function loadCountdowns() {
    const countdowns = getStoredData('countdowns');
    const container = document.getElementById('countdown-list');
    
    if (countdowns.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-clock"></i>
                <p>还没有添加倒数日</p>
            </div>
        `;
        return;
    }

    container.innerHTML = countdowns.map(item => {
        const { days, isPast, isToday, label, type } = calculateDays(item, item.displayType);
        const calendarIcon = item.calendar === 'lunar' ? '🌙' : '☀️';
        const color = item.color || '#333333';
        
        let displayLabel = label;
        let dateDisplay = item.date;
        
        if (item.displayType === 'yearly') {
            displayLabel = '天后';
            const date = new Date(item.date);
            const month = date.getMonth() + 1;
            const day = date.getDate();
            dateDisplay = `每年 ${month}月${day}日`;
        } else if (item.displayType === 'positive') {
            displayLabel = '天';
        }
        
        return `
            <div class="countdown-card" onclick="showCountdownDetail(${item.id})">
                <div class="countdown-left">
                    <span class="countdown-days" style="color: ${color};">${days}</span>
                    <span class="countdown-unit">${displayLabel}</span>
                </div>
                <div class="countdown-right">
                    <div class="countdown-title">${item.title} ${calendarIcon}</div>
                    <div class="countdown-date">${dateDisplay}</div>
                </div>
            </div>
        `;
    }).join('');
}

function calculateDays(countdown, displayType = 'countdown') {
    const { date: targetDate } = countdown;
    const now = new Date();
    const target = new Date(targetDate);
    
    const diffTime = target - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const isPast = diffDays < 0;
    const isToday = diffDays === 0;
    
    if (displayType === 'positive') {
        const pastDays = Math.abs(diffDays);
        return {
            days: pastDays,
            isPast: isPast,
            isToday: isToday,
            label: isToday ? '今天' : '天',
            type: 'positive'
        };
    } else if (displayType === 'yearly') {
        const targetMonth = target.getMonth();
        const targetDay = target.getDate();
        let nextOccurrence = new Date(now.getFullYear(), targetMonth, targetDay);
        
        if (nextOccurrence <= now) {
            nextOccurrence = new Date(now.getFullYear() + 1, targetMonth, targetDay);
        }
        
        const yearlyDiff = nextOccurrence - now;
        const yearlyDays = Math.ceil(yearlyDiff / (1000 * 60 * 60 * 24));
        
        const daysUntilNextBirthday = yearlyDays;
        
        return {
            days: daysUntilNextBirthday,
            isPast: false,
            isToday: daysUntilNextBirthday === 0,
            label: '天后',
            type: 'yearly'
        };
    } else {
        return {
            days: Math.abs(diffDays),
            isPast: isPast,
            isToday: isToday,
            label: isToday ? '今天' : (isPast ? '天前' : '天后'),
            type: 'countdown'
        };
    }
}

function showCountdownDetail(id) {
    const countdowns = getStoredData('countdowns');
    const item = countdowns.find(c => c.id === id);
    if (!item) return;

    const { days, label, type } = calculateDays(item, item.displayType);
    const color = item.color || '#333333';
    const calendarText = item.calendar === 'lunar' ? '农历' : '公历';
    const displayTypeMap = {
        'positive': '正计时（出生日期等）',
        'yearly': '倒计时（生日/纪念日）',
        'countdown': '倒计时（一次性事件）'
    };
    const displayText = displayTypeMap[item.displayType] || '倒计时（一次性）';
    const reminderText = item.reminder === 'on' ? '开启' : '未开启';
    const tagText = item.tag || '全部';
    
    let detailDateText = item.date;
    if (item.displayType === 'yearly') {
        const date = new Date(item.date);
        const month = date.getMonth() + 1;
        const day = date.getDate();
        detailDateText = `每年 ${month}月${day}日`;
    }
    
    const content = `
        <div class="countdown-card" style="margin-bottom: 16px;">
            <div class="countdown-left">
                <span class="countdown-days" style="color: ${color};">${days}</span>
                <span class="countdown-unit">${label}</span>
            </div>
            <div class="countdown-right">
                <div class="countdown-title">${item.title}</div>
                <div class="countdown-date">${detailDateText}</div>
            </div>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px;">
            <div style="background: #f9f9f9; padding: 12px; border-radius: 10px;">
                <div style="color: #888; font-size: 13px;">标签</div>
                <div style="font-size: 16px; font-weight: 600;">${tagText}</div>
            </div>
            <div style="background: #f9f9f9; padding: 12px; border-radius: 10px;">
                <div style="color: #888; font-size: 13px;">日期类型</div>
                <div style="font-size: 16px; font-weight: 600;">${calendarText}</div>
            </div>
            <div style="background: #f9f9f9; padding: 12px; border-radius: 10px;">
                <div style="color: #888; font-size: 13px;">时间显示方式</div>
                <div style="font-size: 16px; font-weight: 600;">${displayText}</div>
            </div>
            <div style="background: #f9f9f9; padding: 12px; border-radius: 10px;">
                <div style="color: #888; font-size: 13px;">提醒</div>
                <div style="font-size: 16px; font-weight: 600; ${item.reminder === 'on' ? 'color: #4CAF50' : ''}">${reminderText}</div>
            </div>
            <div style="background: #f9f9f9; padding: 12px; border-radius: 10px;">
                <div style="color: #888; font-size: 13px;">天数颜色</div>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <div style="width: 24px; height: 24px; border-radius: 6px; background: ${color}; border: 1px solid #ddd;"></div>
                    <span style="font-size: 16px; font-weight: 600;">${color.toUpperCase()}</span>
                </div>
            </div>
        </div>
        ${item.note ? `<div style="background: #f9f9f9; padding: 12px; border-radius: 10px; margin-bottom: 16px;">
            <div style="color: #888; font-size: 13px; margin-bottom: 4px;">备注</div>
            <div style="font-size: 14px; color: #555;">${item.note}</div>
        </div>` : ''}
        <div style="display: flex; gap: 12px;">
            <button class="confirm-btn" onclick="editCountdown(${id})">编辑</button>
            <button class="confirm-btn" onclick="deleteCountdown(${id})">删除</button>
        </div>
    `;
    showDetailModal(item.title, content);
}

function editCountdown(id) {
    const countdowns = getStoredData('countdowns');
    const item = countdowns.find(c => c.id === id);
    closeDetailModal();
    showCountdownModal(item);
}

function deleteCountdown(id) {
    const countdowns = getStoredData('countdowns');
    const filtered = countdowns.filter(c => c.id !== id);
    saveData('countdowns', filtered);
    closeDetailModal();
    loadCountdowns();
    loadHome();
}

function showAssetModal(editItem = null) {
    const title = editItem ? '编辑资产' : '添加资产';
    const currentDate = new Date().toISOString().split('T')[0];
    const isInUse = editItem?.inUse !== undefined ? editItem.inUse : true;
    const hasWarranty = editItem?.hasWarranty !== undefined ? editItem.hasWarranty : false;
    const warrantyEndDate = editItem?.warrantyEndDate || '';
    const tags = editItem?.tags || ['全部', '常用', '收藏', '待处理'];
    const currentTag = editItem?.tag || '全部';
    const imageData = editItem?.imageData || '';
    const content = `
        <div class="asset-form-section">
            <input type="file" id="asset-image-input" accept="image/*" style="display: none;" onchange="handleImageUpload()">
            <div class="asset-upload" onclick="document.getElementById('asset-image-input').click();">
                ${imageData ? `
                    <img id="asset-preview" src="${imageData}" alt="预览" style="max-width: 100%; max-height: 150px; border-radius: 8px;">
                ` : `
                    <span class="upload-icon">📷</span>
                    <span class="upload-text">选择图片</span>
                `}
                ${imageData ? '<button class="remove-image-btn" onclick="removeAssetImage(event)">✕</button>' : ''}
            </div>
        </div>
        
        <div class="asset-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-tag"></i>
                    <span>标签</span>
                </div>
                <div class="tag-select-wrapper">
                    <select id="asset-tag" class="form-select">
                        ${tags.map(t => `<option value="${t}" ${currentTag === t ? 'selected' : ''}>${t}</option>`).join('')}
                    </select>
                    <button class="add-tag-btn" onclick="showAddAssetTagModal()">+</button>
                </div>
            </div>
        </div>
        
        <div class="asset-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-file-text"></i>
                    <span>标题</span>
                </div>
                <input type="text" id="asset-title" class="form-input" value="${editItem?.title || editItem?.name || ''}" placeholder="请输入标题">
            </div>
        </div>
        
        <div class="asset-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-yen-sign"></i>
                    <span>价格</span>
                </div>
                <input type="number" id="asset-price" class="form-input" value="${editItem?.price || editItem?.purchasePrice || ''}" min="0" step="0.01" placeholder="请输入价格">
            </div>
        </div>
        
        <div class="asset-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-calendar"></i>
                    <span>购买日期</span>
                </div>
                <input type="date" id="asset-purchase-date" class="form-input" value="${editItem?.purchaseDate || currentDate}">
            </div>
        </div>
        
        <div class="asset-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-calculator"></i>
                    <span>计算方式</span>
                </div>
                <select id="asset-calc-method" class="form-select">
                    <option value="time" ${editItem?.calcMethod === 'time' || !editItem ? 'selected' : ''}>按使用时间</option>
                    <option value="count" ${editItem?.calcMethod === 'count' ? 'selected' : ''}>按使用次数</option>
                </select>
            </div>
        </div>
        
        <div class="asset-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-power-off"></i>
                    <span>使用状态</span>
                </div>
                <label class="toggle-switch">
                    <input type="checkbox" id="asset-in-use" ${isInUse ? 'checked' : ''}>
                    <span class="toggle-slider"></span>
                </label>
            </div>
        </div>
        
        <div class="asset-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-shield-alt"></i>
                    <span>保修状态</span>
                </div>
                <label class="toggle-switch">
                    <input type="checkbox" id="asset-has-warranty" ${hasWarranty ? 'checked' : ''} onchange="toggleWarrantyDate()">
                    <span class="toggle-slider"></span>
                </label>
            </div>
            <div id="warranty-date-row" class="form-row ${hasWarranty ? '' : 'hidden'}">
                <div class="form-label">
                    <i class="fas fa-calendar-check"></i>
                    <span>保修截止时间</span>
                </div>
                <input type="date" id="asset-warranty-date" class="form-input" value="${warrantyEndDate}">
            </div>
        </div>
        
        <div class="asset-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-plus-circle"></i>
                    <span>附加费用</span>
                </div>
                <button class="add-fee-btn" onclick="showAddFeeModal()">添加</button>
            </div>
            <div id="additional-fees-container" class="fees-container">
                ${editItem?.fees && editItem.fees.length > 0 ? editItem.fees.map((fee, idx) => `
                    <div class="fee-item" id="fee-${idx}">
                        <div class="fee-info">
                            <div class="fee-name">${fee.name}</div>
                            <div class="fee-meta">¥${fee.amount.toFixed(2)} · ${fee.date || currentDate}</div>
                        </div>
                        <button class="fee-delete" onclick="removeAdditionalFee(${idx})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                `).join('') : `
                    <div class="empty-fee">
                        <div class="empty-icon">📝</div>
                        <div class="empty-text">添加附加费用</div>
                        <div class="empty-desc">记录配件购买、维修等额外支出</div>
                    </div>
                `}
            </div>
        </div>
        
        <div class="asset-form-section">
            <textarea id="asset-note" class="form-textarea" placeholder="备注...">${editItem?.note || ''}</textarea>
            <button class="upload-btn">
                <i class="fas fa-image"></i>
                <span>上传图片</span>
            </button>
        </div>
    `;
    showModal('asset', title, content, editItem?.id);
}

function triggerImageUpload() {
    document.getElementById('asset-image-input').click();
}

function handleImageUpload() {
    const input = document.getElementById('asset-image-input');
    const file = input.files[0];
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const assetUpload = document.querySelector('.asset-upload');
            assetUpload.innerHTML = `
                <img id="asset-preview" src="${e.target.result}" alt="预览" style="max-width: 100%; max-height: 150px; border-radius: 8px;">
                <button class="remove-image-btn" onclick="removeAssetImage(event)">✕</button>
            `;
        };
        reader.readAsDataURL(file);
    }
}

function removeAssetImage(event) {
    event.stopPropagation();
    const assetUpload = document.querySelector('.asset-upload');
    assetUpload.innerHTML = `
        <span class="upload-icon">📷</span>
        <span class="upload-text">选择图片</span>
    `;
    const input = document.getElementById('asset-image-input');
    input.value = '';
}

function showAddAssetTagModal() {
    const newTag = prompt('请输入新标签名称：');
    if (newTag && newTag.trim()) {
        const select = document.getElementById('asset-tag');
        const option = document.createElement('option');
        option.value = newTag.trim();
        option.textContent = newTag.trim();
        option.selected = true;
        select.appendChild(option);
    }
}

function toggleWarrantyDate() {
    const warrantyRow = document.getElementById('warranty-date-row');
    const checkbox = document.getElementById('asset-has-warranty');
    if (checkbox.checked) {
        warrantyRow.classList.remove('hidden');
    } else {
        warrantyRow.classList.add('hidden');
    }
}

function showAddFeeModal() {
    const currentDate = new Date().toISOString().split('T')[0];
    const content = `
        <div style="padding: 20px;">
            <h3 style="text-align: center; margin-bottom: 24px; font-size: 18px; font-weight: 600;">添加附加费用</h3>
            
            <div style="margin-bottom: 16px;">
                <div style="font-size: 14px; color: #666; margin-bottom: 8px;">标题</div>
                <input type="text" id="fee-title" class="form-input" placeholder="例如：购买配件、维修费用等" style="width: 100%;">
            </div>
            
            <div style="margin-bottom: 16px;">
                <div style="font-size: 14px; color: #666; margin-bottom: 8px;">金额</div>
                <input type="number" id="fee-amount" class="form-input" placeholder="0.00" min="0" step="0.01" style="width: 100%;">
            </div>
            
            <div style="margin-bottom: 24px;">
                <div style="font-size: 14px; color: #666; margin-bottom: 8px;">购买日期</div>
                <input type="date" id="fee-date" class="form-input" value="${currentDate}" style="width: 100%;">
            </div>
            
            <div style="display: flex; gap: 12px;">
                <button class="confirm-btn" style="background: #f5f5f5; color: #666;" onclick="closeModal()">关闭</button>
                <button class="confirm-btn" onclick="addFee()">添加</button>
            </div>
        </div>
    `;
    showModal('fee', '', content);
}

function addFee() {
    const title = document.getElementById('fee-title').value;
    const amount = parseFloat(document.getElementById('fee-amount').value) || 0;
    const date = document.getElementById('fee-date').value;
    
    if (!title) {
        alert('请填写标题');
        return;
    }
    
    const container = document.getElementById('additional-fees-container');
    const feeId = Date.now();
    const feeHtml = `
        <div class="fee-item" id="fee-${feeId}">
            <div class="fee-info">
                <div class="fee-name">${title}</div>
                <div class="fee-meta">¥${amount.toFixed(2)} · ${date}</div>
            </div>
            <button class="fee-delete" onclick="removeAdditionalFee(${feeId})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
    container.innerHTML = feeHtml;
    closeModal();
}

function addAdditionalFee() {
    const container = document.getElementById('additional-fees-container');
    const feeId = Date.now();
    const feeHtml = `
        <div class="fee-item" id="fee-${feeId}">
            <div class="fee-input-group">
                <input type="text" class="fee-name" placeholder="费用名称" />
                <input type="number" class="fee-amount" placeholder="金额" min="0" step="0.01" />
            </div>
            <button class="fee-delete" onclick="removeAdditionalFee(${feeId})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
    container.innerHTML = feeHtml;
}

function removeAdditionalFee(feeId) {
    const container = document.getElementById('additional-fees-container');
    const feeItem = document.getElementById(`fee-${feeId}`);
    if (feeItem) {
        feeItem.remove();
        if (container.children.length === 0) {
            container.innerHTML = `
                <div class="empty-fee">
                    <div class="empty-icon">📝</div>
                    <div class="empty-text">添加附加费用</div>
                    <div class="empty-desc">记录配件购买、维修等额外支出</div>
                </div>
            `;
        }
    }
}

function saveAsset() {
    const tag = document.getElementById('asset-tag').value;
    const title = document.getElementById('asset-title').value;
    const price = parseFloat(document.getElementById('asset-price').value);
    const purchaseDate = document.getElementById('asset-purchase-date').value;
    const calcMethod = document.getElementById('asset-calc-method').value;
    const inUse = document.getElementById('asset-in-use').checked;
    const hasWarranty = document.getElementById('asset-has-warranty').checked;
    const warrantyEndDate = document.getElementById('asset-warranty-date')?.value || '';
    const note = document.getElementById('asset-note').value;
    const imagePreview = document.getElementById('asset-preview');
    const imageData = imagePreview ? imagePreview.src : '';
    
    const fees = [];
    const feeItems = document.querySelectorAll('.fee-item');
    feeItems.forEach(item => {
        const feeName = item.querySelector('.fee-name')?.value || item.querySelector('.fee-info .fee-name')?.textContent;
        const feeAmountText = item.querySelector('.fee-amount')?.value || item.querySelector('.fee-info .fee-meta')?.textContent;
        const feeDate = item.querySelector('.fee-date')?.value || '';
        
        let feeAmount = 0;
        if (feeAmountText) {
            const match = feeAmountText.match(/¥([\d.]+)/);
            feeAmount = match ? parseFloat(match[1]) : 0;
        }
        
        if (feeName && feeAmount > 0) {
            fees.push({ name: feeName, amount: feeAmount, date: feeDate });
        }
    });

    if (!title || !purchaseDate) {
        alert('请填写标题和购买日期');
        return;
    }

    const assets = getStoredData('assets');
    const assetData = {
        tag,
        title,
        price: price || 0,
        purchaseDate,
        calcMethod,
        inUse,
        hasWarranty,
        warrantyEndDate,
        note,
        imageData,
        fees,
        usageCount: 0
    };

    if (currentEditId) {
        const index = assets.findIndex(a => a.id === currentEditId);
        if (index !== -1) {
            assets[index] = { ...assets[index], ...assetData };
        }
    } else {
        assets.push({
            id: Date.now(),
            ...assetData
        });
    }
    saveData('assets', assets);
    closeModal();
    loadAssets();
    loadHome();
}

function loadAssets() {
    const assets = getStoredData('assets');
    const container = document.getElementById('assets-list');
    const totalEl = document.getElementById('total-assets');
    
    const totalValue = assets.reduce((sum, a) => sum + (a.price || a.value || 0), 0);
    totalEl.textContent = totalValue.toLocaleString();

    if (assets.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-wallet"></i>
                <p>还没有添加资产</p>
            </div>
        `;
        return;
    }

    container.innerHTML = assets.map(item => {
        const daysOwned = calculateDaysSincePurchase(item.purchaseDate);
        const name = item.title || item.name || '未命名';
        const price = item.price || item.value || 0;
        const calcMethodText = item.calcMethod === 'count' ? '按使用次数' : '按使用时间';
        return `
            <div class="card" onclick="showAssetDetail(${item.id})">
                <div class="card-header">
                    <span class="card-title">${name}</span>
                    <div class="card-icon asset"><i class="fas fa-box"></i></div>
                </div>
                <div class="card-value">¥${price.toLocaleString()}</div>
                <div class="card-label">${calcMethodText}</div>
                <p class="card-date">已购买 ${daysOwned} 天</p>
            </div>
        `;
    }).join('');
}

function calculateDaysSincePurchase(purchaseDate) {
    const now = new Date();
    const purchase = new Date(purchaseDate);
    const diffTime = now - purchase;
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
}

function showAssetDetail(id) {
    const assets = getStoredData('assets');
    const item = assets.find(a => a.id === id);
    if (!item) return;

    const daysOwned = calculateDaysSincePurchase(item.purchaseDate);
    const price = item.price || item.value || 0;
    const dailyAverage = daysOwned > 0 ? (price / daysOwned).toFixed(2) : '0.00';
    const avgPerUse = item.usageCount > 0 ? (price / item.usageCount).toFixed(2) : '0.00';
    
    const name = item.title || item.name || '未命名';
    const category = item.category || '全部';
    const tag = item.tag || '全部';
    const calcMethod = item.calcMethod === 'count' ? '按使用次数' : '按使用时间';
    const inUseText = item.inUse ? '使用中' : '已停用';
    const warrantyText = item.hasWarranty ? '在保' : '过保';

    const feesList = item.fees && item.fees.length > 0 ? item.fees.map((fee, idx) => `
        <div class="fee-row">
            <span class="fee-name">${fee.name}</span>
            <span class="fee-amount">¥${fee.amount.toFixed(2)}</span>
        </div>
    `).join('') : '<div style="color: #999; text-align: center; padding: 12px;">暂无附加费用</div>';

    const content = `
        <div style="margin-bottom: 20px;">
            ${item.imageData ? `
                <img src="${item.imageData}" alt="${name}" style="width: 100%; max-height: 200px; object-fit: cover; border-radius: 12px; margin-bottom: 16px;">
            ` : ''}
            <h3 style="color: #333; margin-bottom: 16px;">${name}</h3>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px;">
                <div style="background: #f9f9f9; padding: 12px; border-radius: 10px;">
                    <div style="color: #888; font-size: 13px;">分类</div>
                    <div style="font-size: 16px; font-weight: 600;">${category}</div>
                </div>
                <div style="background: #f9f9f9; padding: 12px; border-radius: 10px;">
                    <div style="color: #888; font-size: 13px;">标签</div>
                    <div style="font-size: 16px; font-weight: 600;">${tag}</div>
                </div>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px;">
                <div style="background: #f9f9f9; padding: 12px; border-radius: 10px;">
                    <div style="color: #888; font-size: 13px;">购买价格</div>
                    <div style="font-size: 20px; font-weight: 600;">¥${price.toLocaleString()}</div>
                </div>
                <div style="background: #f9f9f9; padding: 12px; border-radius: 10px;">
                    <div style="color: #888; font-size: 13px;">计算方式</div>
                    <div style="font-size: 16px; font-weight: 600;">${calcMethod}</div>
                </div>
                <div style="background: #f9f9f9; padding: 12px; border-radius: 10px;">
                    <div style="color: #888; font-size: 13px;">日均成本</div>
                    <div style="font-size: 16px; font-weight: 600;">¥${dailyAverage}</div>
                </div>
                <div style="background: #f9f9f9; padding: 12px; border-radius: 10px;">
                    <div style="color: #888; font-size: 13px;">单次成本</div>
                    <div style="font-size: 16px; font-weight: 600;">¥${avgPerUse}</div>
                </div>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px;">
                <div style="background: #f9f9f9; padding: 12px; border-radius: 10px;">
                    <div style="color: #888; font-size: 13px;">使用状态</div>
                    <div style="font-size: 16px; font-weight: 600; ${item.inUse ? 'color: #4CAF50' : 'color: #999'}">${inUseText}</div>
                </div>
                <div style="background: #f9f9f9; padding: 12px; border-radius: 10px;">
                    <div style="color: #888; font-size: 13px;">保修状态</div>
                    <div style="font-size: 16px; font-weight: 600; ${item.hasWarranty ? 'color: #2196F3' : 'color: #999'}">${warrantyText}</div>
                </div>
            </div>
            
            <div style="margin-bottom: 16px;">
                <div style="color: #888; font-size: 13px; margin-bottom: 8px;">附加费用</div>
                <div style="background: #f9f9f9; border-radius: 10px; overflow: hidden;">${feesList}</div>
            </div>
            
            <div style="background: #f9f9f9; padding: 12px; border-radius: 10px; margin-bottom: 16px;">
                <div style="color: #888; font-size: 13px;">购买天数</div>
                <div style="font-size: 16px; font-weight: 600;">已购买 ${daysOwned} 天 · 使用 ${item.usageCount || 0} 次</div>
            </div>
            
            ${item.note ? `<div style="background: #f9f9f9; padding: 12px; border-radius: 10px;">
                <div style="color: #888; font-size: 13px; margin-bottom: 4px;">备注</div>
                <div style="font-size: 14px; color: #555;">${item.note}</div>
            </div>` : ''}
        </div>
        <div style="display: flex; gap: 12px;">
            <button class="confirm-btn" onclick="editAsset(${id})">编辑</button>
            <button class="confirm-btn" onclick="deleteAsset(${id})">删除</button>
        </div>
    `;
    showDetailModal(name, content);
}

function calculateDaysUntil(targetDate) {
    const now = new Date();
    const target = new Date(targetDate);
    const diffTime = target - now;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

function editAsset(id) {
    const assets = getStoredData('assets');
    const item = assets.find(a => a.id === id);
    closeDetailModal();
    showAssetModal(item);
}

function deleteAsset(id) {
    const assets = getStoredData('assets');
    const filtered = assets.filter(a => a.id !== id);
    saveData('assets', filtered);
    closeDetailModal();
    loadAssets();
    loadHome();
}

function showLifeModal(editItem = null) {
    const title = editItem ? '编辑打卡记录' : '添加打卡记录';
    const commonActivities = ['跑步', '阅读', '喝水', '运动', '冥想', '学习', '早睡', '早起', '记账', '写作'];
    
    const content = `
        <div class="life-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-list-check"></i>
                    <span>选择打卡事项</span>
                </div>
            </div>
            <div class="activity-grid">
                ${commonActivities.map(activity => `
                    <button class="activity-btn" onclick="selectActivity('${activity}')">${activity}</button>
                `).join('')}
                <button class="activity-btn custom-btn" onclick="showCustomActivityInput()">+ 添加</button>
            </div>
        </div>
        
        <div class="life-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-file-text"></i>
                    <span>打卡名称</span>
                </div>
                <input type="text" id="life-name" class="form-input" value="${editItem?.name || ''}" placeholder="请输入打卡名称">
            </div>
        </div>
        
        <div class="life-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-trophy"></i>
                    <span>当前次数</span>
                </div>
                <input type="number" id="life-count" class="form-input" value="${editItem?.count || 0}" min="0">
            </div>
        </div>
        
        <div class="life-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-bullseye"></i>
                    <span>目标次数（可选）</span>
                </div>
                <input type="number" id="life-target" class="form-input" value="${editItem?.target || ''}" min="0">
            </div>
        </div>
    `;
    showModal('life', title, content, editItem?.id);
}

function selectActivity(activity) {
    document.getElementById('life-name').value = activity;
}

function showCustomActivityInput() {
    const customName = prompt('请输入自定义打卡事项名称：');
    if (customName && customName.trim()) {
        document.getElementById('life-name').value = customName.trim();
    }
}

function saveLifeRecord() {
    const name = document.getElementById('life-name').value;
    const count = parseInt(document.getElementById('life-count').value) || 0;
    const target = parseInt(document.getElementById('life-target').value) || null;

    if (!name) {
        alert('请填写事项名称');
        return;
    }

    const records = getStoredData('lifeRecords');
    if (currentEditId) {
        const index = records.findIndex(r => r.id === currentEditId);
        if (index !== -1) {
            records[index] = { ...records[index], name, count, target };
        }
    } else {
        records.push({
            id: Date.now(),
            name,
            count,
            target
        });
    }
    saveData('lifeRecords', records);
    closeModal();
    loadLifeRecords();
    loadHome();
}

function loadLifeRecords() {
    const records = getStoredData('lifeRecords');
    const container = document.getElementById('life-list');

    if (records.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-heart"></i>
                <p>还没有添加打卡记录</p>
            </div>
        `;
        return;
    }

    container.innerHTML = records.map(item => {
        const progress = item.target ? Math.min(100, (item.count / item.target) * 100) : null;
        return `
            <div class="card">
                <div class="card-header">
                    <span class="card-title">${item.name}</span>
                    <div class="card-icon life"><i class="fas fa-heart"></i></div>
                </div>
                <div class="card-value">${item.count}</div>
                <div class="card-label">${item.target ? `目标: ${item.target} 次` : '累计次数'}</div>
                ${progress !== null ? `
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progress}%"></div>
                    </div>
                    <div style="font-size: 13px; color: #888;">完成 ${progress.toFixed(1)}%</div>
                ` : ''}
                <button class="action-btn" style="margin-top: 12px;" onclick="incrementLifeCount(${item.id})">
                    <i class="fas fa-plus"></i> +1
                </button>
                <button class="delete-btn" style="float: right; margin-top: -28px;" onclick="deleteLifeRecord(${item.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
    }).join('');
}

function showThumbsUp() {
    const thumbsUp = document.createElement('div');
    thumbsUp.className = 'thumbs-up';
    thumbsUp.innerHTML = '<i class="fas fa-thumbs-up"></i>';
    document.body.appendChild(thumbsUp);
    
    setTimeout(() => {
        thumbsUp.remove();
    }, 1500);
}

function deleteLifeRecord(id) {
    const records = getStoredData('lifeRecords');
    const filtered = records.filter(r => r.id !== id);
    saveData('lifeRecords', filtered);
    loadLifeRecords();
    loadHome();
}

function showDailyModal(editItem = null) {
    const title = editItem ? '编辑动态' : '发布动态';
    const content = `
        <div class="form-group">
            <label>内容</label>
            <textarea id="daily-content" placeholder="分享你的日常...">${editItem?.content || ''}</textarea>
        </div>
        <div class="form-group">
            <label>图片URL（可选）</label>
            <input type="text" id="daily-image" value="${editItem?.image || ''}" placeholder="输入图片链接">
        </div>
    `;
    showModal('daily', title, content, editItem?.id);
}

function saveDailyPost() {
    const content = document.getElementById('daily-content').value;
    const image = document.getElementById('daily-image').value;

    if (!content.trim()) {
        alert('请填写内容');
        return;
    }

    const posts = getStoredData('dailyPosts');
    if (currentEditId) {
        const index = posts.findIndex(p => p.id === currentEditId);
        if (index !== -1) {
            posts[index] = { ...posts[index], content, image };
        }
    } else {
        posts.unshift({
            id: Date.now(),
            content,
            image,
            time: new Date().toISOString(),
            likes: [],
            comments: []
        });
    }
    saveData('dailyPosts', posts);
    closeModal();
    loadDailyPosts();
    loadHome();
}

function loadDailyPosts() {
    const posts = getStoredData('dailyPosts');
    const container = document.getElementById('daily-list');

    if (posts.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-book-open"></i>
                <p>还没有发布动态</p>
            </div>
        `;
        return;
    }

    container.innerHTML = posts.map(item => {
        const isLiked = item.likes.includes('user');
        return `
            <div class="feed-card">
                <div class="feed-header">
                    <div class="feed-avatar">V</div>
                    <div class="feed-info">
                        <div class="feed-name">每一迹</div>
                        <div class="feed-time">${formatTime(item.time)}</div>
                    </div>
                    <button class="delete-btn" onclick="deleteDailyPost(${item.id})" title="删除动态">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
                <div class="feed-content">${item.content}</div>
                ${item.image ? `<img class="feed-image" src="${item.image}" alt="图片">` : ''}
                <div class="feed-actions">
                    <button class="action-btn ${isLiked ? 'liked' : ''}" onclick="toggleLike(${item.id})">
                        <i class="fas fa-heart"></i> ${item.likes.length}
                    </button>
                    <button class="action-btn" onclick="toggleComments(${item.id})">
                        <i class="fas fa-comment"></i> ${item.comments.length}
                    </button>
                </div>
                <div id="comments-${item.id}" class="comments-section" style="display: none;">
                    ${item.comments.map((c, idx) => `
                        <div class="comment">
                            <div class="comment-avatar">${c.author.charAt(0)}</div>
                            <div class="comment-content">
                                <div class="comment-author">${c.author}</div>
                                <div class="comment-text">${c.text}</div>
                            </div>
                        </div>
                    `).join('')}
                    <div class="comment-input-container">
                        <input type="text" class="comment-input" placeholder="写下评论..." id="comment-input-${item.id}">
                        <button class="comment-submit" onclick="addComment(${item.id})">
                            <i class="fas fa-paper-plane"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function deleteDailyPost(id) {
    if (!confirm('确定要删除这条动态吗？')) {
        return;
    }
    
    const posts = getStoredData('dailyPosts');
    const filtered = posts.filter(p => p.id !== id);
    saveData('dailyPosts', filtered);
    loadDailyPosts();
    loadHome();
}

function formatTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
    if (diff < 604800000) return `${Math.floor(diff / 86400000)}天前`;
    
    return `${date.getMonth() + 1}月${date.getDate()}日`;
}

function toggleLike(postId) {
    const posts = getStoredData('dailyPosts');
    const index = posts.findIndex(p => p.id === postId);
    if (index !== -1) {
        const post = posts[index];
        const likeIndex = post.likes.indexOf('user');
        if (likeIndex === -1) {
            post.likes.push('user');
        } else {
            post.likes.splice(likeIndex, 1);
        }
        saveData('dailyPosts', posts);
        loadDailyPosts();
    }
}

function toggleComments(postId) {
    const el = document.getElementById(`comments-${postId}`);
    if (el) {
        el.style.display = el.style.display === 'none' ? 'block' : 'none';
    }
}

function addComment(postId) {
    const input = document.getElementById(`comment-input-${postId}`);
    const text = input.value.trim();
    if (!text) return;

    const posts = getStoredData('dailyPosts');
    const index = posts.findIndex(p => p.id === postId);
    if (index !== -1) {
        posts[index].comments.push({
            id: Date.now(),
            author: '我',
            text,
            time: new Date().toISOString()
        });
        saveData('dailyPosts', posts);
        input.value = '';
        loadDailyPosts();
    }
}

function showSubscriptionModal(editItem = null) {
    const title = editItem ? '编辑订阅' : '添加订阅';
    const currentDate = new Date().toISOString().split('T')[0];
    const purchaseType = editItem?.purchaseType || 'subscription';
    const period = editItem?.period || 'yearly';
    const hasEndDate = editItem?.hasEndDate || false;
    const endDate = editItem?.endDate || '';
    const tags = editItem?.tags || ['全部'];
    const currentTag = editItem?.tag || '全部';
    const records = editItem?.records || [];
    
    const content = `
        <div class="subscription-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-tag"></i>
                    <span>标签</span>
                </div>
                <div class="tag-select-wrapper">
                    <select id="subscription-tag" class="form-select">
                        ${tags.map(t => `<option value="${t}" ${currentTag === t ? 'selected' : ''}>${t}</option>`).join('')}
                    </select>
                    <button class="add-tag-btn" onclick="showAddSubscriptionTagModal()">+</button>
                </div>
            </div>
        </div>
        
        <div class="subscription-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-file-text"></i>
                    <span>标题</span>
                </div>
                <input type="text" id="subscription-name" class="form-input" value="${editItem?.name || ''}" placeholder="请输入标题">
            </div>
        </div>
        
        <div class="subscription-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-yen-sign"></i>
                    <span>价格</span>
                </div>
                <input type="number" id="subscription-price" class="form-input" value="${editItem?.price || ''}" min="0" step="0.01" placeholder="请输入价格">
            </div>
        </div>
        
        <div class="subscription-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-calendar-check"></i>
                    <span>购买类型</span>
                </div>
                <select id="subscription-purchase-type" class="form-select">
                    <option value="subscription" ${purchaseType === 'subscription' ? 'selected' : ''}>订阅会员</option>
                    <option value="permanent" ${purchaseType === 'permanent' ? 'selected' : ''}>永久会员</option>
                </select>
            </div>
        </div>
        
        <div class="subscription-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-calendar"></i>
                    <span>购买日期</span>
                </div>
                <input type="date" id="subscription-purchase-date" class="form-input" value="${editItem?.purchaseDate || currentDate}">
            </div>
        </div>
        
        <div class="subscription-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-repeat"></i>
                    <span>周期</span>
                </div>
                <select id="subscription-period" class="form-select">
                    <option value="yearly" ${period === 'yearly' ? 'selected' : ''}>每年</option>
                    <option value="half-year" ${period === 'half-year' ? 'selected' : ''}>每半年</option>
                    <option value="quarterly" ${period === 'quarterly' ? 'selected' : ''}>每季</option>
                    <option value="monthly" ${period === 'monthly' ? 'selected' : ''}>每月</option>
                    <option value="fixed" ${period === 'fixed' ? 'selected' : ''}>固定日期</option>
                </select>
            </div>
        </div>
        
        <div class="subscription-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-calendar-times"></i>
                    <span>订阅结束</span>
                </div>
                <label class="toggle-switch">
                    <input type="checkbox" id="subscription-has-end-date" ${hasEndDate ? 'checked' : ''} onchange="toggleSubscriptionEndDate()">
                    <span class="toggle-slider"></span>
                </label>
            </div>
            <div id="subscription-end-date-row" class="form-row ${hasEndDate ? '' : 'hidden'}">
                <div class="form-label">
                    <i class="fas fa-calendar-check"></i>
                    <span>结束日期</span>
                </div>
                <input type="date" id="subscription-end-date" class="form-input" value="${endDate}">
            </div>
        </div>
        
        <div class="subscription-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-list-alt"></i>
                    <span>订阅记录</span>
                </div>
                <button class="add-fee-btn" onclick="showSubscriptionRecordsModal(${editItem?.id || 'null'})">编辑</button>
            </div>
            <div id="subscription-records-container" class="fees-container">
                ${records.length > 0 ? records.map((record, idx) => `
                    <div class="fee-item" id="record-${idx}">
                        <div class="fee-info">
                            <div class="fee-name">${record.year}年 - 订阅</div>
                            <div class="fee-meta">¥${record.amount.toFixed(2)} · ${record.date}</div>
                        </div>
                    </div>
                `).join('') : `
                    <div class="empty-fee">
                        <div class="empty-icon">📝</div>
                        <div class="empty-text">暂无订阅记录</div>
                        <div class="empty-desc">点击编辑添加订阅记录</div>
                    </div>
                `}
            </div>
        </div>
        
        <div class="subscription-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-plus-circle"></i>
                    <span>附加费用</span>
                </div>
                <button class="add-fee-btn" onclick="showAddSubscriptionFeeModal()">添加</button>
            </div>
            <div id="subscription-fees-container" class="fees-container">
                ${editItem?.fees && editItem.fees.length > 0 ? editItem.fees.map((fee, idx) => `
                    <div class="fee-item" id="sub-fee-${idx}">
                        <div class="fee-info">
                            <div class="fee-name">${fee.name}</div>
                            <div class="fee-meta">¥${fee.amount.toFixed(2)} · ${fee.date || currentDate}</div>
                        </div>
                        <button class="fee-delete" onclick="removeSubscriptionFee(${idx})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                `).join('') : `
                    <div class="empty-fee">
                        <div class="empty-icon">📝</div>
                        <div class="empty-text">添加附加费用</div>
                        <div class="empty-desc">记录额外支出</div>
                    </div>
                `}
            </div>
        </div>
        
        <div class="subscription-form-section">
            <textarea id="subscription-note" class="form-textarea" placeholder="备注...">${editItem?.note || ''}</textarea>
            <button class="upload-btn">
                <i class="fas fa-image"></i>
                <span>上传图片</span>
            </button>
        </div>
    `;
    showModal('subscription', title, content, editItem?.id);
}

function showAddSubscriptionTagModal() {
    const newTag = prompt('请输入新标签名称：');
    if (newTag && newTag.trim()) {
        const select = document.getElementById('subscription-tag');
        const option = document.createElement('option');
        option.value = newTag.trim();
        option.textContent = newTag.trim();
        option.selected = true;
        select.appendChild(option);
    }
}

function toggleSubscriptionEndDate() {
    const endDateRow = document.getElementById('subscription-end-date-row');
    const checkbox = document.getElementById('subscription-has-end-date');
    if (checkbox.checked) {
        endDateRow.classList.remove('hidden');
    } else {
        endDateRow.classList.add('hidden');
    }
}

function showSubscriptionRecordsModal(subscriptionId) {
    const currentYear = new Date().getFullYear();
    let subscriptions = [];
    if (subscriptionId !== 'null') {
        subscriptions = getStoredData('subscriptions');
    }
    const currentSub = subscriptions.find(s => s.id === subscriptionId);
    const records = currentSub?.records || [];
    
    const content = `
        <div style="padding: 16px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                <button class="close-btn" onclick="closeModal()" style="margin: 0;">×</button>
                <h3 style="font-size: 16px; font-weight: 600;">订阅记录</h3>
                <button class="action-btn" style="color: #333;">批量修改</button>
            </div>
            
            <div style="display: flex; justify-content: center; align-items: center; gap: 20px; margin-bottom: 16px;">
                <button class="action-btn" onclick="changeRecordYear(-1)">◀</button>
                <span style="font-size: 18px; font-weight: 600;">${currentYear}年</span>
                <button class="action-btn" onclick="changeRecordYear(1)">▶</button>
            </div>
            
            <div style="background: white; border-radius: 12px; padding: 16px; margin-bottom: 16px;">
                <div style="display: flex; align-items: center; justify-content: space-between;">
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <div style="width: 40px; height: 40px; border-radius: 10px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); display: flex; align-items: center; justify-content: center; color: white; font-size: 20px;">🐱</div>
                        <div>
                            <div style="font-weight: 600; font-size: 15px;">${currentYear}年 - 订阅</div>
                            <div style="font-size: 13px; color: #999;">¥0 · ${new Date().toISOString().split('T')[0]}</div>
                        </div>
                    </div>
                    <button class="action-btn" onclick="editSubscriptionRecord(${currentYear})">
                        <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
            </div>
            
            <button class="confirm-btn" onclick="closeModal()">确定</button>
        </div>
    `;
    showModal('records', '', content);
}

function changeRecordYear(delta) {
    const yearEl = document.querySelector('.modal-body span');
    if (yearEl) {
        const currentYear = parseInt(yearEl.textContent);
        yearEl.textContent = `${currentYear + delta}年`;
    }
}

function editSubscriptionRecord(year) {
    const currentDate = new Date().toISOString().split('T')[0];
    const content = `
        <div style="padding: 20px;">
            <h3 style="text-align: center; margin-bottom: 24px; font-size: 18px; font-weight: 600;">修改周期价格</h3>
            
            <div style="margin-bottom: 16px;">
                <div style="font-size: 14px; color: #666; margin-bottom: 8px;">订阅周期</div>
                <select id="record-period" class="form-input" style="width: 100%;">
                    <option value="yearly">每年</option>
                    <option value="half-year">每半年</option>
                    <option value="quarterly">每季</option>
                    <option value="monthly">每月</option>
                </select>
            </div>
            
            <div style="margin-bottom: 16px;">
                <div style="font-size: 14px; color: #666; margin-bottom: 8px;">购买时间</div>
                <input type="date" id="record-date" class="form-input" value="${currentDate}" style="width: 100%;">
            </div>
            
            <div style="margin-bottom: 24px;">
                <div style="font-size: 14px; color: #666; margin-bottom: 8px;">请输入购买金额</div>
                <input type="number" id="record-amount" class="form-input" placeholder="0" min="0" step="0.01" style="width: 100%;">
            </div>
            
            <div style="display: flex; gap: 12px;">
                <button class="confirm-btn" style="background: #f5f5f5; color: #666;" onclick="closeModal()">关闭</button>
                <button class="confirm-btn" onclick="updateSubscriptionRecord(${year})">更新</button>
            </div>
        </div>
    `;
    showModal('record-edit', '', content);
}

function updateSubscriptionRecord(year) {
    const period = document.getElementById('record-period').value;
    const date = document.getElementById('record-date').value;
    const amount = parseFloat(document.getElementById('record-amount').value) || 0;
    
    closeModal();
    closeModal();
    
    alert(`已更新 ${year} 年订阅记录：¥${amount.toFixed(2)}`);
}

function showAddSubscriptionFeeModal() {
    const currentDate = new Date().toISOString().split('T')[0];
    const content = `
        <div style="padding: 20px;">
            <h3 style="text-align: center; margin-bottom: 24px; font-size: 18px; font-weight: 600;">添加附加费用</h3>
            
            <div style="margin-bottom: 16px;">
                <div style="font-size: 14px; color: #666; margin-bottom: 8px;">标题</div>
                <input type="text" id="sub-fee-title" class="form-input" placeholder="例如：购买配件、维修费用等" style="width: 100%;">
            </div>
            
            <div style="margin-bottom: 16px;">
                <div style="font-size: 14px; color: #666; margin-bottom: 8px;">金额</div>
                <input type="number" id="sub-fee-amount" class="form-input" placeholder="0.00" min="0" step="0.01" style="width: 100%;">
            </div>
            
            <div style="margin-bottom: 24px;">
                <div style="font-size: 14px; color: #666; margin-bottom: 8px;">购买日期</div>
                <input type="date" id="sub-fee-date" class="form-input" value="${currentDate}" style="width: 100%;">
            </div>
            
            <div style="display: flex; gap: 12px;">
                <button class="confirm-btn" style="background: #f5f5f5; color: #666;" onclick="closeModal()">关闭</button>
                <button class="confirm-btn" onclick="addSubscriptionFee()">添加</button>
            </div>
        </div>
    `;
    showModal('sub-fee', '', content);
}

function addSubscriptionFee() {
    const title = document.getElementById('sub-fee-title').value;
    const amount = parseFloat(document.getElementById('sub-fee-amount').value) || 0;
    const date = document.getElementById('sub-fee-date').value;
    
    if (!title) {
        alert('请填写标题');
        return;
    }
    
    const container = document.getElementById('subscription-fees-container');
    const feeId = Date.now();
    const feeHtml = `
        <div class="fee-item" id="sub-fee-${feeId}">
            <div class="fee-info">
                <div class="fee-name">${title}</div>
                <div class="fee-meta">¥${amount.toFixed(2)} · ${date}</div>
            </div>
            <button class="fee-delete" onclick="removeSubscriptionFee(${feeId})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
    container.innerHTML = feeHtml;
    closeModal();
}

function removeSubscriptionFee(feeId) {
    const container = document.getElementById('subscription-fees-container');
    const feeItem = document.getElementById(`sub-fee-${feeId}`);
    if (feeItem) {
        feeItem.remove();
        if (container.children.length === 0) {
            container.innerHTML = `
                <div class="empty-fee">
                    <div class="empty-icon">📝</div>
                    <div class="empty-text">添加附加费用</div>
                    <div class="empty-desc">记录额外支出</div>
                </div>
            `;
        }
    }
}

function saveSubscription() {
    const name = document.getElementById('subscription-name').value;
    const price = parseFloat(document.getElementById('subscription-price').value) || 0;
    const tag = document.getElementById('subscription-tag').value;
    const purchaseType = document.getElementById('subscription-purchase-type').value;
    const purchaseDate = document.getElementById('subscription-purchase-date').value;
    const period = document.getElementById('subscription-period').value;
    const hasEndDate = document.getElementById('subscription-has-end-date').checked;
    const endDate = document.getElementById('subscription-end-date')?.value || '';
    const note = document.getElementById('subscription-note')?.value || '';
    
    const fees = [];
    const feeItems = document.querySelectorAll('.fee-item');
    feeItems.forEach(item => {
        const feeName = item.querySelector('.fee-name')?.value || item.querySelector('.fee-info .fee-name')?.textContent;
        const feeAmountText = item.querySelector('.fee-amount')?.value || item.querySelector('.fee-info .fee-meta')?.textContent;
        const feeDate = item.querySelector('.fee-date')?.value || '';
        
        let feeAmount = 0;
        if (feeAmountText) {
            const match = feeAmountText.match(/¥([\d.]+)/);
            feeAmount = match ? parseFloat(match[1]) : 0;
        }
        
        if (feeName && feeAmount > 0) {
            fees.push({ name: feeName, amount: feeAmount, date: feeDate });
        }
    });

    if (!name || !purchaseDate) {
        alert('请填写标题和购买日期');
        return;
    }

    const subscriptions = getStoredData('subscriptions');
    const subData = {
        name,
        price,
        tag,
        purchaseType,
        purchaseDate,
        period,
        hasEndDate,
        endDate,
        note,
        fees,
        records: []
    };
    
    if (currentEditId) {
        const index = subscriptions.findIndex(s => s.id === currentEditId);
        if (index !== -1) {
            subscriptions[index] = { ...subscriptions[index], ...subData };
        }
    } else {
        subscriptions.push({
            id: Date.now(),
            ...subData
        });
    }
    saveData('subscriptions', subscriptions);
    closeModal();
    loadSubscriptions();
    loadHome();
}

function loadSubscriptions() {
    const subscriptions = getStoredData('subscriptions');
    const container = document.getElementById('subscription-list');
    
    const totalPrice = subscriptions.reduce((sum, s) => sum + (s.price || 0), 0);
    const dailyCost = (totalPrice / 30).toFixed(2);
    
    document.getElementById('sub-total').textContent = totalPrice.toFixed(2);
    document.getElementById('sub-count').textContent = subscriptions.length;
    document.getElementById('sub-daily').textContent = dailyCost;

    if (subscriptions.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-subscript"></i>
                <p>还没有添加订阅</p>
            </div>
        `;
        return;
    }

    container.innerHTML = subscriptions.map(item => {
        const expireDate = calculateExpireDate(item);
        const days = calculateDaysUntil(expireDate);
        const isExpired = days < 0;
        const periodText = getPeriodText(item.period);
        return `
            <div class="subscription-card" onclick="showSubscriptionDetail(${item.id})">
                <div class="subscription-icon"><i class="fas fa-receipt"></i></div>
                <div class="subscription-info">
                    <div class="subscription-name">${item.name}</div>
                    <div class="subscription-price">¥${item.price}/${periodText}</div>
                </div>
                <div class="subscription-days ${isExpired ? 'expired' : ''}">
                    <div class="subscription-days-value">${Math.abs(days)}</div>
                    <div class="subscription-days-label">${isExpired ? '已过期' : '天后过期'}</div>
                </div>
            </div>
        `;
    }).join('');
}

function calculateExpireDate(item) {
    if (item.hasEndDate && item.endDate) {
        return item.endDate;
    }
    
    if (!item.purchaseDate) {
        return new Date().toISOString().split('T')[0];
    }
    
    const purchase = new Date(item.purchaseDate);
    let expire = new Date(purchase);
    
    switch(item.period) {
        case 'yearly':
            expire.setFullYear(expire.getFullYear() + 1);
            break;
        case 'half-year':
            expire.setMonth(expire.getMonth() + 6);
            break;
        case 'quarterly':
            expire.setMonth(expire.getMonth() + 3);
            break;
        case 'monthly':
            expire.setMonth(expire.getMonth() + 1);
            break;
        case 'fixed':
        default:
            if (item.endDate) return item.endDate;
            return item.purchaseDate;
    }
    
    return expire.toISOString().split('T')[0];
}

function getPeriodText(period) {
    switch(period) {
        case 'yearly': return '年';
        case 'half-year': return '半年';
        case 'quarterly': return '季';
        case 'monthly': return '月';
        case 'fixed': return '次';
        default: return '月';
    }
}

function showSubscriptionDetail(id) {
    const subscriptions = getStoredData('subscriptions');
    const item = subscriptions.find(s => s.id === id);
    if (!item) return;

    const days = calculateDaysUntil(item.date);
    const isExpired = days < 0;

    const content = `
        <div style="margin-bottom: 20px;">
            <h3 style="color: #333; margin-bottom: 16px;">${item.name}</h3>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                <div style="background: #f9f9f9; padding: 12px; border-radius: 10px;">
                    <div style="color: #888; font-size: 13px;">订阅价格</div>
                    <div style="font-size: 20px; font-weight: 600;">¥${item.price}/月</div>
                </div>
                <div style="background: #f9f9f9; padding: 12px; border-radius: 10px;">
                    <div style="color: #888; font-size: 13px;">到期状态</div>
                    <div style="font-size: 20px; font-weight: 600; ${isExpired ? 'color: #ff6b6b' : ''}">${isExpired ? '已过期' : `${days}天后过期`}</div>
                </div>
            </div>
            <div style="margin-top: 12px; background: #f9f9f9; padding: 12px; border-radius: 10px;">
                <div style="color: #888; font-size: 13px;">到期日期</div>
                <div style="font-size: 16px; font-weight: 600;">${item.date}</div>
            </div>
        </div>
        <div style="display: flex; gap: 12px;">
            <button class="confirm-btn" onclick="editSubscription(${id})">编辑</button>
            <button class="confirm-btn" onclick="deleteSubscription(${id})">删除</button>
        </div>
    `;
    showDetailModal(item.name, content);
}

function editSubscription(id) {
    const subscriptions = getStoredData('subscriptions');
    const item = subscriptions.find(s => s.id === id);
    closeDetailModal();
    showSubscriptionModal(item);
}

function deleteSubscription(id) {
    const subscriptions = getStoredData('subscriptions');
    const filtered = subscriptions.filter(s => s.id !== id);
    saveData('subscriptions', filtered);
    closeDetailModal();
    loadSubscriptions();
    loadHome();
}

function showPlanModal(editItem = null) {
    const title = editItem ? '编辑计划' : '添加计划';
    const planType = editItem?.planType || 'long-term';
    const tags = editItem?.tags || ['全部'];
    const currentTag = editItem?.tag || '全部';
    
    const content = `
        <div class="plan-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-tag"></i>
                    <span>标签</span>
                </div>
                <div class="tag-select-wrapper">
                    <select id="plan-tag" class="form-select">
                        ${tags.map(t => `<option value="${t}" ${currentTag === t ? 'selected' : ''}>${t}</option>`).join('')}
                    </select>
                    <button class="add-tag-btn" onclick="showAddPlanTagModal()">+</button>
                </div>
            </div>
        </div>
        
        <div class="plan-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-calendar-check"></i>
                    <span>计划类型</span>
                </div>
                <select id="plan-type" class="form-select">
                    <option value="long-term" ${planType === 'long-term' ? 'selected' : ''}>长期计划</option>
                    <option value="yearly" ${planType === 'yearly' ? 'selected' : ''}>年度计划</option>
                </select>
            </div>
        </div>
        
        <div class="plan-form-section">
            <div class="form-row">
                <div class="form-label">
                    <i class="fas fa-file-text"></i>
                    <span>标题</span>
                </div>
                <input type="text" id="plan-name" class="form-input" value="${editItem?.name || ''}" placeholder="请输入标题">
            </div>
        </div>
        
        <div class="plan-form-section">
            <textarea id="plan-description" class="form-textarea" placeholder="备注...">${editItem?.description || ''}</textarea>
        </div>
    `;
    showModal('plan', title, content, editItem?.id);
}

function showAddPlanTagModal() {
    const newTag = prompt('请输入新标签名称：');
    if (newTag && newTag.trim()) {
        const select = document.getElementById('plan-tag');
        const option = document.createElement('option');
        option.value = newTag.trim();
        option.textContent = newTag.trim();
        option.selected = true;
        select.appendChild(option);
    }
}

function savePlan() {
    const name = document.getElementById('plan-name').value;
    const description = document.getElementById('plan-description').value;
    const tag = document.getElementById('plan-tag').value;
    const planType = document.getElementById('plan-type').value;

    if (!name) {
        alert('请填写计划名称');
        return;
    }

    const plans = getStoredData('plans');
    if (currentEditId) {
        const index = plans.findIndex(p => p.id === currentEditId);
        if (index !== -1) {
            plans[index] = { ...plans[index], name, description, tag, planType };
        }
    } else {
        plans.push({
            id: Date.now(),
            name,
            description,
            tag,
            planType,
            tasks: []
        });
    }
    saveData('plans', plans);
    closeModal();
    loadPlans();
    loadHome();
}

function loadPlans() {
    const plans = getStoredData('plans');
    const container = document.getElementById('plan-list');

    if (plans.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-tasks"></i>
                <p>还没有添加计划</p>
            </div>
        `;
        return;
    }

    container.innerHTML = plans.map(item => {
        const completed = item.tasks.filter(t => t.completed).length;
        const total = item.tasks.length;
        const progress = total > 0 ? (completed / total) * 100 : 0;
        const planTypeText = item.planType === 'yearly' ? '年度计划' : '长期计划';
        return `
            <div class="card" onclick="showPlanDetail(${item.id})">
                <div class="card-header">
                    <span class="card-title">${item.name}</span>
                    <div class="card-icon plan"><i class="fas fa-tasks"></i></div>
                </div>
                <div class="card-label">${planTypeText}</div>
                ${total > 0 ? `
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progress}%"></div>
                    </div>
                    <div style="font-size: 14px; color: #888;">${completed}/${total} 已完成</div>
                ` : `<div style="font-size: 13px; color: #999;">暂无任务</div>`}
                ${item.description ? `<p class="card-date">${item.description}</p>` : ''}
            </div>
        `;
    }).join('');
}

function showPlanDetail(id) {
    const plans = getStoredData('plans');
    const item = plans.find(p => p.id === id);
    if (!item) return;

    const completed = item.tasks.filter(t => t.completed).length;
    const total = item.tasks.length;
    const progress = total > 0 ? (completed / total) * 100 : 0;

    const content = `
        <div style="margin-bottom: 20px;">
            <h3 style="color: #333; margin-bottom: 16px;">${item.name}</h3>
            ${item.description ? `<p style="color: #666; margin-bottom: 16px;">${item.description}</p>` : ''}
            ${total > 0 ? `
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${progress}%"></div>
                </div>
                <div style="font-size: 14px; color: #888; margin-bottom: 16px;">${completed}/${total} 已完成</div>
            ` : ''}
            <div class="plan-tasks">
                ${item.tasks.map(task => `
                    <div class="plan-task">
                        <div class="task-checkbox ${task.completed ? 'checked' : ''}" onclick="toggleTask(${item.id}, ${task.id})">
                            ${task.completed ? '<i class="fas fa-check"></i>' : ''}
                        </div>
                        <span class="task-text ${task.completed ? 'completed' : ''}">${task.text}</span>
                        <span class="delete-btn" onclick="deleteTask(${item.id}, ${task.id})"><i class="fas fa-trash"></i></span>
                    </div>
                `).join('')}
                ${item.tasks.length === 0 ? '<p style="color: #888; text-align: center; padding: 20px;">暂无任务，点击下方按钮添加</p>' : ''}
            </div>
        </div>
        <div style="display: flex; gap: 12px;">
            <button class="confirm-btn" onclick="showAddTaskModal(${item.id})">+ 添加任务</button>
            <button class="confirm-btn" onclick="editPlan(${id})">编辑计划</button>
            <button class="confirm-btn" onclick="deletePlan(${id})">删除计划</button>
        </div>
    `;
    showDetailModal(item.name, content);
}

function showAddTaskModal(planId) {
    const content = `
        <div class="form-group">
            <label>任务内容</label>
            <input type="text" id="task-text" placeholder="输入任务内容">
        </div>
    `;
    currentEditId = planId;
    showModal('task', '添加任务', content);
}

function saveTask() {
    const text = document.getElementById('task-text').value;
    if (!text.trim()) {
        alert('请填写任务内容');
        return;
    }

    const plans = getStoredData('plans');
    const planId = currentEditId;
    const index = plans.findIndex(p => p.id === planId);
    if (index !== -1) {
        plans[index].tasks.push({
            id: Date.now(),
            text,
            completed: false
        });
        saveData('plans', plans);
    }
    closeModal();
    showPlanDetail(planId);
}

function toggleTask(planId, taskId) {
    const plans = getStoredData('plans');
    const planIndex = plans.findIndex(p => p.id === planId);
    if (planIndex !== -1) {
        const taskIndex = plans[planIndex].tasks.findIndex(t => t.id === taskId);
        if (taskIndex !== -1) {
            plans[planIndex].tasks[taskIndex].completed = !plans[planIndex].tasks[taskIndex].completed;
            saveData('plans', plans);
            showPlanDetail(planId);
        }
    }
}

function deleteTask(planId, taskId) {
    const plans = getStoredData('plans');
    const planIndex = plans.findIndex(p => p.id === planId);
    if (planIndex !== -1) {
        plans[planIndex].tasks = plans[planIndex].tasks.filter(t => t.id !== taskId);
        saveData('plans', plans);
        showPlanDetail(planId);
    }
}

function editPlan(id) {
    const plans = getStoredData('plans');
    const item = plans.find(p => p.id === id);
    closeDetailModal();
    showPlanModal(item);
}

function deletePlan(id) {
    const plans = getStoredData('plans');
    const filtered = plans.filter(p => p.id !== id);
    saveData('plans', filtered);
    closeDetailModal();
    loadPlans();
    loadHome();
}

const pixelCharacters = [
    { id: 1, name: '小开心', emoji: '😊', description: '充满活力的小家伙，喜欢微笑', targetCount: 10 },
    { id: 2, name: '小星星', emoji: '✨', description: '闪闪发光的小可爱', targetCount: 20 },
    { id: 3, name: '小爱心', emoji: '🥰', description: '温柔善良的小天使', targetCount: 30 },
    { id: 4, name: '小花朵', emoji: '🌸', description: '甜美可爱的小花仙子', targetCount: 40 },
    { id: 5, name: '小彩虹', emoji: '🌈', description: '五彩斑斓的小精灵', targetCount: 50 },
    { id: 6, name: '小月亮', emoji: '🌙', description: '安静优雅的月光精灵', targetCount: 60 },
    { id: 7, name: '小猫咪', emoji: '🐱', description: '软萌可爱的小猫咪', targetCount: 70 },
    { id: 8, name: '小兔子', emoji: '🐰', description: '蹦蹦跳跳的小兔子', targetCount: 80 },
    { id: 9, name: '小熊猫', emoji: '🐼', description: '憨厚可爱的小熊猫', targetCount: 90 },
    { id: 10, name: '小太阳', emoji: '☀️', description: '温暖明亮的小太阳', targetCount: 100 }
];

function getUnlockedPixels() {
    const unlocked = getStoredData('unlockedPixels') || [];
    return unlocked;
}

function saveUnlockedPixels(pixels) {
    saveData('unlockedPixels', pixels);
}

function checkPixelUnlock() {
    const records = getStoredData('lifeRecords');
    const unlocked = getUnlockedPixels();
    const newlyUnlocked = [];
    
    let totalCount = 0;
    records.forEach(record => {
        totalCount += record.count || 0;
    });
    
    pixelCharacters.forEach(char => {
        if (totalCount >= char.targetCount && !unlocked.includes(char.id)) {
            unlocked.push(char.id);
            newlyUnlocked.push(char);
        }
    });
    
    if (newlyUnlocked.length > 0) {
        saveUnlockedPixels(unlocked);
        loadLifeRecords();
        loadHome();
        
        newlyUnlocked.forEach(char => {
            showUnlockNotification(char);
        });
    }
}

function showUnlockNotification(char) {
    const notification = document.createElement('div');
    notification.className = 'pixel-unlock-notification';
    notification.innerHTML = `
        <span style="font-size: 32px;">${char.emoji}</span>
        <div>
            <div style="font-weight: 600; font-size: 16px;">恭喜解锁！</div>
            <div style="opacity: 0.9; font-size: 14px;">获得像素小人: ${char.name}</div>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('fade-out');
        setTimeout(() => {
            notification.remove();
        }, 500);
    }, 2500);
}

function showPixelCollection() {
    const unlocked = getUnlockedPixels();
    
    const content = `
        <div class="pixel-header">
            <h3>🎮 像素小人收集</h3>
            <p>收集可爱的像素小人，完成打卡目标即可解锁！</p>
        </div>
        
        <div class="collection-progress">
            <div class="progress-bar-container">
                <div class="progress-bar-fill" style="width: ${(unlocked.length / pixelCharacters.length) * 100}%"></div>
            </div>
            <span class="progress-text">${unlocked.length}/${pixelCharacters.length}</span>
        </div>
        
        <div class="pixel-grid">
            ${pixelCharacters.map(char => {
                const isUnlocked = unlocked.includes(char.id);
                return `
                    <div class="pixel-item ${isUnlocked ? 'unlocked' : 'locked'}" onclick="${isUnlocked ? `showPixelDetail(${char.id})` : ''}">
                        <div class="pixel-avatar">${isUnlocked ? char.emoji : '🔒'}</div>
                        <div class="pixel-name">${isUnlocked ? char.name : '???'}</div>
                    </div>
                `;
            }).join('')}
        </div>
        
        <div style="padding: 0 16px 16px;">
            <div style="background: #f9f9f9; padding: 12px; border-radius: 10px;">
                <div style="font-size: 13px; color: #888; margin-bottom: 8px;">💡 收集提示</div>
                <div style="font-size: 12px; color: #666; line-height: 1.5;">
                    为打卡事项设置目标次数，当打卡达到目标时即可解锁对应的像素小人！目标越高，解锁的小人越稀有哦~
                </div>
            </div>
        </div>
    `;
    
    const modal = document.createElement('div');
    modal.id = 'pixel-modal';
    modal.className = 'modal pixel-collection-modal';
    modal.innerHTML = `
        <div class="modal-header">
            <button class="close-btn" onclick="closePixelModal()">&times;</button>
            <h3 id="pixel-modal-title">像素小人收集</h3>
        </div>
        <div id="pixel-modal-body" class="modal-body">${content}</div>
        <div class="modal-footer">
            <button class="confirm-btn" onclick="closePixelModal()">关闭</button>
        </div>
    `;
    
    document.body.appendChild(modal);
    document.getElementById('modal-overlay').style.display = 'block';
    modal.style.display = 'block';
}

function closePixelModal() {
    document.getElementById('modal-overlay').style.display = 'none';
    const modal = document.getElementById('pixel-modal');
    if (modal) {
        modal.remove();
    }
}

function showPixelDetail(charId) {
    const char = pixelCharacters.find(c => c.id === charId);
    if (!char) return;
    
    const content = `
        <div class="pixel-detail-content">
            <div class="pixel-detail-avatar">${char.emoji}</div>
            <div class="pixel-detail-name">${char.name}</div>
            <div class="pixel-detail-desc">${char.description}</div>
            <div class="pixel-detail-condition">
                🎯 解锁条件：累计打卡 <strong>${char.targetCount}</strong> 次
            </div>
        </div>
    `;
    
    const modal = document.createElement('div');
    modal.id = 'pixel-detail-modal';
    modal.className = 'modal pixel-detail-modal';
    modal.innerHTML = `
        <div class="modal-header">
            <button class="close-btn" onclick="closePixelDetailModal()">&times;</button>
            <h3 id="pixel-detail-title">${char.name}</h3>
        </div>
        <div id="pixel-detail-body" class="modal-body">${content}</div>
        <div class="modal-footer">
            <button class="confirm-btn" onclick="closePixelDetailModal()">关闭</button>
        </div>
    `;
    
    document.body.appendChild(modal);
    document.getElementById('modal-overlay').style.display = 'block';
    modal.style.display = 'block';
}

function closePixelDetailModal() {
    document.getElementById('modal-overlay').style.display = 'none';
    const modal = document.getElementById('pixel-detail-modal');
    if (modal) {
        modal.remove();
    }
}

function incrementLifeCount(id) {
    const records = getStoredData('lifeRecords');
    const index = records.findIndex(r => r.id === id);
    if (index !== -1) {
        records[index].count++;
        saveData('lifeRecords', records);
        
        loadLifeRecords();
        loadHome();
        
        checkPixelUnlock();
        checkDailyCheckin();
        
        showThumbsUp();
        soundManager.playSuccess();
    }
}

function checkDailyCheckin() {
    const lastCheckin = localStorage.getItem('lastCheckinDate');
    const today = new Date().toISOString().split('T')[0];
    
    let streak = parseInt(localStorage.getItem('checkinStreak') || '0');
    
    if (lastCheckin === today) {
        return;
    }
    
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    if (lastCheckin === yesterdayStr) {
        streak++;
    } else {
        streak = 1;
    }
    
    localStorage.setItem('lastCheckinDate', today);
    localStorage.setItem('checkinStreak', streak.toString());
    
    checkAchievement('checkin', streak);
    
    if (streak > 1) {
        showToast(`🎊 连续打卡 ${streak} 天！`, 'success');
    } else {
        showToast('✅ 今日打卡成功！', 'success');
    }
}

function showGameModal() {
    document.getElementById('modal-overlay').style.display = 'block';
    document.getElementById('game-modal').style.display = 'block';
}

function closeGameModal() {
    document.getElementById('modal-overlay').style.display = 'none';
    document.getElementById('game-modal').style.display = 'none';
}

function startFishingGame() {
    closeGameModal();
    document.getElementById('modal-overlay').style.display = 'block';
    document.getElementById('fishing-game-modal').style.display = 'block';
    initFishingGame();
}

function closeFishingGame() {
    document.getElementById('modal-overlay').style.display = 'none';
    document.getElementById('fishing-game-modal').style.display = 'none';
    
    checkAchievement('fishing', fishCount);
    
    stopFishingGame();
}

let fishingGameInterval = null;
let fishingCanvas = null;
let fishingCtx = null;
let catImage = null;
let fishImages = [];
let waveOffset = 0;

let cat = { x: 300, y: 80 };
let fishingLine = { x: 300, y: 120, length: 0, maxLength: 250, state: 'idle', speed: 8 };
let fishes = [];
let mousePos = { x: 300, y: 120 };

function initFishingGame() {
    fishingCanvas = document.getElementById('fishing-canvas');
    fishingCtx = fishingCanvas.getContext('2d');
    fishCount = 0;
    document.getElementById('fish-count').textContent = fishCount;
    
    cat = { x: 300, y: 80 };
    fishingLine = { x: 300, y: 120, length: 0, maxLength: 250, state: 'idle', speed: 8 };
    fishes = [];
    
    if (!catImage) {
        catImage = new Image();
        catImage.src = 'xiaomao.jfif';
    }
    
    if (fishImages.length === 0) {
        for (let i = 1; i <= 6; i++) {
            const img = new Image();
            img.src = i + '.png';
            fishImages.push(img);
        }
    }
    
    for (let i = 0; i < 8; i++) {
        fishes.push(createFish());
    }
    
    fishingCanvas.addEventListener('mousemove', handleMouseMove);
    fishingCanvas.addEventListener('click', handleMouseClick);
    fishingCanvas.addEventListener('touchmove', handleFishingTouchMove, { passive: false });
    fishingCanvas.addEventListener('touchstart', handleFishingTouchStart, { passive: false });
    
    fishingGameInterval = setInterval(updateFishingGame, 16);
}

function createFish() {
    return {
        x: Math.random() * 550 + 25,
        y: Math.random() * 150 + 200,
        size: Math.random() * 20 + 15,
        speed: Math.random() * 2 + 1,
        direction: Math.random() > 0.5 ? 1 : -1,
        imageIndex: Math.floor(Math.random() * 6),
        caught: false
    };
}

function handleMouseMove(e) {
    const rect = fishingCanvas.getBoundingClientRect();
    mousePos.x = e.clientX - rect.left;
    mousePos.y = e.clientY - rect.top;
    
    if (fishingLine.state === 'idle') {
        fishingLine.x = mousePos.x;
    }
}

function handleMouseClick(e) {
    if (fishingLine.state === 'idle') {
        fishingLine.state = 'dropping';
    }
}

function handleFishingTouchMove(e) {
    e.preventDefault();
    const rect = fishingCanvas.getBoundingClientRect();
    const touch = e.touches[0];
    mousePos.x = touch.clientX - rect.left;
    mousePos.y = touch.clientY - rect.top;
    
    if (fishingLine.state === 'idle') {
        fishingLine.x = mousePos.x;
    }
}

function handleFishingTouchStart(e) {
    e.preventDefault();
    if (fishingLine.state === 'idle') {
        fishingLine.state = 'dropping';
    }
}

function updateFishingGame() {
    updateFishes();
    updateFishingLine();
    drawFishingGame();
}

function updateFishes() {
    fishes.forEach(fish => {
        if (!fish.caught) {
            fish.x += fish.speed * fish.direction;
            
            if (fish.x < fish.size || fish.x > 600 - fish.size) {
                fish.direction *= -1;
            }
        }
    });
}

function updateFishingLine() {
    if (fishingLine.state === 'dropping') {
        fishingLine.length += fishingLine.speed;
        
        if (fishingLine.length >= fishingLine.maxLength) {
            fishingLine.state = 'retracting';
        }
        
        checkFishCollision();
    } else if (fishingLine.state === 'retracting') {
        fishingLine.length -= fishingLine.speed;
        
        if (fishingLine.length <= 0) {
            fishingLine.length = 0;
            fishingLine.state = 'idle';
            
            const caughtFish = fishes.find(f => f.caught);
            if (caughtFish) {
                fishCount++;
                document.getElementById('fish-count').textContent = fishCount;
                fishes = fishes.filter(f => !f.caught);
                fishes.push(createFish());
            }
        }
    }
}

function checkFishCollision() {
    const hookX = fishingLine.x;
    const hookY = fishingLine.y + fishingLine.length;
    
    fishes.forEach(fish => {
        if (!fish.caught) {
            const dx = hookX - fish.x;
            const dy = hookY - fish.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < fish.size) {
                fish.caught = true;
                fishingLine.state = 'retracting';
            }
        }
    });
}

function drawFishingGame() {
    fishingCtx.clearRect(0, 0, 600, 400);
    
    drawBackground();
    drawFishes();
    drawCat();
    drawFishingLine();
}

function drawBackground() {
    const gradient = fishingCtx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(0.3, '#87CEEB');
    gradient.addColorStop(0.35, '#A0E7E5');
    gradient.addColorStop(0.5, '#B4F8C8');
    gradient.addColorStop(1, '#7ED957');
    fishingCtx.fillStyle = gradient;
    fishingCtx.fillRect(0, 0, 600, 400);
    
    fishingCtx.fillStyle = '#5D9B4E';
    fishingCtx.fillRect(0, 0, 600, 120);
    
    fishingCtx.fillStyle = '#4A8A3E';
    fishingCtx.fillRect(0, 100, 600, 20);
    
    drawGrass();
    drawWaves();
}

function drawGrass() {
    fishingCtx.strokeStyle = '#4CAF50';
    fishingCtx.lineWidth = 2;
    
    for (let i = 0; i < 60; i++) {
        const x = Math.random() * 600;
        const height = Math.random() * 15 + 5;
        const offset = Math.sin(Date.now() / 500 + x / 20) * 2;
        
        fishingCtx.beginPath();
        fishingCtx.moveTo(x, 100);
        fishingCtx.quadraticCurveTo(x + offset, 100 - height / 2, x + offset * 1.5, 100 - height);
        fishingCtx.stroke();
    }
    
    fishingCtx.strokeStyle = '#388E3C';
    for (let i = 0; i < 30; i++) {
        const x = Math.random() * 600;
        const height = Math.random() * 10 + 3;
        const offset = Math.cos(Date.now() / 400 + x / 15) * 1.5;
        
        fishingCtx.beginPath();
        fishingCtx.moveTo(x, 100);
        fishingCtx.quadraticCurveTo(x + offset, 100 - height / 2, x + offset * 1.2, 100 - height);
        fishingCtx.stroke();
    }
}

function drawWaves() {
    waveOffset += 0.05;
    
    fishingCtx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    fishingCtx.lineWidth = 2;
    
    for (let wave = 0; wave < 4; wave++) {
        const y = 130 + wave * 50;
        const amplitude = 3 + wave;
        const frequency = 0.02 + wave * 0.005;
        
        fishingCtx.beginPath();
        fishingCtx.moveTo(0, y);
        
        for (let x = 0; x <= 600; x += 5) {
            const yOffset = Math.sin(x * frequency + waveOffset + wave * Math.PI / 2) * amplitude;
            fishingCtx.lineTo(x, y + yOffset);
        }
        
        fishingCtx.stroke();
    }
    
    fishingCtx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    for (let ripple = 0; ripple < 3; ripple++) {
        const y = 150 + ripple * 70;
        const amplitude = 2;
        const frequency = 0.03;
        
        fishingCtx.beginPath();
        fishingCtx.moveTo(0, y);
        
        for (let x = 0; x <= 600; x += 3) {
            const yOffset = Math.sin(x * frequency + waveOffset * 1.5 + ripple) * amplitude;
            fishingCtx.lineTo(x, y + yOffset);
        }
        
        fishingCtx.lineTo(600, 400);
        fishingCtx.lineTo(0, 400);
        fishingCtx.closePath();
        fishingCtx.fill();
    }
}

function drawFishes() {
    fishes.forEach(fish => {
        fishingCtx.save();
        fishingCtx.translate(fish.x, fish.y);
        
        if (fish.caught) {
            fishingCtx.translate(0, -fishingLine.length + (fishingLine.y + fishingLine.length - fish.y));
        }
        
        if (fish.direction < 0) {
            fishingCtx.scale(-1, 1);
        }
        
        const img = fishImages[fish.imageIndex];
        if (img && img.complete) {
            fishingCtx.drawImage(img, -fish.size, -fish.size * 0.6, fish.size * 2, fish.size * 1.2);
        } else {
            fishingCtx.fillStyle = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#95E1D3', '#F38181', '#A8E6CF'][fish.imageIndex || 0];
            fishingCtx.beginPath();
            fishingCtx.ellipse(0, 0, fish.size, fish.size * 0.6, 0, 0, Math.PI * 2);
            fishingCtx.fill();
            
            fishingCtx.fillStyle = '#333';
            fishingCtx.beginPath();
            fishingCtx.arc(fish.size * 0.5, -fish.size * 0.2, fish.size * 0.15, 0, Math.PI * 2);
            fishingCtx.fill();
            
            fishingCtx.fillStyle = '#FF6B6B';
            fishingCtx.beginPath();
            fishingCtx.moveTo(-fish.size * 0.8, 0);
            fishingCtx.lineTo(-fish.size * 1.2, -fish.size * 0.3);
            fishingCtx.lineTo(-fish.size * 1.2, fish.size * 0.3);
            fishingCtx.closePath();
            fishingCtx.fill();
        }
        
        fishingCtx.restore();
    });
}

function drawCat() {
    fishingCtx.save();
    if (catImage && catImage.complete) {
        fishingCtx.drawImage(catImage, cat.x - 40, cat.y - 50, 80, 80);
    } else {
        fishingCtx.fillStyle = '#FFD700';
    fishingCtx.beginPath();
    fishingCtx.ellipse(cat.x, cat.y - 15, 35, 30, 0, 0, Math.PI * 2);
    fishingCtx.fill();
    
    fishingCtx.fillStyle = '#FFA500';
    fishingCtx.beginPath();
    fishingCtx.moveTo(cat.x - 40, cat.y - 40);
    fishingCtx.quadraticCurveTo(cat.x - 35, cat.y - 70, cat.x - 20, cat.y - 45);
    fishingCtx.quadraticCurveTo(cat.x - 30, cat.y - 50, cat.x - 40, cat.y - 40);
    fishingCtx.fill();
    
    fishingCtx.beginPath();
    fishingCtx.moveTo(cat.x + 40, cat.y - 40);
    fishingCtx.quadraticCurveTo(cat.x + 35, cat.y - 70, cat.x + 20, cat.y - 45);
    fishingCtx.quadraticCurveTo(cat.x + 30, cat.y - 50, cat.x + 40, cat.y - 40);
    fishingCtx.fill();
    
    fishingCtx.fillStyle = '#FFE4B5';
    fishingCtx.beginPath();
    fishingCtx.ellipse(cat.x, cat.y - 8, 20, 15, 0, 0, Math.PI * 2);
    fishingCtx.fill();
    
    fishingCtx.fillStyle = '#FFFFFF';
    fishingCtx.beginPath();
    fishingCtx.ellipse(cat.x - 12, cat.y - 22, 8, 6, -0.2, 0, Math.PI * 2);
    fishingCtx.fill();
    fishingCtx.beginPath();
    fishingCtx.ellipse(cat.x + 12, cat.y - 22, 8, 6, 0.2, 0, Math.PI * 2);
    fishingCtx.fill();
    
    fishingCtx.fillStyle = '#2C3E50';
    fishingCtx.beginPath();
    fishingCtx.ellipse(cat.x - 10, cat.y - 22, 4, 5, 0, 0, Math.PI * 2);
    fishingCtx.fill();
    fishingCtx.beginPath();
    fishingCtx.ellipse(cat.x + 10, cat.y - 22, 4, 5, 0, 0, Math.PI * 2);
    fishingCtx.fill();
    
    fishingCtx.fillStyle = '#FFFFFF';
    fishingCtx.beginPath();
    fishingCtx.arc(cat.x - 8, cat.y - 24, 2, 0, Math.PI * 2);
    fishingCtx.fill();
    fishingCtx.beginPath();
    fishingCtx.arc(cat.x + 12, cat.y - 24, 2, 0, Math.PI * 2);
    fishingCtx.fill();
    
    fishingCtx.fillStyle = '#FF69B4';
    fishingCtx.beginPath();
    fishingCtx.moveTo(cat.x - 4, cat.y - 12);
    fishingCtx.quadraticCurveTo(cat.x, cat.y - 8, cat.x + 4, cat.y - 12);
    fishingCtx.quadraticCurveTo(cat.x, cat.y - 6, cat.x - 4, cat.y - 12);
    fishingCtx.fill();
    
    fishingCtx.strokeStyle = '#333';
    fishingCtx.lineWidth = 1.5;
    fishingCtx.beginPath();
    fishingCtx.moveTo(cat.x - 6, cat.y - 5);
    fishingCtx.lineTo(cat.x - 3, cat.y - 2);
    fishingCtx.lineTo(cat.x, cat.y - 5);
    fishingCtx.stroke();
    fishingCtx.beginPath();
    fishingCtx.moveTo(cat.x, cat.y - 5);
    fishingCtx.lineTo(cat.x + 3, cat.y - 2);
    fishingCtx.lineTo(cat.x + 6, cat.y - 5);
    fishingCtx.stroke();
    
    fishingCtx.strokeStyle = '#333';
    fishingCtx.lineWidth = 1;
    fishingCtx.beginPath();
    fishingCtx.moveTo(cat.x - 30, cat.y - 5);
    fishingCtx.lineTo(cat.x - 50, cat.y - 8);
    fishingCtx.stroke();
    fishingCtx.beginPath();
    fishingCtx.moveTo(cat.x - 30, cat.y - 2);
    fishingCtx.lineTo(cat.x - 48, cat.y - 2);
    fishingCtx.stroke();
    fishingCtx.beginPath();
    fishingCtx.moveTo(cat.x - 30, cat.y + 1);
    fishingCtx.lineTo(cat.x - 50, cat.y + 4);
    fishingCtx.stroke();
    
    fishingCtx.beginPath();
    fishingCtx.moveTo(cat.x + 30, cat.y - 5);
    fishingCtx.lineTo(cat.x + 50, cat.y - 8);
    fishingCtx.stroke();
    fishingCtx.beginPath();
    fishingCtx.moveTo(cat.x + 30, cat.y - 2);
    fishingCtx.lineTo(cat.x + 48, cat.y - 2);
    fishingCtx.stroke();
    fishingCtx.beginPath();
    fishingCtx.moveTo(cat.x + 30, cat.y + 1);
    fishingCtx.lineTo(cat.x + 50, cat.y + 4);
    fishingCtx.stroke();
    
    fishingCtx.fillStyle = '#FFD700';
    fishingCtx.beginPath();
    fishingCtx.ellipse(cat.x - 45, cat.y + 5, 10, 8, -0.4, 0, Math.PI * 2);
    fishingCtx.fill();
    fishingCtx.beginPath();
    fishingCtx.ellipse(cat.x + 45, cat.y + 5, 10, 8, 0.4, 0, Math.PI * 2);
    fishingCtx.fill();
    
    fishingCtx.fillStyle = '#FFA500';
    fishingCtx.beginPath();
    fishingCtx.ellipse(cat.x - 45, cat.y + 5, 5, 4, -0.4, 0, Math.PI * 2);
    fishingCtx.fill();
    fishingCtx.beginPath();
    fishingCtx.ellipse(cat.x + 45, cat.y + 5, 5, 4, 0.4, 0, Math.PI * 2);
    fishingCtx.fill();
    }
    fishingCtx.restore();
}

function drawFishingLine() {
    fishingCtx.strokeStyle = '#8B4513';
    fishingCtx.lineWidth = 2;
    fishingCtx.beginPath();
    fishingCtx.moveTo(cat.x, cat.y + 10);
    fishingCtx.lineTo(fishingLine.x, fishingLine.y + fishingLine.length);
    fishingCtx.stroke();
    
    fishingCtx.fillStyle = '#333';
    fishingCtx.beginPath();
    fishingCtx.arc(fishingLine.x, fishingLine.y + fishingLine.length, 4, 0, Math.PI * 2);
    fishingCtx.fill();
}

function stopFishingGame() {
    if (fishingGameInterval) {
        clearInterval(fishingGameInterval);
        fishingGameInterval = null;
    }
    
    if (fishingCanvas) {
        fishingCanvas.removeEventListener('mousemove', handleMouseMove);
        fishingCanvas.removeEventListener('click', handleMouseClick);
    }
}

function startWhackMoleGame() {
    closeGameModal();
    document.getElementById('modal-overlay').style.display = 'block';
    document.getElementById('whack-mole-game-modal').style.display = 'block';
    initWhackMoleGame();
}

function closeWhackMoleGame() {
    document.getElementById('modal-overlay').style.display = 'none';
    document.getElementById('whack-mole-game-modal').style.display = 'none';
    stopWhackMoleGame();
}

function closeGameResult() {
    document.getElementById('modal-overlay').style.display = 'none';
    document.getElementById('game-result-modal').style.display = 'none';
}

const TETROMINOES = {
    I: {
        shape: [[1, 1, 1, 1]],
        color: '#00f5ff'
    },
    O: {
        shape: [[1, 1], [1, 1]],
        color: '#ffeb3b'
    },
    T: {
        shape: [[0, 1, 0], [1, 1, 1]],
        color: '#9c27b0'
    },
    S: {
        shape: [[0, 1, 1], [1, 1, 0]],
        color: '#4caf50'
    },
    Z: {
        shape: [[1, 1, 0], [0, 1, 1]],
        color: '#f44336'
    },
    J: {
        shape: [[1, 0, 0], [1, 1, 1]],
        color: '#2196f3'
    },
    L: {
        shape: [[0, 0, 1], [1, 1, 1]],
        color: '#ff9800'
    }
};

const BOARD_WIDTH = 10;
const BOARD_HEIGHT = 20;
const CELL_SIZE = 20;

let tetrisCanvas = null;
let tetrisCtx = null;
let nextCanvas = null;
let nextCtx = null;
let tetrisBoard = [];
let currentPiece = null;
let nextPiece = null;
let tetrisScore = 0;
let tetrisLevel = 1;
let tetrisLines = 0;
let tetrisInterval = null;
let isTetrisRunning = false;

function startTetrisGame() {
    document.getElementById('tetris-game-modal').style.display = 'block';
    initTetrisGame();
}

function closeTetrisGame() {
    document.getElementById('modal-overlay').style.display = 'none';
    document.getElementById('tetris-game-modal').style.display = 'none';
    stopTetrisGame();
}

function initTetrisGame() {
    tetrisCanvas = document.getElementById('tetris-canvas');
    tetrisCtx = tetrisCanvas.getContext('2d');
    nextCanvas = document.getElementById('tetris-next-canvas');
    nextCtx = nextCanvas.getContext('2d');
    
    tetrisScore = 0;
    tetrisLevel = 1;
    tetrisLines = 0;
    isTetrisRunning = false;
    
    document.getElementById('tetris-score').textContent = tetrisScore;
    document.getElementById('tetris-level').textContent = tetrisLevel;
    document.getElementById('tetris-lines').textContent = tetrisLines;
    
    initBoard();
    drawBoard();
    drawNextPiece();
    
    document.getElementById('start-tetris-btn').style.display = 'block';
    
    document.addEventListener('keydown', handleTetrisKeyDown);
}

function initBoard() {
    tetrisBoard = [];
    for (let y = 0; y < BOARD_HEIGHT; y++) {
        tetrisBoard[y] = [];
        for (let x = 0; x < BOARD_WIDTH; x++) {
            tetrisBoard[y][x] = null;
        }
    }
}

function createPiece(type) {
    const tetromino = TETROMINOES[type];
    return {
        shape: tetromino.shape.map(row => [...row]),
        color: tetromino.color,
        x: Math.floor((BOARD_WIDTH - tetromino.shape[0].length) / 2),
        y: 0
    };
}

function getRandomPiece() {
    const types = Object.keys(TETROMINOES);
    return createPiece(types[Math.floor(Math.random() * types.length)]);
}

function startTetrisGamePlay() {
    if (isTetrisRunning) return;
    
    isTetrisRunning = true;
    document.getElementById('start-tetris-btn').style.display = 'none';
    
    initBoard();
    tetrisScore = 0;
    tetrisLevel = 1;
    tetrisLines = 0;
    updateTetrisStats();
    
    currentPiece = getRandomPiece();
    nextPiece = getRandomPiece();
    
    drawBoard();
    drawPiece(currentPiece);
    drawNextPiece();
    
    soundManager.playGameStart();
    
    clearInterval(tetrisInterval);
    tetrisInterval = setInterval(updateTetris, 1000);
}

function stopTetrisGame() {
    isTetrisRunning = false;
    clearInterval(tetrisInterval);
    document.removeEventListener('keydown', handleTetrisKeyDown);
}

function handleTetrisKeyDown(e) {
    if (!isTetrisRunning) return;
    
    e.preventDefault();
    
    switch (e.key) {
        case 'ArrowLeft':
            movePiece(-1, 0);
            break;
        case 'ArrowRight':
            movePiece(1, 0);
            break;
        case 'ArrowDown':
            movePiece(0, 1);
            break;
        case 'ArrowUp':
            rotatePiece();
            break;
        case ' ':
            dropPiece();
            break;
    }
}

function tetrisMoveLeft() {
    if (isTetrisRunning) movePiece(-1, 0);
}

function tetrisMoveRight() {
    if (isTetrisRunning) movePiece(1, 0);
}

function tetrisMoveDown() {
    if (isTetrisRunning) movePiece(0, 1);
}

function tetrisRotate() {
    if (isTetrisRunning) rotatePiece();
}

function tetrisDrop() {
    if (isTetrisRunning) dropPiece();
}

function updateTetris() {
    if (!movePiece(0, 1)) {
        lockPiece();
        clearLines();
        spawnPiece();
    }
}

function movePiece(dx, dy) {
    const newX = currentPiece.x + dx;
    const newY = currentPiece.y + dy;
    
    if (!checkCollision(newX, newY, currentPiece.shape)) {
        currentPiece.x = newX;
        currentPiece.y = newY;
        drawBoard();
        drawPiece(currentPiece);
        return true;
    }
    return false;
}

function rotatePiece() {
    const rotated = rotateMatrix(currentPiece.shape);
    if (!checkCollision(currentPiece.x, currentPiece.y, rotated)) {
        currentPiece.shape = rotated;
        drawBoard();
        drawPiece(currentPiece);
    } else {
        for (let dx = -1; dx <= 1; dx++) {
            if (!checkCollision(currentPiece.x + dx, currentPiece.y, rotated)) {
                currentPiece.x += dx;
                currentPiece.shape = rotated;
                drawBoard();
                drawPiece(currentPiece);
                break;
            }
        }
    }
}

function rotateMatrix(matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    const rotated = [];
    for (let x = 0; x < cols; x++) {
        rotated[x] = [];
        for (let y = rows - 1; y >= 0; y--) {
            rotated[x].push(matrix[y][x]);
        }
    }
    return rotated;
}

function dropPiece() {
    while (movePiece(0, 1));
}

function checkCollision(x, y, shape) {
    for (let row = 0; row < shape.length; row++) {
        for (let col = 0; col < shape[row].length; col++) {
            if (shape[row][col]) {
                const newX = x + col;
                const newY = y + row;
                
                if (newX < 0 || newX >= BOARD_WIDTH || newY >= BOARD_HEIGHT) {
                    return true;
                }
                
                if (newY >= 0 && tetrisBoard[newY][newX]) {
                    return true;
                }
            }
        }
    }
    return false;
}

function lockPiece() {
    for (let row = 0; row < currentPiece.shape.length; row++) {
        for (let col = 0; col < currentPiece.shape[row].length; col++) {
            if (currentPiece.shape[row][col]) {
                const y = currentPiece.y + row;
                const x = currentPiece.x + col;
                if (y >= 0) {
                    tetrisBoard[y][x] = currentPiece.color;
                }
            }
        }
    }
}

function clearLines() {
    let clearedLines = 0;
    
    for (let y = BOARD_HEIGHT - 1; y >= 0; y--) {
        if (tetrisBoard[y].every(cell => cell !== null)) {
            tetrisBoard.splice(y, 1);
            tetrisBoard.unshift(new Array(BOARD_WIDTH).fill(null));
            clearedLines++;
            y++;
        }
    }
    
    if (clearedLines > 0) {
        const points = [0, 100, 300, 500, 800];
        tetrisScore += points[clearedLines] * tetrisLevel;
        tetrisLines += clearedLines;
        
        const newLevel = Math.floor(tetrisLines / 10) + 1;
        if (newLevel > tetrisLevel) {
            tetrisLevel = newLevel;
            clearInterval(tetrisInterval);
            tetrisInterval = setInterval(updateTetris, Math.max(100, 1000 - (tetrisLevel - 1) * 100));
        }
        
        soundManager.playClear();
        
        updateTetrisStats();
        drawBoard();
    }
}

function spawnPiece() {
    currentPiece = nextPiece;
    nextPiece = getRandomPiece();
    
    if (checkCollision(currentPiece.x, currentPiece.y, currentPiece.shape)) {
        gameOver();
        return;
    }
    
    drawNextPiece();
    drawPiece(currentPiece);
}

function gameOver() {
    isTetrisRunning = false;
    clearInterval(tetrisInterval);
    
    checkAchievement('tetris', tetrisScore);
    
    alert(`游戏结束！得分: ${tetrisScore}`);
    
    document.getElementById('start-tetris-btn').style.display = 'block';
}

function updateTetrisStats() {
    document.getElementById('tetris-score').textContent = tetrisScore;
    document.getElementById('tetris-level').textContent = tetrisLevel;
    document.getElementById('tetris-lines').textContent = tetrisLines;
}

function drawBoard() {
    tetrisCtx.fillStyle = '#1a1a2e';
    tetrisCtx.fillRect(0, 0, BOARD_WIDTH * CELL_SIZE, BOARD_HEIGHT * CELL_SIZE);
    
    for (let y = 0; y < BOARD_HEIGHT; y++) {
        for (let x = 0; x < BOARD_WIDTH; x++) {
            if (tetrisBoard[y][x]) {
                drawCell(x, y, tetrisBoard[y][x]);
            }
        }
    }
    
    tetrisCtx.strokeStyle = '#333';
    tetrisCtx.lineWidth = 1;
    for (let y = 0; y <= BOARD_HEIGHT; y++) {
        tetrisCtx.beginPath();
        tetrisCtx.moveTo(0, y * CELL_SIZE);
        tetrisCtx.lineTo(BOARD_WIDTH * CELL_SIZE, y * CELL_SIZE);
        tetrisCtx.stroke();
    }
    for (let x = 0; x <= BOARD_WIDTH; x++) {
        tetrisCtx.beginPath();
        tetrisCtx.moveTo(x * CELL_SIZE, 0);
        tetrisCtx.lineTo(x * CELL_SIZE, BOARD_HEIGHT * CELL_SIZE);
        tetrisCtx.stroke();
    }
}

function drawPiece(piece) {
    for (let row = 0; row < piece.shape.length; row++) {
        for (let col = 0; col < piece.shape[row].length; col++) {
            if (piece.shape[row][col]) {
                drawCell(piece.x + col, piece.y + row, piece.color);
            }
        }
    }
}

function drawCell(x, y, color) {
    const px = x * CELL_SIZE;
    const py = y * CELL_SIZE;
    
    tetrisCtx.fillStyle = color;
    tetrisCtx.fillRect(px + 1, py + 1, CELL_SIZE - 2, CELL_SIZE - 2);
    
    tetrisCtx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    tetrisCtx.fillRect(px + 1, py + 1, CELL_SIZE - 2, 4);
    tetrisCtx.fillRect(px + 1, py + 1, 4, CELL_SIZE - 2);
    
    tetrisCtx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    tetrisCtx.fillRect(px + CELL_SIZE - 5, py + 5, 4, CELL_SIZE - 6);
    tetrisCtx.fillRect(px + 5, py + CELL_SIZE - 5, CELL_SIZE - 6, 4);
}

function drawNextPiece() {
    nextCtx.fillStyle = '#1a1a2e';
    nextCtx.fillRect(0, 0, nextCanvas.width, nextCanvas.height);
    
    if (!nextPiece) return;
    
    const shape = nextPiece.shape;
    const offsetX = (nextCanvas.width - shape[0].length * CELL_SIZE) / 2;
    const offsetY = (nextCanvas.height - shape.length * CELL_SIZE) / 2;
    
    for (let row = 0; row < shape.length; row++) {
        for (let col = 0; col < shape[row].length; col++) {
            if (shape[row][col]) {
                const px = offsetX + col * CELL_SIZE;
                const py = offsetY + row * CELL_SIZE;
                
                nextCtx.fillStyle = nextPiece.color;
                nextCtx.fillRect(px + 1, py + 1, CELL_SIZE - 2, CELL_SIZE - 2);
                
                nextCtx.fillStyle = 'rgba(255, 255, 255, 0.3)';
                nextCtx.fillRect(px + 1, py + 1, CELL_SIZE - 2, 4);
                nextCtx.fillRect(px + 1, py + 1, 4, CELL_SIZE - 2);
                
                nextCtx.fillStyle = 'rgba(0, 0, 0, 0.2)';
                nextCtx.fillRect(px + CELL_SIZE - 5, py + 5, 4, CELL_SIZE - 6);
                nextCtx.fillRect(px + 5, py + CELL_SIZE - 5, CELL_SIZE - 6, 4);
            }
        }
    }
}

let moleGameInterval = null;
let moleTimerInterval = null;
let moleScore = 0;
let moleTimeLeft = 30;
let moleHighScore = 0;
let totalMoles = 0;
let hitMoles = 0;
let moles = [];
let isMoleGameRunning = false;

function initWhackMoleGame() {
    const grid = document.getElementById('mole-grid');
    grid.innerHTML = '';
    moles = [];
    
    for (let i = 0; i < 16; i++) {
        const hole = document.createElement('div');
        hole.className = 'mole-hole';
        hole.dataset.index = i;
        
        const mole = document.createElement('div');
        mole.className = 'mole';
        mole.dataset.index = i;
        
        const moleImg = document.createElement('img');
        moleImg.src = 'dishu.png';
        moleImg.className = 'mole-image';
        moleImg.alt = '地鼠';
        
        const hitEffect = document.createElement('div');
        hitEffect.className = 'mole-hit-effect';
        hitEffect.textContent = '💥';
        
        mole.appendChild(moleImg);
        mole.appendChild(hitEffect);
        
        hole.appendChild(mole);
        grid.appendChild(hole);
        
        moles.push({
            element: mole,
            hole: hole,
            hitEffect: hitEffect,
            active: false,
            index: i
        });
        
        mole.addEventListener('click', () => whackMole(i));
    }
    
    moleScore = 0;
    moleTimeLeft = 30;
    totalMoles = 0;
    hitMoles = 0;
    isMoleGameRunning = false;
    
    document.getElementById('mole-score').textContent = moleScore;
    document.getElementById('mole-time').textContent = moleTimeLeft;
    
    const savedHighScore = localStorage.getItem('whackMoleHighScore');
    if (savedHighScore) {
        moleHighScore = parseInt(savedHighScore);
    }
    document.getElementById('mole-highscore').textContent = moleHighScore;
    
    document.getElementById('start-mole-btn').disabled = false;
}

function startMoleGame() {
    if (isMoleGameRunning) return;
    
    isMoleGameRunning = true;
    moleScore = 0;
    moleTimeLeft = 30;
    totalMoles = 0;
    hitMoles = 0;
    
    document.getElementById('mole-score').textContent = moleScore;
    document.getElementById('mole-time').textContent = moleTimeLeft;
    document.getElementById('start-mole-btn').disabled = true;
    
    soundManager.playGameStart();
    
    moleGameInterval = setInterval(showRandomMole, 800);
    moleTimerInterval = setInterval(updateMoleTimer, 1000);
}

function showRandomMole() {
    if (!isMoleGameRunning) return;
    
    const availableMoles = moles.filter(m => !m.active);
    if (availableMoles.length === 0) return;
    
    const randomIndex = Math.floor(Math.random() * availableMoles.length);
    const mole = availableMoles[randomIndex];
    
    mole.active = true;
    mole.element.classList.add('active');
    totalMoles++;
    
    setTimeout(() => {
        if (mole.active) {
            mole.active = false;
            mole.element.classList.remove('active');
        }
    }, 1500);
}

function whackMole(index) {
    if (!isMoleGameRunning) return;
    
    const mole = moles[index];
    if (!mole.active) return;
    
    mole.active = false;
    mole.element.classList.remove('active');
    mole.element.classList.add('hit');
    
    moleScore++;
    hitMoles++;
    document.getElementById('mole-score').textContent = moleScore;
    
    soundManager.playWhack();
    soundManager.playScore();
    
    mole.hitEffect.classList.add('show');
    setTimeout(() => {
        mole.hitEffect.classList.remove('show');
        mole.element.classList.remove('hit');
    }, 300);
}

function updateMoleTimer() {
    moleTimeLeft--;
    document.getElementById('mole-time').textContent = moleTimeLeft;
    
    if (moleTimeLeft <= 0) {
        endMoleGame();
    }
}

function endMoleGame() {
    isMoleGameRunning = false;
    clearInterval(moleGameInterval);
    clearInterval(moleTimerInterval);
    
    checkAchievement('mole', moleScore);
    
    if (moleScore > moleHighScore) {
        moleHighScore = moleScore;
        localStorage.setItem('whackMoleHighScore', moleHighScore);
        document.getElementById('mole-highscore').textContent = moleHighScore;
    }
    
    const accuracy = totalMoles > 0 ? Math.round((hitMoles / totalMoles) * 100) : 0;
    
    document.getElementById('final-mole-score').textContent = moleScore;
    document.getElementById('result-highscore').textContent = moleHighScore;
    document.getElementById('result-accuracy').textContent = accuracy + '%';
    
    document.getElementById('whack-mole-game-modal').style.display = 'none';
    document.getElementById('game-result-modal').style.display = 'block';
}

function restartMoleGame() {
    closeGameResult();
    document.getElementById('modal-overlay').style.display = 'block';
    document.getElementById('whack-mole-game-modal').style.display = 'block';
    initWhackMoleGame();
}

function stopWhackMoleGame() {
    isMoleGameRunning = false;
    clearInterval(moleGameInterval);
    clearInterval(moleTimerInterval);
    
    moles.forEach(mole => {
        mole.active = false;
        mole.element.classList.remove('active', 'hit');
    });
}

const MEMORY_CARD_ICONS = ['🐱', '🐟', '🌸', '⭐', '🍎', '🎈', '🎁', '🎀'];

let memoryCards = [];
let flippedCards = [];
let matchedPairs = 0;
let memorySteps = 0;
let memoryScore = 0;
let isMemoryGameRunning = false;

function startMemoryGame() {
    closeGameModal();
    document.getElementById('modal-overlay').style.display = 'block';
    document.getElementById('memory-game-modal').style.display = 'block';
    initMemoryGame();
}

function closeMemoryGame() {
    document.getElementById('modal-overlay').style.display = 'none';
    document.getElementById('memory-game-modal').style.display = 'none';
    stopMemoryGame();
}

function initMemoryGame() {
    const board = document.getElementById('memory-board');
    board.innerHTML = '';
    
    memoryCards = [];
    flippedCards = [];
    matchedPairs = 0;
    memorySteps = 0;
    memoryScore = 0;
    isMemoryGameRunning = false;
    
    updateMemoryStats();
    
    document.getElementById('start-memory-btn').style.display = 'block';
}

function startMemoryGamePlay() {
    if (isMemoryGameRunning) return;
    
    isMemoryGameRunning = true;
    const board = document.getElementById('memory-board');
    board.innerHTML = '';
    
    memoryCards = [];
    flippedCards = [];
    matchedPairs = 0;
    memorySteps = 0;
    memoryScore = 0;
    
    updateMemoryStats();
    
    const cardPairs = [...MEMORY_CARD_ICONS, ...MEMORY_CARD_ICONS];
    
    for (let i = cardPairs.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cardPairs[i], cardPairs[j]] = [cardPairs[j], cardPairs[i]];
    }
    
    cardPairs.forEach((icon, index) => {
        const card = document.createElement('div');
        card.className = 'memory-card';
        card.dataset.index = index;
        card.dataset.icon = icon;
        
        card.innerHTML = `
            <div class="memory-card-inner">
                <div class="memory-card-front"></div>
                <div class="memory-card-back">
                    <span class="memory-card-icon">${icon}</span>
                </div>
            </div>
        `;
        
        card.addEventListener('click', () => flipCard(card));
        card.addEventListener('touchstart', (e) => {
            e.preventDefault();
            flipCard(card);
        }, { passive: false });
        board.appendChild(card);
        
        memoryCards.push({
            element: card,
            icon: icon,
            flipped: false,
            matched: false,
            index: index
        });
    });
    
    document.getElementById('start-memory-btn').style.display = 'none';
    soundManager.playGameStart();
}

function flipCard(card) {
    if (!isMemoryGameRunning) return;
    if (card.classList.contains('flipped') || card.classList.contains('matched')) return;
    if (flippedCards.length >= 2) return;
    
    card.classList.add('flipped');
    
    const cardData = memoryCards.find(c => c.element === card);
    if (cardData) {
        cardData.flipped = true;
    }
    
    flippedCards.push(card);
    
    if (flippedCards.length === 2) {
        memorySteps++;
        updateMemoryStats();
        checkMatch();
    }
}

function checkMatch() {
    const [card1, card2] = flippedCards;
    const icon1 = card1.dataset.icon;
    const icon2 = card2.dataset.icon;
    
    if (icon1 === icon2) {
        soundManager.playMatch();
        setTimeout(() => {
            card1.classList.add('matched');
            card2.classList.add('matched');
            
            const cardData1 = memoryCards.find(c => c.element === card1);
            const cardData2 = memoryCards.find(c => c.element === card2);
            if (cardData1) cardData1.matched = true;
            if (cardData2) cardData2.matched = true;
            
            matchedPairs++;
            memoryScore += 100;
            updateMemoryStats();
            
            flippedCards = [];
            
            if (matchedPairs === MEMORY_CARD_ICONS.length) {
                endMemoryGame();
            }
        }, 500);
    } else {
        soundManager.playError();
        setTimeout(() => {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            
            const cardData1 = memoryCards.find(c => c.element === card1);
            const cardData2 = memoryCards.find(c => c.element === card2);
            if (cardData1) cardData1.flipped = false;
            if (cardData2) cardData2.flipped = false;
            
            flippedCards = [];
        }, 1000);
    }
}

function updateMemoryStats() {
    document.getElementById('memory-steps').textContent = memorySteps;
    document.getElementById('memory-score').textContent = memoryScore;
    document.getElementById('memory-pairs').textContent = `${matchedPairs}/${MEMORY_CARD_ICONS.length}`;
}

function endMemoryGame() {
    isMemoryGameRunning = false;
    
    const bonusScore = Math.max(0, (MEMORY_CARD_ICONS.length * 2 - memorySteps) * 10);
    memoryScore += bonusScore;
    updateMemoryStats();
    
    checkAchievement('memory', 1);
    
    setTimeout(() => {
        alert(`🎉 恭喜你完成了游戏！\n得分: ${memoryScore}\n步数: ${memorySteps}`);
        document.getElementById('start-memory-btn').style.display = 'block';
    }, 500);
}

function stopMemoryGame() {
    isMemoryGameRunning = false;
}

const STORE_ITEMS = {
    icecream: { icon: '🍦', name: '冰淇淋', price: 10 },
    cake: { icon: '🍰', name: '蛋糕', price: 20 },
    meat: { icon: '🥩', name: '肉', price: 15 },
    fish: { icon: '🐟', name: '鱼', price: 15 }
};

const CUSTOMER_EMOJIS = ['🐱', '🐶', '🐰', '🐻', '🐼', '🐨', '🐯', '🦁'];

let storeScore = 0;
let storeTimeLeft = 60;
let storeCustomersServed = 0;
let isStoreGameRunning = false;
let storeTimerInterval = null;
let customerSpawnInterval = null;
let currentCustomers = [];

function startStoreGame() {
    closeGameModal();
    document.getElementById('modal-overlay').style.display = 'block';
    document.getElementById('store-game-modal').style.display = 'block';
    initStoreGame();
}

function closeStoreGame() {
    document.getElementById('modal-overlay').style.display = 'none';
    document.getElementById('store-game-modal').style.display = 'none';
    stopStoreGame();
}

function initStoreGame() {
    storeScore = 0;
    storeTimeLeft = 60;
    storeCustomersServed = 0;
    isStoreGameRunning = false;
    currentCustomers = [];
    
    updateStoreStats();
    
    const queue = document.querySelector('.customer-queue');
    queue.innerHTML = '<div class="customer-waiting">等待区</div>';
    
    document.getElementById('start-store-btn').style.display = 'block';
    
    initDragAndDrop();
}

function initDragAndDrop() {
    const shelfItems = document.querySelectorAll('.shelf-item');
    const customerArea = document.getElementById('store-customers-area');
    
    shelfItems.forEach(item => {
        item.addEventListener('dragstart', handleDragStart);
        item.addEventListener('dragend', handleDragEnd);
        item.addEventListener('touchstart', handleTouchStart, { passive: false });
    });
    
    customerArea.addEventListener('dragover', handleDragOver);
    customerArea.addEventListener('dragleave', handleDragLeave);
    customerArea.addEventListener('drop', handleDrop);
    customerArea.addEventListener('touchmove', handleTouchMove, { passive: false });
    customerArea.addEventListener('touchend', handleTouchEnd);
}

let touchItemType = null;
let touchStartItem = null;

function handleTouchStart(e) {
    if (!isStoreGameRunning) {
        return;
    }
    
    e.preventDefault();
    const shelfItem = e.target.closest('.shelf-item');
    if (shelfItem) {
        touchItemType = shelfItem.dataset.item;
        touchStartItem = shelfItem;
        shelfItem.classList.add('dragging');
    }
}

function handleTouchMove(e) {
    if (!isStoreGameRunning || !touchItemType) return;
    
    e.preventDefault();
    
    const touch = e.touches[0];
    const customer = document.elementFromPoint(touch.clientX, touch.clientY)?.closest('.store-customer');
    
    document.querySelectorAll('.store-customer').forEach(c => c.classList.remove('drop-target'));
    
    if (customer) {
        customer.classList.add('drop-target');
    }
}

function handleTouchEnd(e) {
    if (!touchItemType) return;
    
    touchStartItem?.classList.remove('dragging');
    
    const touch = e.changedTouches[0];
    const customer = document.elementFromPoint(touch.clientX, touch.clientY)?.closest('.store-customer');
    
    document.querySelectorAll('.store-customer').forEach(c => c.classList.remove('drop-target'));
    
    if (customer) {
        const customerId = parseInt(customer.dataset.customerId);
        const customerData = currentCustomers.find(c => c.id === customerId);
        
        if (customerData && customerData.wants === touchItemType) {
            fulfillOrder(customer, customerData);
        } else {
            showWrongItemEffect(customer);
        }
    }
    
    touchItemType = null;
    touchStartItem = null;
}

function handleDragStart(e) {
    if (!isStoreGameRunning) {
        e.preventDefault();
        return;
    }
    
    const itemType = e.target.dataset.item || e.target.closest('.shelf-item').dataset.item;
    e.dataTransfer.setData('itemType', itemType);
    e.dataTransfer.effectAllowed = 'move';
    
    e.target.closest('.shelf-item').classList.add('dragging');
}

function handleDragEnd(e) {
    e.target.closest('.shelf-item').classList.remove('dragging');
    
    document.querySelectorAll('.store-customer').forEach(customer => {
        customer.classList.remove('drop-target');
    });
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    
    const customer = e.target.closest('.store-customer');
    if (customer) {
        customer.classList.add('drop-target');
    }
}

function handleDragLeave(e) {
    const customer = e.target.closest('.store-customer');
    if (customer) {
        customer.classList.remove('drop-target');
    }
}

function handleDrop(e) {
    e.preventDefault();
    
    const itemType = e.dataTransfer.getData('itemType');
    const customer = e.target.closest('.store-customer');
    
    document.querySelectorAll('.store-customer').forEach(c => c.classList.remove('drop-target'));
    
    if (!customer || !itemType) return;
    
    const customerId = parseInt(customer.dataset.customerId);
    const customerData = currentCustomers.find(c => c.id === customerId);
    
    if (customerData && customerData.wants === itemType) {
        fulfillOrder(customer, customerData);
    } else {
        showWrongItemEffect(customer);
    }
}

function startStoreGamePlay() {
    if (isStoreGameRunning) return;
    
    isStoreGameRunning = true;
    storeScore = 0;
    storeTimeLeft = 60;
    storeCustomersServed = 0;
    currentCustomers = [];
    
    updateStoreStats();
    
    const queue = document.querySelector('.customer-queue');
    queue.innerHTML = '';
    
    document.getElementById('start-store-btn').style.display = 'none';
    
    soundManager.playGameStart();
    
    storeTimerInterval = setInterval(updateStoreTimer, 1000);
    customerSpawnInterval = setInterval(spawnCustomer, 2500);
    
    spawnCustomer();
}

function updateStoreTimer() {
    storeTimeLeft--;
    updateStoreStats();
    
    if (storeTimeLeft <= 0) {
        endStoreGame();
    }
}

function spawnCustomer() {
    if (!isStoreGameRunning) return;
    
    const itemTypes = Object.keys(STORE_ITEMS);
    const wants = itemTypes[Math.floor(Math.random() * itemTypes.length)];
    const emoji = CUSTOMER_EMOJIS[Math.floor(Math.random() * CUSTOMER_EMOJIS.length)];
    
    const customerId = Date.now();
    const customer = document.createElement('div');
    customer.className = 'store-customer';
    customer.dataset.customerId = customerId;
    customer.dataset.wants = wants;
    
    customer.innerHTML = `
        <span class="customer-emoji">${emoji}</span>
        <div class="customer-wants">
            <span class="customer-wants-icon">${STORE_ITEMS[wants].icon}</span>
            <span class="customer-wants-text">想要 ${STORE_ITEMS[wants].name}</span>
        </div>
    `;
    
    const queue = document.querySelector('.customer-queue');
    queue.appendChild(customer);
    
    currentCustomers.push({
        id: customerId,
        element: customer,
        wants: wants,
        emoji: emoji,
        spawnTime: Date.now()
    });
    
    setTimeout(() => {
        if (currentCustomers.find(c => c.id === customerId)) {
            removeCustomer(customerId, true);
        }
    }, 8000);
}

function fulfillOrder(customerElement, customerData) {
    customerElement.classList.add('happy');
    
    storeScore += STORE_ITEMS[customerData.wants].price;
    storeCustomersServed++;
    updateStoreStats();
    
    showFloatEffect(customerElement, STORE_ITEMS[customerData.wants].icon);
    
    setTimeout(() => {
        customerElement.remove();
        currentCustomers = currentCustomers.filter(c => c.id !== customerData.id);
    }, 500);
}

function showWrongItemEffect(customerElement) {
    customerElement.style.animation = 'shake 0.3s ease-in-out';
    
    setTimeout(() => {
        customerElement.style.animation = '';
    }, 300);
    
    storeScore = Math.max(0, storeScore - 5);
    updateStoreStats();
}

function showFloatEffect(element, icon) {
    const rect = element.getBoundingClientRect();
    const floatItem = document.createElement('div');
    floatItem.className = 'store-float-item';
    floatItem.textContent = icon;
    floatItem.style.left = rect.left + rect.width / 2 + 'px';
    floatItem.style.top = rect.top + 'px';
    
    document.body.appendChild(floatItem);
    
    setTimeout(() => {
        floatItem.remove();
    }, 300);
}

function removeCustomer(customerId, isAngry = false) {
    const customerData = currentCustomers.find(c => c.id === customerId);
    if (!customerData) return;
    
    if (isAngry) {
        customerData.element.classList.add('angry');
    }
    
    setTimeout(() => {
        customerData.element.remove();
        currentCustomers = currentCustomers.filter(c => c.id !== customerId);
    }, isAngry ? 500 : 0);
}

function updateStoreStats() {
    document.getElementById('store-score').textContent = storeScore;
    document.getElementById('store-time').textContent = storeTimeLeft;
    document.getElementById('store-customers').textContent = storeCustomersServed;
}

function endStoreGame() {
    isStoreGameRunning = false;
    clearInterval(storeTimerInterval);
    clearInterval(customerSpawnInterval);
    
    checkAchievement('store', storeScore);
    
    setTimeout(() => {
        alert(`🏪 营业时间结束！\n得分: ${storeScore}\n服务顾客: ${storeCustomersServed}位`);
        document.getElementById('start-store-btn').style.display = 'block';
    }, 500);
}

function stopStoreGame() {
    isStoreGameRunning = false;
    clearInterval(storeTimerInterval);
    clearInterval(customerSpawnInterval);
}

const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }
`;
document.head.appendChild(shakeStyle);