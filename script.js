
/* =========================================
   HAKIM SCHOOL - COMPLETE SCRIPT
========================================= */

let selectedRole = "";
let currentRole = "";

let boardInitialized = false;
let boardDrawing = false;

let grades = [];
let attendanceRecords = [];

let assignments = [
  {
    title: "تمرین ریاضی",
    subject: "ریاضی",
    type: "تکلیف",
    deadline: "۱۴۰۵/۱۰/۲۰"
  },
  {
    title: "خلاصه فصل علوم",
    subject: "علوم",
    type: "تکلیف",
    deadline: "۱۴۰۵/۱۰/۲۲"
  }
];

let classes = ["۸۰۱", "۸۰۲", "۸۰۳"];

let students = [
  { id: "801-01", name: "علی رضایی", className: "۸۰۱" },
  { id: "801-02", name: "امیر محمدی", className: "۸۰۱" },
  { id: "801-03", name: "محمد احمدی", className: "۸۰۱" },
  { id: "802-01", name: "پارسا کریمی", className: "۸۰۲" },
  { id: "802-02", name: "آرین حسینی", className: "۸۰۲" },
  { id: "802-03", name: "رضا موسوی", className: "۸۰۲" }
];

let livePermissions = {
  microphone: false,
  board: false
};

const demoAccounts = {
  student: { username: "student", password: "Hakim1407" },
  teacher: { username: "teacher", password: "Hakim1406" },
  admin: { username: "admin", password: "Hakim1405" }
};

function el(id) {
  return document.getElementById(id);
}

function safeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, function (char) {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    }[char];
  });
}

/* ذخیره اطلاعات */

function saveHakimData() {
  try {
    localStorage.setItem("hakim_students", JSON.stringify(students));
    localStorage.setItem("hakim_classes", JSON.stringify(classes));
    localStorage.setItem("hakim_grades", JSON.stringify(grades));
    localStorage.setItem("hakim_attendance", JSON.stringify(attendanceRecords));
    localStorage.setItem("hakim_assignments", JSON.stringify(assignments));
  } catch (error) {
    console.error("Save error:", error);
  }
}

function loadHakimData() {
  try {
    const savedStudents = localStorage.getItem("hakim_students");
    const savedClasses = localStorage.getItem("hakim_classes");
    const savedGrades = localStorage.getItem("hakim_grades");
    const savedAttendance = localStorage.getItem("hakim_attendance");
    const savedAssignments = localStorage.getItem("hakim_assignments");

    if (savedStudents) students = JSON.parse(savedStudents);
    if (savedClasses) classes = JSON.parse(savedClasses);
    if (savedGrades) grades = JSON.parse(savedGrades);
    if (savedAttendance) attendanceRecords = JSON.parse(savedAttendance);
    if (savedAssignments) assignments = JSON.parse(savedAssignments);
  } catch (error) {
    console.error("Load error:", error);
  }
}

/* =========================================
   LOGIN
========================================= */

function showLogin(role) {
  selectedRole = role;

  const titles = {
    student: "ورود دانش‌آموز",
    teacher: "ورود دبیر",
    admin: "ورود مدیر"
  };

  el("roleSection").hidden = true;
  el("loginSection").hidden = false;
  el("loginTitle").textContent = titles[role] || "ورود";

  el("username").value = "";
  el("password").value = "";
  el("message").textContent = "";
}

function backToRoles() {
  selectedRole = "";

  el("loginSection").hidden = true;
  el("roleSection").hidden = false;
  el("message").textContent = "";
}

function login(event) {
  event.preventDefault();

  const username = el("username").value.trim();
  const password = el("password").value;

  const account = demoAccounts[selectedRole];

  if (!account || username !== account.username || password !== account.password) {
    el("message").textContent = "نام کاربری یا رمز عبور اشتباه است.";
    return;
  }

  currentRole = selectedRole;

  el("loginSection").hidden = true;
  el("roleSection").hidden = true;

  if (currentRole === "student") {
    el("studentDashboard").hidden = false;
    showStudentPage("home");
  }

  if (currentRole === "teacher") {
    showTeacherPanel();
  }

  if (currentRole === "admin") {
    showAdminPanel();
  }
}

/* =========================================
   LOGOUT
========================================= */

function hideStaffPanels() {
  const teacher = el("teacherDashboard");
  const admin = el("adminDashboard");

  if (teacher) teacher.remove();
  if (admin) admin.remove();
}

function logout() {
  currentRole = "";
  selectedRole = "";

  const studentDashboard = el("studentDashboard");
  if (studentDashboard) studentDashboard.hidden = true;

  hideStaffPanels();

  el("loginSection").hidden = true;
  el("roleSection").hidden = false;

  if (el("username")) el("username").value = "";
  if (el("password")) el("password").value = "";
  if (el("message")) el("message").textContent = "";
}

/* =========================================
   STUDENT PANEL
========================================= */

function showStudentPage(page) {
  const pages = {
    home: "studentHome",
    grades: "gradesPage",
    schedule: "schedulePage",
    homework: "homeworkPage",
    attendance: "attendancePage",
    live: "livePage"
  };

  Object.values(pages).forEach(function (id) {
    const section = el(id);
    if (section) section.hidden = true;
  });

  const selectedPage = el(pages[page]);

  if (selectedPage) selectedPage.hidden = false;

  if (page === "homework") updateHomeworkStats();

  if (page === "live") {
    requestAnimationFrame(initializeBoard);
  }
}

/* =========================================
   HOMEWORK
========================================= */

function filterHomework(type) {
  document.querySelectorAll(".homework-card").forEach(function (card) {
    card.hidden = type !== "all" && card.dataset.type !== type;
  });
}

function markHomeworkDone(button) {
  const card = button.closest(".homework-card");

  if (!card || card.dataset.done === "true") return;

  card.dataset.done = "true";
  card.classList.add("completed");

  button.textContent = "انجام شد ✓";
  button.disabled = true;

  updateHomeworkStats();
}

function updateHomeworkStats() {
  const homework = document.querySelectorAll(
    '.homework-card[data-type="homework"]'
  );

  const exams = document.querySelectorAll(
    '.homework-card[data-type="exam"]'
  );

  const pending = document.querySelectorAll(
    '.homework-card[data-type="homework"]:not([data-done="true"])'
  );

  if (el("totalHomework")) {
    el("totalHomework").textContent = homework.length;
  }

  if (el("pendingHomework")) {
    el("pendingHomework").textContent = pending.length;
  }

  if (el("totalExams")) {
    el("totalExams").textContent = exams.length;
  }
}

/* =========================================
   ATTENDANCE FILTER
========================================= */

function filterAttendance(status) {
  document.querySelectorAll("#attendanceTable tr").forEach(function (row) {
    row.hidden = status !== "all" && row.dataset.status !== status;
  });
}

/* =========================================
   TEACHER PANEL
========================================= */

function showTeacherPanel() {
  hideStaffPanels();

  const panel = document.createElement("section");
  panel.id = "teacherDashboard";
  panel.className = "staff-dashboard";

  panel.innerHTML = `
    <div class="dashboard-header">
      <div>
        <h1>پنل دبیران</h1>
        <p>سامانه مدیریت آموزشی مدرسه حکیم</p>
      </div>
      <button onclick="logout()">خروج</button>
    </div>

    <div class="dashboard-content">
      <nav class="staff-nav">
        <button onclick="teacherSection('home')">داشبورد</button>
        <button onclick="teacherSection('classes')">کلاس‌ها</button>
        <button onclick="teacherSection('grades')">ثبت نمره</button>
        <button onclick="teacherSection('attendance')">حضور و غیاب</button>
        <button onclick="teacherSection('assignments')">تکالیف</button>
        <button onclick="teacherSection('live')">کلاس آنلاین</button>
      </nav>

      <div id="teacherContent"></div>
    </div>
  `;

  document.querySelector(".main").appendChild(panel);

  teacherSection("home");
}

function teacherSection(section) {
  const content = el("teacherContent");
  if (!content) return;

  if (section === "home") {
    content.innerHTML = `
      <h2>داشبورد دبیر</h2>
      <div class="cards">
        <div class="card">
          <h3>${classes.length}</h3>
          <p>تعداد کلاس‌ها</p>
        </div>
        <div class="card">
          <h3>${students.length}</h3>
          <p>تعداد دانش‌آموزان</p>
        </div>
        <div class="card">
          <h3>${grades.length}</h3>
          <p>نمرات ثبت‌شده</p>
        </div>
      </div>
    `;
  }

  if (section === "classes") {
    content.innerHTML = `
      <h2>کلاس‌های من</h2>
      <div class="cards">
        ${classes.map(function (className) {
          return `
            <div class="card">
              <h3>کلاس ${safeText(className)}</h3>
              <p>تعداد دانش‌آموز:
                ${students.filter(s => s.className === className).length}
              </p>
              <button onclick="showClassStudents('${safeText(className)}')">
                مشاهده دانش‌آموزان
              </button>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  if (section === "grades") {
    content.innerHTML = `
      <h2>ثبت نمره</h2>

      <form class="staff-form" onsubmit="addGrade(event)">
        <label>کلاس</label>
        <select id="gradeClass" required>
          ${classes.map(c => `<option value="${safeText(c)}">${safeText(c)}</option>`).join("")}
        </select>

        <label>دانش‌آموز</label>
        <select id="gradeStudent" required>
          ${students.map(s => `<option value="${safeText(s.id)}">${safeText(s.name)} - ${safeText(s.className)}</option>`).join("")}
        </select>

        <label>نام درس</label>
        <input id="gradeSubject" placeholder="مثلاً ریاضی" required>

        <label>نمره</label>
        <input id="gradeValue" type="number" min="0" max="20" step="0.25" required>

        <button type="submit">ثبت نمره</button>
      </form>

      <div id="gradesList"></div>
    `;

    renderGrades();
  }

  if (section === "attendance") {
    content.innerHTML = `
      <h2>ثبت حضور و غیاب</h2>

      <form class="staff-form" onsubmit="addAttendance(event)">
        <label>کلاس</label>
        <select id="attendanceClass" required>
          ${classes.map(c => `<option value="${safeText(c)}">${safeText(c)}</option>`).join("")}
        </select>

        <label>دانش‌آموز</label>
        <select id="attendanceStudent" required>
          ${students.map(s => `<option value="${safeText(s.id)}">${safeText(s.name)}</option>`).join("")}
        </select>

        <label>وضعیت</label>
        <select id="attendanceStatus">
          <option value="present">حاضر</option>
          <option value="absent">غایب</option>
          <option value="late">تأخیر</option>
        </select>

        <button type="submit">ثبت وضعیت</button>
      </form>

      <div id="attendanceList"></div>
    `;

    renderAttendance();
  }

  if (section === "assignments") {
    content.innerHTML = `
      <h2>مدیریت تکالیف</h2>

      <form class="staff-form" onsubmit="addAssignment(event)">
        <label>عنوان تکلیف</label>
        <input id="assignmentTitle" required>

        <label>درس</label>
        <input id="assignmentSubject" required>

        <label>مهلت انجام</label>
        <input id="assignmentDeadline" placeholder="۱۴۰۵/۱۰/۲۵" required>

        <button type="submit">افزودن تکلیف</button>
      </form>

      <div id="assignmentsList"></div>
    `;

    renderAssignments();
  }

  if (section === "live") {
    content.innerHTML = `
      <h2>مدیریت کلاس آنلاین</h2>

      <div class="card">
        <p>اتاق ثابت کلاس آنلاین دیجیتال سامبا</p>
        <label>
          <input type="checkbox" id="allowMic"
            ${livePermissions.microphone ? "checked" : ""}
            onchange="setLivePermission('microphone', this.checked)">
          اجازه میکروفون
        </label>

        <label>
          <input type="checkbox" id="allowBoard"
            ${livePermissions.board ? "checked" : ""}
            onchange="setLivePermission('board', this.checked)">
          اجازه استفاده از تخته
        </label>

        <button onclick="openLiveForStaff('teacher')">
          ورود به کلاس آنلاین
        </button>
      </div>
    `;
  }
}

function showClassStudents(className) {
  const list = students.filter(s => s.className === className);

  const content = el("teacherContent");
  if (!content) return;

  content.innerHTML = `
    <h2>دانش‌آموزان کلاس ${safeText(className)}</h2>
    <button onclick="teacherSection('classes')">بازگشت</button>
    <div class="cards">
      ${list.map(s => `
        <div class="card">
          <h3>${safeText(s.name)}</h3>
          <p>کد: ${safeText(s.id)}</p>
        </div>
      `).join("")}
    </div>
  `;
}

function addGrade(event) {
  event.preventDefault();

  const studentId = el("gradeStudent").value;
  const student = students.find(s => s.id === studentId);

  if (!student) return alert("دانش‌آموز پیدا نشد.");

  if (student.className !== el("gradeClass").value) {
    return alert("دانش‌آموز انتخاب‌شده متعلق به این کلاس نیست.");
  }

  const grade = Number(el("gradeValue").value);

  if (grade < 0 || grade > 20) {
    return alert("نمره باید بین صفر تا بیست باشد.");
  }

  grades.push({
    studentId,
    studentName: student.name,
    className: student.className,
    subject: el("gradeSubject").value.trim(),
    value: grade
  });

  saveHakimData();
  el("gradeSubject").value = "";
  el("gradeValue").value = "";

  renderGrades();
  alert("نمره با موفقیت ثبت شد.");
}

function renderGrades() {
  const list = el("gradesList");
  if (!list) return;

  list.innerHTML = `
    <h3>نمرات ثبت‌شده</h3>
    <table>
      <thead>
        <tr><th>دانش‌آموز</th><th>درس</th><th>نمره</th></tr>
      </thead>
      <tbody>
        ${grades.map(g => `
          <tr>
            <td>${safeText(g.studentName)}</td>
            <td>${safeText(g.subject)}</td>
            <td>${safeText(g.value)}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

function addAttendance(event) {
  event.preventDefault();

  const studentId = el("attendanceStudent").value;
  const student = students.find(s => s.id === studentId);

  if (!student) return alert("دانش‌آموز پیدا نشد.");

  if (student.className !== el("attendanceClass").value) {
    return alert("دانش‌آموز انتخاب‌شده متعلق به این کلاس نیست.");
  }

  attendanceRecords.push({
    studentId,
    studentName: student.name,
    className: student.className,
    status: el("attendanceStatus").value,
    date: new Date().toLocaleDateString("fa-IR")
  });

  saveHakimData();
  renderAttendance();

  alert("حضور و غیاب ثبت شد.");
}

function renderAttendance() {
  const list = el("attendanceList");
  if (!list) return;

  const labels = {
    present: "حاضر",
    absent: "غایب",
    late: "تأخیر"
  };

  list.innerHTML = `
    <h3>گزارش حضور و غیاب</h3>
    <table>
      <thead>
        <tr><th>دانش‌آموز</th><th>کلاس</th><th>وضعیت</th><th>تاریخ</th></tr>
      </thead>
      <tbody>
        ${attendanceRecords.map(a => `
          <tr>
            <td>${safeText(a.studentName)}</td>
            <td>${safeText(a.className)}</td>
            <td>${labels[a.status] || "نامشخص"}</td>
            <td>${safeText(a.date)}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

function addAssignment(event) {
  event.preventDefault();

  assignments.push({
    title: el("assignmentTitle").value.trim(),
    subject: el("assignmentSubject").value.trim(),
    type: "تکلیف",
    deadline: el("assignmentDeadline").value.trim()
  });

  saveHakimData();
  renderAssignments();

  alert("تکلیف اضافه شد.");
}

function renderAssignments() {
  const list = el("assignmentsList");
  if (!list) return;

  list.innerHTML = `
    <h3>فهرست تکالیف</h3>
    ${assignments.map(a => `
      <div class="card">
        <h3>${safeText(a.title)}</h3>
        <p>درس: ${safeText(a.subject)}</p>
        <p>مهلت: ${safeText(a.deadline)}</p>
      </div>
    `).join("")}
  `;
}

function setLivePermission(permission, enabled) {
  if (!["microphone", "board"].includes(permission)) return;

  livePermissions[permission] = Boolean(enabled);
}

/* =========================================
   ADMIN PANEL
========================================= */

function showAdminPanel() {
  hideStaffPanels();

  const panel = document.createElement("section");
  panel.id = "adminDashboard";
  panel.className = "staff-dashboard";

  panel.innerHTML = `
    <div class="dashboard-header">
      <div>
        <h1>پنل مدیریت</h1>
        <p>مدیریت مدرسه حکیم</p>
      </div>
      <button onclick="logout()">خروج</button>
    </div>

    <div class="dashboard-content">
      <nav class="staff-nav">
        <button onclick="adminSection('home')">داشبورد</button>
        <button onclick="adminSection('users')">کاربران</button>
        <button onclick="adminSection('classes')">کلاس‌ها</button>
        <button onclick="adminSection('records')">گزارش‌ها</button>
        <button onclick="adminSection('live')">کلاس آنلاین</button>
      </nav>

      <div id="adminContent"></div>
    </div>
  `;

  document.querySelector(".main").appendChild(panel);

  adminSection("home");
}

function adminSection(section) {
  const content = el("adminContent");
  if (!content) return;

  if (section === "home") {
    content.innerHTML = `
      <h2>داشبورد مدیریت</h2>
      <div class="cards">
        <div class="card"><h3>${students.length}</h3><p>دانش‌آموزان</p></div>
        <div class="card"><h3>${classes.length}</h3><p>کلاس‌ها</p></div>
        <div class="card"><h3>${grades.length}</h3><p>نمرات ثبت‌شده</p></div>
        <div class="card"><h3>${attendanceRecords.length}</h3><p>سوابق حضور و غیاب</p></div>
      </div>
    `;
  }

  if (section === "users") {
    content.innerHTML = `
      <h2>مدیریت کاربران</h2>
      <table>
        <thead>
          <tr><th>نام</th><th>کد</th><th>کلاس</th></tr>
        </thead>
        <tbody>
          ${students.map(s => `
            <tr>
              <td>${safeText(s.name)}</td>
              <td>${safeText(s.id)}</td>
              <td>${safeText(s.className)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;
  }

  if (section === "classes") {
    content.innerHTML = `
      <h2>مدیریت کلاس‌ها</h2>

      <form class="staff-form" onsubmit="addClass(event)">
        <label>نام کلاس جدید</label>
        <input id="newClassName" placeholder="مثلاً ۸۰۴" required>
        <button type="submit">افزودن کلاس</button>
      </form>

      <div class="cards">
        ${classes.map(c => `
          <div class="card">
            <h3>کلاس ${safeText(c)}</h3>
            <p>دانش‌آموزان:
              ${students.filter(s => s.className === c).length}
            </p>
          </div>
        `).join("")}
      </div>
    `;
  }

  if (section === "records") {
    content.innerHTML = `
      <h2>گزارش‌های مدرسه</h2>
      <div class="cards">
        <div class="card"><h3>${grades.length}</h3><p>نمرات</p></div>
        <div class="card"><h3>${attendanceRecords.length}</h3><p>سوابق حضور و غیاب</p></div>
        <div class="card"><h3>${assignments.length}</h3><p>تکالیف</p></div>
      </div>
    `;
  }

  if (section === "live") {
    content.innerHTML = `
      <h2>مدیریت کلاس آنلاین</h2>
      <div class="card">
        <p>ورود به اتاق ثابت کلاس دیجیتال سامبا</p>
        <button onclick="openLiveForStaff('admin')">
          ورود به کلاس آنلاین
        </button>
      </div>
    `;
  }
}

function addClass(event) {
  event.preventDefault();

  const name = el("newClassName").value.trim();

  if (!name) return;

  if (classes.includes(name)) {
    alert("این کلاس قبلاً ثبت شده است.");
    return;
  }

  classes.push(name);
  saveHakimData();

  adminSection("classes");
  alert("کلاس جدید اضافه شد.");
}

/* =========================================
   LIVE CLASS
========================================= */

function openLiveForStaff(role) {
  if (role !== "teacher" && role !== "admin") return;

  currentRole = role;

  hideStaffPanels();

  el("studentDashboard").hidden = false;
  showStudentPage("live");
}

function connectDigitalSamba() {
  const roomUrl = "https://123321wq.digitalsamba.com/hakim-live";

  window.open(roomUrl, "_blank", "noopener,noreferrer");
}

/* =========================================
   LIVE CHAT
========================================= */

function sendLiveMessage(event) {
  event.preventDefault();

  const input = el("chatInput");
  const messages = el("chatMessages");

  if (!input || !messages) return;

  const message = input.value.trim();
  if (!message) return;

  const item = document.createElement("div");
  item.className = "chat-message";

  const name = document.createElement("strong");
  name.textContent = currentRole === "teacher"
    ? "دبیر"
    : currentRole === "admin"
      ? "مدیر"
      : "دانش‌آموز";

  const text = document.createElement("p");
  text.textContent = message;

  item.appendChild(name);
  item.appendChild(text);

  messages.appendChild(item);
  input.value = "";

  messages.scrollTop = messages.scrollHeight;
}

/* =========================================
   SMART BOARD
========================================= */

function initializeBoard() {
  const canvas = el("liveBoard");

  if (!canvas || boardInitialized) return;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#17263D";

  function getPosition(event) {
    const rect = canvas.getBoundingClientRect();

    const touch = event.touches ? event.touches[0] : event;

    return {
      x: (touch.clientX - rect.left) * canvas.width / rect.width,
      y: (touch.clientY - rect.top) * canvas.height / rect.height
    };
  }

  function startDrawing(event) {
    event.preventDefault();
    boardDrawing = true;

    const position = getPosition(event);

    ctx.beginPath();
    ctx.moveTo(position.x, position.y);
  }

  function draw(event) {
    if (!boardDrawing) return;

    event.preventDefault();

    const position = getPosition(event);

    ctx.lineTo(position.x, position.y);
    ctx.stroke();
  }

  function stopDrawing() {
    boardDrawing = false;
    ctx.closePath();
  }

  canvas.addEventListener("mousedown", startDrawing);
  canvas.addEventListener("mousemove", draw);
  canvas.addEventListener("mouseup", stopDrawing);
  canvas.addEventListener("mouseleave", stopDrawing);

  canvas.addEventListener("touchstart", startDrawing, { passive: false });
  canvas.addEventListener("touchmove", draw, { passive: false });
  canvas.addEventListener("touchend", stopDrawing);

  boardInitialized = true;
}

function clearBoard() {
  const canvas = el("liveBoard");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

/* =========================================
   STARTUP
========================================= */

document.addEventListener("DOMContentLoaded", function () {
  loadHakimData();
  updateHomeworkStats();
});
