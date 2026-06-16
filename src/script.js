// ─── DOM ───
const display = document.getElementById('display');

// ─── State ───
let currentInput = '0';
let previousInput = '';
let operator = null;
let shouldResetDisplay = false;

// ─── Helpers ───
function updateDisplay() {
    let displayValue = currentInput;
    if (displayValue.length > 14) {
        displayValue = parseFloat(displayValue).toExponential(6);
    }
    display.textContent = displayValue;
}

function clearAll() {
    currentInput = '0';
    previousInput = '';
    operator = null;
    shouldResetDisplay = false;
    updateDisplay();
}

// ─── Number / Decimal ───
function handleNumber(value) {
    if (shouldResetDisplay) {
        currentInput = value;
        shouldResetDisplay = false;
        updateDisplay();
        return;
    }

    if (value === '.' && currentInput.includes('.')) return;

    if (currentInput === '0' && value !== '.') {
        currentInput = value;
    } else {
        currentInput += value;
    }
    updateDisplay();
}

// ─── Binary Operators ───
function handleOperator(op) {
    const current = parseFloat(currentInput);
    if (operator && !shouldResetDisplay) {
        const result = calculate(parseFloat(previousInput), current, operator);
        currentInput = String(result);
        updateDisplay();
        previousInput = currentInput;
    } else {
        previousInput = currentInput;
    }
    operator = op;
    shouldResetDisplay = true;
}

function calculate(a, b, op) {
    switch (op) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': return b !== 0 ? a / b : 'Error';
        case '%': return a % b;              // modulo
        default: return b;
    }
}

// ─── Equals ───
function handleEquals() {
    if (!operator || shouldResetDisplay) return;
    const current = parseFloat(currentInput);
    const result = calculate(parseFloat(previousInput), current, operator);
    if (result === 'Error') {
        currentInput = 'Error';
        operator = null;
        previousInput = '';
        shouldResetDisplay = true;
        updateDisplay();
        return;
    }
    const formatted = Number.isInteger(result) ? result : parseFloat(result.toPrecision(12));
    currentInput = String(formatted);
    operator = null;
    previousInput = '';
    shouldResetDisplay = true;
    updateDisplay();
}

// ─── Unary Operations ───
function handlePercent() {
    const current = parseFloat(currentInput);
    if (isNaN(current)) return;
    currentInput = String(current / 100);
    updateDisplay();
}

function handleSqrt() {
    const current = parseFloat(currentInput);
    if (isNaN(current) || current < 0) {
        currentInput = 'Error';
        updateDisplay();
        return;
    }
    currentInput = String(Math.sqrt(current));
    updateDisplay();
}

function handleSquare() {
    const current = parseFloat(currentInput);
    if (isNaN(current)) return;
    currentInput = String(current * current);
    updateDisplay();
}

function handleFactorial() {
    const current = parseFloat(currentInput);
    if (isNaN(current) || current < 0 || !Number.isInteger(current)) {
        currentInput = 'Error';
        updateDisplay();
        return;
    }
    let result = 1;
    for (let i = 2; i <= current; i++) result *= i;
    currentInput = String(result);
    updateDisplay();
}

// ─── Parentheses – ignored (visual only) ───
function handleParen() {
    // Do nothing – kept for layout consistency
}

// ─── Click Handler ───
document.querySelectorAll('.btn').forEach((btn) => {
    btn.addEventListener('click', () => {
        const value = btn.dataset.value;

        if (currentInput === 'Error' && value !== 'clear') return;

        switch (value) {
            case 'clear':
                clearAll();
                break;
            case '=':
                handleEquals();
                break;
            case 'percent':
                handlePercent();
                break;
            case 'sqrt':
                handleSqrt();
                break;
            case 'square':
                handleSquare();
                break;
            case 'factorial':
                handleFactorial();
                break;
            case 'mod':
                handleOperator('%');     // modulo
                break;
            case '+':
            case '-':
            case '*':
            case '/':
                handleOperator(value);
                break;
            case '(':
            case ')':
                handleParen();
                break;
            default: // numbers and decimal
                handleNumber(value);
                break;
        }
    });
});

// ─── Keyboard Support ───
document.addEventListener('keydown', (e) => {
    const key = e.key;

    if (key >= '0' && key <= '9') {
        e.preventDefault();
        handleNumber(key);
        return;
    }

    switch (key) {
        case '.':
            e.preventDefault();
            handleNumber('.');
            break;
        case '+':
        case '-':
        case '*':
        case '/':
            e.preventDefault();
            handleOperator(key);
            break;
        case 'Enter':
        case '=':
            e.preventDefault();
            handleEquals();
            break;
        case '%':
            e.preventDefault();
            handlePercent();
            break;
        case 'c':
        case 'C':
        case 'Escape':
            e.preventDefault();
            clearAll();
            break;
        default:
            break;
    }
});

// ─── Init ───
updateDisplay();
