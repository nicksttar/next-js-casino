document.addEventListener('DOMContentLoaded', () => {
    const reels = [
        document.getElementById('reel1'),
        document.getElementById('reel2'),
        document.getElementById('reel3')
    ];
    const spinButton = document.getElementById('spin-button');
    const resultMessage = document.getElementById('result-message');

    const symbols = ['🍒', '🍋', '🔔', '🍉', '⭐', '7'];

    // Функция для анимации одного барабана
    function animateReel(reel, duration) {
        const startTime = Date.now();
        let finalSymbol = '';

        function spinFrame() {
            const elapsed = Date.now() - startTime;
            
            // Обновляем символ для анимации
            reel.textContent = getRandomSymbol();
            
            // Добавляем эффект "подпрыгивания"
            reel.style.transform = `translateY(${Math.sin(elapsed / 50) * 5}px)`;

            if (elapsed < duration) {
                requestAnimationFrame(spinFrame);
            } else {
                // Фиксируем финальный символ
                finalSymbol = getRandomSymbol();
                reel.textContent = finalSymbol;
                reel.style.transform = 'translateY(0)';
            }
        }
        
        requestAnimationFrame(spinFrame);

        // Возвращаем Promise, который разрешится с финальным символом
        return new Promise(resolve => {
            setTimeout(() => {
                resolve(finalSymbol);
            }, duration);
        });
    }

    function getRandomSymbol() {
        return symbols[Math.floor(Math.random() * symbols.length)];
    }

    async function spin() {
        // Блокируем кнопку на время вращения
        spinButton.disabled = true;
        resultMessage.textContent = '';
        reels.forEach(reel => reel.classList.add('spinning'));

        // Запускаем анимацию для каждого барабана и ждем их результатов
        const results = await Promise.all([
            animateReel(reels[0], 1000), // Первый барабан крутится 1 секунду
            animateReel(reels[1], 1500), // Второй - 1.5 секунды
            animateReel(reels[2], 2000)  // Третий - 2 секунды
        ]);

        reels.forEach(reel => reel.classList.remove('spinning'));
        checkResult(results);
        spinButton.disabled = false; // Разблокируем кнопку
    }

    function checkResult(results) {
        const [r1, r2, r3] = results;
        
        if (r1 === '7' && r2 === '7' && r3 === '7') {
            resultMessage.textContent = '🎉 Джекпот! 777 🎉';
        } else {
            resultMessage.textContent = 'Попробуйте еще раз!';
        }
    }
    spinButton.addEventListener('click', spin);
});