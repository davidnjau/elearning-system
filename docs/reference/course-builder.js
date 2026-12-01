/**
 * CENTOP Academy · Course builder · REFERENCE IMPLEMENTATION (vanilla JS, in-memory)
 * Approved look and behaviour for /teach/courses/$id (Build | Approvals | Preview as learner).
 * Port to React components in apps/web/src/features/studio; keep markup, labels, copy, CSS classes
 * (or equivalent Tailwind/shadcn tokens) and interactions identical. Replace in-memory state with
 * TanStack Query + the studio API (A3); keep validation in sync with validateCurriculum (A2).
 * Usage: const b = mountCourseBuilder(document.getElementById('course-builder'), optionalInitialState);
 * Requires the design-token CSS variables (--background, --foreground, --primary, --primary-foreground,
 * --secondary, --accent, --muted, --border, --card, --ring) and course-builder.css.
 */
function mountCourseBuilder(host, initialState) {
  /* ---------- icons ---------- */
  const I = {
    grip: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    up: '<svg viewBox="0 0 24 24" width="15" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 15 6-6 6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24" width="15" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>',
    copy: '<svg viewBox="0 0 24 24" width="15" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
    trash:
      '<svg viewBox="0 0 24 24" width="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    check:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m5 12 5 5 9-10"/></svg>',
    circle:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/></svg>',
    READING:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2zM22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8z"/></svg>',
    VIDEO: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    QUIZ: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>',
    ASSIGNMENT:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg>',
    LIVE: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8a6 6 0 0 1 0 8.4M7.8 16.2a6 6 0 0 1 0-8.4M19 5a10 10 0 0 1 0 14M5 19A10 10 0 0 1 5 5"/></svg>',
  };
  const TYPES = {
    READING: "Reading",
    VIDEO: "Video",
    QUIZ: "Quiz",
    ASSIGNMENT: "Assignment",
    LIVE: "Live",
  };
  const esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  let seq = 100;
  const uid = (p) => p + ++seq;
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const newQuiz = () => ({
    pass: 70,
    attempts: "",
    timer: "",
    reveal: "AFTER_PASS",
    questions: [
      {
        id: uid("q"),
        text: "",
        options: [
          { id: uid("o"), text: "" },
          { id: uid("o"), text: "" },
        ],
        correct: null,
      },
    ],
  });

  /* ---------- state ---------- */
  const S = initialState
    ? clone(initialState)
    : {
        course: {
          title: "Soil Health Starter",
          category: "Agriculture",
          format: "Self-paced",
          price: "1500",
          cert: "APPROVAL",
          minScore: "",
        },
        modules: [
          {
            id: "m1",
            title: "Start with the soil",
            summary: "What healthy soil looks like and why it matters.",
            drip: "",
            rule: null,
            lessons: [
              {
                id: "l1",
                title: "What healthy soil looks like",
                type: "READING",
                dur: 8,
                required: true,
                preview: true,
                content: "",
                rule: null,
              },
              {
                id: "l2",
                title: "Reading your soil",
                type: "VIDEO",
                dur: 12,
                required: true,
                preview: false,
                content: "",
                rule: null,
              },
              {
                id: "l3",
                title: "Soil basics quiz",
                type: "QUIZ",
                dur: 5,
                required: true,
                preview: false,
                content: "",
                rule: null,
                quiz: {
                  pass: 70,
                  attempts: "3",
                  timer: "",
                  reveal: "AFTER_PASS",
                  questions: [
                    {
                      id: "q1",
                      text: "Which practice best protects soil moisture?",
                      options: [
                        { id: "o1", text: "Leaving soil bare" },
                        { id: "o2", text: "Mulching" },
                        { id: "o3", text: "Burning crop residue" },
                      ],
                      correct: "o2",
                    },
                    {
                      id: "q2",
                      text: "A sign of healthy soil is…",
                      options: [
                        { id: "o4", text: "Visible soil life such as earthworms" },
                        { id: "o5", text: "A hard, cracked surface" },
                      ],
                      correct: "o4",
                    },
                  ],
                },
              },
            ],
          },
          {
            id: "m2",
            title: "Field practice",
            summary: "",
            drip: "",
            rule: { prev: false, quiz: "l3", min: 70, approval: false, note: "" },
            lessons: [
              {
                id: "l4",
                title: "Mulching and cover crops",
                type: "READING",
                dur: 10,
                required: true,
                preview: false,
                content: "",
                rule: null,
              },
              {
                id: "l5",
                title: "Upload your soil test photo",
                type: "ASSIGNMENT",
                dur: 10,
                required: true,
                preview: false,
                content: "",
                rule: {
                  prev: false,
                  quiz: null,
                  min: "",
                  approval: true,
                  note: "Bring your soil test photo to the session.",
                },
              },
            ],
          },
          {
            id: "m3",
            title: "Plan your season",
            summary: "",
            drip: "",
            rule: { prev: true, quiz: null, min: "", approval: false, note: "" },
            lessons: [
              {
                id: "l6",
                title: "",
                type: "READING",
                dur: 9,
                required: true,
                preview: false,
                content: "",
                rule: null,
              },
            ],
          },
        ],
        approvals: [
          {
            id: "a1",
            kind: "unlock",
            name: "Joy Mwangi",
            ini: "JM",
            col: "oklch(90% .06 150)",
            when: "12 min ago",
            what: "Wants to unlock the lesson 'Upload your soil test photo'",
            status: "PENDING",
            note: "",
          },
          {
            id: "a2",
            kind: "unlock",
            name: "Peter Otieno",
            ini: "PO",
            col: "oklch(90% .06 60)",
            when: "1 h ago",
            what: "Wants to unlock the lesson 'Upload your soil test photo'",
            status: "PENDING",
            note: "",
          },
          {
            id: "a3",
            kind: "cert",
            name: "Grace Achieng",
            ini: "GA",
            col: "oklch(90% .06 250)",
            when: "Yesterday",
            what: "Completed Soil Health Starter · quiz best 90% · 1 photo submitted",
            status: "PENDING",
            note: "",
          },
        ],
        drafts: [],
      };
  const U = {
    tab: "build",
    menu: null,
    sheet: null,
    draft: null,
    qopen: { l3: true },
    confirm: null,
    quick: {},
    problems: null,
    saved: null,
    dragId: null,
    focusAfter: null,
    settingsOpen: true,
  };

  /* ---------- helpers ---------- */
  const order = () => {
    const out = [];
    S.modules.forEach((m, mi) => {
      out.push({ kind: "module", item: m, mi });
      m.lessons.forEach((l, li) => out.push({ kind: "lesson", item: l, mi, li, mod: m }));
    });
    return out;
  };
  const findLesson = (id) => {
    for (const m of S.modules) {
      const i = m.lessons.findIndex((l) => l.id === id);
      if (i >= 0) return { m, l: m.lessons[i], i };
    }
    return null;
  };
  const findModule = (id) => S.modules.find((m) => m.id === id);
  const lessonNo = (id) => {
    const f = findLesson(id);
    return f ? `${S.modules.indexOf(f.m) + 1}.${f.i + 1}` : "";
  };
  const idx = (id) => order().findIndex((o) => o.item.id === id);
  const earlierQuizzes = (id) => {
    const pos = idx(id);
    return order().filter(
      (o, i) =>
        o.kind === "lesson" && o.item.type === "QUIZ" && (pos < 0 || i < pos) && o.item.id !== id,
    );
  };
  function ruleParts(r) {
    const p = [];
    if (!r) return p;
    if (r.prev) p.push("prev");
    if (r.quiz !== undefined && r.quiz !== null) p.push("quiz");
    if (r.approval) p.push("approval");
    return p;
  }
  function ruleProblems(item) {
    const r = item.rule,
      out = [];
    if (!r) return out;
    const pos = idx(item.id);
    if (r.prev && pos === 0)
      out.push('"Previous step complete" can\'t be used on the very first item');
    if (ruleParts(r).includes("quiz")) {
      if (!r.quiz) out.push("Choose the quiz learners must pass");
      else {
        const f = findLesson(r.quiz);
        if (!f || f.l.type !== "QUIZ")
          out.push("The chosen quiz was removed or is no longer a quiz");
        else if (idx(r.quiz) > pos)
          out.push(`"${f.l.title || "Untitled quiz"}" now comes after this item`);
      }
      const mn = Number(r.min);
      if (r.min !== "" && !(mn >= 1 && mn <= 100))
        out.push("Minimum score must be between 1 and 100");
    }
    return out;
  }
  function chips(item) {
    const r = item.rule;
    let h = "";
    if (!r) return h;
    if (r.prev) h += `<span class="c2-chip">${I.lock} Previous step complete</span>`;
    if (ruleParts(r).includes("quiz")) {
      const f = r.quiz && findLesson(r.quiz);
      const t = f ? f.l.title || "Untitled quiz" : "no quiz chosen";
      h += `<span class="c2-chip">${I.lock} Pass '${esc(t)}' · ${esc(r.min || (f && f.l.quiz?.pass) || 70)}%</span>`;
    }
    if (r.approval) h += `<span class="c2-chip">${I.lock} Instructor approval</span>`;
    ruleProblems(item).forEach((p) => (h += `<span class="c2-chip warn">⚠ ${esc(p)}</span>`));
    return h;
  }
  function lessonProblems(l) {
    const out = [];
    if (!l.title.trim()) out.push("Lesson title is missing");
    if (!(Number(l.dur) > 0)) out.push("Duration must be at least 1 minute");
    if (l.type === "QUIZ") {
      const q = l.quiz;
      if (!q || !q.questions.length) out.push("Quiz has no questions");
      else
        q.questions.forEach((x, i) => {
          if (!x.text.trim()) out.push(`Question ${i + 1} has no text`);
          if (x.options.some((o) => !o.text.trim()))
            out.push(`Question ${i + 1} has a blank option`);
          if (x.options.length < 2) out.push(`Question ${i + 1} needs at least 2 options`);
          if (!x.options.some((o) => o.id === x.correct))
            out.push(`Question ${i + 1} has no correct answer`);
        });
    }
    return out.concat(ruleProblems(l));
  }
  function allProblems() {
    const out = [];
    if (!S.course.title.trim()) out.push({ id: "course", msg: "Course title is missing" });
    if (Number(S.course.price) < 0 || S.course.price === "")
      out.push({ id: "course", msg: "Price must be 0 (free) or more" });
    const ms = S.course.minScore;
    if (ms !== "" && !(Number(ms) >= 1 && Number(ms) <= 100))
      out.push({ id: "course", msg: "Certificate minimum score must be between 1 and 100" });
    if (
      ms !== "" &&
      S.course.cert !== "NONE" &&
      !order().some((o) => o.kind === "lesson" && o.item.type === "QUIZ")
    )
      out.push({ id: "course", msg: "A minimum quiz score is set but the course has no quiz" });
    if (!S.modules.length) out.push({ id: "course", msg: "Add at least one module" });
    S.modules.forEach((m, mi) => {
      const nm = `Module ${mi + 1}`;
      if (!m.title.trim()) out.push({ id: m.id, msg: `${nm}: title is missing` });
      if (!m.lessons.length) out.push({ id: m.id, msg: `${nm}: has no lessons` });
      ruleProblems(m).forEach((p) => out.push({ id: m.id, msg: `${nm}: ${p}` }));
      m.lessons.forEach((l, li) =>
        lessonProblems(l).forEach((p) =>
          out.push({ id: l.id, msg: `Lesson ${mi + 1}.${li + 1}: ${p}` }),
        ),
      );
    });
    return out;
  }
  const totalMin = () =>
    S.modules.reduce((a, m) => a + m.lessons.reduce((b, l) => b + (Number(l.dur) || 0), 0), 0);
  const modMin = (m) => m.lessons.reduce((b, l) => b + (Number(l.dur) || 0), 0);
  const certLabel = {
    AUTO: "Certificate: automatic",
    APPROVAL: "Certificate: your approval",
    NONE: "No certificate",
  };

  /* ---------- render ---------- */
  const root = document.createElement("div");
  root.id = "cx2-studio";
  host.replaceChildren(root);
  const sheetHost = document.createElement("div");
  sheetHost.id = "cx2-sheet-host";
  document.body.appendChild(sheetHost);

  function render() {
    const pend = S.approvals.filter((a) => a.status === "PENDING").length;
    root.innerHTML = `
  <div style="display:flex;flex-direction:column;gap:6px">
    <span class="c2-eyebrow">Instructor studio · course builder</span>
    <h2>Build a new <em>course.</em></h2>
  </div>
  <div class="c2-tabs" role="tablist" aria-label="Course builder">
    ${[
      ["build", "Build"],
      ["approvals", `Approvals${pend ? `<span class="c2-badge">${pend}</span>` : ""}`],
      ["preview", "Preview as learner"],
    ]
      .map(
        ([k, t]) =>
          `<button class="c2-tab" role="tab" aria-selected="${U.tab === k}" data-act="tab" data-k="${k}">${t}</button>`,
      )
      .join("")}
  </div>
  ${U.tab === "build" ? buildTab() : U.tab === "approvals" ? approvalsTab() : previewTab()}`;
    if (U.focusAfter) {
      const el = root.querySelector(U.focusAfter) || document.querySelector(U.focusAfter);
      U.focusAfter = null;
      el && el.focus();
    }
  }

  function buildTab() {
    const c = S.course,
      pr = allProblems();
    return `
  ${U.saved ? `<div class="c2-success" role="status">✓ Draft saved: <b>${esc(U.saved.title)}</b> · ${esc(U.saved.sum)}</div>` : ""}
  ${U.problems && U.problems.length ? `<div class="c2-alert" role="alert"><b>Fix ${plural(U.problems.length, "problem")} before saving</b><ul>${U.problems.map((p) => `<li><a data-act="goto" data-id="${p.id}">${esc(p.msg)}</a></li>`).join("")}</ul></div>` : ""}
  <section class="c2-card" aria-labelledby="c2-set-h" data-anchor="course">
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:${U.settingsOpen ? "14px" : "0"}">
      <div style="flex:1"><div class="c2-eyebrow" id="c2-set-h">Course settings</div>
      ${U.settingsOpen ? "" : `<div style="font-weight:600;margin-top:3px">${esc(c.title || "Untitled course")} · ${esc(c.category)} · ${esc(c.format)} · ${Number(c.price) ? "KSh " + Number(c.price).toLocaleString() : "Free"} · ${certLabel[c.cert]}</div>`}</div>
      <button class="c2-btn ghost" data-act="toggleSettings" aria-expanded="${U.settingsOpen}">${U.settingsOpen ? "Collapse" : "Edit settings"}</button>
    </div>
    ${
      U.settingsOpen
        ? `
    <div class="c2-grid">
      <div class="c2-field" style="grid-column:1/-1"><label for="c2-ct">Course title</label><input id="c2-ct" class="c2-input" data-bind="course.title" value="${esc(c.title)}" placeholder="e.g. Soil Health Starter"></div>
      <div class="c2-field"><label for="c2-cc">Category</label><select id="c2-cc" class="c2-select" data-bind="course.category">${["Agriculture", "Sustainability", "Business skills"].map((o) => `<option ${o === c.category ? "selected" : ""}>${o}</option>`).join("")}</select></div>
      <div class="c2-field"><label for="c2-cf">Format</label><select id="c2-cf" class="c2-select" data-bind="course.format">${["Self-paced", "Live", "Hybrid"].map((o) => `<option ${o === c.format ? "selected" : ""}>${o}</option>`).join("")}</select></div>
      <div class="c2-field"><label for="c2-cp">Price (KSh)</label><input id="c2-cp" class="c2-input" type="number" min="0" data-bind="course.price" value="${esc(c.price)}"><span class="c2-help">0 = free</span></div>
    </div>
    <fieldset style="border:0;padding:0;margin:16px 0 0;display:flex;flex-direction:column;gap:8px">
      <legend class="c2-lbl" style="margin-bottom:8px">Certificate</legend>
      ${[
        [
          "AUTO",
          "Issue automatically when a learner completes the course",
          "Learners get their certificate the moment they finish.",
        ],
        [
          "APPROVAL",
          "I review and approve each certificate",
          "Finishing sends a request to your Approvals tab. Learners see “Certificate under review”.",
        ],
        ["NONE", "No certificate", "The course is marked complete with no certificate."],
      ]
        .map(
          ([v, t, d]) => `
        <label class="c2-radio"><input type="radio" name="c2-cert" value="${v}" data-bind="course.cert" ${c.cert === v ? "checked" : ""}><span><b>${t}</b><span class="c2-help">${d}</span></span></label>`,
        )
        .join("")}
      ${c.cert !== "NONE" ? `<div class="c2-field" style="max-width:320px;margin-top:4px"><label for="c2-ms">Minimum average quiz score for a certificate (%) <span class="c2-help">optional</span></label><input id="c2-ms" class="c2-input" type="number" min="1" max="100" data-bind="course.minScore" value="${esc(c.minScore)}" placeholder="e.g. 70"></div>` : ""}
    </fieldset>`
        : ""
    }
  </section>
  <div style="display:flex;flex-direction:column;gap:12px" id="c2-mods">
    ${S.modules.map((m, mi) => moduleCard(m, mi)).join("")}
  </div>
  <div><button class="c2-btn" data-act="addModule">+ Add module</button></div>
  ${S.drafts.length ? `<section class="c2-card"><div class="c2-eyebrow" style="margin-bottom:8px">Your drafts</div>${S.drafts.map((d) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-top:1px solid var(--border);font-size:14px"><b>${esc(d.title)}</b><span class="c2-help">${esc(d.sum)}</span></div>`).join("")}</section>` : ""}
  <div class="c2-foot">
    <div class="c2-sum" id="c2-sum">${summary()}${pr.length ? ` · <span class="c2-attn">${pr.length === 1 ? "1 item needs" : pr.length + " items need"} attention</span>` : ""}</div>
    <button class="c2-btn" data-act="addModule">+ Add module</button>
    <button class="c2-btn pri" data-act="save">Save draft course</button>
  </div>`;
  }
  const summary = () => {
    const ls = S.modules.reduce((a, m) => a + m.lessons.length, 0);
    const rc = order().filter((o) => ruleParts(o.item.rule).length).length;
    return `<b>${plural(S.modules.length, "module")} · ${plural(ls, "lesson")} · ${totalMin()} min · ${plural(rc, "unlock rule")}</b> · ${certLabel[S.course.cert]}`;
  };

  function menu(id, kind, first, last) {
    if (U.menu !== id) return "";
    return `<div class="c2-menu" role="menu" aria-label="Actions">
    <button role="menuitem" data-act="edit" data-id="${id}" data-section="rule">${I.lock} Unlock rule…</button>
    <hr>
    <button role="menuitem" data-act="move" data-id="${id}" data-dir="-1" ${first ? "disabled" : ""}>${I.up} Move up</button>
    <button role="menuitem" data-act="move" data-id="${id}" data-dir="1" ${last ? "disabled" : ""}>${I.down} Move down</button>
    <button role="menuitem" data-act="dup" data-id="${id}">${I.copy} Duplicate</button>
    <hr>
    <button role="menuitem" class="red" data-act="askRemove" data-id="${id}">${I.trash} Remove ${kind}</button>
  </div>`;
  }
  function confirmBox(id) {
    if (U.confirm !== id) return "";
    const m = findModule(id),
      f = findLesson(id);
    const label = m
      ? `Remove '${m.title || "Untitled module"}' and its ${plural(m.lessons.length, "lesson")}?`
      : `Remove '${f.l.title || "Untitled lesson"}'?`;
    return `<div class="c2-confirm" role="alertdialog" aria-label="Confirm removal" style="margin:0 14px 10px">${esc(label)} <span style="flex:1"></span><button class="c2-btn danger" data-act="remove" data-id="${id}">Remove</button><button class="c2-btn" data-act="cancelRemove">Cancel</button></div>`;
  }
  function moduleCard(m, mi) {
    const pr = ruleProblems(m).length + (!m.title.trim() ? 1 : 0) + (!m.lessons.length ? 1 : 0);
    const q = U.quick[m.id];
    return `<article class="c2-mod" data-anchor="${m.id}" aria-label="Module ${mi + 1}">
    <div class="c2-modhead">
      <span class="c2-icon c2-grip" aria-hidden="true" style="margin-top:2px">${I.grip}</span>
      <div class="c2-titlebox">
        <span class="c2-eyebrow">Module ${mi + 1} · ${plural(m.lessons.length, "lesson")} · ${modMin(m)} min${m.drip ? ` · opens day ${esc(m.drip)}` : ""}</span>
        <label class="c2-sr" for="c2-mt-${m.id}">Module ${mi + 1} title</label>
        <input id="c2-mt-${m.id}" class="c2-modtitle" data-bind="mod.${m.id}.title" value="${esc(m.title)}" placeholder="Module title">
        ${m.summary ? `<span class="c2-help">${esc(m.summary)}</span>` : ""}
        <div class="c2-chips">${chips(m)}${pr && !ruleProblems(m).length ? `<span class="c2-attn">Needs attention (${pr})</span>` : ""}</div>
      </div>
      <button class="c2-btn ghost" data-act="edit" data-id="${m.id}" aria-label="Edit module ${mi + 1} details">${I.edit.replace("<svg", '<svg width="15"')} Edit</button>
      <div class="c2-menuwrap"><button class="c2-icon" data-act="menu" data-id="${m.id}" aria-haspopup="menu" aria-expanded="${U.menu === m.id}" aria-label="More actions for module ${mi + 1}">${I.more}</button>${menu(m.id, "module", mi === 0, mi === S.modules.length - 1)}</div>
    </div>
    ${confirmBox(m.id)}
    <div class="c2-lessons" data-mod="${m.id}">
      ${m.lessons.map((l, li) => lessonRow(l, m, mi, li)).join("")}
      ${
        q
          ? `<form class="c2-quick" data-quick="${m.id}" aria-label="Quick add lesson to module ${mi + 1}">
          <div class="c2-field"><label for="c2-qt-${m.id}">Lesson title</label><input id="c2-qt-${m.id}" class="c2-input" data-qbind="${m.id}.title" value="${esc(q.title)}" placeholder="e.g. Composting basics" autocomplete="off"></div>
          <div class="c2-field" style="flex:0 1 150px"><label for="c2-qy-${m.id}">Type</label><select id="c2-qy-${m.id}" class="c2-select" data-qbind="${m.id}.type">${Object.entries(
            TYPES,
          )
            .map(([k, v]) => `<option value="${k}" ${q.type === k ? "selected" : ""}>${v}</option>`)
            .join("")}</select></div>
          <button class="c2-btn pri" type="submit">Add</button><button class="c2-btn" type="button" data-act="quickClose" data-id="${m.id}">Done</button>
          <span class="c2-help" style="flex-basis:100%">Press Enter to add and keep typing the next lesson. Add details later with Edit.</span>
        </form>`
          : `<div><button class="c2-btn ghost" data-act="quickOpen" data-id="${m.id}">+ Add lesson</button></div>`
      }
    </div>
  </article>`;
  }
  function lessonRow(l, m, mi, li) {
    const pr = lessonProblems(l);
    const rp = ruleProblems(l).length;
    const no = `${mi + 1}.${li + 1}`;
    const nonRule = pr.length - rp;
    const isFirst = mi === 0 && li === 0,
      isLast = mi === S.modules.length - 1 && li === m.lessons.length - 1;
    const qo = l.type === "QUIZ" && U.qopen[l.id];
    return `<div class="c2-row" tabindex="0" draggable="true" data-act="edit" data-id="${l.id}" data-drag="${l.id}" aria-label="Lesson ${no}: ${esc(l.title || "untitled")}. Press Enter to edit details.">
      <span class="c2-icon c2-grip" aria-hidden="true" title="Drag to reorder">${I.grip}</span>
      <span class="c2-tico" aria-hidden="true">${I[l.type]}</span>
      <div class="c2-rowmain">
        <span class="c2-eyebrow">Lesson ${no} · ${TYPES[l.type]} · ${Number(l.dur) || 0} min${l.preview ? " · free preview" : ""}${l.required ? "" : " · optional"}</span>
        <span class="c2-rowtitle ${l.title ? "" : "empty"}">${esc(l.title || "Untitled lesson")}</span>
        ${chips(l) || nonRule ? `<div class="c2-chips">${chips(l)}${nonRule ? `<span class="c2-attn">Needs attention (${nonRule})</span>` : ""}</div>` : ""}
      </div>
      ${!l.content && l.type !== "QUIZ" ? `<span class="c2-add" aria-hidden="true">Add details</span>` : ""}
      ${l.type === "QUIZ" ? `<button class="c2-btn ghost" data-act="qtoggle" data-id="${l.id}" aria-expanded="${!!qo}">Questions (${l.quiz.questions.length}) ${qo ? "▴" : "▾"}</button>` : ""}
      <button class="c2-icon" data-act="edit" data-id="${l.id}" aria-label="Edit lesson ${no}">${I.edit}</button>
      <div class="c2-menuwrap"><button class="c2-icon" data-act="menu" data-id="${l.id}" aria-haspopup="menu" aria-expanded="${U.menu === l.id}" aria-label="More actions for lesson ${no}">${I.more}</button>${menu(l.id, "lesson", isFirst, isLast)}</div>
    </div>
    ${U.confirm === l.id ? confirmBox(l.id).replace("margin:0 14px 10px", "margin:0") : ""}
    ${qo ? quizInline(l) : ""}`;
  }
  function quizInline(l) {
    const q = l.quiz;
    return `<div class="c2-quiz" aria-label="Questions for ${esc(l.title)}">
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="c2-eyebrow" style="flex:1">Quiz questions · pass mark ${esc(q.pass)}%</span><button class="c2-btn ghost" data-act="edit" data-id="${l.id}" data-section="quiz">Quiz settings</button></div>
    ${q.questions
      .map(
        (x, qi) => `<div class="c2-q">
      <div style="display:flex;gap:8px;align-items:flex-end"><div class="c2-field" style="flex:1"><label for="c2-q-${x.id}">Question ${qi + 1}</label><input id="c2-q-${x.id}" class="c2-input" data-bind="q.${l.id}.${x.id}.text" value="${esc(x.text)}" placeholder="Type the question"></div>
      <button class="c2-icon" data-act="qdel" data-id="${l.id}" data-q="${x.id}" aria-label="Remove question ${qi + 1}">${I.trash}</button></div>
      <fieldset style="border:0;padding:0;margin:0;display:flex;flex-direction:column;gap:6px"><legend class="c2-lbl" style="margin-bottom:6px">Answer options <span class="c2-help">· select the correct one</span></legend>
      ${x.options
        .map(
          (
            o,
            oi,
          ) => `<div class="c2-opt"><input type="radio" name="c2-cor-${x.id}" aria-label="Mark option ${oi + 1} as correct" data-act="qcorrect" data-id="${l.id}" data-q="${x.id}" data-o="${o.id}" ${x.correct === o.id ? "checked" : ""}>
        <input class="c2-input" aria-label="Option ${oi + 1}" data-bind="o.${l.id}.${x.id}.${o.id}" value="${esc(o.text)}" placeholder="Option ${oi + 1}">
        <button class="c2-icon" data-act="odel" data-id="${l.id}" data-q="${x.id}" data-o="${o.id}" aria-label="Remove option ${oi + 1}" ${x.options.length <= 2 ? "disabled" : ""}>${I.x}</button></div>`,
        )
        .join("")}
      </fieldset>
      <div><button class="c2-btn ghost" data-act="oadd" data-id="${l.id}" data-q="${x.id}">+ Add option</button></div>
    </div>`,
      )
      .join("")}
    <div><button class="c2-btn" data-act="qadd" data-id="${l.id}">+ Add question</button></div>
  </div>`;
  }

  /* ---------- side sheet ---------- */
  function openSheet(id, section) {
    const f = findLesson(id),
      m = findModule(id);
    U.sheet = { id, kind: f ? "lesson" : "module", section };
    U.menu = null;
    U.dirty = false;
    U.discardAsk = false;
    U.draft = clone(f ? f.l : m);
    if (!U.draft.rule)
      U.draft.rule = { prev: false, quiz: null, min: "", approval: false, note: "" };
    renderSheet();
    render();
  }
  function ruleSection(d) {
    const r = d.rule;
    const hasQuiz = ruleParts(r).includes("quiz");
    const quizzes = earlierQuizzes(d.id);
    const pr = ruleProblems(d);
    return `<section class="c2-sec" id="c2-sec-rule" role="group" aria-labelledby="c2-rule-h">
    <div><div class="c2-eyebrow" id="c2-rule-h">Unlock rule</div><p class="c2-help" style="margin:4px 0 0">Every checked rule must be met before learners can open this ${U.sheet.kind}${U.sheet.kind === "module" ? ", and it applies to every lesson inside it" : ""}.</p></div>
    <label class="c2-check"><input type="checkbox" data-d="rule.prev" ${r.prev ? "checked" : ""}> <span><b>Previous step complete</b><br><span class="c2-help">The ${U.sheet.kind === "module" ? "previous module" : "lesson before this one"} must be finished.</span></span></label>
    <label class="c2-check"><input type="checkbox" data-d="rule.quizOn" ${hasQuiz ? "checked" : ""}> <span><b>Pass a quiz</b><br><span class="c2-help">Only quizzes placed earlier in the course can be picked.</span></span></label>
    ${
      hasQuiz
        ? `<div class="c2-sub"><div class="c2-field"><label for="c2-rq">Quiz</label><select id="c2-rq" class="c2-select" data-d="rule.quiz"><option value="">Choose a quiz…</option>${quizzes.map((o) => `<option value="${o.item.id}" ${r.quiz === o.item.id ? "selected" : ""}>${lessonNo(o.item.id)} · ${esc(o.item.title || "Untitled quiz")}</option>`).join("")}</select>${quizzes.length ? "" : '<span class="c2-help">No quiz comes before this item yet.</span>'}</div>
      <div class="c2-field" style="max-width:200px"><label for="c2-rm">Minimum score (%)</label><input id="c2-rm" type="number" min="1" max="100" class="c2-input" data-d="rule.min" value="${esc(r.min)}" placeholder="${(r.quiz && findLesson(r.quiz)?.l.quiz?.pass) || 70}"><span class="c2-help">Defaults to the quiz's pass mark.</span></div></div>`
        : ""
    }
    <label class="c2-check"><input type="checkbox" data-d="rule.approval" ${r.approval ? "checked" : ""}> <span><b>Instructor approval required</b><br><span class="c2-help">Learners press “Request approval” and you decide in the Approvals tab.</span></span></label>
    <div class="c2-field"><label for="c2-rn">Note to learners <span class="c2-help">optional</span></label><input id="c2-rn" class="c2-input" data-d="rule.note" value="${esc(r.note)}" placeholder="e.g. Bring your soil test photo to the session"></div>
    ${pr.length ? `<div class="c2-alert" role="status">${pr.map((p) => `⚠ ${esc(p)}`).join("<br>")}</div>` : ""}
  </section>`;
  }
  function renderSheet() {
    if (!U.sheet) {
      sheetHost.innerHTML = "";
      return;
    }
    const d = U.draft,
      isL = U.sheet.kind === "lesson";
    const flat = order();
    const pos = flat.findIndex((o) => o.item.id === d.id);
    const prev = flat[pos - 1],
      next = flat[pos + 1];
    const name = isL
      ? `Lesson ${lessonNo(d.id)}`
      : `Module ${S.modules.findIndex((m) => m.id === d.id) + 1}`;
    const contentFields = !isL
      ? ""
      : {
          READING: `<div class="c2-field"><label for="c2-sc">Lesson text</label><textarea id="c2-sc" class="c2-text" style="min-height:140px" data-d="content" placeholder="Write the lesson. Headings, lists and images are supported in the full editor.">${esc(d.content)}</textarea></div>`,
          VIDEO: `<div class="c2-field"><span class="c2-lbl">Video file</span><div class="c2-quick" style="justify-content:center;padding:18px;text-align:center"><span class="c2-help">Drag a video here or <b style="color:var(--primary)">browse</b><br>MP4, MOV or WebM · up to 2 GB · scanned, then converted for low data</span></div></div><div class="c2-field"><label for="c2-sc">Transcript or summary</label><textarea id="c2-sc" class="c2-text" data-d="content">${esc(d.content)}</textarea></div>`,
          QUIZ: `<p class="c2-help" style="margin:0">Questions are edited in the outline, under the quiz row.</p>`,
          ASSIGNMENT: `<div class="c2-field"><label for="c2-sc">Assignment brief</label><textarea id="c2-sc" class="c2-text" data-d="content" placeholder="What should learners do and upload?">${esc(d.content)}</textarea></div><div class="c2-field"><label for="c2-sg">Graded by</label><select id="c2-sg" class="c2-select"><option>Instructor</option><option>Peer review</option></select></div>`,
          LIVE: `<div class="c2-grid"><div class="c2-field"><label for="c2-sd">Date and time</label><input id="c2-sd" type="datetime-local" class="c2-input"></div><div class="c2-field"><label for="c2-sl">Join link</label><input id="c2-sl" class="c2-input" placeholder="https://"></div></div><div class="c2-field"><label for="c2-sc">What to prepare</label><textarea id="c2-sc" class="c2-text" data-d="content">${esc(d.content)}</textarea></div>`,
        }[d.type];
    sheetHost.innerHTML = `<div class="c2-scrim" data-sact="close"></div>
  <div class="c2-sheet" role="dialog" aria-modal="true" aria-labelledby="c2-sh-t">
    <div class="c2-shead"><div style="flex:1"><div class="c2-eyebrow">${name}${isL ? ` · ${TYPES[d.type]}` : ""}</div><h3 id="c2-sh-t">Edit details</h3></div>
      <button class="c2-icon" data-sact="close" aria-label="Close without saving">${I.x}</button></div>
    <div class="c2-sbody">
      <section class="c2-sec"><div class="c2-eyebrow">Basics</div>
        <div class="c2-field"><label for="c2-st">${isL ? "Lesson" : "Module"} title</label><input id="c2-st" class="c2-input" data-d="title" value="${esc(d.title)}" placeholder="${isL ? "e.g. Reading your soil" : "e.g. Field practice"}"></div>
        ${
          isL
            ? `<div class="c2-grid"><div class="c2-field"><label for="c2-sy">Type</label><select id="c2-sy" class="c2-select" data-d="type">${Object.entries(
                TYPES,
              )
                .map(
                  ([k, v]) =>
                    `<option value="${k}" ${d.type === k ? "selected" : ""}>${v}</option>`,
                )
                .join("")}</select></div>
          <div class="c2-field"><label for="c2-sm">Duration (minutes)</label><input id="c2-sm" type="number" min="1" class="c2-input" data-d="dur" value="${esc(d.dur)}"></div></div>
          <label class="c2-check"><input type="checkbox" data-d="required" ${d.required ? "checked" : ""}> <span><b>Required for completion</b></span></label>
          <label class="c2-check"><input type="checkbox" data-d="preview" ${d.preview ? "checked" : ""}> <span><b>Free preview</b><br><span class="c2-help">Anyone can open it from the course page.</span></span></label>`
            : `<div class="c2-field"><label for="c2-ss">Summary <span class="c2-help">optional</span></label><textarea id="c2-ss" class="c2-text" data-d="summary">${esc(d.summary)}</textarea></div>
          <div class="c2-field" style="max-width:240px"><label for="c2-sr">Opens after enrolment (days) <span class="c2-help">optional</span></label><input id="c2-sr" type="number" min="0" class="c2-input" data-d="drip" value="${esc(d.drip)}"></div>`
        }
      </section>
      ${isL ? `<section class="c2-sec" id="c2-sec-content"><div class="c2-eyebrow">Content</div>${contentFields}</section>` : ""}
      ${
        isL && d.type === "QUIZ" && d.quiz
          ? `<section class="c2-sec" id="c2-sec-quiz"><div class="c2-eyebrow">Quiz settings</div>
        <div class="c2-grid"><div class="c2-field"><label for="c2-qp">Pass mark (%)</label><input id="c2-qp" type="number" min="1" max="100" class="c2-input" data-d="quiz.pass" value="${esc(d.quiz.pass)}"></div>
        <div class="c2-field"><label for="c2-qa">Attempts allowed</label><input id="c2-qa" type="number" min="1" class="c2-input" data-d="quiz.attempts" value="${esc(d.quiz.attempts)}" placeholder="Unlimited"></div>
        <div class="c2-field"><label for="c2-qm">Time limit (minutes)</label><input id="c2-qm" type="number" min="1" class="c2-input" data-d="quiz.timer" value="${esc(d.quiz.timer)}" placeholder="No limit"></div>
        <div class="c2-field"><label for="c2-qr">Show correct answers</label><select id="c2-qr" class="c2-select" data-d="quiz.reveal">${[
          ["AFTER_PASS", "After passing"],
          ["AFTER_EACH_ATTEMPT", "After each attempt"],
          ["AFTER_FINAL_ATTEMPT", "After the last attempt"],
          ["NEVER", "Never"],
        ]
          .map(
            ([k, v]) =>
              `<option value="${k}" ${d.quiz.reveal === k ? "selected" : ""}>${v}</option>`,
          )
          .join("")}</select></div></div></section>`
          : ""
      }
      ${
        isL
          ? `<section class="c2-sec"><div class="c2-eyebrow">Resources</div><div class="c2-quick" style="justify-content:center;padding:14px;text-align:center"><span class="c2-help">Add worksheets or files learners can download · PDF, DOCX, XLSX up to 50 MB</span></div></section>
      <section class="c2-sec"><div class="c2-eyebrow">Completion rule</div><div class="c2-field"><label for="c2-cr">This lesson counts as complete when…</label><select id="c2-cr" class="c2-select">${{ VIDEO: ["80% of the video is watched"], QUIZ: ["The quiz is passed"], ASSIGNMENT: ["The submission is graded Pass"], LIVE: ["The learner attends or watches the recording"], READING: ["The learner presses “Complete lesson”", "The page is open for at least 1 minute"] }[d.type].map((o) => `<option>${o}</option>`).join("")}</select></div></section>`
          : ""
      }
      ${ruleSection(d)}
    </div>
    ${U.discardAsk ? `<div class="c2-confirm" role="alertdialog" aria-label="Unsaved changes" style="margin:0 18px 10px">You have unsaved changes. <span style="flex:1"></span><button class="c2-btn danger" data-sact="discard">Discard</button><button class="c2-btn" data-sact="keep">Keep editing</button></div>` : ""}
    <div class="c2-sfoot">
      <button class="c2-btn" data-sact="nav" data-id="${prev ? prev.item.id : ""}" ${prev ? "" : "disabled"} aria-label="Save and go to previous item">‹ Previous</button>
      <button class="c2-btn" data-sact="nav" data-id="${next ? next.item.id : ""}" ${next ? "" : "disabled"} aria-label="Save and go to next item">Next ›</button>
      <span style="flex:1"></span>
      <button class="c2-btn" data-sact="close">Cancel</button>
      <button class="c2-btn pri" data-sact="save">Save</button>
    </div>
  </div>`;
    const sec = U.sheet.section && sheetHost.querySelector("#c2-sec-" + U.sheet.section);
    setTimeout(() => {
      if (sec) {
        sec.scrollIntoView({ block: "start" });
        sec.querySelector("input,select")?.focus();
      } else if (!U.keep) sheetHost.querySelector("#c2-st")?.focus();
      U.keep = false;
    }, 30);
    U.sheet.section = null;
  }
  function commitSheet() {
    const d = clone(U.draft);
    const r = d.rule;
    if (r && !r.prev && !ruleParts(r).includes("quiz") && !r.approval) d.rule = null;
    const f = findLesson(d.id);
    if (f) {
      if (d.type === "QUIZ" && !d.quiz) d.quiz = newQuiz();
      f.m.lessons[f.i] = d;
    } else {
      const i = S.modules.findIndex((m) => m.id === d.id);
      d.lessons = S.modules[i].lessons;
      S.modules[i] = d;
    }
  }
  function closeSheet(save) {
    if (!save && U.dirty && !U.discardAsk) {
      U.discardAsk = true;
      renderSheetKeep();
      setTimeout(() => sheetHost.querySelector('[data-sact="discard"]')?.focus(), 60);
      return;
    }
    U.discardAsk = false;
    if (save) commitSheet();
    const id = U.sheet.id;
    U.sheet = null;
    U.draft = null;
    U.dirty = false;
    renderSheet();
    U.focusAfter = findLesson(id)
      ? `[data-drag="${id}"]`
      : `[aria-label^="Edit module"][data-id="${id}"]`;
    if (U.problems) U.problems = allProblems();
    render();
  }
  sheetHost.addEventListener("click", (e) => {
    const b = e.target.closest("[data-sact]");
    if (!b) return;
    const a = b.dataset.sact;
    if (a === "close") closeSheet(false);
    if (a === "discard") {
      U.dirty = false;
      closeSheet(false);
    }
    if (a === "keep") {
      U.discardAsk = false;
      renderSheetKeep();
    }
    if (a === "save") closeSheet(true);
    if (a === "nav" && b.dataset.id) {
      commitSheet();
      openSheet(b.dataset.id);
    }
  });
  function setPath(obj, path, val) {
    const ks = path.split(".");
    let o = obj;
    ks.slice(0, -1).forEach((k) => (o = o[k]));
    o[ks.at(-1)] = val;
  }
  sheetHost.addEventListener("input", (e) => {
    const el = e.target;
    const p = el.dataset.d;
    if (!p) return;
    U.dirty = true;
    let v = el.type === "checkbox" ? el.checked : el.value;
    if (p === "rule.quizOn") {
      U.draft.rule.quiz = v ? earlierQuizzes(U.draft.id).at(-1)?.item.id || "" : null;
      renderSheetKeep();
      return;
    }
    setPath(U.draft, p, v);
    if (p === "type" && v === "QUIZ" && !U.draft.quiz) U.draft.quiz = newQuiz();
    if (["type", "rule.prev", "rule.approval", "rule.quiz", "rule.min"].includes(p))
      renderSheetKeep();
  });
  function renderSheetKeep() {
    const sb = sheetHost.querySelector(".c2-sbody");
    const top = sb ? sb.scrollTop : 0;
    const fid = document.activeElement?.id;
    U.keep = true;
    renderSheet();
    const nb = sheetHost.querySelector(".c2-sbody");
    if (nb) {
      nb.scrollTop = top;
      setTimeout(() => {
        nb.scrollTop = top;
        fid && document.getElementById(fid)?.focus();
      }, 40);
    }
  }
  const onKey = (e) => {
    if (!root.isConnected) return;
    if (e.key === "Escape") {
      if (U.sheet) {
        e.preventDefault();
        closeSheet(false);
      } else if (U.menu) {
        const id = U.menu;
        U.menu = null;
        U.focusAfter = `[data-act="menu"][data-id="${id}"]`;
        render();
      } else if (U.confirm) {
        U.confirm = null;
        render();
      }
    }
    if (e.key === "Tab" && U.sheet) {
      const f = [...sheetHost.querySelectorAll("button:not([disabled]),input,select,textarea")];
      if (!f.length) return;
      const first = f[0],
        last = f.at(-1);
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };
  document.addEventListener("keydown", onKey);

  /* ---------- other tabs ---------- */
  function approvalsTab() {
    const sec = (kind, title) => {
      const list = S.approvals.filter((a) => a.kind === kind);
      const pend = list.filter((a) => a.status === "PENDING");
      return `<section class="c2-card"><div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><span class="c2-eyebrow" style="flex:1">${title} · ${pend.length} pending</span>${pend.length > 1 ? `<button class="c2-btn" data-act="apprAll" data-k="${kind}">Approve all ${pend.length}</button>` : ""}</div>
    <div style="display:flex;flex-direction:column;gap:8px">${list
      .map(
        (
          a,
        ) => `<div class="c2-appr"><span class="c2-av" style="background:${a.col}">${a.ini}</span><div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:6px">
      <div><b>${a.name}</b> <span class="c2-help">· ${a.when}</span></div><div style="font-size:14px">${esc(a.what)} in <i>${esc(S.course.title)}</i></div>
      ${
        a.status === "PENDING"
          ? `<div class="c2-field"><label for="c2-an-${a.id}">Note to learner <span class="c2-help">optional</span></label><input id="c2-an-${a.id}" class="c2-input" data-anote="${a.id}" value="${esc(a.note)}"></div>
      <div style="display:flex;gap:8px"><button class="c2-btn pri" data-act="appr" data-id="${a.id}" data-s="APPROVED">Approve</button><button class="c2-btn" data-act="appr" data-id="${a.id}" data-s="REJECTED">Reject</button></div>`
          : `<div style="display:flex;gap:8px;align-items:center"><span class="c2-chip ${a.status === "APPROVED" ? "ok" : "warn"}">${a.status === "APPROVED" ? "Approved" : "Rejected"}</span>${a.note ? `<span class="c2-help">“${esc(a.note)}”</span>` : ""}<button class="c2-btn ghost" data-act="appr" data-id="${a.id}" data-s="PENDING">Undo</button></div>`
      }
    </div></div>`,
      )
      .join("")}</div></section>`;
    };
    return sec("unlock", "Unlock requests") + sec("cert", "Certificate requests");
  }
  function previewTab() {
    const reasons = (item) => {
      const r = item.rule,
        out = [];
      if (!r) return out;
      if (r.prev) out.push("Finish the previous step first.");
      if (ruleParts(r).includes("quiz")) {
        const f = r.quiz && findLesson(r.quiz);
        out.push(
          `Pass '${f ? f.l.title : "a quiz"}' with ${r.min || (f && f.l.quiz?.pass) || 70}% or more.`,
        );
      }
      if (r.approval) out.push("Needs your instructor's approval.");
      return out;
    };
    const items = S.modules.map((m, mi) => {
      const mr = reasons(m);
      const mLocked = mr.length > 0;
      return {
        m,
        mi,
        mLocked,
        mr,
        ls: m.lessons.map((l, li) => ({
          l,
          li,
          lr: reasons(l),
          locked: mLocked || reasons(l).length > 0,
        })),
      };
    });
    const first = items
      .flatMap((x) => x.ls.map((y) => ({ ...y, m: x.m, mi: x.mi, mr: x.mr })))
      .find((y) => y.locked);
    const total = items.reduce((a, x) => a + x.ls.length, 0);
    return `<div class="c2-pv">
    <aside class="c2-card" aria-label="Course outline" style="padding:14px">
      <div class="c2-eyebrow">Your progress</div><div style="height:6px;background:var(--muted);border-radius:9px;margin:8px 0"></div>
      <div class="c2-help" style="margin-bottom:8px">0 of ${total} lessons complete · 0%</div>
      ${items
        .map(
          (
            x,
          ) => `<div style="margin-top:10px"><div class="c2-eyebrow" style="display:flex;gap:6px;align-items:center">${x.mLocked ? `<span style="width:12px;display:inline-block">${I.lock}</span>` : ""}Module ${x.mi + 1}</div><div style="font-weight:600;font-size:14px;margin:2px 0 4px">${esc(x.m.title || "Untitled module")}</div>
        ${x.ls.map((y) => `<div class="c2-pvitem" style="${y.locked ? "opacity:.6" : ""}">${y.locked ? I.lock : I.circle}<span>${esc(y.l.title || "Untitled lesson")}${y.locked ? " · locked" : ""}</span></div>`).join("")}</div>`,
        )
        .join("")}
    </aside>
    <section class="c2-card">
      ${
        first
          ? `<div class="c2-eyebrow">Module ${first.mi + 1} · Lesson ${first.mi + 1}.${first.li + 1}</div><h3 style="font-family:'Plus Jakarta Sans';font-size:22px;margin:6px 0 10px">${esc(first.l.title || "Untitled lesson")}</h3>
        <div class="c2-alert" style="display:flex;gap:10px"><span style="width:18px;flex:none;color:oklch(48% .16 30)">${I.lock}</span><div><b>This ${first.mr.length ? "module" : "lesson"} is locked</b><ul>${[...first.mr, ...first.lr].map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div></div>
        ${[first.m.rule?.note, first.l.rule?.note]
          .filter(Boolean)
          .map(
            (n) =>
              `<div class="c2-note" style="margin-top:10px">Note from your instructor: ${esc(n)}</div>`,
          )
          .join("")}
        ${first.l.rule?.approval || first.m.rule?.approval ? `<div style="margin-top:12px"><button class="c2-btn pri">Request approval</button></div>` : ""}
        <p class="c2-help" style="margin-top:14px">Preview shows the first locked step for a new learner. Certificate on finishing: <b>${certLabel[S.course.cert].replace("Certificate: ", "")}</b>.</p>`
          : `<p>Nothing is locked in this course.</p>`
      }
    </section></div>`;
  }

  /* ---------- events ---------- */
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b || !root.contains(b)) {
      if (U.menu && !e.target.closest(".c2-menuwrap")) {
        U.menu = null;
        render();
      }
      return;
    }
    const a = b.dataset.act,
      id = b.dataset.id;
    if (b.classList.contains("c2-row") && e.target.closest("input,select,.c2-menuwrap")) return;
    if (a !== "qcorrect") e.preventDefault();
    switch (a) {
      case "tab":
        U.tab = b.dataset.k;
        U.menu = null;
        break;
      case "toggleSettings":
        U.settingsOpen = !U.settingsOpen;
        break;
      case "menu":
        e.stopPropagation();
        U.menu = U.menu === id ? null : id;
        render();
        setTimeout(() => root.querySelector(".c2-menu button:not([disabled])")?.focus(), 0);
        return;
      case "edit":
        openSheet(id, b.dataset.section);
        return;
      case "qtoggle":
        U.qopen[id] = !U.qopen[id];
        break;
      case "move":
        move(id, Number(b.dataset.dir));
        U.menu = null;
        U.focusAfter = `[data-act="menu"][data-id="${id}"]`;
        break;
      case "dup":
        dup(id);
        U.menu = null;
        break;
      case "askRemove":
        U.confirm = id;
        U.menu = null;
        U.focusAfter = ".c2-confirm .c2-btn.danger";
        break;
      case "cancelRemove":
        U.confirm = null;
        break;
      case "remove":
        remove(id);
        U.confirm = null;
        break;
      case "addModule": {
        const m = {
          id: uid("m"),
          title: "",
          summary: "",
          drip: "",
          rule: null,
          lessons: [
            {
              id: uid("l"),
              title: "",
              type: "READING",
              dur: 5,
              required: true,
              preview: false,
              content: "",
              rule: null,
            },
          ],
        };
        S.modules.push(m);
        U.focusAfter = `#c2-mt-${m.id}`;
        break;
      }
      case "quickOpen":
        U.quick[id] = { title: "", type: "READING" };
        U.focusAfter = `#c2-qt-${id}`;
        break;
      case "quickClose":
        delete U.quick[id];
        break;
      case "goto":
        gotoItem(id);
        return;
      case "save":
        save();
        break;
      case "qadd": {
        const q = findLesson(id).l.quiz;
        const nq = {
          id: uid("q"),
          text: "",
          options: [
            { id: uid("o"), text: "" },
            { id: uid("o"), text: "" },
          ],
          correct: null,
        };
        q.questions.push(nq);
        U.focusAfter = `#c2-q-${nq.id}`;
        break;
      }
      case "qdel": {
        const q = findLesson(id).l.quiz;
        q.questions = q.questions.filter((x) => x.id !== b.dataset.q);
        break;
      }
      case "oadd": {
        const x = findLesson(id).l.quiz.questions.find((x) => x.id === b.dataset.q);
        x.options.push({ id: uid("o"), text: "" });
        break;
      }
      case "odel": {
        const x = findLesson(id).l.quiz.questions.find((x) => x.id === b.dataset.q);
        x.options = x.options.filter((o) => o.id !== b.dataset.o);
        if (x.correct === b.dataset.o) x.correct = null;
        break;
      }
      case "qcorrect": {
        const x = findLesson(id).l.quiz.questions.find((x) => x.id === b.dataset.q);
        x.correct = b.dataset.o;
        break;
      }
      case "appr": {
        const ap = S.approvals.find((x) => x.id === id);
        ap.status = b.dataset.s;
        if (ap.status === "PENDING") ap.note = "";
        break;
      }
      case "apprAll":
        S.approvals
          .filter((x) => x.kind === b.dataset.k && x.status === "PENDING")
          .forEach((x) => (x.status = "APPROVED"));
        break;
      default:
        return;
    }
    if (U.problems) U.problems = allProblems().length ? allProblems() : null;
    render();
  });
  root.addEventListener("keydown", (e) => {
    const row = e.target.closest(".c2-row");
    if (row && e.target === row && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      openSheet(row.dataset.id);
    }
    if (e.target.closest(".c2-menu") && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      const bs = [...e.target.closest(".c2-menu").querySelectorAll("button:not([disabled])")];
      const i = bs.indexOf(document.activeElement);
      bs[(i + (e.key === "ArrowDown" ? 1 : -1) + bs.length) % bs.length].focus();
    }
  });
  root.addEventListener("submit", (e) => {
    const f = e.target.closest("[data-quick]");
    if (!f) return;
    e.preventDefault();
    const mid = f.dataset.quick,
      q = U.quick[mid];
    if (!q.title.trim()) {
      f.querySelector("input").focus();
      return;
    }
    const l = {
      id: uid("l"),
      title: q.title.trim(),
      type: q.type,
      dur: q.type === "QUIZ" ? 5 : 10,
      required: true,
      preview: false,
      content: "",
      rule: null,
    };
    if (q.type === "QUIZ") l.quiz = newQuiz();
    findModule(mid).lessons.push(l);
    U.quick[mid] = { title: "", type: q.type };
    U.focusAfter = `#c2-qt-${mid}`;
    render();
  });
  root.addEventListener("input", (e) => {
    const el = e.target;
    if (el.dataset.qbind) {
      const [mid, k] = el.dataset.qbind.split(".");
      U.quick[mid][k] = el.value;
      return;
    }
    if (el.dataset.anote) {
      S.approvals.find((x) => x.id === el.dataset.anote).note = el.value;
      return;
    }
    const p = el.dataset.bind;
    if (!p) return;
    const v = el.value;
    const ks = p.split(".");
    if (ks[0] === "course") {
      S.course[ks[1]] = v;
      if (ks[1] === "cert") {
        render();
        return;
      }
    }
    if (ks[0] === "mod") findModule(ks[1]).title = v;
    if (ks[0] === "q") findLesson(ks[1]).l.quiz.questions.find((x) => x.id === ks[2]).text = v;
    if (ks[0] === "o")
      findLesson(ks[1])
        .l.quiz.questions.find((x) => x.id === ks[2])
        .options.find((o) => o.id === ks[3]).text = v;
    const sm = root.querySelector("#c2-sum");
    if (sm) {
      const pr = allProblems();
      sm.innerHTML =
        summary() +
        (pr.length
          ? ` · <span class="c2-attn">${pr.length === 1 ? "1 item needs" : pr.length + " items need"} attention</span>`
          : "");
    }
  });

  /* drag and drop for lessons */
  root.addEventListener("dragstart", (e) => {
    const r = e.target.closest("[data-drag]");
    if (!r) return;
    U.dragId = r.dataset.drag;
    r.classList.add("dragging");
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", U.dragId);
  });
  root.addEventListener("dragend", () => {
    U.dragId = null;
    root.querySelectorAll(".dragging,.drop").forEach((x) => x.classList.remove("dragging", "drop"));
  });
  root.addEventListener("dragover", (e) => {
    if (!U.dragId) return;
    const r = e.target.closest("[data-drag],[data-mod]");
    if (!r) return;
    e.preventDefault();
    root.querySelectorAll(".drop").forEach((x) => x.classList.remove("drop"));
    const row = e.target.closest("[data-drag]");
    row && row.classList.add("drop");
  });
  root.addEventListener("drop", (e) => {
    if (!U.dragId) return;
    e.preventDefault();
    const src = findLesson(U.dragId);
    if (!src) return;
    const row = e.target.closest("[data-drag]");
    const list = e.target.closest("[data-mod]");
    const [l] = src.m.lessons.splice(src.i, 1);
    if (row && row.dataset.drag !== l.id) {
      const t = findLesson(row.dataset.drag);
      t.m.lessons.splice(t.i, 0, l);
    } else if (list) {
      findModule(list.dataset.mod).lessons.push(l);
    } else src.m.lessons.splice(src.i, 0, l);
    U.dragId = null;
    if (U.problems) U.problems = allProblems();
    render();
  });

  /* ---------- mutations ---------- */
  function move(id, dir) {
    const mi = S.modules.findIndex((m) => m.id === id);
    if (mi >= 0) {
      const j = mi + dir;
      if (j < 0 || j >= S.modules.length) return;
      [S.modules[mi], S.modules[j]] = [S.modules[j], S.modules[mi]];
      return;
    }
    const f = findLesson(id);
    const m = f.m,
      i = f.i,
      k = S.modules.indexOf(m);
    if (dir < 0 && i === 0) {
      if (k === 0) return;
      m.lessons.splice(i, 1);
      S.modules[k - 1].lessons.push(f.l);
      return;
    }
    if (dir > 0 && i === m.lessons.length - 1) {
      if (k === S.modules.length - 1) return;
      m.lessons.splice(i, 1);
      S.modules[k + 1].lessons.unshift(f.l);
      return;
    }
    [m.lessons[i], m.lessons[i + dir]] = [m.lessons[i + dir], m.lessons[i]];
  }
  function fresh(o) {
    const c = clone(o);
    c.id = uid(c.lessons ? "m" : "l");
    if (c.title) c.title += " (copy)";
    if (c.lessons)
      c.lessons = c.lessons.map((l) => {
        const x = clone(l);
        x.id = uid("l");
        return x;
      });
    if (c.quiz)
      c.quiz.questions.forEach((q) => {
        q.id = uid("q");
        const map = {};
        q.options.forEach((o) => {
          const n = uid("o");
          map[o.id] = n;
          o.id = n;
        });
        q.correct = map[q.correct] || null;
      });
    return c;
  }
  function dup(id) {
    const mi = S.modules.findIndex((m) => m.id === id);
    if (mi >= 0) {
      S.modules.splice(mi + 1, 0, fresh(S.modules[mi]));
      return;
    }
    const f = findLesson(id);
    f.m.lessons.splice(f.i + 1, 0, fresh(f.l));
  }
  function remove(id) {
    const mi = S.modules.findIndex((m) => m.id === id);
    if (mi >= 0) {
      S.modules.splice(mi, 1);
      return;
    }
    const f = findLesson(id);
    f.m.lessons.splice(f.i, 1);
  }
  function gotoItem(id) {
    if (id === "course") {
      U.settingsOpen = true;
      render();
      root
        .querySelector('[data-anchor="course"]')
        .scrollIntoView({ behavior: "smooth", block: "center" });
      root.querySelector("#c2-ct")?.focus();
      return;
    }
    openSheet(id);
  }
  function save() {
    const pr = allProblems();
    if (pr.length) {
      U.problems = pr;
      U.saved = null;
      setTimeout(
        () =>
          root.querySelector(".c2-alert")?.scrollIntoView({ behavior: "smooth", block: "center" }),
        20,
      );
      return;
    }
    U.problems = null;
    const sum = `${S.course.category} · ${S.course.format} · ${Number(S.course.price) ? "KSh " + Number(S.course.price).toLocaleString() : "Free"} · ${summary().replace(/<[^>]+>/g, "")}`;
    U.saved = { title: S.course.title, sum };
    S.drafts.unshift({ title: S.course.title, sum });
    setTimeout(
      () =>
        root.querySelector(".c2-success")?.scrollIntoView({ behavior: "smooth", block: "center" }),
      20,
    );
  }
  render();
  return {
    getState: () => clone(S),
    destroy: () => {
      document.removeEventListener("keydown", onKey);
      sheetHost.remove();
      root.remove();
    },
  };
}

window.mountCourseBuilder = mountCourseBuilder;
