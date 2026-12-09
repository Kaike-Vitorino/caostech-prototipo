const courses = {
  MAT101: { name: "Matemática Discreta", hours: 60, terms: ["2027.1", "2027.2"], block: "Comum" },
  INF101: { name: "Fundamentos de Programação", hours: 60, terms: ["2027.1", "2027.2"], block: "Comum" },
  INF201: { name: "Estruturas de Dados", hours: 60, terms: ["2027.1"], block: "Comum", prerequisite: "INF101" },
  INF120: { name: "Banco de Dados I", hours: 60, terms: ["2027.1"], block: "Dados" },
  INF230: { name: "Redes de Computadores", hours: 60, terms: ["2027.2"], block: "Comum" },
  INF240: { name: "Engenharia de Software", hours: 60, terms: ["2027.2"], block: "Software", prerequisite: "INF201" },
  UNI101: { name: "Comunicação Acadêmica" },
  INF100: { name: "Introdução à Computação" },
};

const courseName = "Ciência da Computação";
const catalogIds = Object.keys(courses).filter((id) => courses[id].terms);
const students = {
  E01: {
    name: "Marina Costa",
    initials: "MC",
    course: courseName,
    advisor: "O01",
    completed: ["UNI101", "INF100"],
    referencePlan: ["INF201"],
    closingHistory: ["INF101"],
  },
  E02: {
    name: "João Ribeiro",
    initials: "JR",
    course: courseName,
    advisor: "O02",
    completed: ["MAT101"],
    equivalents: ["INF101"],
    referencePlan: ["INF120"],
    closingHistory: [],
  },
  E03: {
    name: "Bianca Alves",
    initials: "BA",
    course: courseName,
    advisor: "O02",
    completed: ["MAT101", "INF101"],
    areas: ["Dados", "Software"],
    referencePlan: ["INF201"],
    closingHistory: ["INF101", "INF201"],
  },
  E04: {
    name: "Lucas Mendes",
    course: "Sistemas de Informação",
    advisor: "O03",
    referencePlan: ["INF201"],
    closingHistory: ["INF101"],
  },
};

const staff = {
  advisor: { name: "Rafael Lima · O01", initials: "RL" },
  coordinator: { name: "Coordenação de curso · C01", initials: "CC" },
};

const areas = {
  plano: {
    section: "student-view",
    profiles: ["student"],
    title: "Meu plano acadêmico",
    description: "Consulte a oferta de disciplinas e organize seu próximo semestre.",
  },
  recursos: {
    section: "resources",
    profiles: ["student", "advisor"],
    title: "Recursos acadêmicos",
    description: "Consulte os materiais usados para montar e revisar o plano de graduação.",
  },
  roteiro: {
    section: "recommendation",
    profiles: ["student"],
    title: "Roteiro personalizado",
    description: "Veja uma sugestão de disciplinas por semestre para o estudante selecionado.",
  },
  progresso: {
    section: "overview",
    profiles: ["student", "advisor", "coordinator"],
    title: "Progresso acadêmico",
    description: "Compare as disciplinas previstas com o histórico de encerramento do semestre.",
  },
  alertas: {
    section: "overview",
    profiles: ["advisor", "coordinator"],
    title: "Painel de alertas",
    description: "Consulte as pendências do encerramento do semestre no seu escopo.",
  },
};

const storageKey = "caostech.plans.v1";
const semester = document.getElementById("semester");
const terms = Array.from(semester.options, ({ value }) => value);
const studentSample = document.getElementById("student-sample");
const prerequisiteSample = document.getElementById("prerequisite-sample");
const closingHistory = document.getElementById("closing-history");
const feedback = document.getElementById("feedback");
const catalogList = document.getElementById("catalog-list");
const planList = document.getElementById("plan-list");
const overviewContent = document.getElementById("overview-content");
const recommendationContent = document.getElementById("recommendation-content");
const planStates = Object.fromEntries(Array.from(studentSample.options, ({ value }) => [
  value, { saved: loadPlans(value), drafts: {} },
]));
let profile = "student";

function planKey(studentId) {
  return studentId === "E01" ? storageKey : `${storageKey}.${studentId}`;
}

function examplePlan(studentId, term) {
  if (studentId !== "E01") return [];
  return term === "2027.1" ? ["MAT101"] : ["INF230"];
}

function loadPlans(studentId) {
  const plans = Object.fromEntries(terms.map((term) => [term, examplePlan(studentId, term)]));

  try {
    const stored = JSON.parse(localStorage.getItem(planKey(studentId)));
    for (const term of terms) {
      if (Array.isArray(stored?.[term])) {
        plans[term] = [...new Set(stored[term].filter((id) => catalogIds.includes(id)))];
      }
    }
  } catch {
    // When storage is unavailable, open the demonstration with the sample plan.
  }

  return plans;
}

function getDraft() {
  const { saved, drafts } = planStates[studentSample.value];
  const term = semester.value;
  drafts[term] ??= [...saved[term]];
  return drafts[term];
}

function completedForPlan() {
  const { completed } = students[studentSample.value];
  if (studentSample.value === "E01" && prerequisiteSample.value === "completed") {
    return [...completed, "INF101"];
  }
  return completed;
}

function satisfiedForPlan() {
  return [...completedForPlan(), ...(students[studentSample.value].equivalents ?? [])];
}

function courseLabel(id) {
  return `${id} · ${courses[id].name}`;
}

function hasOffer(course, term) {
  return course.terms.includes(term);
}

function hasPendingPrerequisite(course) {
  return course.prerequisite && !satisfiedForPlan().includes(course.prerequisite);
}

function renderCatalog() {
  const draft = getDraft();
  catalogList.innerHTML = catalogIds.map((id) => {
    const course = courses[id];
    const selected = draft.includes(id);
    const offer = hasOffer(course, semester.value)
      ? '<span class="tag tag-green">Ofertada</span>'
      : '<span class="tag tag-gray">Fora da oferta</span>';
    const prerequisite = hasPendingPrerequisite(course)
      ? '<span class="tag tag-warning">Pré-requisito pendente</span>'
      : "";
    const requirement = course.prerequisite
      ? `<div>Requer ${course.prerequisite} · ${courses[course.prerequisite].name}</div>`
      : "";

    return `
      <li class="course">
        <div>
          <span class="course-code">${id} · ${course.hours} h</span>
          <h3>${course.name}</h3>
          <div class="course-meta">${offer}${prerequisite}${requirement}</div>
        </div>
        <button class="course-toggle" type="button" data-course="${id}"
          aria-label="${course.name} no plano" aria-pressed="${selected}">${selected ? "✓" : "+"}</button>
      </li>`;
  }).join("");
}

function renderPlan() {
  const term = semester.value;
  const draft = getDraft();
  const saved = planStates[studentSample.value].saved[term];
  const changed = JSON.stringify(draft) !== JSON.stringify(saved);
  const status = document.getElementById("plan-status");

  document.getElementById("plan-term").textContent = `Semestre ${term}`;
  status.textContent = changed ? "Alterações pendentes" : "Salvo";
  status.className = changed ? "tag tag-warning" : "tag tag-neutral";
  document.getElementById("empty-plan").hidden = draft.length > 0;
  document.getElementById("plan-hours").textContent = `${draft.reduce((sum, id) => sum + courses[id].hours, 0)} h`;

  planList.innerHTML = draft.map((id) => `
    <li class="planned-course">
      <div><strong>${courses[id].name}</strong><small>${id} · ${courses[id].hours} h</small></div>
      <button class="plan-remove" type="button" data-course="${id}" aria-label="Remover ${courses[id].name}">×</button>
    </li>`).join("");
}

function showFeedback(kind, message, issues = []) {
  feedback.dataset.kind = kind;
  feedback.textContent = message;
  if (issues.length === 0) return;

  const list = document.createElement("ul");
  for (const issue of issues) {
    const item = document.createElement("li");
    item.textContent = issue;
    list.append(item);
  }
  feedback.append(list);
}

function toggleCourse(event) {
  const button = event.target.closest("button[data-course]");
  if (!button) return;

  const id = button.dataset.course;
  const draft = getDraft();
  const index = draft.indexOf(id);
  if (index === -1) {
    draft.push(id);
  } else {
    draft.splice(index, 1);
  }
  showFeedback("", "");
  renderCatalog();
  renderPlan();
  if (event.currentTarget === planList) {
    const nextRemove = planList.querySelectorAll("button")[index] ?? document.getElementById("save-plan");
    nextRemove.focus({ preventScroll: true });
  } else {
    catalogList.querySelector(`[data-course="${id}"]`).focus({ preventScroll: true });
  }
}

function savePlan() {
  const term = semester.value;
  const draft = getDraft();
  const issues = [];

  for (const id of draft) {
    const course = courses[id];
    if (!hasOffer(course, term)) {
      issues.push(`${course.name} está fora da oferta do semestre ${term}.`);
    }
    if (hasPendingPrerequisite(course)) {
      issues.push(`${course.name} exige a conclusão de ${course.prerequisite} (${courses[course.prerequisite].name}).`);
    }
  }
  if (issues.length > 0) {
    showFeedback("error", "Não foi possível salvar. A versão salva foi preservada.", issues);
    return;
  }

  if (!storePlan(draft)) return;
  renderPlan();
  showFeedback("success", "Plano salvo com sucesso neste navegador.");
}

function storePlan(plan) {
  const studentId = studentSample.value;
  const { saved } = planStates[studentId];
  const term = semester.value;
  const nextPlans = { ...saved, [term]: [...plan] };
  try {
    localStorage.setItem(planKey(studentId), JSON.stringify(nextPlans));
  } catch {
    showFeedback("error", "O armazenamento do navegador está indisponível. Tente abrir o protótipo por um servidor local.");
    return false;
  }
  saved[term] = nextPlans[term];
  return true;
}

function reopenPlan() {
  const term = semester.value;
  const { saved, drafts } = planStates[studentSample.value];
  drafts[term] = [...saved[term]];
  renderCatalog();
  renderPlan();
  showFeedback("info", "Versão salva reaberta.");
}

function renderStudentPlan() {
  const completed = completedForPlan().map((id) => `<li>${courseLabel(id)}</li>`);
  const equivalents = (students[studentSample.value].equivalents ?? []).map((id) =>
    `<li>${courseLabel(id)} (equivalência reconhecida)</li>`);
  document.getElementById("history-list").innerHTML = completed.concat(equivalents).join("");
  renderCatalog();
  renderPlan();
}

function renderResources() {
  document.getElementById("resource-catalog").innerHTML = catalogIds.map((id) => {
    const course = courses[id];
    const requirement = course.prerequisite ? ` · Requer ${courseLabel(course.prerequisite)}` : "";
    return `<li>${courseLabel(id)} · ${course.hours} h${requirement}</li>`;
  }).join("");

  document.getElementById("resource-curriculum").innerHTML = ["Comum", "Dados", "Software"].map((block) => `
    <h3>${block === "Comum" ? "Bloco comum" : `Bloco especializado em ${block}`}</h3>
    <ul class="resource-list">
      ${catalogIds.filter((id) => courses[id].block === block).map((id) => `<li>${courseLabel(id)}</li>`).join("")}
    </ul>`).join("");

  document.getElementById("resource-offer").innerHTML = terms.map((term) => `
    <div class="metric">
      <h3>${term}</h3>
      <ul class="resource-list">
        ${catalogIds.map((id) => `<li>${courseLabel(id)} · ${hasOffer(courses[id], term) ? "Ofertada" : "Fora da oferta"}</li>`).join("")}
      </ul>
    </div>`).join("");
}

function generateRecommendation() {
  const { areas: specializations = [], equivalents = [] } = students[studentSample.value];
  const satisfied = new Set(satisfiedForPlan());
  const required = catalogIds.filter((id) => courses[id].block === "Comum" || specializations.includes(courses[id].block));
  const recommendations = terms.map((term) => {
    const suggestions = required.filter((id) => {
      const course = courses[id];
      return !satisfied.has(id) && hasOffer(course, term) &&
        (!course.prerequisite || satisfied.has(course.prerequisite));
    });
    for (const id of suggestions) satisfied.add(id);
    const list = suggestions.map((id) => `<li>${courseLabel(id)} · ${courses[id].block}</li>`).join("");
    return `<div class="metric"><h3>${term}</h3><ul class="resource-list">${list || "<li>Sem disciplinas recomendadas</li>"}</ul></div>`;
  });
  const pending = required.filter((id) => !satisfied.has(id));

  recommendationContent.innerHTML = `
    ${specializations.length ? `<p class="case-note">Áreas consideradas • ${specializations.join(" e ")}</p>` : ""}
    ${equivalents.map((id) => `<p class="case-note">${courseLabel(id)} · Requisito cumprido por equivalência reconhecida</p>`).join("")}
    <div class="offer-grid">${recommendations.join("")}</div>
    ${pending.length ? `<p class="case-note">Sem encaixe nesses semestres • ${pending.map(courseLabel).join(", ")}</p>` : ""}`;
}

function renderOverview(area) {
  const alerts = area === "alertas";
  const scope = {
    student: ([id]) => id === studentSample.value,
    advisor: ([, student]) => student.advisor === "O01",
    coordinator: ([, student]) => student.course === courseName,
  };
  const results = Object.entries(students).filter(scope[profile]).map(([id, student]) => {
    const history = [...student.closingHistory, ...(student.equivalents ?? [])];
    if (id === "E01" && closingHistory.value === "regular") history.push("INF201");
    return { id, student, missing: student.referencePlan.filter((courseId) => !history.includes(courseId)) };
  });
  const deviations = results.filter(({ missing }) => missing.length > 0);
  const rows = alerts ? deviations : results;
  const metrics = profile === "coordinator" ? `
    <div class="metrics">
      <div class="metric"><strong>${results.length}</strong><span>Estudantes do curso</span></div>
      <div class="metric"><strong>${results.length - deviations.length}</strong><span>Em dia</span></div>
      <div class="metric"><strong>${deviations.length}</strong><span>Com desvio</span></div>
    </div>` : "";

  const title = profile === "advisor" ? "Meus orientandos" : profile === "coordinator" ? "Situação do curso" : "Meu progresso";
  document.getElementById("overview-title").textContent = title;
  document.getElementById("overview-description").textContent = "Plano de referência no encerramento de 2027.1.";
  document.getElementById("closing-control").hidden = !results.some(({ id }) => id === "E01");
  overviewContent.innerHTML = `
    ${metrics}
    ${rows.length ? `<ul class="student-list">${rows.map(({ id, student, missing }) => `
      <li class="student-row">
        <div>
          <strong>${student.name} · ${id}</strong>
          <p>${student.course} · 2027.1</p>
          <p>Previsto • ${student.referencePlan.map(courseLabel).join(", ")}</p>
          <p>${missing.length ? `Pendente • ${missing.map(courseLabel).join(", ")}` : "Disciplinas previstas cumpridas."}</p>
        </div>
        <span class="tag ${missing.length ? "tag-warning" : "tag-green"}">${missing.length ? "Desvio no plano" : "Em dia"}</span>
      </li>`).join("")}</ul>` : '<p class="case-note">Nenhum alerta no seu escopo.</p>'}`;
}

function defaultArea() {
  return profile === "student" ? "plano" : "alertas";
}

function renderCurrentArea() {
  const route = location.hash.slice(1) || defaultArea();
  const area = Object.hasOwn(areas, route) ? areas[route] : null;
  const allowed = area?.profiles.includes(profile);
  const isStudent = profile === "student";
  const student = students[studentSample.value];
  const identity = isStudent ? `${student.name} · ${studentSample.value}` : staff[profile].name;

  document.getElementById("identity").textContent = identity;
  document.getElementById("avatar").textContent = isStudent ? student.initials : staff[profile].initials;
  document.getElementById("hero-title").textContent = area?.title ?? "Área do protótipo";
  document.getElementById("hero-description").textContent = allowed ? area.description : "Volte à área disponível para o perfil selecionado.";
  document.getElementById("student-controls").hidden = !isStudent || !allowed;
  document.getElementById("prerequisite-control").hidden = route !== "plano" || studentSample.value !== "E01";

  for (const section of new Set(Object.values(areas).map(({ section }) => section))) {
    document.getElementById(section).hidden = !allowed || area.section !== section;
  }
  for (const link of document.querySelectorAll('#area-nav a[href^="#"]')) {
    const destination = link.getAttribute("href").slice(1);
    link.hidden = !areas[destination].profiles.includes(profile);
    link.removeAttribute("aria-current");
    if (allowed && destination === route) link.setAttribute("aria-current", "page");
  }

  document.getElementById("access-notice").hidden = allowed;
  document.getElementById("access-title").textContent = area ? "Acesso negado" : "Área indisponível";
  document.getElementById("access-description").textContent = area
    ? "Esta área é reservada a outros perfis. Seu perfil atual foi mantido."
    : "Escolha uma das áreas disponíveis no menu.";
  document.getElementById("access-return").href = `#${defaultArea()}`;

  overviewContent.replaceChildren();
  if (!allowed) return;
  if (route === "plano") renderStudentPlan();
  if (area.section === "overview") renderOverview(route);
}

const profileButtons = document.querySelectorAll("button[data-profile]");
for (const button of profileButtons) {
  button.addEventListener("click", () => {
    profile = button.dataset.profile;
    for (const peer of profileButtons) peer.removeAttribute("aria-current");
    button.setAttribute("aria-current", "true");
    history.replaceState(null, "", `#${defaultArea()}`);
    renderCurrentArea();
  });
}

studentSample.addEventListener("change", () => {
  showFeedback("", "");
  recommendationContent.replaceChildren();
  renderCurrentArea();
});
prerequisiteSample.addEventListener("change", () => {
  showFeedback("", "");
  recommendationContent.replaceChildren();
  renderStudentPlan();
});
semester.addEventListener("change", () => {
  showFeedback("", "");
  renderStudentPlan();
});
closingHistory.addEventListener("change", renderCurrentArea);
window.addEventListener("hashchange", renderCurrentArea);
catalogList.addEventListener("click", toggleCourse);
planList.addEventListener("click", toggleCourse);
document.getElementById("save-plan").addEventListener("click", savePlan);
document.getElementById("reopen-plan").addEventListener("click", reopenPlan);
document.getElementById("reset-plan").addEventListener("click", () => {
  if (!storePlan(examplePlan(studentSample.value, semester.value))) return;
  reopenPlan();
  showFeedback("info", "Plano de exemplo restaurado para este semestre.");
});
document.getElementById("generate-recommendation").addEventListener("click", generateRecommendation);
renderResources();
renderCurrentArea();
