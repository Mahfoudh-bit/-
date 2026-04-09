// حالة التطبيق
let currentUser = null;
let users = JSON.parse(localStorage.getItem('crypto_users')) || [];

// عناصر الواجهة
const authModal = document.getElementById('auth-modal');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const tabBtns = document.querySelectorAll('.tab-btn');
const authForms = document.querySelectorAll('.auth-form');
const navLinks = document.getElementById('nav-links');
const heroSection = document.getElementById('hero');
const packagesSection = document.getElementById('packages');
const dashboardSection = document.getElementById('dashboard');

// دوال مساعدة للتنبيهات
function showNotification(message, type = 'info') {
    const container = document.getElementById('notification-container');
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    container.appendChild(notification);

    setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// تبديل التبويبات في المودال
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        authForms.forEach(f => f.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(`${btn.dataset.tab}-form`).classList.add('active');
    });
});

// فتح وإغلاق المودال
document.getElementById('login-nav-btn').addEventListener('click', () => {
    authModal.style.display = 'block';
    document.querySelector('[data-tab="login"]').click();
});

document.getElementById('register-nav-btn').addEventListener('click', () => {
    authModal.style.display = 'block';
    document.querySelector('[data-tab="register"]').click();
});

document.getElementById('hero-start-btn').addEventListener('click', () => {
    if (currentUser) {
        window.scrollTo({ top: dashboardSection.offsetTop - 80, behavior: 'smooth' });
    } else {
        authModal.style.display = 'block';
        document.querySelector('[data-tab="register"]').click();
    }
});

document.querySelector('.close-modal').addEventListener('click', () => {
    authModal.style.display = 'none';
});

window.onclick = (event) => {
    if (event.target == authModal) {
        authModal.style.display = 'none';
    }
};

// إنشاء حساب جديد
registerForm.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;

    if (users.find(u => u.email === email)) {
        showNotification('البريد الإلكتروني مستخدم بالفعل', 'danger');
        return;
    }

    const newUser = {
        id: Date.now(),
        name,
        email,
        password,
        balance: 0,
        profits: 0,
        transactions: [],
        investments: []
    };

    users.push(newUser);
    localStorage.setItem('crypto_users', JSON.stringify(users));
    loginUser(newUser);
    showNotification('تم إنشاء الحساب بنجاح', 'success');
    authModal.style.display = 'none';
});

// تسجيل الدخول
loginForm.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        loginUser(user);
        showNotification('تم تسجيل الدخول بنجاح', 'success');
        authModal.style.display = 'none';
    } else {
        showNotification('البريد الإلكتروني أو كلمة المرور غير صحيحة', 'danger');
    }
});

// تسجيل الخروج
document.getElementById('logout-btn').addEventListener('click', () => {
    currentUser = null;
    localStorage.removeItem('crypto_current_user');
    updateUI();
    showNotification('تم تسجيل الخروج');
});

function loginUser(user) {
    currentUser = user;
    localStorage.setItem('crypto_current_user', JSON.stringify(user));
    updateUI();
}

function updateUI() {
    if (currentUser) {
        document.getElementById('user-display-name').textContent = currentUser.name;
        document.getElementById('total-balance').textContent = `$${currentUser.balance.toFixed(2)}`;
        document.getElementById('total-profits').textContent = `$${currentUser.profits.toFixed(2)}`;
        document.getElementById('active-investments').textContent = currentUser.investments.filter(i => i.status === 'active').length;

        dashboardSection.style.display = 'block';
        heroSection.style.display = 'none';
        packagesSection.querySelector('.section-title h2').textContent = 'استثمر الآن';

        document.getElementById('login-nav-btn').style.display = 'none';
        document.getElementById('register-nav-btn').style.display = 'none';

        renderTransactions();
        renderInvestments();
    } else {
        dashboardSection.style.display = 'none';
        heroSection.style.display = 'block';
        packagesSection.querySelector('.section-title h2').textContent = 'باقات الاستثمار';

        document.getElementById('login-nav-btn').style.display = 'block';
        document.getElementById('register-nav-btn').style.display = 'block';
    }
}

// إدارة المحفظة
const walletTabs = document.querySelectorAll('.wallet-tab');
const walletForms = document.querySelectorAll('.wallet-form');

walletTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        walletTabs.forEach(t => t.classList.remove('active'));
        walletForms.forEach(f => f.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById(`${tab.dataset.action}-section`).classList.add('active');
    });
});

// إيداع
document.getElementById('confirm-deposit').addEventListener('click', () => {
    const amount = parseFloat(document.getElementById('deposit-amount').value);
    if (isNaN(amount) || amount <= 0) {
        showNotification('الرجاء إدخال مبلغ صحيح', 'danger');
        return;
    }

    currentUser.balance += amount;
    currentUser.transactions.unshift({
        type: 'إيداع',
        amount,
        date: new Date().toLocaleString('ar-EG'),
        status: 'مكتمل'
    });

    saveAndUpdate();
    document.getElementById('deposit-amount').value = '';
    showNotification(`تم إيداع $${amount} بنجاح`, 'success');
});

// سحب
document.getElementById('confirm-withdraw').addEventListener('click', () => {
    const amount = parseFloat(document.getElementById('withdraw-amount').value);
    if (isNaN(amount) || amount <= 0) {
        showNotification('الرجاء إدخال مبلغ صحيح', 'danger');
        return;
    }

    if (amount > currentUser.balance) {
        showNotification('رصيدك غير كافٍ', 'danger');
        return;
    }

    currentUser.balance -= amount;
    currentUser.transactions.unshift({
        type: 'سحب',
        amount: -amount,
        date: new Date().toLocaleString('ar-EG'),
        status: 'مكتمل'
    });

    saveAndUpdate();
    document.getElementById('withdraw-amount').value = '';
    showNotification(`تم طلب سحب $${amount} بنجاح`, 'success');
});

// الاستثمار
const investBtns = document.querySelectorAll('.invest-btn');
const packageData = {
    silver: { name: 'الفضية', min: 100, max: 1000, profit: 0.05 },
    gold: { name: 'الذهبية', min: 1000, max: 5000, profit: 0.12 },
    vip: { name: 'VIP', min: 5000, max: Infinity, profit: 0.25 }
};

investBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        if (!currentUser) {
            authModal.style.display = 'block';
            document.querySelector('[data-tab="register"]').click();
            return;
        }

        const pkgKey = btn.dataset.package;
        const pkg = packageData[pkgKey];

        const amount = prompt(`أدخل مبلغ الاستثمار للباقة ${pkg.name} (الأدنى $${pkg.min}):`);
        const investAmount = parseFloat(amount);

        if (isNaN(investAmount) || investAmount < pkg.min) {
            showNotification(`أقل مبلغ للاستثمار في هذه الباقة هو $${pkg.min}`, 'danger');
            return;
        }

        if (investAmount > currentUser.balance) {
            showNotification('رصيدك غير كافٍ. قم بالإيداع أولاً.', 'danger');
            return;
        }

        // بدء الاستثمار
        currentUser.balance -= investAmount;
        const investment = {
            id: Date.now(),
            packageName: pkg.name,
            amount: investAmount,
            profitRate: pkg.profit,
            expectedProfit: investAmount * pkg.profit,
            startTime: Date.now(),
            duration: 24 * 60 * 60 * 1000, // 24 ساعة بالملي ثانية
            status: 'active'
        };

        currentUser.investments.unshift(investment);
        currentUser.transactions.unshift({
            type: `استثمار (${pkg.name})`,
            amount: -investAmount,
            date: new Date().toLocaleString('ar-EG'),
            status: 'نشط'
        });

        saveAndUpdate();
        showNotification('تم بدء الاستثمار بنجاح. ستضاف الأرباح بعد 24 ساعة.', 'success');

        // محاكاة انتهاء الـ 24 ساعة (لأغراض العرض، سنجعلها دقيقة واحدة)
        // في الواقع، ستكون 24 ساعة
        setTimeout(() => {
            completeInvestment(investment.id);
        }, 60000); // دقيقة واحدة للعرض
    });
});

function completeInvestment(id) {
    const users = JSON.parse(localStorage.getItem('crypto_users'));
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    const user = users[userIndex];

    const investIndex = user.investments.findIndex(i => i.id === id && i.status === 'active');
    if (investIndex === -1) return;

    const investment = user.investments[investIndex];
    const profit = investment.expectedProfit;
    const totalReturn = investment.amount + profit;

    user.balance += totalReturn;
    user.profits += profit;
    investment.status = 'completed';

    user.transactions.unshift({
        type: `أرباح استثمار (${investment.packageName})`,
        amount: totalReturn,
        date: new Date().toLocaleString('ar-EG'),
        status: 'مكتمل'
    });

    users[userIndex] = user;
    localStorage.setItem('crypto_users', JSON.stringify(users));

    if (currentUser && currentUser.id === user.id) {
        currentUser = user;
        localStorage.setItem('crypto_current_user', JSON.stringify(user));
        updateUI();
        showNotification(`اكتمل استثمارك! تم إضافة $${totalReturn.toFixed(2)} إلى رصيدك`, 'success');
    }
}

function saveAndUpdate() {
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    users[userIndex] = currentUser;
    localStorage.setItem('crypto_users', JSON.stringify(users));
    localStorage.setItem('crypto_current_user', JSON.stringify(currentUser));
    updateUI();
}

function renderTransactions() {
    const list = document.getElementById('transactions-list');
    if (!currentUser.transactions.length) {
        list.innerHTML = '<p class="empty-msg">لا توجد عمليات بعد</p>';
        return;
    }

    list.innerHTML = currentUser.transactions.map(t => `
        <div class="transaction-item">
            <div class="transaction-info">
                <h4>${t.type}</h4>
                <span>${t.date}</span>
            </div>
            <div class="transaction-amount ${t.amount >= 0 ? 'text-success' : ''}">
                ${t.amount >= 0 ? '+' : ''}${t.amount.toFixed(2)}$
            </div>
        </div>
    `).join('');
}

function renderInvestments() {
    const list = document.getElementById('active-investments-list');
    const activeOnes = currentUser.investments.filter(i => i.status === 'active');

    if (!activeOnes.length) {
        list.innerHTML = '<p class="empty-msg">ليس لديك استثمارات نشطة حالياً. اختر باقة وابدأ الآن!</p>';
        return;
    }

    list.innerHTML = activeOnes.map(i => {
        const elapsed = Date.now() - i.startTime;
        const progress = Math.min((elapsed / 60000) * 100, 100); // نستخدم الدقيقة للعرض بدلاً من 24 ساعة

        return `
            <div class="investment-card">
                <div class="investment-header">
                    <h4>باقة ${i.packageName}</h4>
                    <span class="text-success">+$${i.expectedProfit.toFixed(2)}</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${progress}%"></div>
                </div>
                <div class="investment-footer">
                    <small>المبلغ المستثمر: $${i.amount}</small>
                </div>
            </div>
        `;
    }).join('');
}

// تحديث شريط التقدم كل ثانية
setInterval(() => {
    if (currentUser && currentUser.investments.some(i => i.status === 'active')) {
        renderInvestments();
    }
}, 1000);

// قائمة الموبايل
const mobileMenu = document.getElementById('mobile-menu');
const navLinksList = document.querySelector('.nav-links');

if (mobileMenu) {
    mobileMenu.addEventListener('click', () => {
        navLinksList.classList.toggle('active');
        // تغيير أيقونة القائمة
        const icon = mobileMenu.querySelector('i');
        if (navLinksList.classList.contains('active')) {
            icon.className = 'fas fa-times';
        } else {
            icon.className = 'fas fa-bars';
        }
    });
}

// إغلاق قائمة الموبايل عند الضغط على رابط
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navLinksList.classList.remove('active');
        if (mobileMenu) {
            mobileMenu.querySelector('i').className = 'fas fa-bars';
        }
    });
});

// التحقق من وجود جلسة نشطة عند تحميل الصفحة
window.addEventListener('load', () => {
    const savedUser = JSON.parse(localStorage.getItem('crypto_current_user'));
    if (savedUser) {
        // تحديث بيانات المستخدم من القائمة الرئيسية لضمان أحدث البيانات
        const user = users.find(u => u.id === savedUser.id);
        if (user) loginUser(user);
    } else {
        updateUI();
    }
});
