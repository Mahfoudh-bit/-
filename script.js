// استيراد الأسئلة
let questions = [];

// متغيرات عامة
let currentScreen = 'home-screen';
let roomCode = '';
let playerName = '';
let isRoomCreator = false;
let players = [];
let currentQuestionIndex = 0;
let selectedCategory = 'all';
let gameQuestions = [];
let currentPlayerIndex = 0;
let answers = {}; // لتخزين إجابات كل لاعب لكل سؤال

// عناصر الواجهة
const screens = document.querySelectorAll('.screen');
const homeScreen = document.getElementById('home-screen');
const createRoomScreen = document.getElementById('create-room-screen');
const joinRoomScreen = document.getElementById('join-room-screen');
const waitingRoomScreen = document.getElementById('waiting-room-screen');
const gameScreen = document.getElementById('game-screen');

// تحميل الأسئلة من الملف
async function loadQuestions() {
    try {
        const response = await fetch('questions_arabic.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        questions = await response.json();
        console.log('تم تحميل الأسئلة بنجاح من ملف JSON');
        populateCategorySelect(); // تعبئة قائمة الفئات بعد تحميل الأسئلة
    } catch (error) {
        console.error('خطأ في تحميل الأسئلة من JSON:', error);
        // استخدام أسئلة افتراضية في حالة فشل التحميل
        questions = getDefaultQuestions();
        console.log('تم استخدام الأسئلة الافتراضية');
        populateCategorySelect(); // تعبئة قائمة الفئات بالأسئلة الافتراضية
    }
}

// تعبئة قائمة اختيار الفئات
function populateCategorySelect() {
    const categorySelect = document.getElementById('category-select');
    categorySelect.innerHTML = '<option value="all">جميع الفئات</option>'; // إعادة تعيين الخيارات
    for (const categoryKey in questions) {
        const option = document.createElement('option');
        option.value = categoryKey;
        // تحويل اسم الفئة إلى نص مقروء (يمكن تحسينه)
        let categoryName = categoryKey.charAt(0).toUpperCase() + categoryKey.slice(1);
        if (categoryKey === 'personality') categoryName = 'الشخصية والقيم';
        else if (categoryKey === 'ambitions') categoryName = 'الطموحات والأحلام';
        else if (categoryKey === 'relationships') categoryName = 'العلاقات الاجتماعية';
        else if (categoryKey === 'experiences') categoryName = 'المواقف والتجارب';
        else if (categoryKey === 'opinions') categoryName = 'الآراء والمعتقدات';
        option.textContent = categoryName;
        categorySelect.appendChild(option);
    }
}

// الحصول على أسئلة افتراضية في حالة فشل التحميل
function getDefaultQuestions() {
    // (نفس الدالة السابقة للأسئلة الافتراضية)
    return {
        "personality": [
            "ما هي القيمة الأخلاقية التي تعتبرها الأهم في حياتك؟",
            "ما هو أكبر درس تعلمته من تجاربك السابقة؟",
            "ما هو الموقف الذي غيّر نظرتك للحياة بشكل جذري؟",
            // ... المزيد من الأسئلة الافتراضية
        ],
        "ambitions": [
            "ما هو حلمك الذي لم تحققه بعد؟",
            // ... المزيد من الأسئلة الافتراضية
        ],
        // ... بقية الفئات
    };
}

// توليد رمز غرفة عشوائي
function generateRoomCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// تبديل الشاشات مع تأثيرات
function switchScreen(screenId) {
    const currentActiveScreen = document.querySelector('.screen.active');
    const nextScreen = document.getElementById(screenId);

    if (currentActiveScreen) {
        currentActiveScreen.classList.remove('active');
        // يمكنك إضافة تأثير خروج هنا إذا أردت
        // currentActiveScreen.classList.add('screen-exit');
    }

    if (nextScreen) {
        nextScreen.classList.add('active');
        // nextScreen.classList.remove('screen-exit'); // تأكد من إزالة كلاس الخروج إذا كان موجودًا
        // nextScreen.classList.add('screen-enter'); // إضافة تأثير الدخول
        currentScreen = screenId;
    } else {
        console.error(`Screen with id ${screenId} not found.`);
        // العودة للشاشة الرئيسية كحل بديل
        homeScreen.classList.add('active');
        currentScreen = 'home-screen';
    }
}

// إظهار إشعار مؤقت
function showNotification(message, duration = 2000) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    document.body.appendChild(notification);

    // إظهار الإشعار
    setTimeout(() => {
        notification.classList.add('show');
    }, 10); // تأخير بسيط للسماح بالـ reflow

    // إخفاء وإزالة الإشعار
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300); // انتظار انتهاء تأثير الخفوت
    }, duration);
}

// إنشاء غرفة جديدة
function createRoom() {
    const creatorNameInput = document.getElementById('creator-name');
    const roomNameInput = document.getElementById('room-name');

    if (!creatorNameInput.value.trim()) {
        showNotification('الرجاء إدخال اسمك');
        creatorNameInput.focus();
        return;
    }

    playerName = creatorNameInput.value.trim();
    const roomName = roomNameInput.value.trim() || `غرفة ${playerName}`;
    roomCode = generateRoomCode();
    isRoomCreator = true;
    answers = {}; // إعادة تعيين الإجابات عند إنشاء غرفة جديدة

    // إضافة اللاعب المنشئ إلى قائمة اللاعبين
    players = [{ id: Date.now(), name: playerName, isCreator: true }];

    // عرض رمز الغرفة واسمها (إذا تم توفيره)
    document.getElementById('room-code-display').textContent = roomCode;
    // يمكن إضافة اسم الغرفة هنا إذا أردت عرضه

    // تحديث قائمة اللاعبين
    updatePlayersList();

    // الانتقال إلى شاشة الانتظار
    switchScreen('waiting-room-screen');
    showNotification(`تم إنشاء الغرفة بنجاح! الرمز: ${roomCode}`);

    // التأكد من عرض زر بدء اللعبة للمنشئ فقط
    document.getElementById('start-game-btn').style.display = 'block';
    document.getElementById('start-game-btn').classList.add('btn-pulse'); // إضافة تأثير نبض للزر
}

// الانضمام إلى غرفة
function joinRoom() {
    const playerNameInput = document.getElementById('player-name');
    const roomCodeInput = document.getElementById('room-code');

    if (!playerNameInput.value.trim()) {
        showNotification('الرجاء إدخال اسمك');
        playerNameInput.focus();
        return;
    }

    if (!roomCodeInput.value.trim()) {
        showNotification('الرجاء إدخال رمز الغرفة');
        roomCodeInput.focus();
        return;
    }

    playerName = playerNameInput.value.trim();
    const enteredRoomCode = roomCodeInput.value.trim();

    // *** محاكاة الانضمام للغرفة (لا يوجد خادم حقيقي) ***
    // في تطبيق حقيقي، سترسل طلبًا للخادم للتحقق من الرمز وإضافة اللاعب
    // هنا، سنفترض أن أي رمز صحيح إذا كانت هناك غرفة نشطة (لأغراض الاختبار)
    if (!roomCode || enteredRoomCode !== roomCode) {
        showNotification('رمز الغرفة غير صحيح أو لا توجد غرفة نشطة بهذا الرمز');
        return;
    }

    // التحقق من عدم وجود اسم مكرر
    if (players.some(p => p.name === playerName)) {
        showNotification('هذا الاسم مستخدم بالفعل في الغرفة');
        return;
    }

    isRoomCreator = false;
    const playerId = Date.now(); // استخدام timestamp كمعرف فريد مؤقت
    players.push({ id: playerId, name: playerName, isCreator: false });

    // عرض رمز الغرفة
    document.querySelectorAll('.room-code').forEach(el => {
        el.textContent = roomCode;
    });

    // تحديث قائمة اللاعبين
    updatePlayersList();

    // الانتقال إلى شاشة الانتظار
    switchScreen('waiting-room-screen');
    showNotification(`تم الانضمام إلى الغرفة بنجاح!`);

    // إخفاء زر بدء اللعبة للاعبين غير المنشئين
    document.getElementById('start-game-btn').style.display = 'none';
    document.getElementById('start-game-btn').classList.remove('btn-pulse');
}

// تحديث قائمة اللاعبين
function updatePlayersList() {
    const playersListElement = document.getElementById('players-list');
    playersListElement.innerHTML = ''; // مسح القائمة الحالية

    players.forEach(player => {
        const li = document.createElement('li');
        li.textContent = player.name;
        if (player.isCreator) {
            li.textContent += ' (المنشئ)';
            li.classList.add('creator'); // إضافة كلاس للمنشئ لتمييزه
        }
        playersListElement.appendChild(li);
    });
}

// نسخ رمز الغرفة مع إظهار تأكيد
function copyRoomCode() {
    const roomCodeText = document.getElementById('room-code-display').textContent;
    const copyButton = document.getElementById('copy-room-code');

    navigator.clipboard.writeText(roomCodeText)
        .then(() => {
            // إظهار رسالة نجاح النسخ داخل الزر نفسه
            const originalText = copyButton.innerHTML;
            copyButton.innerHTML = '<i class="fas fa-check"></i> تم النسخ!';
            copyButton.disabled = true;
            setTimeout(() => {
                copyButton.innerHTML = originalText;
                copyButton.disabled = false;
            }, 1500);
        })
        .catch(err => {
            console.error('فشل في نسخ النص: ', err);
            showNotification('حدث خطأ أثناء محاولة نسخ الرمز');
        });
}

// بدء اللعبة
function startGame() {
    if (!isRoomCreator) {
        showNotification('فقط منشئ الغرفة يمكنه بدء اللعبة');
        return;
    }

    if (players.length < 1) { // يمكن اللعب فردياً أو مع مجموعة
        showNotification('يجب أن يكون هناك لاعب واحد على الأقل لبدء اللعبة');
        return;
    }

    // تحديد فئة الأسئلة المختارة
    selectedCategory = document.getElementById('category-select').value;

    // تحضير الأسئلة للعبة
    prepareGameQuestions();

    if (gameQuestions.length === 0) {
        showNotification('لا توجد أسئلة متاحة لهذه الفئة.');
        return;
    }

    // إعادة تعيين الإجابات السابقة
    answers = {};
    document.getElementById('answers-list').innerHTML = '';

    // عرض السؤال الأول
    currentQuestionIndex = 0;
    currentPlayerIndex = 0;
    showNextQuestion();

    // الانتقال إلى شاشة اللعبة
    switchScreen('game-screen');
    document.getElementById('start-game-btn').classList.remove('btn-pulse');
    // يمكن إضافة تأثير احتفالي هنا
    // launchConfetti();
}

// تحضير الأسئلة للعبة
function prepareGameQuestions() {
    if (selectedCategory === 'all') {
        // جمع جميع الأسئلة من جميع الفئات
        gameQuestions = Object.values(questions).flat();
    } else if (questions[selectedCategory]) {
        // استخدام أسئلة الفئة المحددة فقط
        gameQuestions = [...questions[selectedCategory]]; // نسخ المصفوفة لتجنب تعديل الأصلية
    } else {
        gameQuestions = []; // فئة غير موجودة
    }

    // خلط الأسئلة
    shuffleArray(gameQuestions);
}

// خلط مصفوفة (خوارزمية Fisher-Yates)
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// عرض السؤال التالي
function showNextQuestion() {
    if (currentQuestionIndex >= gameQuestions.length) {
        // يمكن إضافة خيار لإعادة اللعب أو إنهاء اللعبة هنا
        showNotification('لقد أجبت على جميع الأسئلة في هذه الفئة!');
        // مؤقتًا، نعود لشاشة الانتظار
        switchScreen('waiting-room-screen');
        return;
    }

    const question = gameQuestions[currentQuestionIndex];
    const currentPlayer = players[currentPlayerIndex];

    const questionElement = document.getElementById('current-question');
    const playerTurnElement = document.getElementById('current-player');

    // إضافة تأثير بسيط عند تغيير السؤال
    questionElement.classList.remove('question-animation');
    void questionElement.offsetWidth; // Trigger reflow
    questionElement.classList.add('question-animation');

    questionElement.textContent = question;
    playerTurnElement.textContent = `دور: ${currentPlayer.name}`;

    // إعادة تعيين حقل الإجابة وإظهاره
    const answerInput = document.getElementById('answer-input');
    answerInput.value = '';
    answerInput.style.display = 'block';
    answerInput.focus();

    // إظهار زر الإرسال وإخفاء زر السؤال التالي
    document.getElementById('submit-answer-btn').style.display = 'block';
    document.getElementById('next-question-btn').style.display = 'none';

    // عرض الإجابات السابقة لهذا السؤال (إن وجدت)
    displayAnswersForCurrentQuestion();
}

// إرسال الإجابة
function submitAnswer() {
    const answerInput = document.getElementById('answer-input');
    const answer = answerInput.value.trim();

    if (!answer) {
        showNotification('الرجاء كتابة إجابة');
        return;
    }

    const currentPlayer = players[currentPlayerIndex];
    const currentQuestion = gameQuestions[currentQuestionIndex];

    // تخزين الإجابة
    if (!answers[currentQuestion]) {
        answers[currentQuestion] = [];
    }
    // التحقق مما إذا كان اللاعب قد أجاب بالفعل على هذا السؤال
    const existingAnswerIndex = answers[currentQuestion].findIndex(a => a.playerId === currentPlayer.id);
    if (existingAnswerIndex > -1) {
        answers[currentQuestion][existingAnswerIndex].text = answer;
    } else {
        answers[currentQuestion].push({ playerId: currentPlayer.id, playerName: currentPlayer.name, text: answer });
    }

    // عرض الإجابة المُضافة حديثًا
    displayAnswersForCurrentQuestion();

    // إخفاء حقل الإجابة وزر الإرسال
    answerInput.style.display = 'none';
    document.getElementById('submit-answer-btn').style.display = 'none';

    // إظهار زر السؤال التالي
    document.getElementById('next-question-btn').style.display = 'block';
    document.getElementById('next-question-btn').focus();

    // تحديث مؤشر اللاعب الحالي للسؤال التالي
    // ينتقل الدور للاعب التالي بعد إجابة اللاعب الحالي
    currentPlayerIndex = (currentPlayerIndex + 1) % players.length;

    // إذا عاد الدور للاعب الأول، ننتقل للسؤال التالي
    if (currentPlayerIndex === 0) {
        currentQuestionIndex++;
    }
}

// عرض إجابات السؤال الحالي
function displayAnswersForCurrentQuestion() {
    const answersList = document.getElementById('answers-list');
    answersList.innerHTML = ''; // مسح الإجابات القديمة
    const currentQuestion = gameQuestions[currentQuestionIndex];

    if (answers[currentQuestion]) {
        answers[currentQuestion].forEach(answer => {
            const answerItem = document.createElement('div');
            answerItem.className = 'answer-item answer-animation'; // إضافة تأثير

            const answerPlayer = document.createElement('div');
            answerPlayer.className = 'answer-player';
            answerPlayer.textContent = answer.playerName;

            const answerText = document.createElement('div');
            answerText.className = 'answer-text';
            answerText.textContent = answer.text;

            answerItem.appendChild(answerPlayer);
            answerItem.appendChild(answerText);
            answersList.appendChild(answerItem);
        });
    }
}

// الانتقال إلى السؤال التالي (عند الضغط على الزر)
function goToNextQuestion() {
    // يجب أن ينتقل الدور للاعب التالي ويعرض نفس السؤال حتى يجيب الجميع
    // أو ينتقل للسؤال التالي إذا أجاب الجميع
    // المنطق الحالي في submitAnswer ينتقل للسؤال التالي بعد إجابة اللاعب الأخير
    // لذا، زر "السؤال التالي" وظيفته الآن هي فقط عرض السؤال التالي بعد إجابة الجميع

    // التحقق مما إذا كان جميع اللاعبين قد أجابوا على السؤال الحالي
    const currentQuestion = gameQuestions[currentQuestionIndex - 1]; // السؤال الذي تم الإجابة عليه للتو
    if (answers[currentQuestion] && answers[currentQuestion].length === players.length) {
        showNextQuestion();
    } else {
        // إذا لم يجب الجميع بعد، نعرض نفس السؤال للاعب التالي
        showNextQuestion(); // سيعرض السؤال الصحيح مع اللاعب الصحيح بناءً على المؤشرات المحدثة
    }
}

// إنهاء اللعبة
function endGame() {
    if (confirm('هل أنت متأكد من رغبتك في إنهاء اللعبة والعودة لغرفة الانتظار؟')) {
        // إعادة تعيين متغيرات اللعبة
        currentQuestionIndex = 0;
        currentPlayerIndex = 0;
        answers = {};

        // مسح قائمة الإجابات
        document.getElementById('answers-list').innerHTML = '';

        // العودة إلى شاشة الانتظار
        switchScreen('waiting-room-screen');
        showNotification('تم إنهاء اللعبة.');
        // إعادة تفعيل زر البدء للمنشئ
        if (isRoomCreator) {
            document.getElementById('start-game-btn').style.display = 'block';
            document.getElementById('start-game-btn').classList.add('btn-pulse');
        }
    }
}

// مغادرة الغرفة
function leaveRoom() {
    if (confirm('هل أنت متأكد من رغبتك في مغادرة الغرفة؟')) {
        // إعادة تعيين متغيرات الغرفة واللعبة
        roomCode = '';
        playerName = '';
        isRoomCreator = false;
        players = [];
        currentQuestionIndex = 0;
        currentPlayerIndex = 0;
        answers = {};

        // مسح الحقول والقوائم
        document.getElementById('creator-name').value = '';
        document.getElementById('room-name').value = '';
        document.getElementById('player-name').value = '';
        document.getElementById('room-code').value = '';
        document.getElementById('players-list').innerHTML = '';
        document.getElementById('answers-list').innerHTML = '';

        // العودة إلى الشاشة الرئيسية
        switchScreen('home-screen');
        showNotification('لقد غادرت الغرفة.');
    }
}

// إضافة مستمعي الأحداث عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    // تحميل الأسئلة أولاً
    loadQuestions().then(() => {
        // مستمعو أحداث الشاشة الرئيسية
        document.getElementById('create-room-btn').addEventListener('click', () => {
            switchScreen('create-room-screen');
        });

        document.getElementById('join-room-btn').addEventListener('click', () => {
            switchScreen('join-room-screen');
        });

        // مستمعو أحداث شاشة إنشاء الغرفة
        document.getElementById('start-room-btn').addEventListener('click', createRoom);

        // مستمعو أحداث شاشة الانضمام إلى الغرفة
        document.getElementById('join-room-submit-btn').addEventListener('click', joinRoom);

        // مستمعو أحداث أزرار الرجوع
        document.querySelectorAll('.back-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                // تحديد الشاشة السابقة بناءً على الشاشة الحالية
                // هذا منطق بسيط، قد يحتاج لتحسين إذا كانت هناك تدفقات أعقد
                if (currentScreen === 'create-room-screen' || currentScreen === 'join-room-screen') {
                    switchScreen('home-screen');
                } else {
                    // افتراضيًا، العودة للشاشة الرئيسية
                    switchScreen('home-screen');
                }
            });
        });

        // مستمعو أحداث غرفة الانتظار
        document.getElementById('copy-room-code').addEventListener('click', copyRoomCode);
        document.getElementById('start-game-btn').addEventListener('click', startGame);
        document.getElementById('leave-room-btn').addEventListener('click', leaveRoom);

        // مستمعو أحداث شاشة اللعبة
        document.getElementById('submit-answer-btn').addEventListener('click', submitAnswer);
        document.getElementById('next-question-btn').addEventListener('click', goToNextQuestion);
        document.getElementById('end-game-btn').addEventListener('click', endGame);

        // السماح بالإرسال عند الضغط على Enter في حقل الإجابة
        document.getElementById('answer-input').addEventListener('keypress', function (e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault(); // منع السطر الجديد
                submitAnswer();
            }
        });

        // البدء بالشاشة الرئيسية
        switchScreen('home-screen');
    });
});

// --- يمكن إضافة دوال إضافية هنا مثل تأثيرات الكونفيتي ---
function launchConfetti() {
    // (يمكن إضافة مكتبة كونفيتي مثل canvas-confetti هنا)
    console.log('🎉 Confetti!');
}

