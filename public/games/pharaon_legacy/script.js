document.addEventListener('DOMContentLoaded', () => {
  const SYMBOLS = {
    'BOOK': { emoji: '📖', value: 100, isWild: true, isScatter: true },
    'PHARAOH': { emoji: '🤴', value: 50 },
    'CLEOPATRA': { emoji: '👸', value: 40 },
    'ANUBIS': { emoji: '🐺', value: 30 },
    'SCARAB': { emoji: '🪲', value: 20 },
    'EYE': { emoji: '👁️', value: 15 },
    'A': { emoji: 'A', value: 10 },
    'K': { emoji: 'K', value: 8 },
    'Q': { emoji: 'Q', value: 5 }
  };

  const REEL_COUNT = 5;
  const ROW_COUNT = 3;
  const BASE_BET = 10;
  const PAYLINES = [
    [1,1,1,1,1],
    [0,0,0,0,0],
    [2,2,2,2,2],
    [0,1,2,1,0],
    [2,1,0,1,2]
  ];
  const FREE_SPINS_COUNT = 10;

  let balance = 1000;
  let isSpinning = false;
  let isInFreeSpins = false;
  let freeSpinsLeft = 0;
  let expandingSymbol = null;

  const spinButton = document.getElementById('spin-button');
  const balanceDisplay = document.getElementById('balance-display');
  const winDisplay = document.getElementById('win-display');
  const messageDisplay = document.getElementById('message-display');
  const reels = document.querySelectorAll('.reel');
  const tombBonusModal = new bootstrap.Modal(document.getElementById('tombBonusModal'));
  const sarcophagusGrid = document.getElementById('sarcophagus-grid');
  const bonusWinDisplay = document.getElementById('bonus-win-display');

  function init() {
    reels.forEach(reel => {
      for (let i = 0; i < ROW_COUNT; i++) {
        reel.appendChild(createSymbolElement(getRandomSymbolKey()));
      }
    });
    updateDisplays();
    spinButton.addEventListener('click', spin);
  }

  async function spin() {
    if (isSpinning) return;
    if (balance < BASE_BET && !isInFreeSpins) {
      messageDisplay.textContent = "Недостаточно средств!";
      return;
    }
    isSpinning = true;
    spinButton.disabled = true;
    winDisplay.textContent = '0';
    messageDisplay.textContent = '';
    clearWinHighlights();

    if (!isInFreeSpins) balance -= BASE_BET;
    else freeSpinsLeft--;

    updateDisplays();

    const resultMatrix = generateResultMatrix();
    const spinPromises = Array.from(reels).map((reel, i) => animateReel(reel, i, resultMatrix[i]));
    await Promise.all(spinPromises);

    displayResult(resultMatrix);

    const totalWin = await checkWins(resultMatrix);

    if (totalWin === -1) {
      // Бесплатные вращения были запущены, и они сами вызовут следующий спин.
      // Прерываем текущее выполнение, чтобы избежать конфликтов.
      return;
    }
    if (totalWin > 0) {
      balance += totalWin;
      winDisplay.textContent = totalWin;
      messageDisplay.textContent = `Выигрыш ${totalWin}!`;
    }

    if (isInFreeSpins) {
      if (freeSpinsLeft > 0) {
        messageDisplay.textContent += ` Осталось ${freeSpinsLeft} бесплатных вращений.`;
        setTimeout(spin, 2500); // Авто-спин
      } else {
        messageDisplay.textContent = "Бесплатные вращения окончены!";
        setTimeout(() => {
          isInFreeSpins = false;
          expandingSymbol = null;
          isSpinning = false;
          spinButton.disabled = false;
        }, 2000);
      }
    } else {
      isSpinning = false;
      spinButton.disabled = false;
    }

    updateDisplays();
  }

  async function checkWins(matrix) {
    let totalWin = 0;
    let expandingWin = 0;
    const winningSymbols = new Set();

    // 1. Проверка на Scatter-ы ("Книга")
    const scatterPositions = [];
    matrix.forEach((col, colIndex) => {
        col.forEach((symbol, rowIndex) => {
            if (symbol === 'BOOK') {
                scatterPositions.push({ col: colIndex, row: rowIndex });
            }
        });
    });
    const scatterCount = scatterPositions.length;

    if (scatterCount >= 3) {
      const scatterWin = SYMBOLS['BOOK'].value * (scatterCount >= 5 ? 10 : scatterCount - 2);
      totalWin += scatterWin;
      messageDisplay.textContent = `${scatterCount} Книги! Выигрыш ${scatterWin}!`;
      await sleep(1000);

      startTombBonus();
      const bonusWin = await waitForTombBonus();
      totalWin += bonusWin;

      if (!isInFreeSpins) {
        startFreeSpins();
        return -1; // Возвращаем специальный флаг, чтобы остановить обработку в spin()
      }
    }

    // 2. Проверка на расширяющийся символ во время фриспинов
    if (isInFreeSpins && expandingSymbol) {
        const expandingSymbolReels = new Set();
        matrix.forEach((col, colIndex) => {
            if (col.includes(expandingSymbol)) {
                expandingSymbolReels.add(colIndex);
            } 
        });

        if (expandingSymbolReels.size >= 3) {
            expandingSymbolReels.forEach(colIndex => {
                for (let rowIndex = 0; rowIndex < ROW_COUNT; rowIndex++) {
                    if (matrix[colIndex][rowIndex] === expandingSymbol) {
                        const symbolEl = reels[colIndex].children[rowIndex];
                        if (symbolEl) symbolEl.classList.add('expanding');
                        winningSymbols.add(symbolEl);
                    }
                }
            });
            await sleep(1500);
            const winMultipliers = { 3: 1, 4: 3, 5: 10 };
            const winMultiplier = winMultipliers[expandingSymbolReels.size] || 0;
            expandingWin = SYMBOLS[expandingSymbol].value * PAYLINES.length * winMultiplier;
            totalWin += expandingWin;
        }
    }

    // 3. Проверка обычных линий
    for (const line of PAYLINES) {
      const lineSymbols = [];
      const lineElements = [];
      for (let i = 0; i < REEL_COUNT; i++) {
        lineSymbols.push(matrix[i][line[i]]);
        if (reels[i].children[line[i]]) lineElements.push(reels[i].children[line[i]]);
      }

      let matchCount = 1;
      const firstSymbol = lineSymbols[0];
      let wildCount = firstSymbol === 'BOOK' ? 1 : 0;

      for (let i = 1; i < lineSymbols.length; i++) {
        if (lineSymbols[i] === firstSymbol || lineSymbols[i] === 'BOOK') {
            matchCount++;
            if (lineSymbols[i] === 'BOOK') wildCount++;
        } else {
            break;
        }
      }

      if (matchCount >= 3) {
        const symbolToPay = (wildCount === matchCount) ? 'BOOK' : firstSymbol;
        const winMultipliers = { 3: 1, 4: 3, 5: 10 };
        const winMultiplier = winMultipliers[matchCount] || 0;
        const win = SYMBOLS[symbolToPay].value * winMultiplier;
        totalWin += win;
        for (let i = 0; i < matchCount; i++) winningSymbols.add(lineElements[i]);
      }
    }

    winningSymbols.forEach(el => el.classList.add('win'));
    return totalWin;
  }

  function startFreeSpins() {
    isInFreeSpins = true;
    freeSpinsLeft = FREE_SPINS_COUNT;
    const regular = Object.keys(SYMBOLS).filter(k => !SYMBOLS[k].isWild);
    expandingSymbol = regular[Math.floor(Math.random()*regular.length)];
    messageDisplay.textContent = `Выиграно ${FREE_SPINS_COUNT} вращений! Расширяющийся символ: ${SYMBOLS[expandingSymbol].emoji}`;
    
    setTimeout(spin, 3000); // Запускаем первый автоматический фриспин
  }

  // --- Tomb Bonus ---
  let tombBonusResolver;
  function startTombBonus() {
    sarcophagusGrid.innerHTML = '';
    bonusWinDisplay.textContent = '0';
    let totalBonusWin = 0;
    const items = ['💎','🏆','👑','💰','🐍','💀'];
    const contents = Array.from({length:12}, ()=>items[Math.floor(Math.random()*items.length)]);
    if (!contents.includes('💀')) contents[Math.floor(Math.random()*contents.length)] = '💀';

    const allSarcophagi = [];

    contents.forEach(c=>{
      const s = document.createElement('div');
      s.classList.add('sarcophagus');
      s.textContent = '⚰️';
      s.dataset.content = c;

      const clickHandler = () => {
        if (s.classList.contains('opened')) return;
        s.classList.add('opened');
        s.textContent = c;
        if (c==='💀'||c==='🐍') {
          messageDisplay.textContent = "Мумия! Конец бонуса.";
          allSarcophagi.forEach(item => {
              item.element.classList.add('opened');
              item.element.removeEventListener('click', item.handler);
          });
          endTombBonus(totalBonusWin);
        } else {
          totalBonusWin += 50;
          bonusWinDisplay.textContent = totalBonusWin;
        }
      };

      s.addEventListener('click', clickHandler);
      sarcophagusGrid.appendChild(s);
      allSarcophagi.push({ element: s, handler: clickHandler });
    });
    tombBonusModal.show();
  }
  function endTombBonus(win) {
    setTimeout(()=>{
      tombBonusModal.hide();
      if (tombBonusResolver) {
        tombBonusResolver(win);
        tombBonusResolver = null;
      }
    },1500);
  }
  function waitForTombBonus() {
    return new Promise(res=>tombBonusResolver=res);
  }

  // --- Helpers ---
  function generateResultMatrix() {
    return Array.from({length:REEL_COUNT},()=>Array.from({length:ROW_COUNT},getRandomSymbolKey));
  }
  function displayResult(matrix) {
    reels.forEach((reel,i)=>{
      reel.innerHTML='';
      matrix[i].forEach(sym=>reel.appendChild(createSymbolElement(sym)));
    });
  }

  function animateReel(reel, reelIndex, finalSymbols) {
    return new Promise(resolve=>{
      const duration = 1200 + reelIndex * 200;
      const start = Date.now();
      const timer = setInterval(()=>{
        reel.innerHTML = '';
        for (let r = 0; r < ROW_COUNT; r++) {
          reel.appendChild(createSymbolElement(getRandomSymbolKey()));
        }
        if (Date.now() - start > duration) {
          clearInterval(timer);
          reel.innerHTML = '';
          finalSymbols.forEach(symbolKey => reel.appendChild(createSymbolElement(symbolKey)));
          resolve();
        }
      }, 100);
    });
  }

  function createSymbolElement(k) {
    const d=document.createElement('div');
    d.classList.add('symbol');
    d.textContent=SYMBOLS[k].emoji;
    d.dataset.key=k;
    return d;
  }
  function getRandomSymbolKey(){const k=Object.keys(SYMBOLS);return k[Math.floor(Math.random()*k.length)];}
  function updateDisplays(){balanceDisplay.textContent=balance;}
  function clearWinHighlights(){document.querySelectorAll('.symbol.win').forEach(e=>e.classList.remove('win'));}
  function sleep(ms){return new Promise(r=>setTimeout(r,ms));}

  init();
});
