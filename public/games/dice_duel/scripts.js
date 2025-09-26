document.addEventListener('DOMContentLoaded', () => {
    // Получаем элементы DOM
    const balanceElement = document.getElementById('balance');
    const betAmountElement = document.getElementById('bet-amount');
    const rollButton = document.getElementById('roll-button');
    const playerDiceElements = document.getElementById('player-dice').children;
    const dealerDiceElements = document.getElementById('dealer-dice').children;
    const playerScoreElement = document.getElementById('player-score');
    const dealerScoreElement = document.getElementById('dealer-score');
    const messageBox = document.getElementById('message-box');

    let balance = 1000;
    let isRolling = false;

    // Функция для броска одной кости (возвращает число от 1 до 6)
    const rollDie = () => Math.floor(Math.random() * 6) + 1;

    // Функция для обновления отображения костей
    const updateDiceView = (diceElements, values) => {
        diceElements[0].textContent = values[0];
        diceElements[1].textContent = values[1];
        
        // Анимация броска
        Array.from(diceElements).forEach(die => {
            die.classList.add('rolling');
            setTimeout(() => die.classList.remove('rolling'), 300);
        });
    };

    // Функция для вывода сообщений
    const showMessage = (text, type) => {
        messageBox.textContent = text;
        messageBox.className = `message ${type}`;
    };

    // Обработчик клика по кнопке "Бросить кости"
    rollButton.addEventListener('click', () => {
        if (isRolling) return;

        const betAmount = parseInt(betAmountElement.value, 10);

        // Валидация ставки
        if (isNaN(betAmount) || betAmount <= 0) {
            showMessage('Пожалуйста, введите корректную ставку.', 'lose');
            return;
        }
        if (betAmount > balance) {
            showMessage('Недостаточно средств для такой ставки.', 'lose');
            return;
        }

        isRolling = true;
        rollButton.disabled = true;
        showMessage('', ''); // Очищаем сообщение

        // Списываем ставку
        balance -= betAmount;
        balanceElement.textContent = balance;

        // Бросаем кости для игрока
        const playerValues = [rollDie(), rollDie()];
        const playerScore = playerValues[0] + playerValues[1];
        
        // Небольшая задержка для имитации броска дилера
        setTimeout(() => {
            updateDiceView(playerDiceElements, playerValues);
            playerScoreElement.textContent = playerScore;

            // Бросаем кости для дилера
            const dealerValues = [rollDie(), rollDie()];
            const dealerScore = dealerValues[0] + dealerValues[1];

            setTimeout(() => {
                updateDiceView(dealerDiceElements, dealerValues);
                dealerScoreElement.textContent = dealerScore;

                // Определяем результат
                determineWinner(playerScore, dealerScore, playerValues, betAmount);

                isRolling = false;
                if (balance > 0) {
                    rollButton.disabled = false;
                } else {
                    showMessage('Игра окончена. У вас не осталось денег.', 'lose');
                }
            }, 500); // Задержка для броска дилера
        }, 500); // Задержка для броска игрока
    });

    // Функция определения победителя
    const determineWinner = (pScore, dScore, pValues, bet) => {
        if (pScore > dScore) {
            // Проверяем на дубль
            if (pValues[0] === pValues[1]) {
                const winnings = bet * 3; // Ставка + выигрыш 2:1
                balance += winnings;
                showMessage(`Победа с дублем! Выигрыш ${winnings - bet}$!`, 'win');
            } else {
                const winnings = bet * 2; // Ставка + выигрыш 1:1
                balance += winnings;
                showMessage(`Победа! Выигрыш ${winnings - bet}$!`, 'win');
            }
        } else if (pScore < dScore) {
            showMessage('Проигрыш. Дилер победил.', 'lose');
        } else {
            balance += bet; // Возвращаем ставку
            showMessage('Ничья! Ставка возвращена.', 'push');
        }
        balanceElement.textContent = balance;
    };
});
