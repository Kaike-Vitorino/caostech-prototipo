const courses = {
  MAT101: { name: "Matemática Discreta", hours: 60, terms: ["2027.1", "2027.2"] },
  INF101: { name: "Fundamentos de Programação", hours: 60, terms: ["2027.1", "2027.2"] },
  INF201: { name: "Estruturas de Dados", hours: 60, terms: ["2027.1"], prerequisite: "INF101" },
  INF120: { name: "Banco de Dados I", hours: 60, terms: ["2027.1"] },
  INF230: { name: "Redes de Computadores", hours: 60, terms: ["2027.2"] },
  UNI101: { name: "Comunicação Acadêmica" },
  INF100: { name: "Introdução à Computação" },
  INF105: { name: "Lógica Computacional" },
};

const catalogIds = Object.keys(courses).filter((id) => courses[id].terms);
const students = [
  {
    name: "Marina Costa",
    planned: ["UNI101", "INF100", "INF105"],
    completed: ["UNI101", "INF100"],
  },
  {
    name: "João Ribeiro",
    planned: ["UNI101", "INF100", "INF101"],
    completed: ["UNI101", "INF100", "INF101"],
  },
  {
    name: "Bianca Alves",
    planned: ["INF100", "INF105"],
    completed: ["INF100", "INF105"],
  },
];

const profiles = {
  student: {
    name: `${students[0].name} · E01`,
    initials: "MC",
    title: "Meu plano acadêmico",
    description: "Consulte a oferta de disciplinas e organize seu próximo semestre.",
  },
  advisor: {
    name: "Rafael Lima",
    initials: "RL",
    title: "Acompanhamento de orientandos",
    description: "Veja os alertas gerados ao comparar o plano com o histórico acadêmico.",
  },
  coordinator: {
    name: "Coordenação de curso",
    initials: "CC",
    title: "Visão geral do curso",
    description: "Acompanhe a situação acadêmica dos estudantes de Ciência da Computação.",
  },
};

const storageKey = "caostech.plans.v1";
const initialTerm = "2027.1";
const semester = document.getElementById("semester");
const feedback = document.getElementById("feedback");
const catalogList = document.getElementById("catalog-list");
const planList = document.getElementById("plan-list");
const completed = students[0].completed;
const savedPlans = loadPlans();
const drafts = {};

function loadPlans() {
  const plans = { [initialTerm]: ["MAT101"] };

  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    for (const { value } of semester.options) {
      if (Array.isArray(stored?.[value])) {
        plans[value] = [...new Set(stored[value].filter((id) => catalogIds.includes(id)))];
      }
    }
  } catch {
    // When storage is unavailable, open the demonstration with the sample plan.
  }

  return plans;
}

function getDraft() {
  const term = semester.value;
  drafts[term] ??= [...(savedPlans[term] ?? [])];
  return drafts[term];
}

function hasOffer(course, term) {
  return course.terms.includes(term);
}

function hasPendingPrerequisite(course) {
  return course.prerequisite && !completed.includes(course.prerequisite);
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
  const saved = savedPlans[term];
  const changed = JSON.stringify(draft) !== JSON.stringify(saved ?? []);
  const status = document.getElementById("plan-status");

  document.getElementById("plan-term").textContent = `Semestre ${term}`;
  status.textContent = changed ? "Alterações pendentes" : saved ? "Salvo" : "Sem plano salvo";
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
    const message = savedPlans[term]
      ? "Não foi possível salvar. A versão salva foi preservada."
      : "Não foi possível salvar o plano.";
    showFeedback("error", message, issues);
    return;
  }

  const nextPlans = { ...savedPlans, [term]: [...draft] };
  try {
    localStorage.setItem(storageKey, JSON.stringify(nextPlans));
  } catch {
    showFeedback("error", "O armazenamento do navegador está indisponível. Tente abrir o protótipo por um servidor local.");
    return;
  }

  savedPlans[term] = nextPlans[term];
  renderPlan();
  showFeedback("success", "Plano salvo com sucesso neste navegador.");
}

function reopenPlan() {
  const term = semester.value;
  const saved = savedPlans[term];
  drafts[term] = [...(saved ?? [])];
  renderCatalog();
  renderPlan();
  showFeedback("info", saved ? "Versão salva reaberta." : "Este semestre ainda não tem plano salvo.");
}

function renderOverview(profile) {
  const isAdvisor = profile === "advisor";
  const results = students.map((student) => ({
    name: student.name,
    missing: student.planned.filter((id) => !student.completed.includes(id)),
  }));
  const deviations = results.filter((student) => student.missing.length > 0).length;
  const metrics = isAdvisor ? "" : `
    <div class="metrics">
      <div class="metric"><strong>${results.length}</strong><span>Estudantes</span></div>
      <div class="metric"><strong>${results.length - deviations}</strong><span>Em dia</span></div>
      <div class="metric"><strong>${deviations}</strong><span>Com desvio</span></div>
    </div>`;

  document.getElementById("overview-title").textContent = isAdvisor ? "Meus orientandos" : "Situação dos estudantes";
  document.getElementById("overview-description").textContent = "Comparativo entre plano e histórico do semestre 2026.2.";
  document.getElementById("overview-content").innerHTML = `
    ${metrics}
    <ul class="student-list">
      ${results.map(({ name, missing }) => `
        <li class="student-row">
          <div>
            <strong>${name}</strong>
            ${missing.length ? `<p>Falta concluir ${missing.map((id) => courses[id].name).join(", ")}.</p>` : ""}
          </div>
          <span class="tag ${missing.length ? "tag-warning" : "tag-green"}">${missing.length ? "Desvio no plano" : "Em dia"}</span>
        </li>`).join("")}
    </ul>`;
}

const profileButtons = document.querySelectorAll("button[data-profile]");
for (const button of profileButtons) {
  button.addEventListener("click", () => {
    const profile = button.dataset.profile;
    const isStudent = profile === "student";
    const details = profiles[profile];

    for (const peer of profileButtons) peer.removeAttribute("aria-current");
    button.setAttribute("aria-current", "true");
    document.getElementById("hero-title").textContent = details.title;
    document.getElementById("hero-description").textContent = details.description;
    document.getElementById("identity").textContent = details.name;
    document.getElementById("avatar").textContent = details.initials;
    document.getElementById("student-view").hidden = !isStudent;
    document.getElementById("overview").hidden = isStudent;
    if (!isStudent) renderOverview(profile);
  });
}

semester.addEventListener("change", () => {
  showFeedback("", "");
  renderCatalog();
  renderPlan();
});
catalogList.addEventListener("click", toggleCourse);
planList.addEventListener("click", toggleCourse);
document.getElementById("save-plan").addEventListener("click", savePlan);
document.getElementById("reopen-plan").addEventListener("click", reopenPlan);
document.getElementById("history-list").innerHTML = completed.map((id) => `<li>${courses[id].name}</li>`).join("");
renderCatalog();
renderPlan();
