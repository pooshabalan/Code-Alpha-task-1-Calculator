class Calculator {
    constructor() {
        this.currentInput = '0';
        this.previousInput = '';
        this.operator = null;
        this.waitingForNewInput = false;
        this.calculationExpression = '';
        this.history = this.loadHistory();
        
        this.initializeElements();
        this.attachEventListeners();
        this.updateDisplay();
        this.updateHistoryDisplay();
    }
    
    initializeElements() {
        this.displayScreen = document.getElementById('displayScreen');
        this.calculationExpression = document.getElementById('calculationExpression');
        this.historyList = document.getElementById('historyList');
        this.historySidebar = document.getElementById('historySidebar');
        this.toggleHistoryBtn = document.getElementById('toggleHistoryBtn');
        this.clearHistoryBtn = document.getElementById('clearHistoryBtn');
    }
    
    attachEventListeners() {
        
        document.querySelectorAll('.btn').forEach(button => {
            button.addEventListener('click', (e) => {
                this.handleButtonClick(e.target);
                this.addButtonPressEffect(e.target);
            });
        });
        
        
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardInput(e);
        });
        
        
        this.toggleHistoryBtn.addEventListener('click', () => {
            this.toggleHistory();
        });
        
        
        this.clearHistoryBtn.addEventListener('click', () => {
            this.clearHistory();
        });
        
        
        document.addEventListener('click', (e) => {
            if (!this.historySidebar.contains(e.target) && 
                !this.toggleHistoryBtn.contains(e.target) && 
                this.historySidebar.classList.contains('open')) {
                this.toggleHistory();
            }
        });
    }
    
    handleButtonClick(button) {
        const action = button.dataset.action;
        const number = button.dataset.number;
        const operator = button.dataset.operator;
        
        if (number !== undefined) {
            this.inputNumber(number);
        } else if (operator !== undefined) {
            this.inputOperator(operator);
        } else if (action) {
            this.performAction(action);
        }
    }
    
    handleKeyboardInput(e) {
        e.preventDefault();
        
        
        if (e.key >= '0' && e.key <= '9') {
            this.inputNumber(e.key);
        }
        
        else if (e.key === '.') {
            this.inputNumber('.');
        }
        
        else if (e.key === '+') {
            this.inputOperator('+');
        } else if (e.key === '-') {
            this.inputOperator('-');
        } else if (e.key === '*') {
            this.inputOperator('*');
        } else if (e.key === '/') {
            this.inputOperator('/');
        }
        
        else if (e.key === 'Enter' || e.key === '=') {
            this.performAction('equals');
        }
        
        else if (e.key === 'Escape') {
            this.performAction('clear');
        }
        
        else if (e.key === 'Backspace') {
            this.performAction('backspace');
        }
    }
    
    inputNumber(num) {
        if (this.waitingForNewInput) {
            this.currentInput = num === '.' ? '0.' : num;
            this.waitingForNewInput = false;
        } else {
            if (num === '.' && this.currentInput.includes('.')) {
                return; // Prevent multiple decimal points
            }
            this.currentInput = this.currentInput === '0' ? num : this.currentInput + num;
        }
        this.updateDisplay();
    }
    
    inputOperator(nextOperator) {
        const inputValue = parseFloat(this.currentInput);
        
        if (this.previousInput === '') {
            this.previousInput = inputValue;
        } else if (this.operator) {
            const currentValue = this.previousInput || 0;
            const newValue = this.calculate(currentValue, inputValue, this.operator);
            
            if (newValue === null) return; // Error occurred
            
            this.currentInput = String(newValue);
            this.previousInput = newValue;
        }
        
        this.waitingForNewInput = true;
        this.operator = nextOperator;
        this.updateCalculationExpression();
        this.updateDisplay();
        this.highlightOperator(nextOperator);
    }
    
    performAction(action) {
        switch (action) {
            case 'equals':
                this.calculateResult();
                break;
            case 'clear':
                this.clear();
                break;
            case 'clear-entry':
                this.clearEntry();
                break;
            case 'backspace':
                this.backspace();
                break;
        }
    }
    
    calculateResult() {
        const inputValue = parseFloat(this.currentInput);
        
        if (this.previousInput !== '' && this.operator) {
            const currentValue = this.previousInput;
            const newValue = this.calculate(currentValue, inputValue, this.operator);
            
            if (newValue === null) return; // Error occurred
            
            // Add to history
            const expression = `${currentValue} ${this.getOperatorSymbol(this.operator)} ${inputValue}`;
            this.addToHistory(expression, newValue);
            
            this.currentInput = String(newValue);
            this.calculationExpression.textContent = '';
            this.previousInput = '';
            this.operator = null;
            this.waitingForNewInput = true;
        }
        
        this.clearOperatorHighlight();
        this.updateDisplay();
    }
    
    calculate(firstValue, secondValue, operator) {
        let result;
        
        switch (operator) {
            case '+':
                result = firstValue + secondValue;
                break;
            case '-':
                result = firstValue - secondValue;
                break;
            case '*':
                result = firstValue * secondValue;
                break;
            case '/':
                if (secondValue === 0) {
                    this.showError('Cannot divide by zero');
                    return null;
                }
                result = firstValue / secondValue;
                break;
            default:
                return null;
        }
        
        
        return Math.round((result + Number.EPSILON) * 100000000) / 100000000;
    }
    
    clear() {
        this.currentInput = '0';
        this.previousInput = '';
        this.operator = null;
        this.waitingForNewInput = false;
        this.calculationExpression.textContent = '';
        this.clearOperatorHighlight();
        this.clearError();
        this.updateDisplay();
    }
    
    clearEntry() {
        this.currentInput = '0';
        this.clearError();
        this.updateDisplay();
    }
    
    backspace() {
        if (this.currentInput.length > 1) {
            this.currentInput = this.currentInput.slice(0, -1);
        } else {
            this.currentInput = '0';
        }
        this.clearError();
        this.updateDisplay();
    }
    
    updateDisplay() {
        this.displayScreen.textContent = this.formatNumber(this.currentInput);
    }
    
    updateCalculationExpression() {
        if (this.previousInput !== '' && this.operator) {
            this.calculationExpression.textContent = 
                `${this.formatNumber(this.previousInput)} ${this.getOperatorSymbol(this.operator)}`;
        }
    }
    
    formatNumber(num) {
        const number = parseFloat(num);
        if (isNaN(number)) return num;
        
       
        if (Math.abs(number) >= 1e10 || (Math.abs(number) < 1e-6 && number !== 0)) {
            return number.toExponential(6);
        }
        
       
        return number.toLocaleString('en-US', {
            maximumFractionDigits: 8,
            useGrouping: false
        });
    }
    
    getOperatorSymbol(operator) {
        const symbols = {
            '+': '+',
            '-': '−',
            '*': '×',
            '/': '÷'
        };
        return symbols[operator] || operator;
    }
    
    highlightOperator(operator) {
        this.clearOperatorHighlight();
        const operatorBtn = document.querySelector(`[data-operator="${operator}"]`);
        if (operatorBtn) {
            operatorBtn.classList.add('active');
        }
    }
    
    clearOperatorHighlight() {
        document.querySelectorAll('.btn-operator').forEach(btn => {
            btn.classList.remove('active');
        });
    }
    
    showError(message) {
        this.displayScreen.textContent = message;
        this.displayScreen.classList.add('error');
    }
    
    clearError() {
        this.displayScreen.classList.remove('error');
    }
    
    addButtonPressEffect(button) {
        button.classList.add('pressed');
        setTimeout(() => {
            button.classList.remove('pressed');
        }, 100);
    }
    
    // History Management
    addToHistory(expression, result) {
        const historyItem = {
            expression: expression,
            result: result,
            timestamp: new Date().toISOString()
        };
        
        this.history.unshift(historyItem);
        
        // Keep only last 50 calculations
        if (this.history.length > 50) {
            this.history = this.history.slice(0, 50);
        }
        
        this.saveHistory();
        this.updateHistoryDisplay();
    }
    
    updateHistoryDisplay() {
        this.historyList.innerHTML = '';
        
        if (this.history.length === 0) {
            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'history-empty';
            emptyDiv.textContent = 'No calculations yet';
            this.historyList.appendChild(emptyDiv);
            return;
        }
        
        this.history.forEach((item, index) => {
            const historyItemDiv = document.createElement('div');
            historyItemDiv.className = 'history-item';
            historyItemDiv.innerHTML = `
                <div class="history-expression">${item.expression}</div>
                <div class="history-result">= ${this.formatNumber(item.result)}</div>
            `;
            
            // Click to use result
            historyItemDiv.addEventListener('click', () => {
                this.currentInput = String(item.result);
                this.waitingForNewInput = true;
                this.updateDisplay();
                this.toggleHistory(); // Close history panel
            });
            
            this.historyList.appendChild(historyItemDiv);
        });
    }
    
    clearHistory() {
        this.history = [];
        this.saveHistory();
        this.updateHistoryDisplay();
    }
    
    toggleHistory() {
        this.historySidebar.classList.toggle('open');
    }
    
    saveHistory() {
        try {
            localStorage.setItem('calculatorHistory', JSON.stringify(this.history));
        } catch (e) {
            console.warn('Could not save history to localStorage:', e);
        }
    }
    
    loadHistory() {
        try {
            const saved = localStorage.getItem('calculatorHistory');
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            console.warn('Could not load history from localStorage:', e);
            return [];
        }
    }
}


document.addEventListener('DOMContentLoaded', () => {
    new Calculator();
});


let lastTouchEnd = 0;
document.addEventListener('touchend', function (event) {
    const now = (new Date()).getTime();
    if (now - lastTouchEnd <= 300) {
        event.preventDefault();
    }
    lastTouchEnd = now;
}, false);
