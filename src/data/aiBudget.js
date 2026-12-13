const AI_BUDGET_KEY = "nihongo-ai-budget";
const DEFAULT_DAILY_LIMIT = 50;
const DEFAULT_MONTHLY_LIMIT = 1000;
const CIRCUIT_BREAKER_THRESHOLD = 5;
const CIRCUIT_BREAKER_RESET_MS = 60 * 60 * 1000;

let budgetCache = null;
let circuitBreakerState = {
  failures: 0,
  lastFailure: 0,
  open: false
};

function getTodayKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function getMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function loadBudget() {
  if (budgetCache) return budgetCache;
  try {
    const stored = localStorage.getItem(AI_BUDGET_KEY);
    if (stored) {
      budgetCache = JSON.parse(stored);
    } else {
      budgetCache = {
        daily: { [getTodayKey()]: 0 },
        monthly: { [getMonthKey()]: 0 },
        totalRequests: 0,
        lastReset: Date.now()
      };
    }
  } catch {
    budgetCache = {
      daily: { [getTodayKey()]: 0 },
      monthly: { [getMonthKey()]: 0 },
      totalRequests: 0,
      lastReset: Date.now()
    };
  }
  return budgetCache;
}

function saveBudget() {
  try {
    localStorage.setItem(AI_BUDGET_KEY, JSON.stringify(budgetCache));
  } catch (e) {
    console.error("Failed to save AI budget:", e);
  }
}

export function getAIBudget() {
  const budget = loadBudget();
  const today = getTodayKey();
  const month = getMonthKey();

  return {
    dailyUsed: budget.daily[today] || 0,
    dailyLimit: DEFAULT_DAILY_LIMIT,
    monthlyUsed: budget.monthly[month] || 0,
    monthlyLimit: DEFAULT_MONTHLY_LIMIT,
    totalRequests: budget.totalRequests,
    remainingDaily: Math.max(0, DEFAULT_DAILY_LIMIT - (budget.daily[today] || 0)),
    remainingMonthly: Math.max(0, DEFAULT_MONTHLY_LIMIT - (budget.monthly[month] || 0)),
    canMakeRequest: (budget.daily[today] || 0) < DEFAULT_DAILY_LIMIT && (budget.monthly[month] || 0) < DEFAULT_MONTHLY_LIMIT && !isCircuitOpen()
  };
}

export function recordAIRequest(success = true) {
  const budget = loadBudget();
  const today = getTodayKey();
  const month = getMonthKey();

  budget.daily[today] = (budget.daily[today] || 0) + 1;
  budget.monthly[month] = (budget.monthly[month] || 0) + 1;
  budget.totalRequests = (budget.totalRequests || 0) + 1;
  budget.lastRequest = Date.now();

  if (!success) {
    circuitBreakerState.failures++;
    circuitBreakerState.lastFailure = Date.now();
    if (circuitBreakerState.failures >= CIRCUIT_BREAKER_THRESHOLD) {
      circuitBreakerState.open = true;
    }
  } else {
    circuitBreakerState.failures = Math.max(0, circuitBreakerState.failures - 1);
  }

  saveBudget();
  return getAIBudget();
}

export function isCircuitOpen() {
  if (!circuitBreakerState.open) return false;
  if (Date.now() - circuitBreakerState.lastFailure > CIRCUIT_BREAKER_RESET_MS) {
    circuitBreakerState.open = false;
    circuitBreakerState.failures = 0;
    return false;
  }
  return true;
}

export function getCircuitBreakerStatus() {
  return {
    open: isCircuitOpen(),
    failures: circuitBreakerState.failures,
    threshold: CIRCUIT_BREAKER_THRESHOLD,
    resetInMs: circuitBreakerState.open ? Math.max(0, CIRCUIT_BREAKER_RESET_MS - (Date.now() - circuitBreakerState.lastFailure)) : 0
  };
}

export function resetAIBudget() {
  budgetCache = {
    daily: { [getTodayKey()]: 0 },
    monthly: { [getMonthKey()]: 0 },
    totalRequests: 0,
    lastReset: Date.now()
  };
  saveBudget();
  return getAIBudget();
}

export function checkAIAvailability() {
  const budget = getAIBudget();
  const circuit = getCircuitBreakerStatus();

  if (circuit.open) {
    return {
      available: false,
      reason: `Circuit breaker mở. Thử lại sau ${Math.ceil(circuit.resetInMs / 60000)} phút.`,
      budget,
      circuit
    };
  }

  if (!budget.canMakeRequest) {
    if (budget.dailyUsed >= budget.dailyLimit) {
      return {
        available: false,
        reason: `Đã hết hạn mức ngày (${budget.dailyLimit} requests). Reset lúc 00:00.`,
        budget,
        circuit
      };
    }
    if (budget.monthlyUsed >= budget.monthlyLimit) {
      return {
        available: false,
        reason: `Đã hết hạn mức tháng (${budget.monthlyLimit} requests).`,
        budget,
        circuit
      };
    }
  }

  return { available: true, budget, circuit };
}

export const AI_ENDPOINTS = {
  gemini: {
    name: "Google Gemini (Free Tier)",
    rpm: 60,
    rpd: 1500,
    model: "gemini-1.5-flash"
  },
  groq: {
    name: "Groq Whisper",
    rpm: 20,
    rpd: 100,
    model: "whisper-large-v3"
  },
  openrouter: {
    name: "OpenRouter Free",
    rpm: 20,
    rpd: 50,
    model: "various"
  }
};

export function getProviderStatus() {
  return Object.entries(AI_ENDPOINTS).map(([key, config]) => ({
    id: key,
    ...config,
    status: "available"
  }));
}