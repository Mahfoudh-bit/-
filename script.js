document.addEventListener('DOMContentLoaded', () => {
    // الحالة العامة للعبة
    const state = {
        questions: {},
        currentCategory: 'all',
        categoryQuestions: [],
        usedQuestions: [],
        totalQuestionsCount: 0
    };

    // عناصر الواجهة
    const screens = {
        splash: document.getElementById('splash-screen'),
        category: document.getElementById('category-screen'),
        game: document.getElementById('game-screen')
    };

    const buttons = {
        start: document.getElementById('start-game-btn'),
        next: document.getElementById('next-question-btn'),
        reset: document.getElementById('reset-category-btn'),
        back: document.querySelectorAll('.back-btn')
    };

    const display = {
        categoryName: document.getElementById('current-category-name'),
        questionText: document.getElementById('question-text'),
        currentCount: document.getElementById('current-count'),
        questionCard: document.getElementById('question-card'),
        loader: document.getElementById('loader')
    };

    // تحميل الأسئلة عند البداية
    async function loadQuestions() {
        display.loader.style.display = 'flex';
        try {
            const response = await fetch('questions_arabic.json');
            if (!response.ok) throw new Error('فشل تحميل الأسئلة');
            state.questions = await response.json();

            // حساب إجمالي الأسئلة
            state.totalQuestionsCount = Object.values(state.questions).reduce((acc, curr) => acc + curr.length, 0);

            console.log('تم تحميل الأسئلة بنجاح');
        } catch (error) {
            console.error('خطأ:', error);
            // أسئلة افتراضية في حالة الفشل
            state.questions = {
                "personality": ["ما هي أهم قيمة في حياتك؟", "كيف تصف نفسك في 3 كلمات؟"],
                "relationships": ["ماذا تقدر في أصدقائك؟", "من هو قدوتك؟"]
            };
        } finally {
            display.loader.style.display = 'none';
        }
    }

    // التنقل بين الشاشات
    function showScreen(screenId) {
        Object.values(screens).forEach(screen => screen.classList.remove('active'));
        screens[screenId].classList.add('active');
    }

    // بدء اللعبة واختيار الفئة
    function initCategory(categoryKey) {
        state.currentCategory = categoryKey;
        state.usedQuestions = [];

        if (categoryKey === 'all') {
            state.categoryQuestions = Object.values(state.questions).flat();
            display.categoryName.textContent = 'مختلط';
        } else {
            state.categoryQuestions = [...state.questions[categoryKey]];
            const categoryNames = {
                personality: 'الشخصية',
                ambitions: 'الطموحات',
                relationships: 'العلاقات',
                experiences: 'التجارب',
                opinions: 'الآراء'
            };
            display.categoryName.textContent = categoryNames[categoryKey] || 'فئة غير معروفة';
        }

        // تحديث العداد
        document.getElementById('current-count').textContent = '0';
        document.getElementById('total-count').textContent = state.categoryQuestions.length;
        display.questionText.textContent = 'اضغط على "السؤال التالي" للبدء';

        showScreen('game');
    }

    // الحصول على سؤال عشوائي لم يستخدم بعد
    function getNextQuestion() {
        const remaining = state.categoryQuestions.filter(q => !state.usedQuestions.includes(q));

        if (remaining.length === 0) {
            display.questionText.textContent = 'لقد انتهت جميع الأسئلة في هذه الفئة!';
            return;
        }

        // تأثير حركي للكرت
        display.questionCard.classList.add('swiping');

        setTimeout(() => {
            const randomIndex = Math.floor(Math.random() * remaining.length);
            const question = remaining[randomIndex];

            state.usedQuestions.push(question);
            display.questionText.textContent = question;
            document.getElementById('current-count').textContent = state.usedQuestions.length;

            display.questionCard.classList.remove('swiping');
        }, 300);
    }

    // ربط الأحداث
    buttons.start.addEventListener('click', () => showScreen('category'));

    document.querySelectorAll('.category-card').forEach(card => {
        card.addEventListener('click', () => {
            const category = card.dataset.category;
            initCategory(category);
        });
    });

    buttons.next.addEventListener('click', getNextQuestion);

    buttons.reset.addEventListener('click', () => {
        initCategory(state.currentCategory);
    });

    buttons.back.forEach(btn => {
        btn.addEventListener('click', () => {
            if (screens.game.classList.contains('active')) {
                showScreen('category');
            } else {
                showScreen('splash');
            }
        });
    });

    // تهيئة اللعبة
    loadQuestions();
});
