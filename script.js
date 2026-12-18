"use strict";

/* ========== Helpers ========== */
function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") el.className = v;
    else if (k === "text") el.textContent = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, "");
    else if (v !== false && v != null) el.setAttribute(k, v);
  }
  for (const c of children.flat()) {
    if (c != null) el.append(c.nodeType ? c : document.createTextNode(c));
  }
  return el;
}
const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ========== Validators ========== */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const vEmail = (v) =>
  !v
    ? "შეიყვანე ელფოსტა."
    : !EMAIL_RE.test(v)
      ? "ელფოსტა უნდა იყოს სახელი@დომენი ფორმატში, მაგ. nino@example.com"
      : "";
const vMin = (n, what) => (v) =>
  !v
    ? `შეავსე ველი: ${what}.`
    : v.trim().length < n
      ? `მინიმუმ ${n} სიმბოლო სჭირდება.`
      : "";
const PASSWORD_RULES = [
  { label: "მინიმუმ 8 სიმბოლო", test: (v) => v.length >= 8 },
  { label: "მინიმუმ ერთი ციფრი", test: (v) => /\d/.test(v) },
  { label: "მინიმუმ ერთი დიდი ასო (A–Z)", test: (v) => /[A-Z]/.test(v) },
];
const vPassword = (v) => {
  const failed = PASSWORD_RULES.filter((r) => !r.test(v || ""));
  return failed.length ? "პაროლი ჯერ არ აკმაყოფილებს ყველა წესს." : "";
};

/* ========== Scenarios (data-driven) ========== */
const SCENARIOS = {
  account: {
    title: "ანგარიშის შექმნა",
    nextFinal: "ანგარიშის შექმნა",
    doneText: "ანგარიში შეიქმნა. შეგიძლია შეხვიდე სისტემაში.",
    steps: [
      {
        id: "email",
        title: "ელფოსტა",
        secs: 15,
        doText: "შეიყვანე შენი ელფოსტა.",
        howText: "ჩაწერე სახელი@დომენი ფორმატში, მაგალითად nino@example.com.",
        principle: {
          name: "უკუკავშირი",
          text: "ველის სისწორე ჩანს აკრეფისთანავე, ამიტომ შეცდომა მაშინვე ასწორებ და არა ბოლოს (შნეიდერმანი, წესი №3).",
        },
        fields: [
          {
            name: "email",
            label: "ელფოსტა",
            type: "email",
            placeholder: "nino@example.com",
            sample: "nino@example.com",
            validate: vEmail,
          },
        ],
      },
      {
        id: "password",
        title: "პაროლი",
        secs: 25,
        doText: "მოიფიქრე პაროლი და გაიმეორე.",
        howText: "ქვემოთ ჩანს წესები. თითო შესრულებულ წესს ✓ ენიშნება.",
        principle: {
          name: "შეცდომის პრევენცია",
          text: "წესები წინასწარ ჩანს, ამიტომ მომხმარებელი უარყოფილ პაროლს არ აგზავნის (ნილსენი, ევრისტიკა №5).",
        },
        fields: [
          {
            name: "password",
            label: "პაროლი",
            type: "password",
            sample: "Guide2026",
            rules: PASSWORD_RULES,
            meter: true,
            validate: vPassword,
          },
          {
            name: "confirm",
            label: "გაიმეორე პაროლი",
            type: "password",
            sample: "Guide2026",
            validate: (v, d) =>
              !v
                ? "გაიმეორე პაროლი."
                : v !== d.password
                  ? "პაროლები არ ემთხვევა."
                  : "",
          },
        ],
      },
      {
        id: "profile",
        title: "პროფილი",
        secs: 20,
        doText: "მიუთითე სახელი და აირჩიე სტატუსი.",
        howText: "სახელი მინიმუმ 2 სიმბოლოა. სტატუსი ჩამონათვალიდან აირჩიე.",
        principle: {
          name: "ამოცნობა გახსენების ნაცვლად",
          text: "ვარიანტები ჩამონათვალშია, ამიტომ არაფრის დამახსოვრება არ გჭირდება, მხოლოდ ამოარჩევ (ნილსენი, №6).",
        },
        fields: [
          {
            name: "name",
            label: "სახელი",
            type: "text",
            placeholder: "მაგ. ნინო",
            sample: "ნინო",
            validate: vMin(2, "სახელი"),
          },
          {
            name: "role",
            label: "სტატუსი",
            type: "select",
            sample: "სტუდენტი",
            options: ["სტუდენტი", "მასწავლებელი", "სხვა"],
            validate: (v) => (v ? "" : "აირჩიე ერთ-ერთი ვარიანტი."),
          },
        ],
      },
      {
        id: "review",
        title: "შემოწმება",
        secs: 10,
        kind: "review",
        doText: "შეამოწმე მონაცემები და დაადასტურე.",
        howText:
          "თუ რამე არასწორია, დააჭირე „შეცვლა“ და უშუალოდ იმ ნაბიჯზე გადახვალ.",
        principle: {
          name: "მომხმარებლის კონტროლი",
          text: "ყველა ნაბიჯი შეიძლება გადაიხედო და შეცვალო. მომხმარებელი მართავს პროცესს (შნეიდერმანი, წესი №7).",
        },
        fields: [
          {
            name: "consent",
            label: "ვადასტურებ, რომ მონაცემები სწორია",
            type: "checkbox",
            sample: true,
            validate: (v) => (v ? "" : "დაადასტურე, რომ მონაცემები სწორია."),
          },
        ],
      },
      {
        id: "done",
        title: "დასრულება",
        secs: 0,
        kind: "done",
        doText: "ყველაფერი მზადაა.",
        howText: "შეგიძლია ამოცანა თავიდან სცადო ან სხვა ამოცანა აირჩიო.",
        principle: {
          name: "დასრულებული დიალოგი",
          text: "პროცესს აქვს ცხადი დასაწყისი, შუა და დასასრული. ბოლოს მკაფიო დადასტურება ჩანს (შნეიდერმანი, წესი №4).",
        },
        fields: [],
      },
    ],
  },

  mail: {
    title: "ფაილის გაგზავნა ელფოსტით",
    nextFinal: "გაგზავნა",
    doneText: "წერილი გაიგზავნა.",
    undoSeconds: 5,
    steps: [
      {
        id: "to",
        title: "მიმღები",
        secs: 10,
        doText: "მიუთითე, ვისთვის უნდა გაიგზავნოს.",
        howText: "ჩაწერე მიმღების ელფოსტა, მაგალითად teacher@example.com.",
        principle: {
          name: "ერთი ნაბიჯი, ერთი საკითხი",
          text: "ეკრანზე მხოლოდ ერთი გადაწყვეტილებაა, ამიტომ არჩევანის დრო მცირეა (ჰიკის კანონი).",
        },
        fields: [
          {
            name: "to",
            label: "მიმღები",
            type: "email",
            placeholder: "teacher@example.com",
            sample: "teacher@example.com",
            validate: vEmail,
          },
        ],
      },
      {
        id: "text",
        title: "თემა და ტექსტი",
        secs: 30,
        doText: "დაწერე თემა და მოკლე ტექსტი.",
        howText: "თემა მინიმუმ 3 სიმბოლოა, ტექსტი მინიმუმ 10.",
        principle: {
          name: "ხილული მდგომარეობა",
          text: "სისტემა გიჩვენებს, რომელი ველია სწორი და რომელი ჯერ არა (ნილსენი, ევრისტიკა №1).",
        },
        fields: [
          {
            name: "subject",
            label: "თემა",
            type: "text",
            placeholder: "საკურსო პროექტი",
            sample: "საკურსო პროექტი",
            validate: vMin(3, "თემა"),
          },
          {
            name: "body",
            label: "ტექსტი",
            type: "textarea",
            placeholder: "გამარჯობა, მიმაქვს პროექტი...",
            sample: "გამარჯობა, თან გიგზავნით საკურსო პროექტს.",
            validate: vMin(10, "ტექსტი"),
          },
        ],
      },
      {
        id: "file",
        title: "ფაილი",
        secs: 15,
        optional: true,
        doText: "მიამაგრე ფაილი, თუ გჭირდება.",
        howText:
          "ეს ნაბიჯი სავალდებულო არ არის. შეგიძლია დააჭირო „გამოტოვება“.",
        principle: {
          name: "მოქნილობა",
          text: "არასავალდებულო ნაბიჯი გამოტოვებადია. სისტემა მომხმარებელს ზედმეტ მოქმედებას არ აიძულებს (ნილსენი, №7).",
        },
        fields: [
          {
            name: "file",
            label: "ფაილი",
            type: "file",
            optional: true,
            hint: "ფაილი არსად იგზავნება, მხოლოდ სახელი ჩანს დემოში.",
            validate: () => "",
          },
        ],
      },
      {
        id: "review",
        title: "შემოწმება",
        secs: 10,
        kind: "review",
        undo: true,
        doText: "შეამოწმე წერილი და გააგზავნე.",
        howText: "გაგზავნის შემდეგ 5 წამი გექნება, რომ გააუქმო.",
        principle: {
          name: "გაუქმება",
          text: "მოქმედების გაუქმება ამცირებს შიშს, რომ შეცდომა შეუქცევადია (შნეიდერმანი, წესი №6).",
        },
        fields: [],
      },
      {
        id: "done",
        title: "დასრულება",
        secs: 0,
        kind: "done",
        doText: "წერილი გაგზავნილია.",
        howText: "გაუქმების დრო შეიძლება ჯერ კიდევ მიდიოდეს.",
        principle: {
          name: "უკუკავშირი",
          text: "სისტემა ცხადად აჩვენებს, რომ მოქმედება შესრულდა (შნეიდერმანი, წესი №3).",
        },
        fields: [],
      },
    ],
  },
};

/* ========== State ========== */
const state = {
  key: "account",
  index: 0,
  data: {},
  touched: {},
  typing: false,
  undoTimer: null,
};
const scenario = () => SCENARIOS[state.key];
const step = () => scenario().steps[state.index];

/* ========== Validation ========== */
function fieldValue(f) {
  const v = state.data[f.name];
  return f.type === "checkbox" ? !!v : v || "";
}
function fieldError(f) {
  const v = fieldValue(f);
  if (f.optional && !v) return "";
  return f.validate ? f.validate(v, state.data) : "";
}

/* ========== Rendering ========== */
function renderTabs() {
  const box = $("scenarioTabs");
  box.replaceChildren(
    ...Object.entries(SCENARIOS).map(([key, s]) =>
      h("button", {
        class: "tab",
        type: "button",
        text: s.title,
        "aria-pressed": String(key === state.key),
        onclick: () => switchScenario(key),
      }),
    ),
  );
}

function renderStepper() {
  const steps = scenario().steps;
  $("stepper").replaceChildren(
    ...steps.map((s, i) => {
      const cls = i < state.index ? "done" : i === state.index ? "current" : "";
      const dot = h("span", {
        class: "dot",
        text: i < state.index ? "✓" : String(i + 1),
      });
      const inner =
        i < state.index && state.index < steps.length - 1
          ? h(
              "button",
              {
                type: "button",
                onclick: () => goTo(i),
                "aria-label": `დაბრუნება: ${s.title}`,
              },
              dot,
              s.title,
            )
          : h(
              "span",
              { style: "display:flex;align-items:center;gap:8px" },
              dot,
              s.title,
            );
      return h(
        "li",
        { class: cls, "aria-current": i === state.index ? "step" : false },
        inner,
      );
    }),
  );
}

function renderProgress() {
  const steps = scenario().steps;
  const last = steps.length - 1;
  $("progressBar").style.width = Math.round((state.index / last) * 100) + "%";
  if (step().kind === "done") {
    $("progressText").textContent = "დასრულებულია ✓";
    return;
  }
  const remaining = steps
    .slice(state.index)
    .reduce((sum, s) => sum + s.secs, 0);
  $("progressText").textContent =
    `ნაბიჯი ${state.index + 1} / ${last} · დარჩა დაახლოებით ${remaining} წმ`;
}

function renderAssistant() {
  const s = step();
  $("doText").textContent = s.doText;
  $("howText").textContent = s.howText;
  $("principleName").textContent = s.principle.name;
  $("principleText").textContent = s.principle.text;
  const canShow =
    s.kind !== "done" && s.fields.some((f) => f.sample !== undefined);
  $("showBtn").hidden = !canShow;
}

function buildField(f) {
  const id = "f-" + f.name;
  const msg = h("p", { class: "msg", id: id + "-msg" });
  let control;
  const common = { id, name: f.name, "aria-describedby": id + "-msg" };
  const value = state.data[f.name] ?? "";

  if (f.type === "textarea") {
    control = h("textarea", { ...common, placeholder: f.placeholder || "" });
    control.value = value;
    control.addEventListener("input", () => onInput(f, control.value));
  } else if (f.type === "select") {
    control = h(
      "select",
      common,
      h("option", { value: "", text: "— აირჩიე —" }),
      ...f.options.map((o) => h("option", { value: o, text: o })),
    );
    control.value = value;
    control.addEventListener("change", () => onInput(f, control.value));
  } else if (f.type === "checkbox") {
    control = h("input", { ...common, type: "checkbox" });
    control.checked = !!state.data[f.name];
    control.addEventListener("change", () => onInput(f, control.checked));
    return h(
      "div",
      { class: "field", "data-name": f.name },
      h(
        "div",
        { class: "check" },
        control,
        h("label", { for: id, text: f.label }),
      ),
      msg,
    );
  } else if (f.type === "file") {
    control = h("input", { ...common, type: "file" });
    const nameEl = h("p", {
      class: "file-name",
      text: state.data.file
        ? "არჩეულია: " + state.data.file
        : "ფაილი არ არის არჩეული",
    });
    control.addEventListener("change", () => {
      const name = control.files[0] ? control.files[0].name : "";
      nameEl.textContent = name ? "არჩეულია: " + name : "ფაილი არ არის არჩეული";
      onInput(f, name);
    });
    return h(
      "div",
      { class: "field", "data-name": f.name },
      h("label", { for: id, text: f.label }),
      h("div", { class: "file-pick" }, control, nameEl),
      f.hint ? h("p", { class: "hint", text: f.hint }) : null,
      msg,
    );
  } else {
    control = h("input", {
      ...common,
      type: f.type,
      placeholder: f.placeholder || "",
      autocomplete: "off",
    });
    control.value = value;
    control.addEventListener("input", () => onInput(f, control.value));
  }

  let row = control;
  if (f.type === "password") {
    const toggle = h("button", {
      type: "button",
      class: "btn ghost",
      text: "ჩვენება",
      "aria-pressed": "false",
    });
    toggle.addEventListener("click", () => {
      const show = control.type === "password";
      control.type = show ? "text" : "password";
      toggle.textContent = show ? "დამალვა" : "ჩვენება";
      toggle.setAttribute("aria-pressed", String(show));
    });
    row = h("div", { class: "input-row" }, control, toggle);
  }

  const extras = [];
  if (f.meter) {
    extras.push(h("div", { class: "meter" }, h("span", { id: id + "-meter" })));
    extras.push(h("p", { class: "meter-text", id: id + "-meter-text" }));
  }
  if (f.rules) {
    extras.push(
      h(
        "ul",
        { class: "rules", id: id + "-rules" },
        ...f.rules.map((r, i) => h("li", { "data-i": i, text: r.label })),
      ),
    );
  }
  return h(
    "div",
    { class: "field", "data-name": f.name },
    h("label", { for: id, text: f.label }),
    row,
    f.hint ? h("p", { class: "hint", text: f.hint }) : null,
    ...extras,
    msg,
  );
}

function buildReview() {
  const items = [];
  scenario().steps.forEach((s, i) => {
    if (i >= state.index) return;
    s.fields.forEach((f) => {
      if (f.type === "checkbox") return;
      let v = state.data[f.name];
      if (f.type === "password")
        v = v ? "•".repeat(Math.min(v.length, 12)) : "";
      if (!v) v = f.type === "file" ? "ფაილი არ არის" : "—";
      items.push(
        h(
          "li",
          {},
          h(
            "span",
            {},
            h("span", { class: "k", text: f.label }),
            h("br"),
            h("span", { class: "v", text: v }),
          ),
          h("button", {
            type: "button",
            text: "შეცვლა",
            "aria-label": `შეცვლა: ${f.label}`,
            onclick: () => goTo(i),
          }),
        ),
      );
    });
  });
  return h("ul", { class: "summary" }, ...items);
}

function renderStep() {
  const s = step();
  const isDone = s.kind === "done";
  $("stepTitle").textContent = s.title;
  const box = $("fields");
  box.replaceChildren();
  $("formError").hidden = true;

  if (isDone) {
    box.append(
      h(
        "div",
        { class: "done-box" },
        h("p", { class: "big", text: "✓", "aria-hidden": "true" }),
        h("h3", { text: scenario().doneText }),
        h("p", { id: "doneNote", text: "" }),
        h(
          "div",
          { class: "actions", style: "justify-content:center;margin-top:16px" },
          h("button", {
            type: "button",
            class: "btn primary",
            text: "თავიდან დაწყება",
            style: "margin-left:0",
            onclick: restart,
          }),
        ),
      ),
    );
  } else {
    if (s.kind === "review") box.append(buildReview());
    s.fields.forEach((f) => box.append(buildField(f)));
    s.fields.forEach((f) => updateField(f, false));
    updateTarget();
  }

  $("backBtn").hidden = state.index === 0 || isDone;
  $("skipBtn").hidden = !s.optional;
  $("nextBtn").hidden = isDone;
  $("nextBtn").textContent =
    state.index === scenario().steps.length - 2
      ? scenario().nextFinal
      : "შემდეგი →";

  renderStepper();
  renderProgress();
  renderAssistant();
}

/* ========== Field feedback ========== */
function updateField(f, showErrors = true) {
  const wrap = document.querySelector(`.field[data-name="${f.name}"]`);
  if (!wrap) return;
  const v = fieldValue(f);
  const err = fieldError(f);
  const touched = state.touched[f.name] || showErrors;
  const msg = wrap.querySelector(".msg");
  wrap.classList.remove("valid", "invalid");
  msg.textContent = "";
  if (touched && v !== "" && v !== false) {
    if (err) {
      wrap.classList.add("invalid");
      msg.textContent = err;
    } else {
      wrap.classList.add("valid");
      msg.textContent = "✓ სწორია";
    }
  } else if (touched && !err && f.optional) {
    msg.textContent = "";
  } else if (touched && err && showErrors) {
    wrap.classList.add("invalid");
    msg.textContent = err;
  }
  // password rules + meter
  if (f.rules) {
    if (wrap.classList.contains("invalid")) msg.textContent = "";
    const passed = f.rules.map((r) => r.test(String(v)));
    wrap
      .querySelectorAll(".rules li")
      .forEach((li, i) => li.classList.toggle("ok", passed[i]));
    if (f.meter) {
      const n = passed.filter(Boolean).length;
      const bar = wrap.querySelector(".meter span");
      bar.style.width = Math.round((n / f.rules.length) * 100) + "%";
      bar.style.background =
        n === f.rules.length
          ? "var(--ok)"
          : n >= 2
            ? "var(--focus)"
            : "var(--bad)";
      wrap.querySelector(".meter-text").textContent = v
        ? ["", "სუსტი პაროლი", "საშუალო პაროლი", "ძლიერი პაროლი"][n]
        : "";
    }
  }
}

function updateTarget() {
  const fields = step().fields;
  let found = false;
  fields.forEach((f) => {
    const wrap = document.querySelector(`.field[data-name="${f.name}"]`);
    if (!wrap) return;
    const needs = !!fieldError(f) && !found;
    wrap.classList.toggle("target", needs);
    if (needs) found = true;
  });
}

function onInput(f, value) {
  state.data[f.name] = value;
  state.touched[f.name] = true;
  step().fields.forEach((g) => {
    if (g.rules || g.name === f.name || g.name === "confirm") updateField(g);
  });
  updateTarget();
  $("formError").hidden = true;
}

/* ========== Navigation ========== */
function goTo(i, focus = true) {
  state.index = i;
  renderStep();
  if (focus) focusFirst();
}
function focusFirst() {
  const target =
    document.querySelector(
      ".field.target input, .field.target textarea, .field.target select",
    ) ||
    document.querySelector("#fields input, #fields textarea, #fields select");
  if (target) target.focus({ preventScroll: true });
  else $("stepTitle").focus({ preventScroll: true });
}

function handleNext(e) {
  e.preventDefault();
  const s = step();
  const bad = s.fields.filter((f) => fieldError(f));
  s.fields.forEach((f) => {
    state.touched[f.name] = true;
    updateField(f, true);
  });
  updateTarget();
  if (bad.length) {
    const box = $("formError");
    box.textContent =
      "ჯერ გასასწორებელია: " + bad.map((f) => f.label).join(", ") + ".";
    box.hidden = false;
    const card = $("stepCard");
    card.classList.remove("shake");
    void card.offsetWidth;
    card.classList.add("shake");
    focusFirst();
    return;
  }
  advance();
}

function advance() {
  const wasReview = step().kind === "review";
  state.index += 1;
  renderStep();
  if (step().kind === "done") {
    if (wasReview && scenario().undoSeconds) startUndo();
    $("stepTitle").focus({ preventScroll: true });
  } else focusFirst();
}

function skip() {
  advance();
}

function restart() {
  clearUndo();
  state.index = 0;
  state.data = {};
  state.touched = {};
  renderStep();
  focusFirst();
}

function switchScenario(key) {
  clearUndo();
  state.key = key;
  state.index = 0;
  state.data = {};
  state.touched = {};
  renderTabs();
  renderStep();
}

/* ========== Undo (mail scenario) ========== */
function clearUndo() {
  if (state.undoTimer) clearInterval(state.undoTimer);
  state.undoTimer = null;
  $("toast").hidden = true;
}
function startUndo() {
  let left = scenario().undoSeconds;
  const toast = $("toast");
  const label = h("span", {
    text: `წერილი გაგზავნილია. გაუქმება შესაძლებელია: ${left} წმ`,
  });
  const btn = h("button", { type: "button", text: "გაუქმება" });
  toast.replaceChildren(label, btn);
  toast.hidden = false;
  btn.addEventListener("click", () => {
    clearUndo();
    goTo(scenario().steps.findIndex((s) => s.kind === "review"));
    say("გაგზავნა გაუქმდა. შეგიძლია შეცვალო და თავიდან გააგზავნო.");
  });
  state.undoTimer = setInterval(() => {
    left -= 1;
    if (left <= 0) {
      clearUndo();
      const note = $("doneNote");
      if (note) note.textContent = "გაგზავნა საბოლოოა, გაუქმების დრო დასრულდა.";
    } else
      label.textContent = `წერილი გაგზავნილია. გაუქმება შესაძლებელია: ${left} წმ`;
  }, 1000);
}

function say(text) {
  const toast = $("toast");
  toast.replaceChildren(h("span", { text }));
  toast.hidden = false;
  setTimeout(() => {
    if (!state.undoTimer) toast.hidden = true;
  }, 3500);
}

/* ========== "Show me" helper ========== */
async function showExample() {
  if (state.typing) return;
  state.typing = true;
  $("showBtn").disabled = true;
  for (const f of step().fields) {
    if (f.sample === undefined) continue;
    const el = document.getElementById("f-" + f.name);
    if (!el) continue;
    el.focus({ preventScroll: true });
    if (f.type === "checkbox") {
      el.checked = true;
      onInput(f, true);
    } else if (f.type === "select") {
      el.value = f.sample;
      onInput(f, f.sample);
    } else {
      let typed = "";
      for (const ch of f.sample) {
        typed += ch;
        el.value = typed;
        onInput(f, typed);
        await sleep(55);
      }
    }
    await sleep(250);
  }
  state.typing = false;
  $("showBtn").disabled = false;
  say("მაგალითი შეივსო. ახლა დააჭირე ღილაკს ქვემოთ.");
}

/* ========== Init ========== */
$("stepForm").addEventListener("submit", handleNext);
$("backBtn").addEventListener("click", () => goTo(state.index - 1));
$("skipBtn").addEventListener("click", skip);
$("showBtn").addEventListener("click", showExample);
renderTabs();
renderStep();
