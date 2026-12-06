
/* =====================================================
   30DAYS - SISTEMA PRINCIPAL
   HTML + CSS + JAVASCRIPT
   Armazenamento local com localStorage
===================================================== */

const STORAGE_KEY = "30days_data_v1";

const defaultData = {
    profile: {
        name: "",
        wake: "07:00",
        sleep: "22:00",
        goal: "Criar uma rotina melhor",
        routine: "Estudante"
    },

    habits: [],
    challenges: [],
    tasks: [],
    transactions: [],

    notes: [],
    completedDays: [],
    settings: {
        theme: "dark"
    },

    createdAt: new Date().toISOString()
};

let data = loadData();
let currentRoute = "dashboard";

/* =====================================================
   UTILITÁRIOS
===================================================== */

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
                ...(parsed.profile || {})
            },
            settings: {
                ...defaultData.settings,
                ...(parsed.settings || {})
            }
        };
    } catch (error) {
        console.error("Erro ao carregar dados:", error);
        return structuredClone(defaultData);
    }
}

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function today() {
    return new Date().toISOString().slice(0, 10);
}

function formatDate(date) {
    return new Date(date + "T12:00:00").toLocaleDateString("pt-BR");
}

function currency(value) {
    return Number(value || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function uid() {
    return Date.now().toString(36) +
        Math.random().toString(36).slice(2, 8);
}

function greeting() {
    const hour = new Date().getHours();

    if (hour < 12) return "Bom dia";
    if (hour < 18) return "Boa tarde";

    return "Boa noite";
}

function showToast(message) {
    let container = document.querySelector("#toast-container");

    if (!container) {
        container = document.createElement("div");
        container.id = "toast-container";
        document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;

    container.appendChild(toast);

    setTimeout(() => toast.remove(), 3000);
}

/* =====================================================
   NAVEGAÇÃO
===================================================== */

function navigate(route) {
    const validRoutes = [
        "dashboard",
        "rotina",
        "habitos",
        "desafios",
        "evolucao",
        "fisico",
        "mental",
        "financeiro",
        "intelectual",
        "espiritual",
        "calendario",
        "assistente",
        "perfil",
        "configuracoes"
    ];

    if (!validRoutes.includes(route)) {
        route = "dashboard";
    }

    currentRoute = route;

    document.querySelectorAll("[data-route]").forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.route === route
        );
    });

    renderPage();

    const sidebar = document.querySelector("#sidebar");
    sidebar?.classList.remove("open");

    window.scrollTo({ top: 0, behavior: "smooth" });
}

document.addEventListener("click", event => {
    const link = event.target.closest("[data-route]");

    if (link) {
        event.preventDefault();
        navigate(link.dataset.route);
    }
});

/* =====================================================
   DASHBOARD
===================================================== */

function renderDashboard() {
    const completedHabits = data.habits.filter(habit =>
        habit.completed?.includes(today())
    ).length;

    const habitPercentage = data.habits.length
        ? Math.round(completedHabits / data.habits.length * 100)
        : 0;

    const activeChallenges = data.challenges.filter(
        challenge => !challenge.completed
    ).length;

    const completedTasks = data.tasks.filter(
        task => task.completed
    ).length;

    const balance = calculateBalance();

    return `
        <div class="page-header fade-in">
            <h1>${greeting()}, ${escapeHTML(data.profile.name || "explorador")}!</h1>
            <p>Um pequeno progresso todos os dias constrói grandes resultados.</p>
        </div>

        <div class="cards-grid fade-in">

            <div class="card stat-card">
                <div class="stat-label">Hábitos concluídos hoje</div>
                <div class="stat-value">${completedHabits}/${data.habits.length}</div>
                <div class="stat-description">${habitPercentage}% de conclusão</div>
                <div class="stat-icon">✓</div>
            </div>

            <div class="card stat-card">
                <div class="stat-label">Desafios ativos</div>
                <div class="stat-value">${activeChallenges}</div>
                <div class="stat-description">Continue avançando!</div>
                <div class="stat-icon">🎯</div>
            </div>

            <div class="card stat-card">
                <div class="stat-label">Tarefas concluídas</div>
                <div class="stat-value">${completedTasks}</div>
                <div class="stat-description">Tarefas realizadas</div>
                <div class="stat-icon">📋</div>
            </div>

        </div>

        <div class="card mt-20">
            <div class="flex-between">
                <div>
                    <h3>Seu progresso diário</h3>
                    <p class="text-muted">Acompanhe seus hábitos de hoje.</p>
                </div>
                <span class="tag">${habitPercentage}%</span>
            </div>

            <div class="progress-container mt-20">
                <div class="progress-bar" style="width:${habitPercentage}%"></div>
            </div>

            <button class="btn btn-secondary mt-20"
                data-action="navigate-habits">
                Ver meus hábitos
            </button>
        </div>

        <div class="cards-grid mt-20">

            <div class="card">
                <h3>Minha organização</h3>
                <p class="text-muted mt-20">
                    Consulte suas atividades e organize seu dia.
                </p>

                <button class="btn btn-primary mt-20"
                    data-action="navigate-routine">
                    Abrir rotina
                </button>
            </div>

            <div class="card">
                <h3>Meu financeiro</h3>
                <p class="text-muted mt-20">
                    Controle suas entradas e despesas.
                </p>

                <h2 class="text-primary mt-20">
                    ${currency(balance)}
                </h2>

                <button class="btn btn-secondary mt-20"
                    data-action="navigate-financial">
                    Ver finanças
                </button>
            </div>

        </div>

        <div class="card mt-20">
            <h3>Frase do dia</h3>
            <p class="text-primary mt-20">
                "Você não precisa ser perfeito. Precisa continuar aprendendo."
            </p>
        </div>
    `;
}

/* =====================================================
   ROTINA
===================================================== */

function renderRoutine() {
    const tasks = [...data.tasks].sort((a, b) =>
        (a.time || "").localeCompare(b.time || "")
    );

    return `
        <div class="page-header">
            <h1>Minha rotina</h1>
            <p>Organize suas atividades e construa uma rotina equilibrada.</p>
        </div>

        <div class="card">
            <h3>Adicionar atividade</h3>

            <form id="task-form" class="mt-20">

                <div class="form-group">
                    <label>Nome da atividade</label>
                    <input name="title" placeholder="Ex: Estudar matemática" required>
                </div>

                <div class="form-group">
                    <label>Horário</label>
                    <input type="time" name="time" required>
                </div>

                <div class="form-group">
                    <label>Categoria</label>
                    <select name="category">
                        <option>Estudos</option>
                        <option>Saúde</option>
                        <option>Trabalho</option>
                        <option>Lazer</option>
                        <option>Organização</option>
                        <option>Descanso</option>
                    </select>
                </div>

                <button class="btn btn-primary">Adicionar atividade</button>
            </form>
        </div>

        <div class="card mt-20">
            <h3>Minha programação</h3>

            <div class="mt-20">
                ${tasks.length ? tasks.map(task => `
                    <div class="routine-item">
                        <div>
                            <strong>${escapeHTML(task.time)} — ${escapeHTML(task.title)}</strong>
                            <p class="text-muted">${escapeHTML(task.category)}</p>
                        </div>

                        <div class="flex gap-10">
                            <input type="checkbox"
                                aria-label="Concluir atividade"
                                ${task.completed ? "checked" : ""}
                                data-task-check="${task.id}">

                            <button class="btn btn-danger"
                                data-delete-task="${task.id}">
                                Excluir
                            </button>
                        </div>
                    </div>
                `).join("") : `
                    <p class="text-muted">Você ainda não adicionou atividades.</p>
                `}
            </div>
        </div>
    `;
}

/* =====================================================
   HÁBITOS
===================================================== */

function renderHabits() {
    const completed = data.habits.filter(habit =>
        habit.completed?.includes(today())
    ).length;

    return `
        <div class="page-header">
            <h1>Meus hábitos</h1>
            <p>Pequenas ações repetidas podem criar grandes mudanças.</p>
        </div>

        <div class="card">
            <h3>Criar novo hábito</h3>

            <form id="habit-form" class="mt-20">
                <div class="form-group">
                    <label>Nome do hábito</label>
                    <input name="name"
                        placeholder="Ex: Ler por alguns minutos"
                        required>
                </div>

                <div class="form-group">
                    <label>Categoria</label>
                    <select name="category">
                        <option>Saúde</option>
                        <option>Estudos</option>
                        <option>Mental</option>
                        <option>Espiritual</option>
                        <option>Organização</option>
                        <option>Finanças</option>
                    </select>
                </div>

                <button class="btn btn-primary">Criar hábito</button>
            </form>
        </div>

        <div class="card mt-20">
            <div class="flex-between">
                <h3>Hábitos de hoje</h3>
                <span class="tag">${completed}/${data.habits.length}</span>
            </div>

            <div class="progress-container mt-20">
                <div class="progress-bar"
                    style="width:${data.habits.length ? completed / data.habits.length * 100 : 0}%">
                </div>
            </div>

            <div class="mt-20">
                ${data.habits.length ? data.habits.map(habit => {
                    const done = habit.completed?.includes(today());

                    return `
                        <div class="habit-item ${done ? "completed" : ""}">
                            <div>
                                <strong class="habit-name">${escapeHTML(habit.name)}</strong>
                                <p class="text-muted">${escapeHTML(habit.category)}</p>
                            </div>

                            <div class="flex gap-10">
                                <input class="habit-check"
                                    type="checkbox"
                                    aria-label="Concluir hábito"
                                    data-habit-check="${habit.id}"
                                    ${done ? "checked" : ""}>

                                <button class="btn btn-danger"
                                    data-delete-habit="${habit.id}">
                                    Excluir
                                </button>
                            </div>
                        </div>
                    `;
                }).join("") : `
                    <p class="text-muted">Adicione seu primeiro hábito!</p>
                `}
            </div>
        </div>
    `;
}

/* =====================================================
   DESAFIOS DE 30 DIAS
===================================================== */

function renderChallenges() {
    return `
        <div class="page-header">
            <h1>Desafios de 30 dias</h1>
            <p>Escolha objetivos saudáveis e desenvolva consistência.</p>
        </div>

        <div class="card">
            <h3>Criar desafio</h3>

            <form id="challenge-form" class="mt-20">
                <div class="form-group">
                    <label>Nome do desafio</label>
                    <input name="name"
                        placeholder="Ex: Ler todos os dias"
                        required>
                </div>

                <div class="form-group">
                    <label>Descrição</label>
                    <input name="description"
                        placeholder="Descreva seu objetivo">
                </div>

                <button class="btn btn-primary">Criar desafio</button>
            </form>
        </div>

        <div class="mt-20">
            <h3 class="section-title">Meus desafios</h3>

            ${data.challenges.length ? data.challenges.map(challenge => `
                <div class="card mb-20">
                    <div class="flex-between">
                        <h3>${escapeHTML(challenge.name)}</h3>
                        <span class="tag">
                            ${challenge.completed ? "Concluído" : "Em andamento"}
                        </span>
                    </div>

                    <p class="text-muted mt-20">
                        ${escapeHTML(challenge.description)}
                    </p>

                    <div class="flex gap-10 mt-20">
                        <button class="btn btn-secondary"
                            data-complete-challenge="${challenge.id}"
                            ${challenge.completed ? "disabled" : ""}>
                            ${challenge.completed ? "Finalizado" : "Concluir desafio"}
                        </button>

                        <button class="btn btn-danger"
                            data-delete-challenge="${challenge.id}">
                            Excluir
                        </button>
                    </div>
                </div>
            `).join("") : `
                <div class="card">
                    <p class="text-muted">Você ainda não possui desafios.</p>
                </div>
            `}
        </div>
    `;
}

/* =====================================================
   EVOLUÇÃO
===================================================== */

function renderEvolution() {
    const totalHabits = data.habits.length;
    const totalCompleted = data.habits.reduce((total, habit) =>
        total + (habit.completed?.length || 0), 0
    );

    const days = data.completedDays.length;

    return `
        <div class="page-header">
            <h1>Minha evolução</h1>
            <p>Observe sua consistência ao longo do tempo.</p>
        </div>

        <div class="cards-grid">
            <div class="card stat-card">
                <div class="stat-label">Hábitos criados</div>
                <div class="stat-value">${totalHabits}</div>
            </div>

            <div class="card stat-card">
                <div class="stat-label">Conclusões registradas</div>
                <div class="stat-value">${totalCompleted}</div>
            </div>

            <div class="card stat-card">
                <div class="stat-label">Dias registrados</div>
                <div class="stat-value">${days}</div>
            </div>
        </div>

        <div class="card mt-20">
            <h3>Histórico de atividade</h3>
            <p class="text-muted mt-20">
                Cada hábito concluído é registrado automaticamente.
            </p>

            <div class="mt-20">
                ${data.completedDays.length ? `
                    ${data.completedDays.slice(-15).reverse().map(day => `
                        <div class="routine-item">
                            <span>${formatDate(day)}</span>
                            <span class="tag">Dia registrado</span>
                        </div>
                    `).join("")}
                ` : `
                    <p class="text-muted">Seu histórico aparecerá aqui.</p>
                `}
            </div>
        </div>
    `;
}

/* =====================================================
   ÁREAS DE DESENVOLVIMENTO
===================================================== */

const areas = {
    fisico: {
        title: "Saúde e movimento",
        description: "Cuide do corpo com movimento, descanso e hábitos equilibrados.",
        suggestions: [
            "Fazer uma caminhada ou atividade de que goste.",
            "Respeitar os momentos de descanso.",
            "Manter uma alimentação variada e regular.",
            "Beber água ao longo do dia."
        ]
    },

    mental: {
        title: "Saúde mental",
        description: "Desenvolva autoconhecimento e cuide do seu bem-estar emocional.",
        suggestions: [
            "Reservar alguns minutos para relaxar.",
            "Escrever pensamentos em um diário.",
            "Fazer pausas durante os estudos.",
            "Conversar com alguém de confiança quando precisar."
        ]
    },

    financeiro: {
        title: "Vida financeira",
        description: "Aprenda a organizar seu dinheiro e desenvolver responsabilidade.",
        suggestions: [
            "Registrar entradas e despesas.",
            "Diferenciar necessidades de desejos.",
            "Definir objetivos de economia realistas.",
            "Aprender conceitos básicos de educação financeira."
        ]
    },

    intelectual: {
        title: "Desenvolvimento intelectual",
        description: "Amplie seus conhecimentos e desenvolva novas habilidades.",
        suggestions: [
            "Ler um pouco todos os dias.",
            "Estudar um assunto novo.",
            "Praticar uma habilidade.",
            "Fazer anotações do que aprendeu."
        ]
    },

    espiritual: {
        title: "Propósito e valores",
        description: "Reflita sobre seus valores, propósito e aquilo que considera importante.",
        suggestions: [
            "Praticar a gratidão.",
            "Refletir sobre seus objetivos.",
            "Reservar momentos de silêncio.",
            "Praticar gentileza e empatia."
        ]
    }
};

function renderArea(areaKey) {
    const area = areas[areaKey];

    return `
        <div class="page-header">
            <h1>${area.title}</h1>
            <p>${area.description}</p>
        </div>

        <div class="card">
            <h3>Sugestões para desenvolver essa área</h3>

            <div class="mt-20">
                ${area.suggestions.map((suggestion, index) => `
                    <div class="routine-item">
                        <span>${index + 1}. ${escapeHTML(suggestion)}</span>
                    </div>
                `).join("")}
            </div>
        </div>
    `;
}

/* =====================================================
   FINANCEIRO
===================================================== */

function calculateBalance() {
    return data.transactions.reduce((balance, item) => {
        return balance + (
            item.type === "income"
                ? Number(item.amount)
                : -Number(item.amount)
        );
    }, 0);
}

function renderFinancial() {
    const income = data.transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + Number(item.amount), 0);

    const expenses = data.transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + Number(item.amount), 0);

    return `
        <div class="page-header">
            <h1>Controle financeiro</h1>
            <p>Organize suas entradas e despesas.</p>
        </div>

        <div class="cards-grid">
            <div class="card stat-card">
                <div class="stat-label">Entradas</div>
                <div class="stat-value text-success">${currency(income)}</div>
            </div>

            <div class="card stat-card">
                <div class="stat-label">Despesas</div>
                <div class="stat-value text-danger">${currency(expenses)}</div>
            </div>

            <div class="card stat-card">
                <div class="stat-label">Saldo</div>
                <div class="stat-value">${currency(income - expenses)}</div>
            </div>
        </div>

        <div class="card mt-20">
            <h3>Registrar movimentação</h3>

            <form id="finance-form" class="mt-20">
                <div class="form-group">
                    <label>Descrição</label>
                    <input name="description"
                        placeholder="Ex: Mesada, material escolar..."
                        required>
                </div>

                <div class="form-group">
                    <label>Valor (R$)</label>
                    <input name="amount"
                        type="number"
                        min="0.01"
                        step="0.01"
                        required>
                </div>

                <div class="form-group">
                    <label>Tipo</label>
                    <select name="type">
                        <option value="income">Entrada</option>
                        <option value="expense">Despesa</option>
                    </select>
                </div>

                <button class="btn btn-primary">Registrar</button>
            </form>
        </div>

        <div class="card mt-20">
            <h3>Histórico</h3>

            <div class="mt-20">
                ${data.transactions.length ? data.transactions.slice().reverse().map(item => `
                    <div class="routine-item">
                        <div>
                            <strong>${escapeHTML(item.description)}</strong>
                            <p class="text-muted">${formatDate(item.date)}</p>
                        </div>

                        <div>
                            <strong class="${item.type === "income" ? "text-success" : "text-danger"}">
                                ${item.type === "income" ? "+" : "-"}${currency(item.amount)}
                            </strong>

                            <button class="btn btn-danger"
                                data-delete-transaction="${item.id}">
                                Excluir
                            </button>
                        </div>
                    </div>
                `).join("") : `
                    <p class="text-muted">Nenhuma movimentação registrada.</p>
                `}
            </div>
        </div>
    `;
}

/* =====================================================
   CALENDÁRIO
===================================================== */

function renderCalendar() {
    const year = new Date().getFullYear();
    const month = new Date().getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const monthName = new Date(year, month).toLocaleDateString(
        "pt-BR",
        { month: "long", year: "numeric" }
    );

    let cells = "";

    for (let i = 0; i < firstDay; i++) {
        cells += `<div></div>`;
    }

    for (let day = 1; day <= totalDays; day++) {
        const date = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        const isToday = date === today();
        const completed = data.completedDays.includes(date);

        cells += `
            <div class="calendar-day
                ${isToday ? "today" : ""}
                ${completed ? "completed" : ""}">
                ${day}
            </div>
        `;
    }

    return `
        <div class="page-header">
            <h1>Calendário</h1>
            <p>Acompanhe seus dias de atividade.</p>
        </div>

        <div class="card">
            <h3 style="text-transform:capitalize">${monthName}</h3>

            <div class="calendar-grid mt-20">
                ${["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]
                    .map(day => `<strong class="text-muted">${day}</strong>`)
                    .join("")}

                ${cells}
            </div>
        </div>
    `;
}

/* =====================================================
   ASSISTENTE
===================================================== */

function renderAssistant() {
    return `
        <div class="page-header">
            <h1>Assistente 30DAYS</h1>
            <p>Um espaço para refletir e organizar seus próximos passos.</p>
        </div>

        <div class="card">
            <h3>Como posso ajudar?</h3>

            <p class="text-muted mt-20">
                Este assistente funciona localmente e oferece sugestões
                básicas de organização. Ele não utiliza uma inteligência
                artificial externa.
            </p>

            <div class="form-group mt-20">
                <label>Escreva sua dúvida ou objetivo</label>
                <textarea id="assistant-input"
                    placeholder="Ex: Como posso organizar meus estudos?"></textarea>
            </div>

            <button class="btn btn-primary"
                data-action="assistant-send">
                Gerar sugestão
            </button>

            <div id="assistant-answer" class="card mt-20">
                <p class="text-muted">Sua sugestão aparecerá aqui.</p>
            </div>
        </div>
    `;
}

function assistantResponse(question) {
    const q = question.toLowerCase();

    if (q.includes("estud") || q.includes("aprender")) {
        return "Experimente dividir seus estudos em blocos curtos, escolher uma prioridade por vez e reservar pausas. Revise o conteúdo aprendido regularmente.";
    }

    if (q.includes("rotina") || q.includes("tempo")) {
        return "Comece anotando seus compromissos fixos. Depois, distribua estudos, atividades, lazer e descanso de maneira equilibrada.";
    }

    if (q.includes("dinheiro") || q.includes("finan")) {
        return "Registre suas entradas e despesas. Depois, observe quais gastos são necessários e estabeleça pequenos objetivos de economia.";
    }

    if (q.includes("motiv") || q.includes("desist")) {
        return "Tente transformar seu objetivo em uma pequena ação possível hoje. Progresso não precisa ser perfeito para ser importante.";
    }

    if (q.includes("saúde") || q.includes("exerc")) {
        return "Priorize hábitos seguros e sustentáveis, como atividades de que você goste, alimentação variada, descanso e orientação adequada quando necessário.";
    }

    return "Defina um objetivo claro, divida-o em pequenas etapas e escolha uma primeira ação que você consiga realizar hoje.";
}

/* =====================================================
   PERFIL
===================================================== */

function renderProfile() {
    return `
        <div class="page-header">
            <h1>Meu perfil</h1>
            <p>Gerencie suas informações pessoais.</p>
        </div>

        <div class="card">
            <form id="profile-form">

                <div class="form-group">
                    <label>Nome</label>
                    <input name="name"
                        value="${escapeHTML(data.profile.name)}"
                        required>
                </div>

                <div class="form-group">
                    <label>Horário de acordar</label>
                    <input type="time" name="wake"
                        value="${escapeHTML(data.profile.wake)}">
                </div>

                <div class="form-group">
                    <label>Horário de dormir</label>
                    <input type="time" name="sleep"
                        value="${escapeHTML(data.profile.sleep)}">
                </div>

                <div class="form-group">
                    <label>Principal objetivo</label>
                    <input name="goal"
                        value="${escapeHTML(data.profile.goal)}">
                </div>

                <div class="form-group">
                    <label>Rotina atual</label>
                    <select name="routine">
                        ${["Estudante", "Trabalhador", "Estudante e trabalhador", "Outra"].map(option => `
                            <option ${data.profile.routine === option ? "selected" : ""}>
                                ${option}
                            </option>
                        `).join("")}
                    </select>
                </div>

                <button class="btn btn-primary">Salvar perfil</button>
            </form>
        </div>
    `;
}

/* =====================================================
   CONFIGURAÇÕES
===================================================== */

function renderSettings() {
    return `
        <div class="page-header">
            <h1>Configurações</h1>
            <p>Personalize sua experiência no 30DAYS.</p>
        </div>

        <div class="card">
            <h3>Aparência</h3>

            <p class="text-muted mt-20">Escolha seu tema preferido.</p>

            <button class="btn btn-secondary mt-20"
                data-action="toggle-theme">
                Alternar tema
            </button>
        </div>

        <div class="card mt-20">
            <h3>Seus dados</h3>

            <p class="text-muted mt-20">
                Seus dados ficam armazenados neste navegador.
                Limpar os dados é uma ação permanente.
            </p>

            <button class="btn btn-danger mt-20"
                data-action="clear-data">
                Apagar todos os dados
            </button>
        </div>
    `;
}

/* =====================================================
   RENDERIZAÇÃO DAS PÁGINAS
===================================================== */

function renderPage() {
    const content = document.querySelector("#page-content");

    if (!content) {
        console.error("Elemento #page-content não encontrado.");
        return;
    }

    const pages = {
        dashboard: renderDashboard,
        rotina: renderRoutine,
        habitos: renderHabits,
        desafios: renderChallenges,
        evolucao: renderEvolution,
        fisico: () => renderArea("fisico"),
        mental: () => renderArea("mental"),
        financeiro: renderFinancial,
        intelectual: () => renderArea("intelectual"),
        espiritual: () => renderArea("espiritual"),
        calendario: renderCalendar,
        assistente: renderAssistant,
        perfil: renderProfile,
        configuracoes: renderSettings
    };

    content.innerHTML = pages[currentRoute]();

    const heading = content.querySelector(".page-header h1");

    const topbarTitle = document.querySelector(".topbar h2");

    if (heading && topbarTitle) {
        topbarTitle.textContent = heading.textContent;
    }
}

/* =====================================================
   EVENTOS DOS FORMULÁRIOS
===================================================== */

document.addEventListener("submit", event => {
    event.preventDefault();

    const form = event.target;
    const formData = new FormData(form);

    if (form.id === "task-form") {
        data.tasks.push({
            id: uid(),
            title: formData.get("title").trim(),
            time: formData.get("time"),
            category: formData.get("category"),
            completed: false
        });

        saveData();
        renderPage();
        showToast("Atividade adicionada!");
    }

    if (form.id === "habit-form") {
        data.habits.push({
            id: uid(),
            name: formData.get("name").trim(),
            category: formData.get("category"),
            completed: []
        });

        saveData();
        renderPage();
        showToast("Hábito criado!");
    }

    if (form.id === "challenge-form") {
        data.challenges.push({
            id: uid(),
            name: formData.get("name").trim(),
            description: formData.get("description").trim(),
            completed: false,
            createdAt: today()
        });

        saveData();
        renderPage();
        showToast("Desafio criado!");
    }

    if (form.id === "finance-form") {
        const amount = Number(formData.get("amount"));

        if (!Number.isFinite(amount) || amount <= 0) {
            showToast("Digite um valor válido.");
            return;
        }

        data.transactions.push({
            id: uid(),
            description: formData.get("description").trim(),
            amount,
            type: formData.get("type"),
            date: today()
        });

        saveData();
        renderPage();
        showToast("Movimentação registrada!");
    }

    if (form.id === "profile-form") {
        data.profile = {
            name: formData.get("name").trim(),
            wake: formData.get("wake"),
            sleep: formData.get("sleep"),
            goal: formData.get("goal").trim(),
            routine: formData.get("routine")
        };

        saveData();
        renderPage();
        showToast("Perfil atualizado!");
    }

    if (form.id === "onboarding-form") {
        data.profile.name = formData.get("name")?.trim() || "Usuário";
        data.profile.wake = formData.get("wake") || "07:00";
        data.profile.sleep = formData.get("sleep") || "22:00";
        data.profile.goal = formData.get("goal") || defaultData.profile.goal;
        data.profile.routine = formData.get("routine") || "Estudante";

        saveData();

        document.querySelector("#welcome-dialog")?.close();

        renderPage();
        showToast("Bem-vindo ao 30DAYS!");
    }
});

/* =====================================================
   EVENTOS DE CLIQUE
===================================================== */

document.addEventListener("click", event => {
    const target = event.target.closest("[data-action], [data-delete-task], [data-delete-habit], [data-complete-challenge], [data-delete-challenge], [data-delete-transaction]");

    if (!target) return;

    const action = target.dataset.action;

    if (action === "navigate-habits") navigate("habitos");
    if (action === "navigate-routine") navigate("rotina");
    if (action === "navigate-financial") navigate("financeiro");

    if (action === "toggle-theme") {
        toggleTheme();
    }

    if (action === "clear-data") {
        const confirmed = confirm(
            "Tem certeza? Todos os dados salvos neste navegador serão apagados."
        );

        if (confirmed) {
            localStorage.removeItem(STORAGE_KEY);
            data = structuredClone(defaultData);
            applyTheme();
            navigate("dashboard");
            showToast("Dados apagados.");
        }
    }

    if (action === "assistant-send") {
        const input = document.querySelector("#assistant-input");
        const answer = document.querySelector("#assistant-answer");

        if (!input?.value.trim()) {
            showToast("Escreva uma pergunta primeiro.");
            return;
        }

        answer.innerHTML = `
            <h3>Sugestão do 30DAYS</h3>
            <p class="mt-20">${escapeHTML(assistantResponse(input.value))}</p>
        `;
    }

    if (target.dataset.deleteTask) {
        data.tasks = data.tasks.filter(
            item => item.id !== target.dataset.deleteTask
        );
        saveData();
        renderPage();
        showToast("Atividade removida.");
    }

    if (target.dataset.deleteHabit) {
        data.habits = data.habits.filter(
            item => item.id !== target.dataset.deleteHabit
        );
        saveData();
        renderPage();
        showToast("Hábito removido.");
    }

    if (target.dataset.completeChallenge) {
        const challenge = data.challenges.find(
            item => item.id === target.dataset.completeChallenge
        );

        if (challenge) challenge.completed = true;

        saveData();
        renderPage();
        showToast("Desafio concluído!");
    }

    if (target.dataset.deleteChallenge) {
        data.challenges = data.challenges.filter(
            item => item.id !== target.dataset.deleteChallenge
        );

        saveData();
        renderPage();
        showToast("Desafio removido.");
    }

    if (target.dataset.deleteTransaction) {
        data.transactions = data.transactions.filter(
            item => item.id !== target.dataset.deleteTransaction
        );

        saveData();
        renderPage();
        showToast("Movimentação removida.");
    }
});

/* =====================================================
   CHECKBOXES
===================================================== */

document.addEventListener("change", event => {
    const target = event.target;

    if (target.dataset.habitCheck) {
        const habit = data.habits.find(
            item => item.id === target.dataset.habitCheck
        );

        if (!habit) return;

        habit.completed ||= [];

        if (target.checked) {
            if (!habit.completed.includes(today())) {
                habit.completed.push(today());
            }
        } else {
            habit.completed = habit.completed.filter(
                date => date !== today()
            );
        }

        updateCompletedDays();
        saveData();
        renderPage();
    }

    if (target.dataset.taskCheck) {
        const task = data.tasks.find(
            item => item.id === target.dataset.taskCheck
        );

        if (!task) return;

        task.completed = target.checked;

        saveData();
        renderPage();
    }
});

function updateCompletedDays() {
    const anyCompleted = data.habits.some(habit =>
        habit.completed?.includes(today())
    );

    if (anyCompleted) {
        if (!data.completedDays.includes(today())) {
            data.completedDays.push(today());
        }
    } else {
        data.completedDays = data.completedDays.filter(
            date => date !== today()
        );
    }
}

/* =====================================================
   TEMA
===================================================== */

function applyTheme() {
    document.body.classList.toggle(
        "light-theme",
        data.settings.theme === "light"
    );
}

function toggleTheme() {
    data.settings.theme =
        data.settings.theme === "dark" ? "light" : "dark";

    saveData();
    applyTheme();

    showToast("Tema atualizado!");
}

/* =====================================================
   MENU MOBILE
===================================================== */

function setupMenu() {
    const button = document.querySelector("#menu-toggle");
    const sidebar = document.querySelector("#sidebar");

    button?.addEventListener("click", () => {
        sidebar?.classList.toggle("open");
    });

    document.addEventListener("click", event => {
        if (
            window.innerWidth <= 768 &&
            sidebar &&
            !sidebar.contains(event.target) &&
            !button?.contains(event.target)
        ) {
            sidebar.classList.remove("open");
        }
    });
}

/* =====================================================
   ONBOARDING
===================================================== */

function setupOnboarding() {
    const dialog = document.querySelector("#welcome-dialog");

    if (!dialog) return;

    if (!data.profile.name) {
        if (typeof dialog.showModal === "function") {
            dialog.showModal();
        } else {
            dialog.setAttribute("open", "");
        }
    }
}

/* =====================================================
   INICIALIZAÇÃO
===================================================== */

function init() {
    applyTheme();
    setupMenu();

    renderPage();

    setupOnboarding();

    console.log("30DAYS iniciado com sucesso!");
}

document.addEventListener("DOMContentLoaded", init);
