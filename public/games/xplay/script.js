document.addEventListener('DOMContentLoaded', () => {
    // --- КОНСТАНТЫ И НАСТРОЙКИ ---
    const INITIAL_BALANCE = 101;
    const INITIAL_BET = 2;
    const ROULETTE_BLOCKS_COUNT = 10; // Сколько раз повторять набор блоков
    const SCROLL_DURATION = 3000; // ms
    const TURBO_SCROLL_DURATION = 500; // ms для турбо-спина
    const TURBO_DECELERATION_DURATION = 500; // ms для замедления турбо-спина
    const DECELERATION_DURATION = 3000; // ms
    const HISTORY_LENGTH = 15; // Сколько результатов хранить в истории

    // --- ИГРОВЫЕ ЭЛЕМЕНТЫ ---
    const game = {
        // Состояние
        balance: INITIAL_BALANCE,
        bet: INITIAL_BET,
        isSpinning: false,
        nextPosition: null, // Для админ-панели (храним только позицию)
        history: [], // Массив для истории прокрутов
        isTurboSpin: false, // Флаг для турбо-спина
        cooldownDuration: 10, // Длительность таймера в секундах

        // DOM элементы
        ui: {
            scope: document.querySelector('.scopeHidden'),
            startButton: document.querySelector('.btn_start'),
            startButtonFront: document.querySelector('.front'),
            startButtonEdge: document.querySelector('.edge'),
            balanceDisplay: document.querySelector('.balance'),
            cooldownTitle: document.querySelector('.h2t'),
            timerContainer: document.querySelector('.small_timer'),
            timerText: document.getElementById('timeLeft'),
            timerCircle: document.querySelector('.timer svg > circle + circle'),
            adminPanel: document.getElementById('adminPanel'),
            historyContainer: document.getElementById('historyContainer'),
            bigWinOverlay: document.getElementById('bigWinOverlay'),
            betInput: document.getElementById('betInput'),
            setBetButton: document.getElementById('setBetButton'),
            adminSelect: document.getElementById('adminResultSelect'),
            adminButton: document.getElementById('setNextResult'),
            adminTimerInput: document.getElementById('adminTimerInput'),
            setAdminTimerButton: document.getElementById('setAdminTimer'),
            turboSpinCheckbox: document.getElementById('turboSpinCheckbox'),
        },

        // Аудио
        sounds: {
            roll: document.getElementById('audio1'),
            cooldown: document.getElementById('audio2'),
        }
    };

    // --- ФУНКЦИИ ---

    /** Обновляет текст баланса на экране */
    function updateBalanceDisplay() {
        game.ui.balanceDisplay.textContent = `Balance: ${game.balance}$`;
    }

    /** Возвращает случайную фразу для кнопки */
    function getRandomPhrase() {
        return phrases[Math.floor(Math.random() * phrases.length)];
    }

    /** Определяет результат игры на основе случайного числа */
    function getResult(randomNumber) {
        if (randomNumber > 85) return { multiplier: 100, position: 6 }; // x100 (14%)
        if (randomNumber > 65) return { multiplier: 5, position: 5 };   // x5 (20%)
        if (randomNumber > 35) return { multiplier: 1, position: 4 };    // x1 (30%)
        if (randomNumber > 15) return { multiplier: 0.3, position: 3 }; // x0.3 (20%)
        if (randomNumber > 5) return { multiplier: 0.2, position: 2 }; // x0.2 (10%)
        return { multiplier: 0.1, position: 1 }; // x0.1 (6%)
    }

    /** Определяет коэффициент по позиции элемента */
    function getMultiplierByPosition(position) {
        const multipliers = [0.1, 0.2, 0.3, 1, 5, 100, 5, 1, 0.3, 0.2, 0.1];
        // position - это 1-based индекс, а массив 0-based
        const multiplier = multipliers[position - 1];
        if (multiplier !== undefined) return multiplier;
        return 1; // Заглушка на случай ошибки, возвращаем безопасный множитель
    }

    /** Запускает анимацию прокрутки рулетки */
    function startScroll(targetPosition, scrollDuration = SCROLL_DURATION, decelerationDuration = DECELERATION_DURATION) {
        toggleButtonState(true);
        game.ui.startButtonFront.textContent = getRandomPhrase();
        game.sounds.roll.play();

        // Размеры одного элемента и отступа
        const itemWidth = 100; // Ширина .item
        const itemMargin = 10; // margin-right .item
        const totalItemWidth = itemWidth + itemMargin;

        // Центральная точка контейнера
        const centerPoint = game.ui.scope.offsetWidth / 2;

        // Вычисляем позицию для остановки
        // (ROULETTE_BLOCKS_COUNT - 2) - крутим почти до конца для долгой прокрутки
        const targetScrollLeft = (ROULETTE_BLOCKS_COUNT - 2) * 11 * totalItemWidth // 11 - кол-во уникальных блоков в наборе
                               + (targetPosition - 1) * totalItemWidth
                               - centerPoint + (itemWidth / 2);

        let start = null;
        const startScrollLeft = game.ui.scope.scrollLeft;

        function step(timestamp) {
            if (!start) start = timestamp;
            const progress = timestamp - start;

            // Функция для плавного замедления (ease-out)
            const easing = t => 1 - Math.pow(1 - t, 3);
            const timeFraction = Math.min(progress / (scrollDuration + decelerationDuration), 1);
            const easedFraction = easing(timeFraction);

            game.ui.scope.scrollLeft = startScrollLeft + (targetScrollLeft - startScrollLeft) * easedFraction;

            if (progress < (scrollDuration + decelerationDuration)) {
                requestAnimationFrame(step);
            }
        }

        requestAnimationFrame(step);
    }

    /** Генерирует и вставляет блоки в рулетку */
    function initializeRoulette() {
        game.ui.scope.innerHTML = ''; // Очистка

        const blocks = `
            <div class="x0_1 item">x0.1</div>
            <div class="x0_2 item">x0.2</div>
            <div class="x0_3 item">x0.3</div>
            <div class="x1 item">x1</div>
            <div class="x5 item">x5</div>
            <div class="x100 item">x100</div>
            <div class="x5 item">x5</div>
            <div class="x1 item">x1</div>
            <div class="x0_3 item">x0.3</div>
            <div class="x0_2 item">x0.2</div>
            <div class="x0_1 item">x0.1</div>
        `;

        game.ui.scope.innerHTML = blocks.repeat(ROULETTE_BLOCKS_COUNT);
        game.ui.scope.scrollLeft = 0;
    }

    /** Запускает таймер обратного отсчета */
    function runCooldownTimer() {
        game.sounds.cooldown.play();
        game.ui.cooldownTitle.classList.remove('disabled2');
        game.ui.timerContainer.classList.remove('disabled2');

        game.ui.timerContainer.firstElementChild.classList.add('animatable');
        game.ui.timerCircle.style.strokeDashoffset = 1;

        // Если таймер установлен на 0, пропускаем его
        if (game.cooldownDuration === 0) {
            game.ui.cooldownTitle.classList.add('disabled2');
            game.ui.timerContainer.classList.add('disabled2');
            game.sounds.cooldown.pause(); // Останавливаем звук, если он начал играть
            game.sounds.cooldown.currentTime = 0; // Сбрасываем звук
            return Promise.resolve(); // Сразу завершаем промис
        }

        let timeLeft = game.cooldownDuration;

        return new Promise(resolve => {
            const countdownTimer = setInterval(() => {
                if (timeLeft >= 0) {
                    const normalizedTime = (game.cooldownDuration - timeLeft) / game.cooldownDuration;
                    game.ui.timerCircle.style.strokeDashoffset = normalizedTime;
                    game.ui.timerText.textContent = timeLeft;
                    timeLeft--;
                } else {
                    clearInterval(countdownTimer);
                    game.ui.timerContainer.firstElementChild.classList.remove('animatable');
                    game.ui.cooldownTitle.classList.add('disabled2');
                    game.ui.timerContainer.classList.add('disabled2');
                    resolve();
                }
            }, 1000);
        });
    }

    /** Включает/выключает кнопку старта */
    function toggleButtonState(disabled) {
        game.isSpinning = disabled;
        game.ui.startButton.classList.toggle('disabled', disabled);
        game.ui.startButtonFront.classList.toggle('disabled', disabled);
        game.ui.startButtonEdge.classList.toggle('disabled', disabled);
    }

    /** Обновляет отображение истории прокрутов */
    function updateHistoryDisplay() {
        game.ui.historyContainer.innerHTML = ''; // Очищаем контейнер

        game.history.forEach(multiplier => {
            const historyItem = document.createElement('div');
            historyItem.classList.add('history-item');
            
            // Добавляем класс для цвета в зависимости от множителя
            if (multiplier === 100) historyItem.classList.add('x100');
            else if (multiplier === 5) historyItem.classList.add('x5');
            else if (multiplier === 1) historyItem.classList.add('x1');
            else if (multiplier === 0.3) historyItem.classList.add('x0_3');
            else if (multiplier === 0.2) historyItem.classList.add('x0_2');
            else if (multiplier === 0.1) historyItem.classList.add('x0_1');

            historyItem.textContent = `x${multiplier}`;
            game.ui.historyContainer.appendChild(historyItem);
        });
    }

    /** Основная игровая логика при клике на кнопку */
    async function startGame() {
        if (game.isSpinning || game.balance < game.bet) return;

        game.balance -= game.bet;
        updateBalanceDisplay();

        // Определяем результат: используем "подкрученный" или случайный
        const randomResult = getResult(Math.floor(Math.random() * 101));
        const targetPosition = game.nextPosition || randomResult.position;

        console.log(`Целевая позиция: ${targetPosition}`);

        // Определяем выигрыш по фактической позиции
        const finalMultiplier = getMultiplierByPosition(targetPosition);

        if (game.isTurboSpin) {
            // --- ЛОГИКА ТУРБО-СПИНА ---
            startScroll(targetPosition, TURBO_SCROLL_DURATION, TURBO_DECELERATION_DURATION);
            // Ждем завершения турбо-анимации
            await new Promise(resolve => setTimeout(resolve, TURBO_SCROLL_DURATION + TURBO_DECELERATION_DURATION));

        } else {
            // --- ОБЫЧНАЯ ЛОГИКА ---
            startScroll(targetPosition);
            // Ждем завершения анимации прокрутки
            await new Promise(resolve => setTimeout(resolve, SCROLL_DURATION + DECELERATION_DURATION));
        }

        // Начисляем выигрыш
        if (finalMultiplier === 100) {
            game.ui.bigWinOverlay.classList.add('show');
            // Прячем оверлей через 4 секунды
            setTimeout(() => {
                game.ui.bigWinOverlay.classList.remove('show');
            }, 4000);
        }

        // Ждем немного перед начислением, чтобы игрок увидел результат
        await new Promise(resolve => setTimeout(resolve, 500));
        game.balance += game.bet * finalMultiplier;
        updateBalanceDisplay();

        // Добавляем результат в историю
        game.history.unshift(finalMultiplier);
        if (game.history.length > HISTORY_LENGTH) {
            game.history.pop(); // Удаляем самый старый результат
        }
        updateHistoryDisplay();
        // Запускаем таймер до следующей игры
        await runCooldownTimer();

        // Сбрасываем рулетку и кнопку для новой игры
        initializeRoulette();
        game.ui.startButtonFront.textContent = `Кнопка бабло (${game.bet}$)`;
        toggleButtonState(false);
    }

    // --- ИНИЦИАЛИЗАЦИЯ ---

    function init() {
        // Показываем/скрываем админ-панель по нажатию Ctrl+M
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'm') {
                e.preventDefault();
                const isVisible = game.ui.adminPanel.style.display === 'block';
                game.ui.adminPanel.style.display = isVisible ? 'none' : 'block';
            }
        });

        game.ui.startButton.addEventListener('click', startGame);

        game.ui.setBetButton.addEventListener('click', () => {
            const newBet = parseInt(game.ui.betInput.value, 10);

            if (isNaN(newBet) || newBet <= 0) {
                alert('Ставка должна быть положительным числом!');
                return;
            }
            if (newBet > game.balance) {
                alert('Недостаточно средств для такой ставки!');
                return;
            }
            game.bet = newBet;
            game.ui.startButtonFront.textContent = `Кнопка бабло (${game.bet}$)`;
        });

        game.ui.adminButton.addEventListener('click', () => {
            const selectedValue = game.ui.adminSelect.value;
            // Если выбрана подкрутка
            if (selectedValue) {
                const position = Number(selectedValue);
                game.nextPosition = position;
                console.log(`Следующая позиция установлена на: ${position}`);
                game.ui.adminButton.textContent = `Позиция: ${position}!`;
                setTimeout(() => { game.ui.adminButton.textContent = 'Задать результат'; }, 2000);
            } else { // Если выбран случайный результат
                game.nextPosition = null;
                console.log('Подкрутка сброшена, результат случайный');
                game.ui.adminButton.textContent = 'Случайный результат!';
                setTimeout(() => { game.ui.adminButton.textContent = 'Задать результат'; }, 2000);
            }
        });

        game.ui.setAdminTimerButton.addEventListener('click', () => {
            const newDuration = parseInt(game.ui.adminTimerInput.value, 10);
            if (!isNaN(newDuration) && newDuration >= 0) { // Теперь разрешаем 0
                game.cooldownDuration = newDuration;
                console.log(`Длительность таймера установлена на: ${newDuration} сек.`);
                game.ui.setAdminTimerButton.textContent = `Таймер: ${newDuration}с!`;
                setTimeout(() => { game.ui.setAdminTimerButton.textContent = 'Задать таймер (сек)'; }, 2000);
            } else {
                alert('Введите корректное число больше 0!');
            }
        });

        game.ui.turboSpinCheckbox.addEventListener('change', (e) => {
            game.isTurboSpin = e.target.checked;
            console.log(`Турбо-спин: ${game.isTurboSpin ? 'Включен' : 'Выключен'}`);
        });

        initializeRoulette();
        updateBalanceDisplay();
        game.ui.betInput.value = game.bet;
        game.ui.adminTimerInput.value = game.cooldownDuration;
        game.ui.turboSpinCheckbox.checked = game.isTurboSpin;
        game.ui.startButtonFront.textContent = `Кнопка бабло (${game.bet}$)`;
    }

    init();
});