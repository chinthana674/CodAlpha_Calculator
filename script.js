const currentDisplay = document.getElementById("currentDisplay");
const historyDisplay = document.getElementById("historyDisplay");
const keypad = document.querySelector(".keypad");

const operatorSymbols = {
  add: "+",
  subtract: "\u2212",
  multiply: "\u00d7",
  divide: "\u00f7"
};

let currentInput = "0";
let storedValue = null;
let selectedOperator = null;
let shouldResetInput = false;
let lastOperation = null;
let hasError = false;

function updateDisplay() {
  currentDisplay.textContent = currentInput;
  currentDisplay.classList.toggle("is-error", hasError);

  if (selectedOperator && storedValue !== null) {
    historyDisplay.textContent = `${formatDisplayNumber(storedValue)} ${operatorSymbols[selectedOperator]}`;
  } else if (lastOperation && !hasError) {
    historyDisplay.textContent = lastOperation;
  } else {
    historyDisplay.innerHTML = "&nbsp;";
  }
}

function resetAfterError() {
  if (!hasError) {
    return;
  }

  currentInput = "0";
  storedValue = null;
  selectedOperator = null;
  shouldResetInput = false;
  lastOperation = null;
  hasError = false;
}

function clearCalculator() {
  currentInput = "0";
  storedValue = null;
  selectedOperator = null;
  shouldResetInput = false;
  lastOperation = null;
  hasError = false;
  updateDisplay();
}

function inputNumber(number) {
  resetAfterError();

  if (shouldResetInput) {
    currentInput = number;
    shouldResetInput = false;
    updateDisplay();
    return;
  }

  if (currentInput === "0") {
    currentInput = number;
  } else if (currentInput === "-0") {
    currentInput = `-${number}`;
  } else {
    currentInput += number;
  }

  updateDisplay();
}

function inputDecimal() {
  resetAfterError();

  if (shouldResetInput) {
    currentInput = "0.";
    shouldResetInput = false;
  } else if (!currentInput.includes(".")) {
    currentInput += ".";
  }

  updateDisplay();
}

function deleteLastCharacter() {
  if (hasError) {
    clearCalculator();
    return;
  }

  if (shouldResetInput) {
    currentInput = "0";
    shouldResetInput = false;
  } else if (currentInput.length <= 1 || (currentInput.length === 2 && currentInput.startsWith("-"))) {
    currentInput = "0";
  } else {
    currentInput = currentInput.slice(0, -1);
  }

  updateDisplay();
}

function toggleSign() {
  resetAfterError();

  if (currentInput === "0") {
    currentInput = "-0";
  } else if (currentInput === "-0") {
    currentInput = "0";
  } else if (currentInput.startsWith("-")) {
    currentInput = currentInput.slice(1);
  } else {
    currentInput = `-${currentInput}`;
  }

  updateDisplay();
}

function convertToPercent() {
  resetAfterError();
  const value = Number(currentInput) / 100;
  currentInput = formatDisplayNumber(value);
  shouldResetInput = true;
  updateDisplay();
}

function chooseOperator(operator) {
  resetAfterError();
  const inputValue = Number(currentInput);

  if (selectedOperator && shouldResetInput) {
    selectedOperator = operator;
    updateDisplay();
    return;
  }

  if (storedValue === null) {
    storedValue = inputValue;
  } else if (selectedOperator) {
    const result = calculate(storedValue, inputValue, selectedOperator);

    if (result === null) {
      showError("Cannot divide by zero");
      return;
    }

    storedValue = result;
    currentInput = formatDisplayNumber(result);
  }

  selectedOperator = operator;
  shouldResetInput = true;
  lastOperation = null;
  updateDisplay();
}

function calculate(firstNumber, secondNumber, operator) {
  if (operator === "add") {
    return firstNumber + secondNumber;
  }

  if (operator === "subtract") {
    return firstNumber - secondNumber;
  }

  if (operator === "multiply") {
    return firstNumber * secondNumber;
  }

  if (operator === "divide") {
    if (secondNumber === 0) {
      return null;
    }
    return firstNumber / secondNumber;
  }

  return secondNumber;
}

function performEquals() {
  resetAfterError();

  if (!selectedOperator && lastOperation) {
    repeatLastOperation();
    return;
  }

  if (!selectedOperator || storedValue === null) {
    updateDisplay();
    return;
  }

  const inputValue = Number(currentInput);
  const result = calculate(storedValue, inputValue, selectedOperator);

  if (result === null) {
    showError("Cannot divide by zero");
    return;
  }

  lastOperation = `${formatDisplayNumber(storedValue)} ${operatorSymbols[selectedOperator]} ${formatDisplayNumber(inputValue)} =`;
  currentInput = formatDisplayNumber(result);
  storedValue = null;
  selectedOperator = null;
  shouldResetInput = true;
  updateDisplay();
}

function repeatLastOperation() {
  const parts = lastOperation.match(/^(.+) ([+\u2212\u00d7\u00f7]) (.+) =$/);

  if (!parts) {
    return;
  }

  const firstValue = Number(currentInput);
  const operator = getOperatorFromSymbol(parts[2]);
  const secondValue = Number(parts[3]);
  const result = calculate(firstValue, secondValue, operator);

  if (result === null) {
    showError("Cannot divide by zero");
    return;
  }

  lastOperation = `${formatDisplayNumber(firstValue)} ${parts[2]} ${formatDisplayNumber(secondValue)} =`;
  currentInput = formatDisplayNumber(result);
  shouldResetInput = true;
  updateDisplay();
}

function getOperatorFromSymbol(symbol) {
  return Object.keys(operatorSymbols).find((key) => operatorSymbols[key] === symbol);
}

function showError(message) {
  currentInput = message;
  storedValue = null;
  selectedOperator = null;
  shouldResetInput = true;
  lastOperation = null;
  hasError = true;
  updateDisplay();
}

function formatDisplayNumber(number) {
  if (!Number.isFinite(number)) {
    return "Error";
  }

  const rounded = Number.parseFloat(number.toFixed(10));
  return rounded.toString();
}

function handleButtonClick(event) {
  const button = event.target.closest("button");

  if (!button) {
    return;
  }

  if (button.dataset.number) {
    inputNumber(button.dataset.number);
  } else if (button.dataset.operator) {
    chooseOperator(button.dataset.operator);
  } else {
    handleAction(button.dataset.action);
  }
}

function handleAction(action) {
  if (action === "clear") {
    clearCalculator();
  } else if (action === "delete") {
    deleteLastCharacter();
  } else if (action === "decimal") {
    inputDecimal();
  } else if (action === "toggle-sign") {
    toggleSign();
  } else if (action === "percent") {
    convertToPercent();
  } else if (action === "equals") {
    performEquals();
  }
}

function handleKeyboardInput(event) {
  const key = event.key;
  const keyboardOperatorMap = {
    "+": "add",
    "-": "subtract",
    "*": "multiply",
    "/": "divide"
  };

  if (/^\d$/.test(key)) {
    event.preventDefault();
    inputNumber(key);
  } else if (keyboardOperatorMap[key]) {
    event.preventDefault();
    chooseOperator(keyboardOperatorMap[key]);
  } else if (key === ".") {
    event.preventDefault();
    inputDecimal();
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    performEquals();
  } else if (key === "Backspace") {
    event.preventDefault();
    deleteLastCharacter();
  } else if (key === "Escape") {
    event.preventDefault();
    clearCalculator();
  }
}

keypad.addEventListener("click", handleButtonClick);
document.addEventListener("keydown", handleKeyboardInput);
updateDisplay();
