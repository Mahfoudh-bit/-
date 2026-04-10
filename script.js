document.addEventListener('DOMContentLoaded', () => {
    // بيانات المصارعين
    const wrestlers = {
        falcon: { name: 'صقر الصحراء', health: 100, power: 15, speed: 25, icon: 'fa-dove' },
        ghoul: { name: 'الغول', health: 140, power: 25, speed: 10, icon: 'fa-skull' },
        tiger: { name: 'النمر', health: 120, power: 20, speed: 18, icon: 'fa-cat' }
    };

    // حالة اللعبة
    let gameState = {
        player: null,
        enemy: null,
        isPlayerTurn: true,
        playerBlocking: false,
        enemyBlocking: false
    };

    // عناصر الواجهة
    const screens = {
        splash: document.getElementById('splash-screen'),
        selection: document.getElementById('selection-screen'),
        arena: document.getElementById('arena-screen'),
        result: document.getElementById('result-screen')
    };

    const charCards = document.querySelectorAll('.char-card');
    const confirmBtn = document.getElementById('confirm-selection');
    const actionBtns = document.querySelectorAll('.action-btn');
    const combatLog = document.getElementById('combat-log');

    // التنقل بين الشاشات
    function showScreen(screenId) {
        Object.values(screens).forEach(s => s.classList.remove('active'));
        screens[screenId].classList.add('active');
    }

    // شاشة البداية
    document.getElementById('start-btn').addEventListener('click', () => showScreen('selection'));

    // اختيار الشخصية
    charCards.forEach(card => {
        card.addEventListener('click', () => {
            charCards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            confirmBtn.disabled = false;
            gameState.player = { ...wrestlers[card.dataset.char], currentHealth: wrestlers[card.dataset.char].health };
        });
    });

    confirmBtn.addEventListener('click', () => {
        // اختيار خصم عشوائي
        const keys = Object.keys(wrestlers);
        const randomEnemy = keys[Math.floor(Math.random() * keys.length)];
        gameState.enemy = { ...wrestlers[randomEnemy], currentHealth: wrestlers[randomEnemy].health };

        initArena();
        showScreen('arena');
    });

    function initArena() {
        document.getElementById('player-name').textContent = gameState.player.name;
        document.getElementById('player-avatar').innerHTML = `<i class="fas ${gameState.player.icon}"></i>`;
        updateHealth('player');

        document.getElementById('enemy-name').textContent = gameState.enemy.name;
        document.getElementById('enemy-avatar').innerHTML = `<i class="fas ${gameState.enemy.icon}"></i>`;
        updateHealth('enemy');

        combatLog.innerHTML = `<p>بدأت المباراة: ${gameState.player.name} ضد ${gameState.enemy.name}!</p>`;

        // تحديد من يبدأ بناءً على السرعة
        gameState.isPlayerTurn = gameState.player.speed >= gameState.enemy.speed;
        if (!gameState.isPlayerTurn) {
            setTimeout(enemyTurn, 1000);
        }
    }

    function updateHealth(target) {
        const fighter = gameState[target];
        const fill = document.getElementById(`${target}-health-fill`);
        const text = document.getElementById(`${target}-health-text`);

        const percentage = Math.max(0, (fighter.currentHealth / fighter.health) * 100);
        fill.style.width = `${percentage}%`;
        text.textContent = `${Math.ceil(fighter.currentHealth)}/${fighter.health}`;

        // تفعيل الضربة القاضية
        if (target === 'enemy') {
            const finisherBtn = document.querySelector('[data-action="finisher"]');
            finisherBtn.disabled = percentage > 30;
        }
    }

    function log(message) {
        const p = document.createElement('p');
        p.textContent = message;
        combatLog.prepend(p);
    }

    // منطق القتال
    actionBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (!gameState.isPlayerTurn) return;
            handleAction(btn.dataset.action, 'player', 'enemy');
        });
    });

    function handleAction(action, attackerType, targetType) {
        const attacker = gameState[attackerType];
        const target = gameState[targetType];
        let damage = 0;
        let message = '';

        if (action === 'block') {
            gameState[`${attackerType}Blocking`] = true;
            log(`${attacker.name} اتخذ وضعية الدفاع!`);
            endTurn();
            return;
        }

        // حساب الضرر
        if (action === 'light') {
            damage = attacker.power * 0.8;
            message = `${attacker.name} نفذ هجوماً خفيفاً!`;
        } else if (action === 'heavy') {
            // فرصة للإخفاق (20%)
            if (Math.random() < 0.2) {
                log(`${attacker.name} حاول هجوماً ثقيلاً لكنه أخطأ!`);
                endTurn();
                return;
            }
            damage = attacker.power * 1.5;
            message = `${attacker.name} نفذ هجوماً ثقيلاً مدمرًا!`;
        } else if (action === 'finisher') {
            damage = attacker.power * 3;
            message = `${attacker.name} نفذ حركته القاضية النهائية!`;
        }

        // تقليل الضرر إذا كان الخصم يدافع
        if (gameState[`${targetType}Blocking`]) {
            damage *= 0.3;
            message += ` (تم صد معظم الهجوم)`;
            gameState[`${targetType}Blocking`] = false;
        }

        target.currentHealth -= damage;
        log(message + ` الحق ضرراً قدره ${Math.ceil(damage)}.`);

        // تأثير الاهتزاز
        document.getElementById(`${targetType}-avatar`).classList.add('shake');
        setTimeout(() => document.getElementById(`${targetType}-avatar`).classList.remove('shake'), 500);

        updateHealth(targetType);

        if (target.currentHealth <= 0) {
            gameOver(attackerType === 'player');
        } else {
            endTurn();
        }
    }

    function endTurn() {
        gameState.isPlayerTurn = !gameState.isPlayerTurn;
        actionBtns.forEach(b => b.disabled = !gameState.isPlayerTurn);

        if (!gameState.isPlayerTurn) {
            setTimeout(enemyTurn, 1500);
        }
    }

    function enemyTurn() {
        const enemy = gameState.enemy;
        const player = gameState.player;
        let action = 'light';

        // ذكاء اصطناعي بسيط
        if ((enemy.currentHealth / enemy.health) < 0.3 && !enemy.blocking) {
            action = 'block';
        } else if (Math.random() > 0.6) {
            action = 'heavy';
        }

        handleAction(action, 'enemy', 'player');
    }

    function gameOver(playerWon) {
        showScreen('result');
        const title = document.getElementById('result-title');
        const desc = document.getElementById('result-desc');

        if (playerWon) {
            title.textContent = 'بطل الحلبة!';
            title.style.color = 'var(--secondary-color)';
            desc.textContent = `لقد هزمت ${gameState.enemy.name} وأثبتَّ أنك الأقوى!`;
        } else {
            title.textContent = 'هزيمة ساحقة';
            title.style.color = 'var(--danger)';
            desc.textContent = `لقد هزمك ${gameState.enemy.name}. تدرب جيداً وعد مرة أخرى.`;
        }
    }

    document.getElementById('restart-btn').addEventListener('click', () => {
        location.reload();
    });
});
