

(function () {
  "use strict";

  const STORAGE_KEY = "mrs_school_data_html";
  const SUBJECT_LIST = ["Mathematics", "English", "Urdu", "Science", "Islamiyat", "Computer"];
  const SCHOOL_INFO = {
    name: "shah latif School",
    motto: "Ilm se Izzat — Dignity through Knowledge",
    established: 1998,
    principal: "Mr. Muhammad Raheem",
    address: "TandoAllahyar ",
  };

  let data = null;
  let role = null;         // 'student' | 'admin' | null
  let studentId = null;
  let studentTab = "overview";
  let adminTab = "overview";
  let editingId = null;
  let draftSubjects = null;
  let draftAttendance = null;

  const app = document.getElementById("app");
  const whoBox = document.getElementById("whoBox");
  const whoName = document.getElementById("whoName");
  const whoSub = document.getElementById("whoSub");
  document.getElementById("logoutBtn").addEventListener("click", () => {
    role = null; studentId = null; render();
  });

  function seedData() {
    return {
      students: [
        {
          id: "S001", name: "MuhammadRaheem", roll: "9-A-01", class: "9-A", attendance: 94,
          subjects: [
            { name: "Mathematics", obtained: 88, total: 100 },
            { name: "English", obtained: 76, total: 100 },
            { name: "Urdu", obtained: 81, total: 100 },
            { name: "Science", obtained: 90, total: 100 },
            { name: "Islamiyat", obtained: 85, total: 100 },
            { name: "Computer", obtained: 92, total: 100 },
          ],
        },
        {
          id: "S002", name: "sami", roll: "9-A-02", class: "9-A", attendance: 87,
          subjects: [
            { name: "Mathematics", obtained: 65, total: 100 },
            { name: "English", obtained: 70, total: 100 },
            { name: "Urdu", obtained: 74, total: 100 },
            { name: "Science", obtained: 68, total: 100 },
            { name: "Islamiyat", obtained: 79, total: 100 },
            { name: "Computer", obtained: 83, total: 100 },
          ],
        },
        {
          id: "S003", name: "Ali", roll: "10-B-05", class: "10-B", attendance: 98,
          subjects: [
            { name: "Mathematics", obtained: 95, total: 100 },
            { name: "English", obtained: 89, total: 100 },
            { name: "Urdu", obtained: 91, total: 100 },
            { name: "Science", obtained: 93, total: 100 },
            { name: "Islamiyat", obtained: 90, total: 100 },
            { name: "Computer", obtained: 96, total: 100 },
          ],
        },
        {
          id: "S004", name: "Rahman Thebo", roll: "10-B-05", class: "10-B", attendance: 98,
          subjects: [
            { name: "Mathematics", obtained: 95, total: 100 },
            { name: "English", obtained: 89, total: 100 },
            { name: "Urdu", obtained: 91, total: 100 },
            { name: "Science", obtained: 93, total: 100 },
            { name: "Islamiyat", obtained: 90, total: 100 },
            { name: "Computer", obtained: 96, total: 100 },
          ],
        },
      ],
      leaves: [
        {
          id: "L001", studentId: "S002", studentName: "Bilal Ahmed", roll: "9-A-02", className: "9-A",
          from: "2026-08-14", to: "2026-08-15", reason: "Fever and doctor's appointment",
          status: "pending", appliedOn: "2026-08-11",
        },
      ],
    };
  }

  async function loadData() {
    try {
      const res = await window.storage.get(STORAGE_KEY, true);
      if (res && res.value) return JSON.parse(res.value);
    } catch (e) { /* not found yet */ }
    const seed = seedData();
    try { await window.storage.set(STORAGE_KEY, JSON.stringify(seed), true); } catch (e) {}
    return seed;
  }

  async function saveData() {
    try { await window.storage.set(STORAGE_KEY, JSON.stringify(data), true); }
    catch (e) { console.error("Storage error", e); }
  }

  function persist() { saveData(); render(); }

  function pct(o, t) { return Math.round((o / t) * 100); }
  function grade(p) {
    if (p >= 90) return "A+";
    if (p >= 80) return "A";
    if (p >= 70) return "B";
    if (p >= 60) return "C";
    if (p >= 50) return "D";
    return "F";
  }
  function esc(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }
  function stampHtml(status) {
    const map = {
      pending: { label: "⏱ PENDING", cls: "stamp-pending" },
      approved: { label: "✔ APPROVED", cls: "stamp-approved" },
      rejected: { label: "✕ REJECTED", cls: "stamp-rejected" },
    };
    const s = map[status] || map.pending;
    return `<span class="stamp ${s.cls}">${s.label}</span>`;
  }

  // ---------- RENDER ROOT ----------
  function render() {
    if (!data) {
      app.innerHTML = `<div class="container" style="text-align:center; opacity:.6; padding:80px 24px;">Loading school records…</div>`;
      return;
    }
    if (!role) {
      whoBox.classList.add("hidden");
      renderLanding();
      return;
    }
    whoBox.classList.remove("hidden");
    if (role === "student") {
      const s = data.students.find((x) => x.id === studentId);
      if (!s) { role = null; render(); return; }
      whoName.textContent = s.name;
      whoSub.textContent = "Roll No. " + s.roll;
      renderStudent(s);
    } else {
      whoName.textContent = "Administrator";
      whoSub.textContent = "School Office";
      renderAdmin();
    }
  }

  // ---------- LANDING ----------
  let landingMode = null; // null | 'student' | 'admin' | 'register'

  function renderLanding() {
    let inner = "";
    if (!landingMode) {
      inner = `
        <div class="grid-2">
          <div class="card card-clickable" id="pickStudentCard">
            <a class="reset-link-btn">
              <div style="font-size:26px;">🎓</div>
              <div class="display" style="font-size:20px; font-weight:600; margin-top:10px;">I'm a Student</div>
              <div style="font-size:13.5px; opacity:.7; margin-top:6px;">Submit leave applications and view your attendance &amp; marks.</div>
            </a>
          </div>
          <div class="card card-clickable" id="pickAdminCard">
            <a class="reset-link-btn">
              <div style="font-size:26px;">📋</div>
              <div class="display" style="font-size:20px; font-weight:600; margin-top:10px;">School Office</div>
              <div style="font-size:13.5px; opacity:.7; margin-top:6px;">Review leave requests and manage student records.</div>
            </a>
          </div>
        </div>`;
    } else if (landingMode === "student") {
      inner = `
        <div class="card">
          <div class="section-label">Select your name</div>
          <select id="studentSelect">
            <option value="">— Choose your roll number —</option>
            ${data.students.map((s) => `<option value="${s.id}">${esc(s.roll)} — ${esc(s.name)} (${esc(s.class)})</option>`).join("")}
          </select>
          <div style="display:flex; gap:10px; margin-top:14px; flex-wrap:wrap;">
            <button class="btn btn-primary" id="continueStudentBtn" disabled>Continue</button>
            <button class="btn btn-ghost" id="newStudentBtn">➕ New student</button>
            <button class="btn btn-ghost" id="backBtn1">Back</button>
          </div>
        </div>`;
    } else if (landingMode === "register") {
      inner = `
        <div class="card">
          <div class="section-label">Register as a new student</div>
          <div style="display:grid; gap:10px;">
            <input id="newName" placeholder="Full name" />
            <input id="newClass" placeholder="Class, e.g. 9-A" />
          </div>
          <div style="display:flex; gap:10px; margin-top:14px;">
            <button class="btn btn-primary" id="registerBtn" disabled>Register &amp; continue</button>
            <button class="btn btn-ghost" id="backBtn2">Back</button>
          </div>
        </div>`;
    } else if (landingMode === "admin") {
      inner = `
        <div class="card">
          <div class="section-label">School office access</div>
          <p style="font-size:13.5px; opacity:.75; margin-top:0;">This is a demo portal — no password is required to view the office dashboard.</p>
          <div style="display:flex; gap:10px;">
            <button class="btn btn-primary" id="enterAdminBtn">Enter dashboard</button>
            <button class="btn btn-ghost" id="backBtn3">Back</button>
          </div>
        </div>`;
    }

    app.innerHTML = `
      <div class="container-narrow">
        <div style="text-align:center; margin-bottom:36px;">
          <div style="font-family:'IBM Plex Mono',monospace; font-size:11px; letter-spacing:.18em; color:var(--gold); text-transform:uppercase; margin-bottom:10px;">
            Est. ${SCHOOL_INFO.established} · ${esc(SCHOOL_INFO.address)}
          </div>
          <h1 class="display" style="font-size:38px; font-weight:700; color:var(--ink);">Student &amp; School Portal</h1>
          <p style="opacity:.75; margin-top:10px; font-size:15px;">Apply for leave, check attendance and marks, or manage the school register.</p>
        </div>
        ${inner}
      </div>`;

    if (!landingMode) {
      document.getElementById("pickStudentCard").addEventListener("click", () => { landingMode = "student"; renderLanding(); });
      document.getElementById("pickAdminCard").addEventListener("click", () => { landingMode = "admin"; renderLanding(); });
    } else if (landingMode === "student") {
      const sel = document.getElementById("studentSelect");
      const contBtn = document.getElementById("continueStudentBtn");
      sel.addEventListener("change", () => { contBtn.disabled = !sel.value; });
      contBtn.addEventListener("click", () => {
        if (!sel.value) return;
        studentId = sel.value; role = "student"; landingMode = null; render();
      });
      document.getElementById("newStudentBtn").addEventListener("click", () => { landingMode = "register"; renderLanding(); });
      document.getElementById("backBtn1").addEventListener("click", () => { landingMode = null; renderLanding(); });
    } else if (landingMode === "register") {
      const nameEl = document.getElementById("newName");
      const classEl = document.getElementById("newClass");
      const regBtn = document.getElementById("registerBtn");
      function checkValid() { regBtn.disabled = !(nameEl.value.trim() && classEl.value.trim()); }
      nameEl.addEventListener("input", checkValid);
      classEl.addEventListener("input", checkValid);
      regBtn.addEventListener("click", () => {
        const name = nameEl.value.trim(), cls = classEl.value.trim();
        if (!name || !cls) return;
        const id = "S" + String(Date.now()).slice(-6);
        const roll = `${cls}-${String(data.students.length + 1).padStart(2, "0")}`;
        data.students.push({
          id, name, roll, class: cls, attendance: 100,
          subjects: SUBJECT_LIST.map((n) => ({ name: n, obtained: 0, total: 100 })),
        });
        studentId = id; role = "student"; landingMode = null;
        persist();
      });
      document.getElementById("backBtn2").addEventListener("click", () => { landingMode = "student"; renderLanding(); });
    } else if (landingMode === "admin") {
      document.getElementById("enterAdminBtn").addEventListener("click", () => { role = "admin"; landingMode = null; render(); });
      document.getElementById("backBtn3").addEventListener("click", () => { landingMode = null; renderLanding(); });
    }
  }

  // ---------- STUDENT DASHBOARD ----------
  function renderStudent(s) {
    const myLeaves = data.leaves.filter((l) => l.studentId === s.id).slice().reverse();
    const avg = Math.round(s.subjects.reduce((a, sub) => a + pct(sub.obtained, sub.total), 0) / s.subjects.length);

    const tabsHtml = `
      <div class="tabs">
        <button class="tab ${studentTab === "overview" ? "active" : ""}" data-tab="overview">📊 Overview</button>
        <button class="tab ${studentTab === "apply" ? "active" : ""}" data-tab="apply">➕ Apply for Leave</button>
        <button class="tab ${studentTab === "myleaves" ? "active" : ""}" data-tab="myleaves">📅 My Applications</button>
      </div>`;

    let body = "";
    if (studentTab === "overview") {
      body = `
        <div class="grid-3" style="margin-bottom:22px;">
          <div class="card stat-block">
            <div class="stat-icon">📅</div>
            <div>
              <div class="stat-value">${s.attendance}%</div>
              <div class="stat-label">Attendance</div>
              <div class="stat-sub">${s.attendance >= 90 ? "Excellent" : s.attendance >= 75 ? "Good" : "Needs improvement"}</div>
            </div>
          </div>
          <div class="card stat-block">
            <div class="stat-icon">📖</div>
            <div>
              <div class="stat-value">${avg}%</div>
              <div class="stat-label">Overall average</div>
              <div class="stat-sub">Grade ${grade(avg)}</div>
            </div>
          </div>
          <div class="card stat-block">
            <div class="stat-icon">📋</div>
            <div>
              <div class="stat-value">${myLeaves.length}</div>
              <div class="stat-label">Leave applications</div>
              <div class="stat-sub">${myLeaves.filter((l) => l.status === "pending").length} pending</div>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="section-label">Mark sheet — ${esc(s.class)}</div>
          <div style="overflow-x:auto;">
            <table>
              <thead><tr><th>Subject</th><th style="text-align:right;">Obtained</th><th style="text-align:right;">Total</th><th style="text-align:right;">%</th><th style="text-align:right;">Grade</th></tr></thead>
              <tbody>
                ${s.subjects.map((sub) => `
                  <tr>
                    <td>${esc(sub.name)}</td>
                    <td class="num">${sub.obtained}</td>
                    <td class="num" style="opacity:.6;">${sub.total}</td>
                    <td class="num">${pct(sub.obtained, sub.total)}%</td>
                    <td class="num" style="font-weight:600; color:var(--ink);">${grade(pct(sub.obtained, sub.total))}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>`;
    } else if (studentTab === "apply") {
      body = `
        <div class="card" style="max-width:520px;">
          <div class="section-label">New leave application</div>
          <div style="display:grid; gap:12px;">
            <div class="grid-2">
              <div><label class="field-label">From</label><input type="date" id="leaveFrom" /></div>
              <div><label class="field-label">To</label><input type="date" id="leaveTo" /></div>
            </div>
            <div>
              <label class="field-label">Reason</label>
              <textarea id="leaveReason" rows="4" placeholder="Briefly explain the reason for leave"></textarea>
            </div>
            <button class="btn btn-primary" id="submitLeaveBtn" style="justify-content:center;" disabled>Submit application</button>
            <div id="submitMsg" style="font-size:13px; color:var(--ink);"></div>
          </div>
        </div>`;
    } else if (studentTab === "myleaves") {
      if (myLeaves.length === 0) {
        body = `<div class="card"><div style="font-size:14px; opacity:.7;">No leave applications yet. Use "Apply for Leave" to submit one.</div></div>`;
      } else {
        body = `<div style="display:grid; gap:12px;">
          ${myLeaves.map((l) => `
            <div class="card">
              <div class="flex-between">
                <div>
                  <div style="font-weight:600; font-size:14.5px;">${esc(l.from)} → ${esc(l.to)}</div>
                  <div style="font-size:13.5px; opacity:.75; margin-top:4px;">${esc(l.reason)}</div>
                  <div style="font-size:11.5px; opacity:.5; margin-top:6px;">Applied on ${esc(l.appliedOn)}</div>
                </div>
                ${stampHtml(l.status)}
              </div>
            </div>`).join("")}
        </div>`;
      }
    }

    app.innerHTML = `<div class="container">${tabsHtml}${body}</div>`;

    document.querySelectorAll(".tab").forEach((btn) => {
      btn.addEventListener("click", () => { studentTab = btn.getAttribute("data-tab"); render(); });
    });

    if (studentTab === "apply") {
      const fromEl = document.getElementById("leaveFrom");
      const toEl = document.getElementById("leaveTo");
      const reasonEl = document.getElementById("leaveReason");
      const submitBtn = document.getElementById("submitLeaveBtn");
      function checkValid() {
        submitBtn.disabled = !(fromEl.value && toEl.value && reasonEl.value.trim());
      }
      [fromEl, toEl, reasonEl].forEach((el) => el.addEventListener("input", checkValid));
      submitBtn.addEventListener("click", () => {
        if (!fromEl.value || !toEl.value || !reasonEl.value.trim()) return;
        data.leaves.push({
          id: "L" + String(Date.now()).slice(-6),
          studentId: s.id, studentName: s.name, roll: s.roll, className: s.class,
          from: fromEl.value, to: toEl.value, reason: reasonEl.value.trim(),
          status: "pending", appliedOn: new Date().toISOString().slice(0, 10),
        });
        studentTab = "myleaves";
        persist();
      });
    }
  }

  // ---------- ADMIN DASHBOARD ----------
  function renderAdmin() {
    const pendingLeaves = data.leaves.filter((l) => l.status === "pending");
    const avgAttendance = Math.round(data.students.reduce((a, s) => a + s.attendance, 0) / (data.students.length || 1));

    const tabsHtml = `
      <div class="tabs">
        <button class="tab ${adminTab === "overview" ? "active" : ""}" data-atab="overview">📊 Overview</button>
        <button class="tab ${adminTab === "leaves" ? "active" : ""}" data-atab="leaves">📋 Leave Requests ${pendingLeaves.length > 0 ? `<span class="badge-count">${pendingLeaves.length}</span>` : ""}</button>
        <button class="tab ${adminTab === "students" ? "active" : ""}" data-atab="students">👥 Students &amp; Marks</button>
      </div>`;

    let body = "";
    if (adminTab === "overview") {
      body = `
        <div class="grid-4" style="margin-bottom:22px;">
          <div class="card stat-block"><div class="stat-icon">👥</div><div><div class="stat-value">${data.students.length}</div><div class="stat-label">Total students</div></div></div>
          <div class="card stat-block"><div class="stat-icon">📅</div><div><div class="stat-value">${avgAttendance}%</div><div class="stat-label">Avg. attendance</div></div></div>
          <div class="card stat-block"><div class="stat-icon">⏱</div><div><div class="stat-value">${pendingLeaves.length}</div><div class="stat-label">Pending leaves</div></div></div>
          <div class="card stat-block"><div class="stat-icon">🏫</div><div><div class="stat-value">${SCHOOL_INFO.established}</div><div class="stat-label">Established</div><div class="stat-sub">${esc(SCHOOL_INFO.principal)}</div></div></div>
        </div>
        <div class="card">
          <div class="section-label">School details</div>
          <div style="display:grid; gap:8px; font-size:14px;">
            <div><strong>Name:</strong> ${esc(SCHOOL_INFO.name)}</div>
            <div><strong>Principal:</strong> ${esc(SCHOOL_INFO.principal)}</div>
            <div><strong>Address:</strong> ${esc(SCHOOL_INFO.address)}</div>
            <div><strong>Motto:</strong> ${esc(SCHOOL_INFO.motto)}</div>
          </div>
        </div>`;
    } else if (adminTab === "leaves") {
      const list = data.leaves.slice().reverse();
      if (list.length === 0) {
        body = `<div class="card"><div style="font-size:14px; opacity:.7;">No leave applications submitted yet.</div></div>`;
      } else {
        body = `<div style="display:grid; gap:12px;">
          ${list.map((l) => `
            <div class="card">
              <div class="flex-between">
                <div>
                  <div style="font-weight:600; font-size:14.5px;">${esc(l.studentName)} <span style="font-weight:400; opacity:.6; font-size:12.5px;">(${esc(l.roll)} · ${esc(l.className)})</span></div>
                  <div style="font-size:13.5px; opacity:.8; margin-top:4px;">${esc(l.from)} → ${esc(l.to)}</div>
                  <div style="font-size:13.5px; opacity:.7; margin-top:4px;">${esc(l.reason)}</div>
                  <div style="font-size:11.5px; opacity:.5; margin-top:6px;">Applied on ${esc(l.appliedOn)}</div>
                </div>
                <div style="display:flex; flex-direction:column; align-items:flex-end; gap:10px;">
                  ${stampHtml(l.status)}
                  ${l.status === "pending" ? `
                    <div style="display:flex; gap:8px;">
                      <button class="btn btn-primary btn-sm" data-approve="${l.id}">Approve</button>
                      <button class="btn btn-danger-outline btn-sm" data-reject="${l.id}">Reject</button>
                    </div>` : ""}
                </div>
              </div>
            </div>`).join("")}
        </div>`;
      }
    } else if (adminTab === "students") {
      body = `<div style="display:grid; gap:12px;">
        ${data.students.map((s) => {
          const isEditing = editingId === s.id;
          const avgMarks = Math.round(s.subjects.reduce((a, sub) => a + pct(sub.obtained, sub.total), 0) / s.subjects.length);
          return `
          <div class="card">
            <div class="flex-between">
              <div>
                <div style="font-weight:600; font-size:15px;">${esc(s.name)}</div>
                <div style="font-size:12.5px; opacity:.6;">${esc(s.roll)} · ${esc(s.class)}</div>
              </div>
              ${isEditing
                ? `<button class="btn btn-primary btn-sm" data-save="${s.id}">Save</button>`
                : `<button class="btn btn-ghost btn-sm" data-edit="${s.id}">Edit marks &amp; attendance</button>`}
            </div>
            ${isEditing ? `
              <div style="margin-top:14px;">
                <label class="field-label">Attendance %</label>
                <input type="number" min="0" max="100" id="att_${s.id}" value="${draftAttendance !== null ? draftAttendance : s.attendance}" style="max-width:120px; margin-bottom:12px;" />
                <div style="display:grid; gap:8px;">
                  ${(draftSubjects || s.subjects).map((sub, i) => `
                    <div style="display:flex; align-items:center; gap:10px;">
                      <div style="width:110px; font-size:13px;">${esc(sub.name)}</div>
                      <input type="number" min="0" max="${sub.total}" data-mark-idx="${i}" data-mark-student="${s.id}" value="${sub.obtained}" style="max-width:90px;" />
                      <span style="font-size:12.5px; opacity:.5;">/ ${sub.total}</span>
                    </div>`).join("")}
                </div>
              </div>
            ` : `
              <div style="margin-top:12px; display:flex; gap:18px; flex-wrap:wrap; font-size:13px;">
                <div><span style="opacity:.6;">Attendance:</span> <strong>${s.attendance}%</strong></div>
                <div><span style="opacity:.6;">Average marks:</span> <strong>${avgMarks}%</strong></div>
              </div>
            `}
          </div>`;
        }).join("")}
      </div>`;
    }

    app.innerHTML = `<div class="container">${tabsHtml}${body}</div>`;

    document.querySelectorAll("[data-atab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        adminTab = btn.getAttribute("data-atab");
        editingId = null; draftSubjects = null; draftAttendance = null;
        render();
      });
    });

    if (adminTab === "leaves") {
      document.querySelectorAll("[data-approve]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-approve");
          data.leaves = data.leaves.map((l) => (l.id === id ? { ...l, status: "approved" } : l));
          persist();
        });
      });
      document.querySelectorAll("[data-reject]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-reject");
          data.leaves = data.leaves.map((l) => (l.id === id ? { ...l, status: "rejected" } : l));
          persist();
        });
      });
    }

    if (adminTab === "students") {
      document.querySelectorAll("[data-edit]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-edit");
          const s = data.students.find((x) => x.id === id);
          editingId = id;
          draftSubjects = s.subjects.map((sub) => ({ ...sub }));
          draftAttendance = s.attendance;
          render();
        });
      });
      document.querySelectorAll("[data-save]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-save");
          const attInput = document.getElementById("att_" + id);
          const attVal = Number(attInput.value);
          const markInputs = document.querySelectorAll(`[data-mark-student="${id}"]`);
          const subjects = (draftSubjects || []).map((sub) => ({ ...sub }));
          markInputs.forEach((inp) => {
            const idx = Number(inp.getAttribute("data-mark-idx"));
            subjects[idx].obtained = Number(inp.value);
          });
          data.students = data.students.map((s) => (s.id === id ? { ...s, attendance: attVal, subjects } : s));
          editingId = null; draftSubjects = null; draftAttendance = null;
          persist();
        });
      });
      // live-update draft values while typing so Save reads latest without losing state on re-render
      document.querySelectorAll("[data-mark-student]").forEach((inp) => {
        inp.addEventListener("input", () => {
          if (!draftSubjects) return;
          const idx = Number(inp.getAttribute("data-mark-idx"));
          draftSubjects[idx].obtained = Number(inp.value);
        });
      });
      const attInputEditing = document.querySelector(`[id^="att_"]`);
      if (attInputEditing) {
        attInputEditing.addEventListener("input", () => { draftAttendance = Number(attInputEditing.value); });
      }
    }
  }

  // ---------- INIT ----------
  loadData().then((d) => { data = d; render(); });
})();
