const CALC_HISTORY_KEY = 'lsa_calc_history_v1';

const calcExpressionEl = document.getElementById('calcExpression');
const calcResultEl = document.getElementById('calcResult');
const calcKeypad = document.getElementById('calcKeypad');
const historyListEl = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');

let currentInput = '';
let lastExpression = '';
let history = loadHistory();

function loadHistory() {
  const saved = localStorage.getItem(CALC_HISTORY_KEY);
  if (!saved) return [];
  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function saveHistory() {
  localStorage.setItem(CALC_HISTORY_KEY, JSON.stringify(history));
}

function formatDisplay(expr) {
  return expr
    .replace(/\*/g, '×')
    .replace(/\//g, '÷')
    .replace(/-/g, '−');
}

function updateDisplay() {
  calcExpressionEl.textContent = lastExpression || ' ';
  calcResultEl.textContent = currentInput ? formatDisplay(currentInput) : '0';
}

function renderHistory() {
  saveHistory();
  historyListEl.innerHTML = '';

  if (history.length === 0) {
    historyListEl.innerHTML = '<li class="history-empty">Empty!</li>';
    return;
  }

  history.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'history-item';
    li.title = 'Klik untuk memakai hasil ini';
    li.innerHTML = `
      <span class="history-expr">${formatDisplay(item.expression)} =</span>
      <span class="history-ans">${item.result}</span>
    `;

    li.addEventListener('click', () => {
      currentInput = String(item.result);
      lastExpression = item.expression;
      updateDisplay();
    });

    historyListEl.appendChild(li);
  });
}

// Evaluasi ekspresi matematika secara aman tanpa eval()
function evaluateExpression(rawExpr) {
  // Ubah persen (misal 50% -> (50/100))
  const prepared = rawExpr.replace(/(\d+(\.\d+)?)%/g, '($1/100)');

  // Validasi hanya karakter angka, titik, kurung, dan operator matematika
  if (!/^[0-9+\-*/().\s]+$/.test(prepared)) {
    throw new Error('Invalid expression');
  }

  const fn = new Function(`"use strict"; return (${prepared});`);
  const val = fn();

  if (typeof val !== 'number' || !Number.isFinite(val)) {
    throw new Error('Math error');
  }

  // Rapikan presisi desimal floating point (misal 0.1 + 0.2 = 0.3)
  return Number(val.toFixed(10));
}

function appendValue(val) {
  const operators = ['+', '-', '*', '/'];
  const lastChar = currentInput.slice(-1);

  if (currentInput === 'Error') {
    currentInput = '';
  }

  // Cegah operator ganda berurutan (ganti operator terakhir)
  if (operators.includes(val)) {
    if (currentInput === '' && val !== '-') return;
    if (operators.includes(lastChar)) {
      currentInput = currentInput.slice(0, -1) + val;
      updateDisplay();
      return;
    }
  }

  // Cegah titik desimal ganda dalam satu angka
  if (val === '.') {
    const parts = currentInput.split(/[+\-*/%]/);
    const currentNumber = parts[parts.length - 1];
    if (currentNumber.includes('.')) return;
    if (currentNumber === '') {
      currentInput += '0.';
      updateDisplay();
      return;
    }
  }

  currentInput += val;
  updateDisplay();
}

function clearAll() {
  currentInput = '';
  lastExpression = '';
  updateDisplay();
}

function deleteLast() {
  if (currentInput === 'Error') {
    currentInput = '';
  } else {
    currentInput = currentInput.slice(0, -1);
  }
  updateDisplay();
}

function calculateResult() {
  if (!currentInput) return;

  try {
    const result = evaluateExpression(currentInput);
    lastExpression = currentInput;

    history.unshift({
      id: Date.now(),
      expression: currentInput,
      result,
    });

    // Batasi maksimal 15 riwayat terakhir
    if (history.length > 15) history.pop();

    currentInput = String(result);
    updateDisplay();
    renderHistory();
  } catch (err) {
    lastExpression = currentInput;
    currentInput = 'Error';
    updateDisplay();
  }
}

// Klik tombol kalkulator
calcKeypad.addEventListener('click', (e) => {
  const btn = e.target.closest('.key-btn');
  if (!btn) return;

  const action = btn.dataset.action;
  const value = btn.dataset.value;

  if (action === 'clear') {
    clearAll();
  } else if (action === 'delete') {
    deleteLast();
  } else if (action === 'equals') {
    calculateResult();
  } else if (value) {
    appendValue(value);
  }
});

// Dukungan keyboard fisik
document.addEventListener('keydown', (e) => {
  if ((e.key >= '0' && e.key <= '9') || ['+', '-', '*', '/', '.', '%'].includes(e.key)) {
    e.preventDefault();
    appendValue(e.key);
  } else if (e.key === 'Enter' || e.key === '=') {
    e.preventDefault();
    calculateResult();
  } else if (e.key === 'Backspace') {
    e.preventDefault();
    deleteLast();
  } else if (e.key === 'Escape') {
    e.preventDefault();
    clearAll();
  }
});

clearHistoryBtn.addEventListener('click', () => {
  history = [];
  renderHistory();
});

updateDisplay();
renderHistory();