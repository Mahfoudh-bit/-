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

        // تحديث رابط الإحالة
        document.getElementById('referral-link').textContent = `https://cryptoinvest.com/ref/${currentUser.id}`;

        dashboardSection.style.display = 'block';
        heroSection.style.display = 'none';
        packagesSection.querySelector('.section-title h2').textContent = 'فعل البوت الآن';

        document.getElementById('login-nav-btn').style.display = 'none';
        document.getElementById('register-nav-btn').style.display = 'none';

        renderTransactions();
        renderInvestments();
    } else {
        dashboardSection.style.display = 'none';
        heroSection.style.display = 'block';
        packagesSection.querySelector('.section-title h2').textContent = 'بوتات التداول الذكية';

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

// إيداع (تعديل: الإيداع يكون قيد المراجعة أولاً)
document.getElementById('confirm-deposit').addEventListener('click', () => {
    const amount = parseFloat(document.getElementById('deposit-amount').value);
    if (isNaN(amount) || amount <= 0) {
        showNotification('الرجاء إدخال مبلغ صحيح', 'danger');
        return;
    }

    // لا نقوم بإضافة الرصيد فوراً، بل نضيف العملية كـ "قيد المراجعة"
    currentUser.transactions.unshift({
        type: 'إيداع (USDT-BSC)',
        amount,
        date: new Date().toLocaleString('ar-EG'),
        status: 'قيد المراجعة'
    });

    saveAndUpdate();
    document.getElementById('deposit-amount').value = '';
    showNotification('تم إرسال طلب الإيداع. سيتم إضافة الرصيد بعد تأكيد التحويل من قبل الإدارة.', 'info');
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

// تحميل كشف العمليات بصيغة PDF
function downloadTransactionsPDF() {
    if (!currentUser || !currentUser.transactions.length) {
        showNotification('لا توجد عمليات لتحميلها', 'danger');
        return;
    }

    showNotification('جاري تجهيز ملف PDF...', 'info');

    const element = document.createElement('div');
    element.dir = 'rtl';
    element.style.padding = '40px';
    element.style.color = '#0f172a';
    element.style.backgroundColor = '#ffffff';
    element.style.fontFamily = "'Tajawal', sans-serif";

    element.innerHTML = `
        <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #06b6d4; margin-bottom: 5px;">كريبتو إنفست</h1>
            <p style="color: #94a3b8;">تقرير العمليات المالية</p>
        </div>

        <div style="margin-bottom: 30px; border: 1px solid #e2e8f0; padding: 20px; border-radius: 10px;">
            <p style="margin: 5px 0;"><strong>اسم المستخدم:</strong> ${currentUser.name}</p>
            <p style="margin: 5px 0;"><strong>البريد الإلكتروني:</strong> ${currentUser.email}</p>
            <p style="margin: 5px 0;"><strong>تاريخ استخراج التقرير:</strong> ${new Date().toLocaleString('ar-EG')}</p>
            <p style="margin: 5px 0;"><strong>الرصيد الحالي:</strong> $${currentUser.balance.toFixed(2)}</p>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
            <thead>
                <tr style="background-color: #f8fafc; border-bottom: 2px solid #e2e8f0;">
                    <th style="padding: 12px; text-align: right; color: #475569;">العملية</th>
                    <th style="padding: 12px; text-align: right; color: #475569;">الحالة</th>
                    <th style="padding: 12px; text-align: right; color: #475569;">التاريخ</th>
                    <th style="padding: 12px; text-align: right; color: #475569;">المبلغ</th>
                </tr>
            </thead>
            <tbody>
                ${currentUser.transactions.map(t => `
                    <tr style="border-bottom: 1px solid #f1f5f9;">
                        <td style="padding: 12px; color: #1e293b;">${t.type}</td>
                        <td style="padding: 12px; color: #64748b;">${t.status}</td>
                        <td style="padding: 12px; color: #64748b;">${t.date}</td>
                        <td style="padding: 12px; font-weight: bold; color: ${t.amount >= 0 ? '#10b981' : '#ef4444'};">
                            ${t.amount >= 0 ? '+' : ''}${t.amount.toFixed(2)}$
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>

        <div style="margin-top: 50px; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 20px; color: #94a3b8; font-size: 0.9rem;">
            تم إنشاء هذا التقرير آلياً بواسطة منصة كريبتو إنفست. جميع الحقوق محفوظة © 2025
        </div>
    `;

    const opt = {
        margin: 10,
        filename: `crypto_invest_report_${currentUser.id}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, letterRendering: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save().then(() => {
        showNotification('تم تحميل الملف بنجاح', 'success');
    });
}

document.getElementById('download-pdf-btn').addEventListener('click', downloadTransactionsPDF);

// الاستثمار (تفعيل البوتات)
const investBtns = document.querySelectorAll('.invest-btn');
const packageData = {
    silver: { name: 'الفهد (مبتدئ)', min: 100, max: 1000, minProfit: 0.03, maxProfit: 0.07 },
    gold: { name: 'الصقر (متطور)', min: 1000, max: 5000, minProfit: 0.08, maxProfit: 0.15 },
    vip: { name: 'التنين (VIP)', min: 5000, max: Infinity, minProfit: 0.15, maxProfit: 0.25 }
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

        const amount = prompt(`أدخل مبلغ تفعيل بوت ${pkg.name} (الأدنى $${pkg.min}):`);
        const investAmount = parseFloat(amount);

        if (isNaN(investAmount) || investAmount < pkg.min) {
            showNotification(`أقل مبلغ لتفعيل هذا البوت هو $${pkg.min}`, 'danger');
            return;
        }

        if (investAmount > currentUser.balance) {
            showNotification('رصيدك غير كافٍ. قم بالإيداع أولاً.', 'danger');
            return;
        }

        // بدء عمل البوت
        currentUser.balance -= investAmount;
        const investment = {
            id: Date.now(),
            packageName: pkg.name,
            amount: investAmount,
            minProfit: pkg.minProfit,
            maxProfit: pkg.maxProfit,
            startTime: Date.now(),
            duration: 24 * 60 * 60 * 1000, // 24 ساعة
            status: 'active'
        };

        currentUser.investments.unshift(investment);
        currentUser.transactions.unshift({
            type: `تفعيل بوت (${pkg.name})`,
            amount: -investAmount,
            date: new Date().toLocaleString('ar-EG'),
            status: 'نشط'
        });

        saveAndUpdate();
        showNotification('تم تفعيل البوت بنجاح. ستبدأ الأرباح بالظهور خلال 24 ساعة.', 'success');

        // محاكاة انتهاء الـ 24 ساعة (دقيقة واحدة للعرض)
        setTimeout(() => {
            completeInvestment(investment.id);
        }, 60000);
    });
});

function completeInvestment(id) {
    const users = JSON.parse(localStorage.getItem('crypto_users'));
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    const user = users[userIndex];

    const investIndex = user.investments.findIndex(i => i.id === id && i.status === 'active');
    if (investIndex === -1) return;

    const investment = user.investments[investIndex];

    // حساب ربح متغير عشوائي ضمن النطاق المخصص للبوت
    const profitRate = Math.random() * (investment.maxProfit - investment.minProfit) + investment.minProfit;
    const profit = investment.amount * profitRate;
    const totalReturn = investment.amount + profit;

    user.balance += totalReturn;
    user.profits += profit;
    investment.status = 'completed';
    investment.finalProfit = profit;

    user.transactions.unshift({
        type: `أرباح بوت (${investment.packageName})`,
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
        showNotification(`اكتملت دورة عمل البوت! الربح المحقق: $${profit.toFixed(2)}`, 'success');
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
                <div class="status-badge ${getStatusClass(t.status)}">${t.status}</div>
                <span>${t.date}</span>
            </div>
            <div class="transaction-amount ${t.amount >= 0 && t.status === 'مكتمل' ? 'text-success' : ''}">
                ${t.amount >= 0 ? '+' : ''}${t.amount.toFixed(2)}$
            </div>
        </div>
    `).join('');
}

function getStatusClass(status) {
    if (status === 'مكتمل') return 'status-completed';
    if (status === 'قيد المراجعة') return 'status-pending';
    if (status === 'نشط') return 'status-active';
    return '';
}

function renderInvestments() {
    const list = document.getElementById('active-investments-list');
    const activeOnes = currentUser.investments.filter(i => i.status === 'active');

    if (!activeOnes.length) {
        list.innerHTML = '<p class="empty-msg">ليس لديك بوتات نشطة حالياً. اختر بوت وابدأ جني الأرباح!</p>';
        return;
    }

    list.innerHTML = activeOnes.map(i => {
        const elapsed = Date.now() - i.startTime;
        const progress = Math.min((elapsed / 60000) * 100, 100); // نستخدم الدقيقة للعرض بدلاً من 24 ساعة

        return `
            <div class="investment-card">
                <div class="investment-header">
                    <h4>بوت ${i.packageName}</h4>
                    <span class="text-success">جاري التحليل...</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${progress}%"></div>
                </div>
                <div class="investment-footer">
                    <small>المبلغ المشغل: $${i.amount}</small>
                    <small>أرباح متوقعة: ${ (i.minProfit*100).toFixed(0) }% - ${ (i.maxProfit*100).toFixed(0) }%</small>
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

function copyAddress() {
    const addr = document.getElementById('deposit-address').textContent;
    navigator.clipboard.writeText(addr).then(() => {
        showNotification('تم نسخ العنوان بنجاح', 'success');
    });
}

function copyReferral() {
    const link = document.getElementById('referral-link').textContent;
    navigator.clipboard.writeText(link).then(() => {
        showNotification('تم نسخ رابط الإحالة بنجاح', 'success');
    });
}

// تحديث أسعار العملات بشكل عشوائي للجمالية
function updateTicker() {
    const tickerItems = document.querySelectorAll('.ticker-item');
    tickerItems.forEach(item => {
        const priceSpan = item.querySelector('span');
        let currentPriceText = priceSpan.textContent.match(/\d+\.\d+/)[0];
        let currentPrice = parseFloat(currentPriceText);
        const change = (Math.random() - 0.5) * 2; // تغيير بسيط عشوائي
        const newPrice = currentPrice + (currentPrice * (change / 1000));
        const perc = (Math.random() * 2).toFixed(2);

        if (change >= 0) {
            priceSpan.className = 'price-up';
            priceSpan.innerHTML = `$${newPrice.toFixed(2)} (+${perc}%)`;
        } else {
            priceSpan.className = 'price-down';
            priceSpan.innerHTML = `$${newPrice.toFixed(2)} (-${perc}%)`;
        }
    });
}
setInterval(updateTicker, 3000);

// تحديث جدول السوق
function updateMarketTable() {
    const marketBody = document.getElementById('market-body');
    const coins = [
        { name: 'Bitcoin', symbol: 'BTC', price: 64231.50, vol: '32.1B' },
        { name: 'Ethereum', symbol: 'ETH', price: 3452.10, vol: '18.4B' },
        { name: 'BNB', symbol: 'BNB', price: 582.30, vol: '2.5B' },
        { name: 'Solana', symbol: 'SOL', price: 142.75, vol: '4.1B' },
        { name: 'Cardano', symbol: 'ADA', price: 0.452, vol: '1.2B' }
    ];

    marketBody.innerHTML = coins.map(coin => {
        const change = (Math.random() * 10 - 5).toFixed(2);
        const changeClass = change >= 0 ? 'price-up' : 'price-down';
        return `
            <tr>
                <td><div class="coin-cell"><strong>${coin.symbol}</strong> <span>${coin.name}</span></div></td>
                <td>$${coin.price.toLocaleString()}</td>
                <td class="${changeClass}">${change}%</td>
                <td>$${coin.vol}</td>
            </tr>
        `;
    }).join('');
}
updateMarketTable();
setInterval(updateMarketTable, 10000);

// الدعم المباشر
document.getElementById('support-widget').addEventListener('click', () => {
    showNotification('جاري الاتصال بقسم الدعم الفني... يرجى الانتظار.', 'info');
});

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
