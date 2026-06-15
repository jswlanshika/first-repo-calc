(() => {
  "use strict";

  // ── State ──────────────────────────────────────────────
  let currentValue = "0";
  let previousValue = "";
  let operator = null;
  let shouldResetDisplay = false;

  // ── DOM refs ───────────────────────────────────────────
  const displayValue = document.getElementById("display-value");
  const displayExpression = document.getElementById("display-expression");
  const buttonsContainer = document.querySelector(".buttons");

  // ── Helpers ────────────────────────────────────────────
  const OPERATOR_SYMBOLS = { "+": "+", "-": "−", "*": "×", "/": "÷" };

  function formatNumber(num) {
    if (num === "Error") return "Error";
    const n = parseFloat(num);
    if (isNaN(n)) return "0";
    // If the string ends with a dot or has trailing zeros after dot during input, keep as-is
    if (num.includes(".") && (num.endsWith(".") || /\.\d*0+$/.test(num))) {
      return num;
    }
    if (Math.abs(n) >= 1e12) return n.toExponential(4);
    return n.toLocaleString("en-US", { maximumFractionDigits: 10 });
  }

  function updateDisplay() {
    displayValue.textContent = formatNumber(currentValue);
    // Dynamically scale font if value gets long
    const len = displayValue.textContent.length;
    if (len > 12) {
      displayValue.style.fontSize = "1.75rem";
    } else if (len > 9) {
      displayValue.style.fontSize = "2.1rem";
    } else {
      displayValue.style.fontSize = "";
    }
  }

  function updateExpression() {
    if (previousValue && operator) {
      displayExpression.textContent = `${formatNumber(previousValue)} ${OPERATOR_SYMBOLS[operator]}`;
    } else {
      displayExpression.textContent = "";
    }
  }

  function highlightActiveOperator(op) {
    document.querySelectorAll(".btn-operator").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.value === op);
    });
  }

  function calculate(a, b, op) {
    const numA = parseFloat(a);
    const numB = parseFloat(b);
    switch (op) {
      case "+": return numA + numB;
      case "-": return numA - numB;
      case "*": return numA * numB;
      case "/": return numB === 0 ? "Error" : numA / numB;
      default: return numB;
    }
  }

  // ── Actions ────────────────────────────────────────────
  function inputNumber(value) {
    if (shouldResetDisplay) {
      currentValue = value;
      shouldResetDisplay = false;
    } else {
      if (currentValue === "0" && value !== "0") {
        currentValue = value;
      } else if (currentValue !== "0") {
        if (currentValue.replace(/[^0-9]/g, "").length >= 15) return; // limit digits
        currentValue += value;
      }
    }
    updateDisplay();
  }

  function inputDecimal() {
    if (shouldResetDisplay) {
      currentValue = "0.";
      shouldResetDisplay = false;
    } else if (!currentValue.includes(".")) {
      currentValue += ".";
    }
    updateDisplay();
  }

  function inputOperator(op) {
    if (operator && !shouldResetDisplay) {
      // chain operations
      const result = calculate(previousValue, currentValue, operator);
      currentValue = result === "Error" ? "Error" : String(result);
      previousValue = currentValue;
    } else {
      previousValue = currentValue;
    }
    operator = op;
    shouldResetDisplay = true;
    highlightActiveOperator(op);
    updateExpression();
    updateDisplay();
  }

  function inputEquals() {
    if (!operator || !previousValue) return;
    const result = calculate(previousValue, currentValue, operator);
    const expr = `${formatNumber(previousValue)} ${OPERATOR_SYMBOLS[operator]} ${formatNumber(currentValue)} =`;
    currentValue = result === "Error" ? "Error" : String(result);
    previousValue = "";
    operator = null;
    shouldResetDisplay = true;
    highlightActiveOperator(null);
    displayExpression.textContent = expr;
    updateDisplay();
  }

  function inputClear() {
    currentValue = "0";
    previousValue = "";
    operator = null;
    shouldResetDisplay = false;
    highlightActiveOperator(null);
    updateDisplay();
    updateExpression();
  }

  function inputSign() {
    if (currentValue === "0" || currentValue === "Error") return;
    currentValue = currentValue.startsWith("-")
      ? currentValue.slice(1)
      : "-" + currentValue;
    updateDisplay();
  }

  function inputPercent() {
    if (currentValue === "Error") return;
    currentValue = String(parseFloat(currentValue) / 100);
    updateDisplay();
  }

  // ── Event delegation ──────────────────────────────────
  buttonsContainer.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn");
    if (!btn) return;

    // Ripple position
    const rect = btn.getBoundingClientRect();
    btn.style.setProperty("--x", `${e.clientX - rect.left}px`);
    btn.style.setProperty("--y", `${e.clientY - rect.top}px`);

    const action = btn.dataset.action;
    switch (action) {
      case "number":  inputNumber(btn.dataset.value); break;
      case "decimal": inputDecimal(); break;
      case "operator": inputOperator(btn.dataset.value); break;
      case "equals":  inputEquals(); break;
      case "clear":   inputClear(); break;
      case "sign":    inputSign(); break;
      case "percent": inputPercent(); break;
    }
  });

  // ── Keyboard support ──────────────────────────────────
  document.addEventListener("keydown", (e) => {
    const key = e.key;
    if (/^[0-9]$/.test(key)) { inputNumber(key); return; }
    switch (key) {
      case ".": inputDecimal(); break;
      case "+": inputOperator("+"); break;
      case "-": inputOperator("-"); break;
      case "*": inputOperator("*"); break;
      case "/": e.preventDefault(); inputOperator("/"); break;
      case "%": inputPercent(); break;
      case "Enter":
      case "=": inputEquals(); break;
      case "Escape":
      case "Delete": inputClear(); break;
      case "Backspace":
        if (currentValue.length > 1) {
          currentValue = currentValue.slice(0, -1);
        } else {
          currentValue = "0";
        }
        updateDisplay();
        break;
    }
  });

  // ── Init ───────────────────────────────────────────────
  updateDisplay();
})();
