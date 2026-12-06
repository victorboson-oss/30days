
/* =========================================================
   30DAYS — SISTEMA PRINCIPAL
   Versão 4.0
   JavaScript puro | Salvamento automático | Responsivo
========================================================= */

"use strict";

/* =========================================================
   1. CONFIGURAÇÕES
========================================================= */

const STORAGE_KEY = "30DAYS_COMPLETE_V4";

const CONFIG = {
    xpPerTask: 10,
    xpPerHabit: 5,
    xpPerGoal: 30,
    xpPerJournal: 5,
    waterGoal: 2000,
    defaultFocusMinutes: 25
};

const $ = (selector, parent = document) =>
    parent.querySelector(selector);

const $$ = (selector, parent = document) =>
    [...parent.querySelectorAll(selector)];

const today = () => new Date().toISOString().slice(0, 10);

const createId = () =>
    Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

const formatDate = (date = new Date()) =>
    date.toLocaleDateString("pt-BR");

const formatMoney = value =>
    Number(value || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });

const escapeHTML = value =>
    String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);

/* =========================================================
   2. DADOS INICIAIS
========================================================= */

const defaultData = {
    version: 4,

    profile: {
        name: "Explorador",
        username: "usuario30days",
        bio: "Construindo minha melhor versão.",
        avatar: "🚀",
        title: "Iniciante",
        joinedAt: today()
    },

    xp: 0,
    level: 1,
    streak: 0,
    bestStreak: 0,
    lastActive: null,

    habits: [
        { id: createId(), name: "Beber água", icon: "💧", category: "Saúde", active: true },
        { id: createId(), name: "Ler um pouco", icon: "📚", category: "Intelectual", active: true },
        { id: createId(), name: "Organizar o dia", icon: "📝", category: "Produtividade", active: true }
    ],

    tasks: [
        { id: createId(), title: "Organizar minhas prioridades", category: "Pessoal", done: false },
        { id: createId(), title: "Separar um tempo para estudar", category: "Estudos", done: false },
        { id: createId(), title: "Fazer uma pausa e descansar", category: "Bem-estar", done: false }
    ],

    completions: {},
    goals: [],
    transactions: [],
    journal: [],
    moods: [],
    sleep: [],
    water: [],
    focusSessions: [],
    challenges: [],
    achievements: [],
    notifications: [],

    budget: {
        monthlyLimit: 0,
        categoryLimits: {}
    },

    settings: {
        theme: "dark",
        notifications: true,
        sound: false,
        focusMinutes: 25
    }
};

/* =========================================================
   3. CARREGAMENTO E SALVAMENTO
========================================================= */

function loadData() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (!saved) return structuredClone(defaultData);

        const parsed = JSON.parse(saved);

        return {
            ...structuredClone(defaultData),
            ...parsed,
            profile: {
                ...defaultData.profile,
                ...parsed.profile
            },
            settings: {
                ...defaultData.settings,
                ...parsed.settings
            },
            budget: {
                ...defaultData.budget,
                ...parsed.budget
            }
        };
    } catch (error) {
        console.error("Erro ao carregar os dados:", error);
        return structuredClone(defaultData);
    }
}

let data = loadData();

function saveData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        updateLastSaved();
    } catch (error) {
        console.error("Erro ao salvar:", error);
        showToast("Não foi possível salvar os dados.", "error");
    }
}

function updateLastSaved() {
    const element = $("#last-saved");
    if (element) {
        element.textContent = "Salvo agora";
    }
}

/* =========================================================
   4. NOTIFICAÇÕES E MENSAGENS
========================================================= */

function showToast(message, type = "success") {
    let region = $("#toast-region");

    if (!region) {
        region = document.createElement("div");
        region.id = "toast-region";
        region.className = "toast-region";
        document.body.appendChild(region);
    }

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.textContent = message;

    region.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add("show"));

    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => toast.remove(), 300);
    }, 3200);
}

function notify(message) {
    data.notifications.unshift({
        id: createId(),
        message,
        date: new Date().toISOString(),
        read: false
    });

    data.notifications = data.notifications.slice(0, 50);
    saveData();
}

function markNotificationsRead() {
    data.notifications.forEach(item => item.read = true);
    saveData();
    renderNotifications();
}

/* =========================================================
   5. NÍVEIS, XP E TÍTULOS
========================================================= */

function xpForNextLevel(level = data.level) {
    return level * 100;
}

function getLevelTitle(level) {
    if (level >= 50) return "Lenda";
    if (level >= 35) return "Mestre";
    if (level >= 25) return "Elite";
    if (level >= 15) return "Avançado";
    if (level >= 10) return "Disciplinado";
    if (level >= 5) return "Evoluindo";
    return "Iniciante";
}

function addXP(amount, reason = "Atividade concluída") {
    data.xp += amount;

    let leveledUp = false;

    while (data.xp >= xpForNextLevel()) {
        data.xp -= xpForNextLevel();
        data.level++;
        leveledUp = true;
    }

    data.profile.title = getLevelTitle(data.level);

    if (leveledUp) {
        showToast(`🎉 Você alcançou o nível ${data.level}!`);
        notify(`Parabéns! Você alcançou o nível ${data.level}.`);
    } else {
        showToast(`+${amount} XP — ${reason}`);
    }

    saveData();
    updateDashboard();
    checkAchievements();
}

/* =========================================================
   6. SEQUÊNCIA DE DIAS
========================================================= */

function updateStreak() {
    const current = today();

    if (data.lastActive === current) return;

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const yesterdayString = yesterday.toISOString().slice(0, 10);

    if (data.lastActive === yesterdayString) {
        data.streak++;
    } else {
        data.streak = 1;
    }

    data.bestStreak = Math.max(data.bestStreak, data.streak);
    data.lastActive = current;

    saveData();
}

function getStreak() {
    return data.streak || 0;
}

/* =========================================================
   7. NAVEGAÇÃO
========================================================= */

function navigate(page) {
    const target = $(`#page-${page}`);

    if (!target) {
        showToast("Esta página ainda não está disponível.", "error");
        return;
    }

    $$(".page").forEach(item => item.classList.remove("active"));
    $$(".nav-item").forEach(item => item.classList.remove("active"));

    target.classList.add("active");

    const nav = $(`.nav-item[data-page="${page}"]`);
    if (nav) nav.classList.add("active");

    const title = $("#topTitle");
    if (title) {
        title.textContent = page
            .replace(/-/g, " ")
            .replace(/\b\w/g, letter => letter.toUpperCase());
    }

    const sidebar = $("#sidebar");
    if (sidebar) sidebar.classList.remove("open");

    history.replaceState(null, "", `#${page}`);

    renderPage(page);
}

function setupNavigation() {
    $$(".nav-item[data-page]").forEach(item => {
        item.addEventListener("click", () => {
            navigate(item.dataset.page);
        });
    });

    const initialPage = location.hash.replace("#", "");
    if (initialPage && $(`#page-${initialPage}`)) {
        navigate(initialPage);
    }

    const menuButton = $("#menuBtn") || $("#menu-toggle");

    if (menuButton) {
        menuButton.addEventListener("click", () => {
            $("#sidebar")?.classList.toggle("open");
        });
    }
}

/* =========================================================
   8. HÁBITOS
========================================================= */

function addHabit(name, category = "Pessoal", icon = "⭐") {
    if (!name.trim()) {
        showToast("Digite o nome do hábito.", "error");
        return;
    }

    data.habits.push({
        id: createId(),
        name: name.trim(),
        category,
        icon,
        active: true
    });

    saveData();
    renderHabits();
    showToast("Hábito criado!");
}

function deleteHabit(id) {
    data.habits = data.habits.filter(habit => habit.id !== id);
    saveData();
    renderHabits();
    showToast("Hábito removido.");
}

function toggleHabit(id) {
    const habit = data.habits.find(item => item.id === id);
    if (!habit) return;

    const key = today();

    if (!data.completions[key]) {
        data.completions[key] = [];
    }

    const completed = data.completions[key].includes(id);

    if (completed) {
        data.completions[key] =
            data.completions[key].filter(item => item !== id);
    } else {
        data.completions[key].push(id);
        addXP(CONFIG.xpPerHabit, "Hábito concluído");
        updateStreak();
    }

    saveData();
    renderHabits();
    updateDashboard();
}

function renderHabits() {
    const container = $("#habits-list");
    if (!container) return;

    const completed = data.completions[today()] || [];

    container.innerHTML = data.habits
        .filter(habit => habit.active)
        .map(habit => {
            const checked = completed.includes(habit.id);

            return `
                <div class="habit-item ${checked ? "completed" : ""}">
                    <div class="habit-info">
                        <span class="habit-icon">${escapeHTML(habit.icon)}</span>
                        <div>
                            <strong>${escapeHTML(habit.name)}</strong>
                            <small>${escapeHTML(habit.category)}</small>
                        </div>
                    </div>

                    <div class="habit-actions">
                        <button data-action="toggle-habit"
                                data-id="${habit.id}"
                                aria-label="Concluir hábito">
                            ${checked ? "✓" : "○"}
                        </button>

                        <button data-action="delete-habit"
                                data-id="${habit.id}"
                                aria-label="Excluir hábito">
                            ✕
                        </button>
                    </div>
                </div>
            `;
        }).join("");

    const progress = data.habits.length
        ? Math.round(completed.length / data.habits.length * 100)
        : 0;

    const bar = $("#habit-progress");
    if (bar) bar.style.width = `${Math.min(progress, 100)}%`;

    const label = $("#habit-progress-label");
    if (label) label.textContent = `${progress}% concluído`;
}

/* =========================================================
   9. TAREFAS DO DIA
========================================================= */

function addTask(title, category = "Pessoal") {
    if (!title.trim()) return;

    data.tasks.push({
        id: createId(),
        title: title.trim(),
        category,
        done: false
    });

    saveData();
    renderTasks();
}

function toggleTask(id) {
    const task = data.tasks.find(item => item.id === id);
    if (!task) return;

    task.done = !task.done;

    if (task.done) {
        addXP(CONFIG.xpPerTask, "Tarefa concluída");
        updateStreak();
    }

    saveData();
    renderTasks();
    updateDashboard();
}

function deleteTask(id) {
    data.tasks = data.tasks.filter(task => task.id !== id);
    saveData();
    renderTasks();
}

function renderTasks() {
    const container = $("#tasks-list") || $("#daily-tasks");
    if (!container) return;

    container.innerHTML = data.tasks.map(task => `
        <div class="task ${task.done ? "completed" : ""}">
            <label>
                <input type="checkbox"
                       data-action="toggle-task"
                       data-id="${task.id}"
                       ${task.done ? "checked" : ""}>
                <span>${escapeHTML(task.title)}</span>
            </label>

            <small>${escapeHTML(task.category)}</small>

            <button data-action="delete-task"
                    data-id="${task.id}">✕</button>
        </div>
    `).join("");
}

/* =========================================================
   10. METAS
========================================================= */

function addGoal(title, category = "Pessoal", deadline = "") {
    if (!title.trim()) {
        showToast("Digite o nome da meta.", "error");
        return;
    }

    data.goals.push({
        id: createId(),
        title: title.trim(),
        category,
        deadline,
        progress: 0,
        completed: false,
        createdAt: today()
    });

    saveData();
    renderGoals();
    showToast("Meta criada com sucesso!");
}

function updateGoalProgress(id, amount) {
    const goal = data.goals.find(item => item.id === id);
    if (!goal || goal.completed) return;

    goal.progress = Math.max(0, Math.min(100, Number(amount)));

    if (goal.progress === 100) {
        goal.completed = true;
        addXP(CONFIG.xpPerGoal, "Meta concluída");
        notify(`Meta concluída: ${goal.title}`);
    }

    saveData();
    renderGoals();
}

function deleteGoal(id) {
    data.goals = data.goals.filter(goal => goal.id !== id);
    saveData();
    renderGoals();
}

function renderGoals() {
    const container = $("#goals-list");
    if (!container) return;

    container.innerHTML = data.goals.map(goal => `
        <article class="goal-card ${goal.completed ? "completed" : ""}">
            <div class="goal-heading">
                <div>
                    <strong>${escapeHTML(goal.title)}</strong>
                    <small>${escapeHTML(goal.category)}</small>
                </div>
                <span>${goal.progress}%</span>
            </div>

            <div class="progress-track">
                <div class="progress-fill"
                     style="width:${goal.progress}%"></div>
            </div>

            <input type="range"
                   min="0" max="100"
                   value="${goal.progress}"
                   data-action="goal-progress"
                   data-id="${goal.id}">

            <button data-action="delete-goal"
                    data-id="${goal.id}">Excluir meta</button>
        </article>
    `).join("");
}

/* =========================================================
   11. FINANÇAS
========================================================= */

function addTransaction(description, amount, type, category = "Outros") {
    amount = Number(amount);

    if (!description.trim() || !Number.isFinite(amount) || amount <= 0) {
        showToast("Confira a descrição e o valor.", "error");
        return;
    }

    data.transactions.push({
        id: createId(),
        description: description.trim(),
        amount,
        type,
        category,
        date: today()
    });

    saveData();
    renderFinance();
    showToast("Lançamento registrado!");
}

function deleteTransaction(id) {
    data.transactions = data.transactions.filter(item => item.id !== id);
    saveData();
    renderFinance();
}

function getFinanceSummary() {
    const income = data.transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const expenses = data.transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    return {
        income,
        expenses,
        balance: income - expenses
    };
}

function renderFinance() {
    const summary = getFinanceSummary();

    const incomeEl = $("#total-income");
    const expenseEl = $("#total-expenses");
    const balanceEl = $("#total-balance");

    if (incomeEl) incomeEl.textContent = formatMoney(summary.income);
    if (expenseEl) expenseEl.textContent = formatMoney(summary.expenses);
    if (balanceEl) balanceEl.textContent = formatMoney(summary.balance);

    const list = $("#transactions-list");

    if (list) {
        list.innerHTML = data.transactions
            .slice()
            .reverse()
            .map(item => `
                <div class="transaction-item">
                    <div>
                        <strong>${escapeHTML(item.description)}</strong>
                        <small>${escapeHTML(item.category)} • ${item.date}</small>
                    </div>

                    <strong class="${item.type}">
                        ${item.type === "income" ? "+" : "-"}
                        ${formatMoney(item.amount)}
                    </strong>

                    <button data-action="delete-transaction"
                            data-id="${item.id}">✕</button>
                </div>
            `).join("");
    }

    const limit = Number(data.budget.monthlyLimit || 0);
    const budgetLabel = $("#budget-remaining");

    if (budgetLabel) {
        budgetLabel.textContent = limit
            ? formatMoney(limit - summary.expenses)
            : "Defina um orçamento";
    }
}

/* =========================================================
   12. ORÇAMENTO
========================================================= */

function setMonthlyBudget(value) {
    const amount = Number(value);

    if (!Number.isFinite(amount) || amount < 0) {
        showToast("Informe um orçamento válido.", "error");
        return;
    }

    data.budget.monthlyLimit = amount;
    saveData();
    renderFinance();
    showToast("Orçamento atualizado!");
}

/* =========================================================
   13. DIÁRIO DE EVOLUÇÃO
========================================================= */

function addJournalEntry(title, content, mood = "😊") {
    if (!content.trim()) {
        showToast("Escreva alguma coisa antes de salvar.", "error");
        return;
    }

    data.journal.unshift({
        id: createId(),
        title: title.trim() || "Meu registro",
        content: content.trim(),
        mood,
        date: new Date().toISOString()
    });

    addXP(CONFIG.xpPerJournal, "Registro no diário");
    saveData();
    renderJournal();
}

function deleteJournalEntry(id) {
    data.journal = data.journal.filter(entry => entry.id !== id);
    saveData();
    renderJournal();
}

function renderJournal() {
    const container = $("#journal-list");
    if (!container) return;

    container.innerHTML = data.journal.map(entry => `
        <article class="journal-entry">
            <div class="journal-entry-header">
                <span>${escapeHTML(entry.mood)}</span>
                <small>${new Date(entry.date).toLocaleString("pt-BR")}</small>
            </div>

            <h3>${escapeHTML(entry.title)}</h3>
            <p>${escapeHTML(entry.content).replace(/\n/g, "<br>")}</p>

            <button data-action="delete-journal"
                    data-id="${entry.id}">Excluir</button>
        </article>
    `).join("");
}

/* =========================================================
   14. HUMOR E BEM-ESTAR
========================================================= */

function registerMood(mood, note = "") {
    data.moods.unshift({
        id: createId(),
        mood,
        note: note.trim(),
        date: today()
    });

    data.moods = data.moods.slice(0, 90);

    saveData();
    renderMood();
    showToast("Registro de humor salvo.");
}

function renderMood() {
    const container = $("#mood-history");
    if (!container) return;

    container.innerHTML = data.moods.slice(0, 10).map(item => `
        <div class="mood-item">
            <span>${escapeHTML(item.mood)}</span>
            <small>${item.date}</small>
            <p>${escapeHTML(item.note)}</p>
        </div>
    `).join("");
}

/* =========================================================
   15. SONO
========================================================= */

function registerSleep(hours, quality = "Boa") {
    hours = Number(hours);

    if (!Number.isFinite(hours) || hours < 0 || hours > 24) {
        showToast("Informe um número válido de horas.", "error");
        return;
    }

    data.sleep.unshift({
        id: createId(),
        hours,
        quality,
        date: today()
    });

    data.sleep = data.sleep.slice(0, 90);

    saveData();
    renderSleep();
    showToast("Registro de sono salvo!");
}

function renderSleep() {
    const container = $("#sleep-history");
    if (!container) return;

    container.innerHTML = data.sleep.slice(0, 14).map(item => `
        <div class="sleep-item">
            <span>${item.hours} horas</span>
            <small>${escapeHTML(item.quality)} • ${item.date}</small>
        </div>
    `).join("");

    const average = data.sleep.length
        ? data.sleep.slice(0, 7).reduce((sum, item) => sum + item.hours, 0) /
          Math.min(data.sleep.length, 7)
        : 0;

    const averageEl = $("#sleep-average");
    if (averageEl) averageEl.textContent = `${average.toFixed(1)} h`;
}

/* =========================================================
   16. ÁGUA
========================================================= */

function addWater(amount = 250) {
    amount = Number(amount);

    if (!Number.isFinite(amount) || amount <= 0) return;

    const key = today();

    let record = data.water.find(item => item.date === key);

    if (!record) {
        record = { id: createId(), date: key, amount: 0 };
        data.water.push(record);
    }

    record.amount += amount;

    saveData();
    renderWater();
}

function renderWater() {
    const record = data.water.find(item => item.date === today());
    const total = record?.amount || 0;

    const value = $("#water-total");
    if (value) value.textContent = `${total} ml`;

    const percentage = Math.min(100, total / CONFIG.waterGoal * 100);
    const bar = $("#water-progress");

    if (bar) bar.style.width = `${percentage}%`;
}

/* =========================================================
   17. CRONÔMETRO DE FOCO
========================================================= */

let focusTimer = null;
let focusRemaining = CONFIG.defaultFocusMinutes * 60;
let focusRunning = false;

function updateFocusDisplay() {
    const minutes = Math.floor(focusRemaining / 60);
    const seconds = focusRemaining % 60;

    const display = $("#focus-display");

    if (display) {
        display.textContent =
            `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    }
}

function startFocus() {
    if (focusRunning) return;

    focusRunning = true;

    focusTimer = setInterval(() => {
        focusRemaining--;
        updateFocusDisplay();

        if (focusRemaining <= 0) {
            stopFocus();
            data.focusSessions.push({
                id: createId(),
                minutes: Number(data.settings.focusMinutes),
                date: today()
            });

            addXP(15, "Sessão de foco");
            showToast("🎯 Sessão de foco concluída!");
            notify("Você concluiu uma sessão de foco.");
            resetFocus();
        }
    }, 1000);
}

function pauseFocus() {
    clearInterval(focusTimer);
    focusRunning = false;
}

function stopFocus() {
    pauseFocus();
}

function resetFocus() {
    pauseFocus();
    focusRemaining = Number(data.settings.focusMinutes) * 60;
    updateFocusDisplay();
}

function setFocusDuration(minutes) {
    minutes = Number(minutes);

    if (!Number.isFinite(minutes) || minutes < 1 || minutes > 180) {
        showToast("Escolha uma duração entre 1 e 180 minutos.", "error");
        return;
    }

    data.settings.focusMinutes = minutes;
    saveData();
    resetFocus();
}

/* =========================================================
   18. CONQUISTAS
========================================================= */

const ACHIEVEMENTS = [
    {
        id: "first-task",
        name: "Primeiro passo",
        description: "Conclua sua primeira tarefa.",
        icon: "🌱",
        condition: () => data.tasks.some(task => task.done)
    },
    {
        id: "five-habits",
        name: "Construindo hábitos",
        description: "Cadastre cinco hábitos.",
        icon: "🔥",
        condition: () => data.habits.length >= 5
    },
    {
        id: "first-goal",
        name: "Sonho em movimento",
        description: "Conclua uma meta.",
        icon: "🎯",
        condition: () => data.goals.some(goal => goal.completed)
    },
    {
        id: "first-journal",
        name: "Autoconhecimento",
        description: "Escreva no diário.",
        icon: "📖",
        condition: () => data.journal.length >= 1
    },
    {
        id: "level-five",
        name: "Evolução constante",
        description: "Alcance o nível 5.",
        icon: "⭐",
        condition: () => data.level >= 5
    },
    {
        id: "ten-sessions",
        name: "Mente focada",
        description: "Complete dez sessões de foco.",
        icon: "🧠",
        condition: () => data.focusSessions.length >= 10
    },
    {
        id: "seven-days",
        name: "Uma semana de evolução",
        description: "Alcance uma sequência de sete dias.",
        icon: "🏆",
        condition: () => data.bestStreak >= 7
    }
];

function checkAchievements() {
    ACHIEVEMENTS.forEach(achievement => {
        const alreadyUnlocked = data.achievements.includes(achievement.id);

        if (!alreadyUnlocked && achievement.condition()) {
            data.achievements.push(achievement.id);
            notify(`Nova conquista desbloqueada: ${achievement.name}`);
            showToast(`🏆 Conquista desbloqueada: ${achievement.name}`);
        }
    });

    saveData();
    renderAchievements();
}

function renderAchievements() {
    const container = $("#achievements-list");
    if (!container) return;

    container.innerHTML = ACHIEVEMENTS.map(item => {
        const unlocked = data.achievements.includes(item.id);

        return `
            <article class="achievement-card ${unlocked ? "unlocked" : "locked"}">
                <span class="achievement-icon">${item.icon}</span>
                <h3>${escapeHTML(item.name)}</h3>
                <p>${escapeHTML(item.description)}</p>
                <small>${unlocked ? "Desbloqueada ✓" : "Bloqueada 🔒"}</small>
            </article>
        `;
    }).join("");
}

/* =========================================================
   19. DESAFIOS
========================================================= */

function addChallenge(title, days = 7) {
    if (!title.trim()) return;

    data.challenges.push({
        id: createId(),
        title: title.trim(),
        days: Math.max(1, Number(days) || 7),
        startDate: today(),
        completedDays: [],
        completed: false
    });

    saveData();
    renderChallenges();
}

function completeChallengeDay(id) {
    const challenge = data.challenges.find(item => item.id === id);
    if (!challenge || challenge.completed) return;

    const key = today();

    if (challenge.completedDays.includes(key)) {
        showToast("Você já marcou este dia.");
        return;
    }

    challenge.completedDays.push(key);

    if (challenge.completedDays.length >= challenge.days) {
        challenge.completed = true;
        addXP(50, "Desafio concluído");
        notify(`Desafio concluído: ${challenge.title}`);
    }

    saveData();
    renderChallenges();
}

function renderChallenges() {
    const container = $("#challenges-list");
    if (!container) return;

    container.innerHTML = data.challenges.map(item => {
        const percentage = Math.min(
            100,
            item.completedDays.length / item.days * 100
        );

        return `
            <article class="challenge-card">
                <h3>${escapeHTML(item.title)}</h3>
                <p>${item.completedDays.length} de ${item.days} dias</p>

                <div class="progress-track">
                    <div class="progress-fill" style="width:${percentage}%"></div>
                </div>

                <button data-action="complete-challenge"
                        data-id="${item.id}"
                        ${item.completed ? "disabled" : ""}>
                    ${item.completed ? "Concluído ✓" : "Marcar dia de hoje"}
                </button>
            </article>
        `;
    }).join("");
}

/* =========================================================
   20. ESTATÍSTICAS
========================================================= */

function getStatistics() {
    const completedTasks = data.tasks.filter(task => task.done).length;
    const completedGoals = data.goals.filter(goal => goal.completed).length;
    const focusMinutes = data.focusSessions.reduce(
        (sum, session) => sum + session.minutes, 0
    );

    const completedHabitsToday =
        (data.completions[today()] || []).length;

    return {
        completedTasks,
        completedGoals,
        completedHabitsToday,
        focusMinutes,
        journalEntries: data.journal.length,
        achievements: data.achievements.length,
        level: data.level,
        xp: data.xp,
        streak: data.streak
    };
}

function renderStatistics() {
    const stats = getStatistics();

    Object.entries(stats).forEach(([key, value]) => {
        const element = $(`[data-stat="${key}"]`);
        if (element) element.textContent = value;
    });
}

/* =========================================================
   21. PAINEL PRINCIPAL
========================================================= */

function updateDashboard() {
    const name = data.profile.name || "Explorador";

    const welcome = $("#welcome-name");
    if (welcome) welcome.textContent = name;

    const level = $("#user-level");
    if (level) level.textContent = data.level;

    const xp = $("#user-xp");
    if (xp) xp.textContent = data.xp;

    const title = $("#user-title");
    if (title) title.textContent = getLevelTitle(data.level);

    const streak = $("#streak-count");
    if (streak) streak.textContent = getStreak();

    const completed = data.tasks.filter(task => task.done).length;
    const total = data.tasks.length;

    const percentage = total ? Math.round(completed / total * 100) : 0;

    const progress = $("#daily-progress");
    if (progress) progress.style.width = `${percentage}%`;

    const progressText = $("#daily-progress-text");
    if (progressText) progressText.textContent = `${percentage}%`;

    const nextLevel = $("#next-level-progress");
    if (nextLevel) {
        nextLevel.style.width =
            `${data.xp / xpForNextLevel() * 100}%`;
    }

    renderStatistics();
}

/* =========================================================
   22. PERFIL
========================================================= */

function updateProfile(fields = {}) {
    data.profile = {
        ...data.profile,
        ...fields
    };

    saveData();
    renderProfile();
    updateDashboard();
    showToast("Perfil atualizado!");
}

function renderProfile() {
    const name = data.profile.name || "Explorador";

    const nameElements = $$("#profile-name, #side-name, #welcome-name");
    nameElements.forEach(element => element.textContent = name);

    const avatarElements = $$("#profile-avatar, #side-avatar, #top-avatar");

    avatarElements.forEach(element => {
        if (element.tagName === "IMG") {
            element.src = data.profile.avatarUrl || "";
            element.alt = `Avatar de ${name}`;
        } else {
            element.textContent = data.profile.avatar || "🚀";
        }
    });

    const bio = $("#profile-bio");
    if (bio) bio.textContent = data.profile.bio || "";

    const title = $("#profile-title");
    if (title) title.textContent = getLevelTitle(data.level);
}

/* =========================================================
   23. TEMA
========================================================= */

function applyTheme() {
    document.documentElement.dataset.theme = data.settings.theme;

    const button = $("#theme-toggle");
    if (button) {
        button.textContent =
            data.settings.theme === "dark" ? "☀️" : "🌙";
    }
}

function toggleTheme() {
    data.settings.theme =
        data.settings.theme === "dark" ? "light" : "dark";

    applyTheme();
    saveData();
}

/* =========================================================
   24. EXPORTAR E IMPORTAR DADOS
========================================================= */

function exportData() {
    const file = new Blob(
        [JSON.stringify(data, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(file);
    const link = document.createElement("a");

    link.href = url;
    link.download = `30days-backup-${today()}.json`;
    link.click();

    URL.revokeObjectURL(url);
    showToast("Backup exportado!");
}

function importData(file) {
    if (!file) return;

    const reader = new FileReader();

    reader.onload = event => {
        try {
            const imported = JSON.parse(event.target.result);

            if (!imported || typeof imported !== "object") {
                throw new Error("Arquivo inválido");
            }

            data = {
                ...structuredClone(defaultData),
                ...imported
            };

            saveData();
            renderAll();
            showToast("Dados importados com sucesso!");
        } catch (error) {
            showToast("Não foi possível importar esse arquivo.", "error");
        }
    };

    reader.readAsText(file);
}

function resetData() {
    const confirmed = confirm(
        "Tem certeza? Todos os seus dados locais serão apagados."
    );

    if (!confirmed) return;

    data = structuredClone(defaultData);
    saveData();
    renderAll();
    showToast("Seus dados foram reiniciados.");
}

/* =========================================================
   25. NOTIFICAÇÕES
========================================================= */

function renderNotifications() {
    const container = $("#notifications-list");
    if (!container) return;

    container.innerHTML = data.notifications.map(item => `
        <div class="notification-item ${item.read ? "read" : ""}">
            <p>${escapeHTML(item.message)}</p>
            <small>${new Date(item.date).toLocaleString("pt-BR")}</small>
        </div>
    `).join("");

    const unread = data.notifications.filter(item => !item.read).length;
    const badge = $("#notification-count");

    if (badge) {
        badge.textContent = unread;
        badge.hidden = unread === 0;
    }
}

/* =========================================================
   26. CALENDÁRIO SIMPLES
========================================================= */

function renderCalendar() {
    const container = $("#calendar");
    if (!container) return;

    const date = new Date();
    const year = date.getFullYear();
    const month = date.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    let html = `
        <div class="calendar-grid">
            ${["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]
                .map(day => `<span class="calendar-weekday">${day}</span>`)
                .join("")}
    `;

    for (let i = 0; i < firstDay; i++) {
        html += `<span class="calendar-empty"></span>`;
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const dateKey =
            `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        const hasActivity = Boolean(data.completions[dateKey]?.length);
        const isToday = day === date.getDate();

        html += `
            <span class="calendar-day
                ${hasActivity ? "has-activity" : ""}
                ${isToday ? "is-today" : ""}">
                ${day}
            </span>
        `;
    }

    html += "</div>";
    container.innerHTML = html;
}

/* =========================================================
   27. FORMULÁRIOS
========================================================= */

function setupForms() {
    const habitForm = $("#habit-form");

    habitForm?.addEventListener("submit", event => {
        event.preventDefault();

        const name = $("#habit-name", habitForm)?.value || "";
        const category = $("#habit-category", habitForm)?.value || "Pessoal";

        addHabit(name, category);
        habitForm.reset();
    });

    const taskForm = $("#task-form");

    taskForm?.addEventListener("submit", event => {
        event.preventDefault();

        const title = $("#task-title", taskForm)?.value || "";
        const category = $("#task-category", taskForm)?.value || "Pessoal";

        addTask(title, category);
        taskForm.reset();
    });

    const goalForm = $("#goal-form");

    goalForm?.addEventListener("submit", event => {
        event.preventDefault();

        addGoal(
            $("#goal-title", goalForm)?.value || "",
            $("#goal-category", goalForm)?.value || "Pessoal",
            $("#goal-deadline", goalForm)?.value || ""
        );

        goalForm.reset();
    });

    const financeForm = $("#finance-form");

    financeForm?.addEventListener("submit", event => {
        event.preventDefault();

        addTransaction(
            $("#transaction-description", financeForm)?.value || "",
            $("#transaction-amount", financeForm)?.value || "",
            $("#transaction-type", financeForm)?.value || "expense",
            $("#transaction-category", financeForm)?.value || "Outros"
        );

        financeForm.reset();
    });

    const journalForm = $("#journal-form");

    journalForm?.addEventListener("submit", event => {
        event.preventDefault();

        addJournalEntry(
            $("#journal-title", journalForm)?.value || "",
            $("#journal-content", journalForm)?.value || "",
            $("#journal-mood", journalForm)?.value || "😊"
        );

        journalForm.reset();
    });

    const moodForm = $("#mood-form");

    moodForm?.addEventListener("submit", event => {
        event.preventDefault();

        registerMood(
            $("#mood-select", moodForm)?.value || "😊",
            $("#mood-note", moodForm)?.value || ""
        );

        moodForm.reset();
    });

    const sleepForm = $("#sleep-form");

    sleepForm?.addEventListener("submit", event => {
        event.preventDefault();

        registerSleep(
            $("#sleep-hours", sleepForm)?.value || 0,
            $("#sleep-quality", sleepForm)?.value || "Boa"
        );

        sleepForm.reset();
    });

    const profileForm = $("#profile-form");

    profileForm?.addEventListener("submit", event => {
        event.preventDefault();

        updateProfile({
            name: $("#edit-name", profileForm)?.value || data.profile.name,
            username: $("#edit-username", profileForm)?.value || data.profile.username,
            bio: $("#edit-bio", profileForm)?.value || ""
        });
    });

    const budgetForm = $("#budget-form");

    budgetForm?.addEventListener("submit", event => {
        event.preventDefault();
        setMonthlyBudget($("#budget-limit", budgetForm)?.value || 0);
    });
}

/* =========================================================
   28. CLIQUES E AÇÕES
========================================================= */

function setupActions() {
    document.addEventListener("click", event => {
        const button = event.target.closest("[data-action]");
        if (!button) return;

        const { action, id } = button.dataset;

        const actions = {
            "toggle-habit": () => toggleHabit(id),
            "delete-habit": () => deleteHabit(id),
            "toggle-task": () => toggleTask(id),
            "delete-task": () => deleteTask(id),
            "delete-goal": () => deleteGoal(id),
            "delete-transaction": () => deleteTransaction(id),
            "delete-journal": () => deleteJournalEntry(id),
            "complete-challenge": () => completeChallengeDay(id),
            "add-water": () => addWater(Number(button.dataset.amount || 250)),
            "start-focus": startFocus,
            "pause-focus": pauseFocus,
            "reset-focus": resetFocus,
            "export-data": exportData,
            "reset-data": resetData,
            "mark-notifications": markNotificationsRead,
            "toggle-theme": toggleTheme
        };

        actions[action]?.();
    });

    document.addEventListener("change", event => {
        const element = event.target;

        if (element.dataset.action === "goal-progress") {
            updateGoalProgress(element.dataset.id, element.value);
        }

        if (element.dataset.action === "toggle-task") {
            toggleTask(element.dataset.id);
        }

        if (element.id === "focus-duration") {
            setFocusDuration(element.value);
        }

        if (element.id === "import-data") {
            importData(element.files?.[0]);
            element.value = "";
        }
    });

    const themeButton = $("#theme-toggle");
    themeButton?.addEventListener("click", toggleTheme);

    const focusStart = $("#focus-start");
    focusStart?.addEventListener("click", startFocus);

    $("#focus-pause")?.addEventListener("click", pauseFocus);
    $("#focus-reset")?.addEventListener("click", resetFocus);
}

/* =========================================================
   29. PESQUISA
========================================================= */

function setupSearch() {
    const search = $("#global-search");
    if (!search) return;

    search.addEventListener("input", () => {
        const query = search.value.toLowerCase().trim();

        $$("[data-searchable]").forEach(element => {
            const content = element.textContent.toLowerCase();
            element.hidden = query.length > 0 && !content.includes(query);
        });
    });
}

/* =========================================================
   30. RENDERIZAÇÃO DE PÁGINAS
========================================================= */

function renderPage(page) {
    const renderers = {
        home: () => {
            renderTasks();
            renderHabits();
            updateDashboard();
        },
        habits: renderHabits,
        tracker: renderCalendar,
        goals: renderGoals,
        finance: renderFinance,
        budget: renderFinance,
        journal: renderJournal,
        mindset: renderMood,
        sleep: renderSleep,
        achievements: renderAchievements,
        profile: renderProfile,
        settings: applyTheme
    };

    renderers[page]?.();
}

function renderAll() {
    renderHabits();
    renderTasks();
    renderGoals();
    renderFinance();
    renderJournal();
    renderMood();
    renderSleep();
    renderWater();
    renderAchievements();
    renderChallenges();
    renderNotifications();
    renderCalendar();
    renderProfile();
    updateDashboard();
    applyTheme();
    updateFocusDisplay();
}

/* =========================================================
   31. DATA E RELÓGIO
========================================================= */

function updateDateLabels() {
    const date = formatDate();

    $$("#today-label, #current-date").forEach(element => {
        element.textContent = date;
    });
}

function updateClock() {
    const clock = $("#live-clock");
    if (!clock) return;

    clock.textContent = new Date().toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit"
    });
}

/* =========================================================
   32. SEGURANÇA E PRIVACIDADE LOCAL
========================================================= */

// Os dados deste projeto ficam no navegador atual.
// Não são uma conta online nem ficam sincronizados entre dispositivos.
// Não use este armazenamento para senhas ou informações íntimas.

function getLocalStorageUsage() {
    try {
        return new Blob(Object.values(localStorage)).size;
    } catch {
        return 0;
    }
}

/* =========================================================
   33. INICIALIZAÇÃO
========================================================= */

function init30Days() {
    setupNavigation();
    setupForms();
    setupActions();
    setupSearch();

    updateDateLabels();
    updateClock();

    setInterval(updateClock, 1000);

    updateStreak();
    renderAll();
    checkAchievements();

    console.log(
        "%c30DAYS iniciado com sucesso!",
        "color:#a78bfa;font-size:18px;font-weight:bold;"
    );
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init30Days);
} else {
    init30Days();
}

/* =========================================================
   34. FUNÇÕES DISPONÍVEIS PARA OUTROS SCRIPTS
========================================================= */

window.DAYS30 = {
    data,

    navigate,
    saveData,

    addHabit,
    toggleHabit,
    deleteHabit,

    addTask,
    toggleTask,
    deleteTask,

    addGoal,
    updateGoalProgress,
    deleteGoal,

    addTransaction,
    deleteTransaction,
    getFinanceSummary,

    addJournalEntry,
    registerMood,
    registerSleep,
    addWater,

    startFocus,
    pauseFocus,
    resetFocus,
    setFocusDuration,

    addChallenge,
    completeChallengeDay,

    updateProfile,
    toggleTheme,

    exportData,
    importData,
    resetData,

    getStatistics,
    checkAchievements,
    showToast
};
