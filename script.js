
/* =========================================
   HAKIM SCHOOL - COMPLETE SCRIPT
========================================= */

let selectedRole = "";
let currentRole = "";

const SUPABASE_URL = "https://hyetxihayjtzkddfqoba.supabase.co";
const SUPABASE_KEY = "sb_publishable_ULGV5ssG4ukFovnWJD6e_g_yGR3dyyr";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const TEACHER_UID = "b37e4fa3-7d75-461a-a663-408d91f1f03e";
const ROOM_URL = "https://123321wq.digitalsamba.com/hakim-live";
const TOKEN_FUNCTION_URL =
  "https://hyetxihayjtzkddfqoba.supabase.co/functions/v1/digital-samba-token";

let grades = [];
let attendanceRecords = [];
let completedHomework = [];

let assignments = [
  { title: "تمرین ریاضی", subject: "ریاضی", type: "تکلیف", deadline: "۱۴۰۵/۱۰/۲۰" },
  { title: "خلاصه فصل علوم", subject: "علوم", type: "تکلیف", deadline: "۱۴۰۵/۱۰/۲۲" }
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

const demoAccounts = {
  student: { username: "student", password: "Hakim1407" },
  admin: { username: "admin", password: "Hakim1405" }
};

/* ابزارهای عمومی */

function el(id) {
  return document.getElementById(id);
}

function safeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

/* ذخیره اطلاعات در مرورگر */

function saveHakimData() {
  const data = {
    grades,
    attendanceRecords,
    assignments,
    classes,
    completedHomework
  };

  try {
    localStorage.setItem("hakimSchoolData", JSON.stringify(data));
  } catch (error) {
    console.error("Save error:", error);
  }
}

function loadHakimData() {
  try {
    const saved = localStorage.getItem("hakimSchoolData");
    if (!saved) return;

    const data = JSON.parse(saved);

    if (Array.isArray(data.grades)) grades = data.grades;
    if (Array.isArray(data.attendanceRecords)) attendanceRecords = data.attendanceRecords;
    if (Array.isArray(data.assignments)) assignments = data.assignments;
    if (Array.isArray(data.classes)) classes = data.classes;
    if (Array.isArray(data.completedHomework)) completedHomework = data.completedHomework;

  } catch (error) {
    console.error("Load error:", error);
  }
}

/* ورود و خروج */

function showLogin(role) {
  selectedRole = role;

  const titles = {
    student: "ورود دانش‌آموز",
    teacher: "ورود دبیر",
    admin: "ورود مدیر"
  };

  el("roleSection").hidden = true;
  el("loginSection").hidden = false;
  el("loginTitle").textContent = titles[role];
  el("message").textContent = "";
  el("username").value = "";
  el("password").value = "";
}

function backToRoles() {
  el("loginSection").hidden = true;
  el("roleSection").hidden = false;
  el("message").textContent = "";
  selectedRole = "";
}

async function login(event) {
  event.preventDefault();

  const username = el("username").value.trim();
  const password = el("password").value;

  if (selectedRole === "teacher") {
    try {
      const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: username,
        password: password
      });

      if (error || !data.user) {
        el("message").textContent = "ایمیل یا رمز عبور دبیر اشتباه است.";
        return;
      }

      if (data.user.id !== TEACHER_UID) {
        await supabaseClient.auth.signOut();
        el("message").textContent = "این حساب اجازه ورود به پنل دبیر را ندارد.";
        return;
      }

      currentRole = "teacher";
      el("loginSection").hidden = true;
      showTeacherPanel();
      return;

    } catch (error) {
      console.error(error);
      el("message").textContent = "ارتباط با سرور برقرار نشد.";
      return;
    }
  }

  const account = demoAccounts[selectedRole];

  if (
    !account ||
    username !== account.username ||
    password !== account.password
  ) {
    el("message").textContent = "نام کاربری یا رمز عبور اشتباه است.";
    return;
  }

  currentRole = selectedRole;
  el("loginSection").hidden = true;

  if (currentRole === "student") {
    hideStaffPanels();
    el("studentDashboard").hidden = false;
    showStudentPage("home");
  }

  if (currentRole === "admin") {
    showAdminPanel();
  }
}

function hideStaffPanels() {
  ["teacherDashboard", "adminDashboard"].forEach(id => {
    if (el(id)) el(id).hidden = true;
  });
}

async function logout() {
  if (currentRole === "teacher") {
    const { error } = await supabaseClient.auth.signOut();
    if (error) console.error("Sign out error:", error);
  }

  hideStaffPanels();

  if (el("studentDashboard")) {
    el("studentDashboard").hidden = true;
  }

  el("loginSection").hidden = true;
  el("roleSection").hidden = false;
  el("username").value = "";
  el("password").value = "";
  el("message").textContent = "";

  selectedRole = "";
  currentRole = "";
}

/* پنل دانش‌آموز */

function showStudentPage(page) {
  const pages = {
    home: "studentHome",
    grades: "gradesPage",
    schedule: "schedulePage",
    homework: "homeworkPage",
    attendance: "attendancePage",
    live: "livePage"
  };

  Object.values(pages).forEach(id => {
    if (el(id)) el(id).hidden = true;
  });

  if (pages[page] && el(pages[page])) {
    el(pages[page]).hidden = false;
  }

  if (page === "home") updateStudentHome();
  if (page === "grades") renderStudentGrades();
  if (page === "homework") renderStudentAssignments();
  if (page === "attendance") renderStudentAttendance();
  if (page === "live") refreshStudentLiveStatus();
}

/* صفحه اصلی دانش‌آموز */

function updateStudentHome() {
  if (el("homeworkCount")) el("homeworkCount").textContent = assignments.length;
  if (el("gradeCount")) el("gradeCount").textContent = grades.length;
  if (el("attendanceCount")) el("attendanceCount").textContent = attendanceRecords.length;
}

/* نمرات دانش‌آموز */

function renderStudentGrades() {
  const target = el("studentGrades");
  if (!target) return;

  if (!grades.length) {
    target.innerHTML = "<p class='empty-message'>هنوز نمره‌ای ثبت نشده است.</p>";
    return;
  }

  target.innerHTML = `
    <div class="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>دانش‌آموز</th>
            <th>کلاس</th>
            <th>درس</th>
            <th>نمره</th>
          </tr>
        </thead>
        <tbody>
          ${grades.map(g => `
            <tr>
              <td>${safeText(g.student)}</td>
              <td>${safeText(g.className)}</td>
              <td>${safeText(g.subject)}</td>
              <td>${safeText(g.value)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

/* تکالیف دانش‌آموز */

function renderStudentAssignments() {
  const target = el("studentAssignments");
  if (!target) return;

  if (!assignments.length) {
    target.innerHTML = "<p class='empty-message'>تکلیفی ثبت نشده است.</p>";
    updateHomeworkStats();
    return;
  }

  target.innerHTML = assignments.map((a, index) => {
    const done = completedHomework.includes(index);
    const type = a.type === "آزمون" ? "exam" : "homework";

    return `
      <div class="task-card ${done ? "completed" : ""}" data-type="${type}">
        <div>
          <h3>${safeText(a.title)}</h3>
          <p>درس: ${safeText(a.subject)}</p>
          <p>مهلت: ${safeText(a.deadline)}</p>
          <span class="task-status ${done ? "completed" : "pending"}">
            ${done ? "انجام شده" : "در انتظار انجام"}
          </span>
        </div>
        <button onclick="markHomeworkDone(${index})" ${done ? "disabled" : ""}>
          ${done ? "انجام شد" : "علامت‌گذاری به‌عنوان انجام‌شده"}
        </button>
      </div>
    `;
  }).join("");

  updateHomeworkStats();
}

function markHomeworkDone(index) {
  if (!completedHomework.includes(index)) {
    completedHomework.push(index);
  }

  saveHakimData();
  renderStudentAssignments();
}

function filterHomework(type, button) {
  document.querySelectorAll(".homework-tab").forEach(item => {
    item.classList.remove("active");
  });

  if (button) button.classList.add("active");

  document.querySelectorAll(".task-card").forEach(card => {
    card.hidden = type !== "all" && card.dataset.type !== type;
  });
}

function updateHomeworkStats() {
  const homework = assignments.filter(a => a.type !== "آزمون");
  const exams = assignments.filter(a => a.type === "آزمون");

  const pending = homework.filter(a => {
    const index = assignments.indexOf(a);
    return !completedHomework.includes(index);
  });

  if (el("totalHomework")) el("totalHomework").textContent = homework.length;
  if (el("pendingHomework")) el("pendingHomework").textContent = pending.length;
  if (el("totalExams")) el("totalExams").textContent = exams.length;
}

/* حضور و غیاب دانش‌آموز */

function renderStudentAttendance() {
  const target = el("studentAttendance");
  if (!target) return;

  if (!attendanceRecords.length) {
    target.innerHTML = "<p class='empty-message'>هنوز سابقه‌ای ثبت نشده است.</p>";
    return;
  }

  target.innerHTML = `
    <div class="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>دانش‌آموز</th>
            <th>کلاس</th>
            <th>وضعیت</th>
            <th>تاریخ</th>
          </tr>
        </thead>
        <tbody>
          ${attendanceRecords.map(a => `
            <tr class="attendance-row" data-status="${safeText(a.status)}">
              <td>${safeText(a.student)}</td>
              <td>${safeText(a.className)}</td>
              <td>${safeText(a.status)}</td>
              <td>${safeText(a.date)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function filterAttendance(type, button) {
  document.querySelectorAll(".attendance-tab").forEach(item => {
    item.classList.remove("active");
  });

  if (button) button.classList.add("active");

  document.querySelectorAll(".attendance-row").forEach(row => {
    row.hidden = type !== "all" && row.dataset.status !== type;
  });
}

/* پنل دبیر */

function showTeacherPanel() {
  if (el("studentDashboard")) el("studentDashboard").hidden = true;
  if (el("adminDashboard")) el("adminDashboard").hidden = true;

  let panel = el("teacherDashboard");

  if (!panel) {
    panel = document.createElement("main");
    panel.id = "teacherDashboard";
    panel.className = "dashboard staff-dashboard";
    document.body.appendChild(panel);
  }

  panel.hidden = false;
  renderTeacherPanel();
}

function renderTeacherPanel() {
  const panel = el("teacherDashboard");
  if (!panel) return;

  panel.innerHTML = `
    <div class="dashboard-header">
      <div>
        <h2>پنل دبیران | HAKIM SCHOOL</h2>
        <p>مدیریت امور آموزشی</p>
      </div>
      <button class="logout-button" onclick="logout()">خروج</button>
    </div>

    <div class="dashboard-content">
      <h3>خوش آمدید، دبیر گرامی</h3>

      <div class="dashboard-cards">
        <div class="dashboard-card"><h3>${classes.length}</h3><p>کلاس‌ها</p></div>
        <div class="dashboard-card"><h3>${students.length}</h3><p>دانش‌آموزان</p></div>
        <div class="dashboard-card"><h3>${grades.length}</h3><p>نمرات ثبت‌شده</p></div>
        <div class="dashboard-card"><h3>${assignments.length}</h3><p>تکالیف و آزمون‌ها</p></div>
      </div>

      <div class="staff-nav">
        <button onclick="teacherSection('classes')">کلاس‌های من</button>
        <button onclick="teacherSection('grades')">ثبت نمره</button>
        <button onclick="teacherSection('attendance')">حضور و غیاب</button>
        <button onclick="teacherSection('assignments')">تکالیف و آزمون‌ها</button>
        <button onclick="teacherSection('live')">HAKIM LIVE</button>
      </div>

      <section id="teacherContent"></section>
    </div>
  `;

  teacherSection("classes");
}

function teacherSection(section) {
  const content = el("teacherContent");
  if (!content) return;

  if (section === "classes") {
    content.innerHTML = `
      <h3>کلاس‌های من</h3>
      <div class="dashboard-cards">
        ${classes.map(c => `
          <div class="dashboard-card">
            <h3>کلاس ${safeText(c)}</h3>
            <p>${students.filter(s => s.className === c).length} دانش‌آموز</p>
            <button onclick="showClassStudents('${safeText(c)}')">مشاهده دانش‌آموزان</button>
          </div>
        `).join("")}
      </div>
      <div id="classStudents"></div>
    `;
  }

  if (section === "grades") {
    content.innerHTML = `
      <h3>ثبت نمره</h3>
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
        <input id="gradeSubject" required>

        <label>نمره از ۲۰</label>
        <input id="gradeValue" type="number" min="0" max="20" step="0.25" required>

        <button type="submit">ثبت نمره</button>
      </form>

      <h3>نمرات ثبت‌شده</h3>
      ${renderGrades()}
    `;
  }

  if (section === "attendance") {
    content.innerHTML = `
      <h3>ثبت حضور و غیاب</h3>
      <form class="staff-form" onsubmit="addAttendance(event)">
        <label>دانش‌آموز</label>
        <select id="attendanceStudent" required>
          ${students.map(s => `<option value="${safeText(s.id)}">${safeText(s.name)} - ${safeText(s.className)}</option>`).join("")}
        </select>

        <label>وضعیت</label>
        <select id="attendanceStatus">
          <option value="حاضر">حاضر</option>
          <option value="غایب">غایب</option>
          <option value="تأخیر">تأخیر</option>
        </select>

        <button type="submit">ثبت وضعیت</button>
      </form>

      ${renderAttendance()}
    `;
  }

  if (section === "assignments") {
    content.innerHTML = `
      <h3>ساخت تکلیف یا آزمون</h3>
      <form class="staff-form" onsubmit="addAssignment(event)">
        <label>عنوان</label>
        <input id="assignmentTitle" required>

        <label>درس</label>
        <input id="assignmentSubject" required>

        <label>نوع</label>
        <select id="assignmentType">
          <option value="تکلیف">تکلیف</option>
          <option value="آزمون">آزمون</option>
        </select>

        <label>مهلت</label>
        <input id="assignmentDeadline" placeholder="مثلاً ۱۴۰۵/۱۰/۲۰">

        <button type="submit">ثبت</button>
      </form>

      ${renderAssignments()}
    `;
  }

  if (section === "live") {
    content.innerHTML = `
      <div class="live-card">
        <div class="live-icon">📹</div>
        <h3>مدیریت کلاس آنلاین</h3>
        <p id="teacherLiveStatus">در حال بررسی وضعیت کلاس...</p>

        <button class="live-button" onclick="startLiveClass()">
          شروع کلاس
        </button>

        <button class="live-button" onclick="endLiveClass()">
          پایان کلاس
        </button>

        <button class="live-button" onclick="connectDigitalSamba()">
          ورود به اتاق کلاس
        </button>

        <p class="muted">
          آدرس اتاق ثابت است و با هر بار شروع کلاس تغییر نمی‌کند.
        </p>
      </div>
    `;

    refreshTeacherLiveStatus();
  }
}

function showClassStudents(className) {
  const target = el("classStudents");
  if (!target) return;

  const list = students.filter(s => s.className === className);

  target.innerHTML = `
    <h3>دانش‌آموزان کلاس ${safeText(className)}</h3>
    ${list.map(s => `
      <div class="info-card">
        <p>${safeText(s.name)} - کد: ${safeText(s.id)}</p>
      </div>
    `).join("")}
  `;
}

/* ثبت نمره */

function addGrade(event) {
  event.preventDefault();

  const student = students.find(s => s.id === el("gradeStudent").value);
  const className = el("gradeClass").value;
  const subject = el("gradeSubject").value.trim();
  const value = Number(el("gradeValue").value);

  if (!student || student.className !== className) {
    alert("دانش‌آموز انتخاب‌شده متعلق به این کلاس نیست.");
    return;
  }

  if (!subject || !Number.isFinite(value) || value < 0 || value > 20) {
    alert("اطلاعات نمره صحیح نیست.");
    return;
  }

  grades.push({
    student: student.name,
    studentId: student.id,
    className,
    subject,
    value
  });

  saveHakimData();
  renderTeacherPanel();
  teacherSection("grades");
  alert("نمره ثبت شد.");
}

/* نمایش نمرات */

function renderGrades() {
  if (!grades.length) {
    return "<p class='empty-message'>هنوز نمره‌ای ثبت نشده است.</p>";
  }

  return `
    <div class="table-wrapper">
      <table>
        <thead>
          <tr><th>دانش‌آموز</th><th>کلاس</th><th>درس</th><th>نمره</th></tr>
        </thead>
        <tbody>
          ${grades.map(g => `
            <tr>
              <td>${safeText(g.student)}</td>
              <td>${safeText(g.className)}</td>
              <td>${safeText(g.subject)}</td>
              <td>${safeText(g.value)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

/* ثبت حضور و غیاب */

function addAttendance(event) {
  event.preventDefault();

  const student = students.find(s => s.id === el("attendanceStudent").value);
  const status = el("attendanceStatus").value;

  if (!student) return;

  attendanceRecords.push({
    student: student.name,
    className: student.className,
    status,
    date: new Date().toLocaleDateString("fa-IR")
  });

  saveHakimData();
  renderTeacherPanel();
  teacherSection("attendance");
  alert("حضور و غیاب ثبت شد.");
}

function renderAttendance() {
  if (!attendanceRecords.length) {
    return "<p class='empty-message'>هنوز موردی ثبت نشده است.</p>";
  }

  return `
    <div class="table-wrapper">
      <table>
        <thead>
          <tr><th>دانش‌آموز</th><th>کلاس</th><th>وضعیت</th><th>تاریخ</th></tr>
        </thead>
        <tbody>
          ${attendanceRecords.map(a => `
            <tr>
              <td>${safeText(a.student)}</td>
              <td>${safeText(a.className)}</td>
              <td>${safeText(a.status)}</td>
              <td>${safeText(a.date)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

/* تکالیف و آزمون‌ها */

function addAssignment(event) {
  event.preventDefault();

  assignments.push({
    title: el("assignmentTitle").value.trim(),
    subject: el("assignmentSubject").value.trim(),
    type: el("assignmentType").value,
    deadline: el("assignmentDeadline").value.trim() || "تعیین نشده"
  });

  saveHakimData();
  renderTeacherPanel();
  teacherSection("assignments");
  alert("تکلیف یا آزمون ثبت شد.");
}

function renderAssignments() {
  if (!assignments.length) {
    return "<p class='empty-message'>موردی ثبت نشده است.</p>";
  }

  return `
    <div class="table-wrapper">
      <table>
        <thead>
          <tr><th>عنوان</th><th>درس</th><th>نوع</th><th>مهلت</th></tr>
        </thead>
        <tbody>
          ${assignments.map(a => `
            <tr>
              <td>${safeText(a.title)}</td>
              <td>${safeText(a.subject)}</td>
              <td>${safeText(a.type)}</td>
              <td>${safeText(a.deadline)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

/* پنل مدیر */

function showAdminPanel() {
  if (el("studentDashboard")) el("studentDashboard").hidden = true;
  if (el("teacherDashboard")) el("teacherDashboard").hidden = true;

  let panel = el("adminDashboard");

  if (!panel) {
    panel = document.createElement("main");
    panel.id = "adminDashboard";
    panel.className = "dashboard staff-dashboard";
    document.body.appendChild(panel);
  }

  panel.hidden = false;
  renderAdminPanel();
}

function renderAdminPanel() {
  const panel = el("adminDashboard");
  if (!panel) return;

  panel.innerHTML = `
    <div class="dashboard-header">
      <div>
        <h2>پنل مدیریت | HAKIM SCHOOL</h2>
        <p>مدیریت سامانه آموزشی</p>
      </div>
      <button class="logout-button" onclick="logout()">خروج</button>
    </div>

    <div class="dashboard-content">
      <h3>داشبورد مدیر</h3>

      <div class="dashboard-cards">
        <div class="dashboard-card"><h3>${students.length}</h3><p>دانش‌آموزان</p></div>
        <div class="dashboard-card"><h3>${classes.length}</h3><p>کلاس‌ها</p></div>
        <div class="dashboard-card"><h3>${grades.length}</h3><p>نمرات</p></div>
        <div class="dashboard-card"><h3>${attendanceRecords.length}</h3><p>سوابق حضور و غیاب</p></div>
      </div>

      <div class="staff-nav">
        <button onclick="adminSection('overview')">گزارش کلی</button>
        <button onclick="adminSection('users')">کاربران</button>
        <button onclick="adminSection('classes')">کلاس‌ها</button>
        <button onclick="adminSection('records')">نظارت بر عملکرد</button>
        <button onclick="adminSection('live')">HAKIM LIVE</button>
      </div>

      <section id="adminContent"></section>
    </div>
  `;

  adminSection("overview");
}

function adminSection(section) {
  const content = el("adminContent");
  if (!content) return;

  if (section === "overview") {
    content.innerHTML = `
      <h3>گزارش کلی</h3>
      <div class="info-card">
        <p>تعداد دانش‌آموزان: ${students.length}</p>
        <p>تعداد کلاس‌ها: ${classes.length}</p>
        <p>تعداد نمرات ثبت‌شده: ${grades.length}</p>
        <p>تعداد تکالیف و آزمون‌ها: ${assignments.length}</p>
      </div>
    `;
  }

  if (section === "users") {
    content.innerHTML = `
      <h3>کاربران سامانه</h3>
      ${students.map(s => `
        <div class="info-card">
          ${safeText(s.name)} - کلاس ${safeText(s.className)}
        </div>
      `).join("")}
      <div class="info-card">دبیر سامانه</div>
      <div class="info-card">مدیر سامانه</div>
    `;
  }

  if (section === "classes") {
    content.innerHTML = `
      <h3>مدیریت کلاس‌ها</h3>
      <form class="staff-form" onsubmit="addClass(event)">
        <label>نام کلاس جدید</label>
        <input id="newClassName" required>
        <button type="submit">افزودن کلاس</button>
      </form>

      ${classes.map(c => `
        <div class="info-card">
          کلاس ${safeText(c)} - ${students.filter(s => s.className === c).length} دانش‌آموز
        </div>
      `).join("")}
    `;
  }

  if (section === "records") {
    content.innerHTML = `
      <h3>نظارت بر اطلاعات ثبت‌شده</h3>
      <p>این بخش برای مشاهده اطلاعات ثبت‌شده است.</p>
      <h4>نمرات</h4>
      ${renderGrades()}
      <h4>حضور و غیاب</h4>
      ${renderAttendance()}
    `;
  }

  if (section === "live") {
    content.innerHTML = `
      <div class="live-card">
        <h3>نظارت بر کلاس آنلاین</h3>
        <p>برای ورود به اتاق کلاس آنلاین، دکمه زیر را انتخاب کنید.</p>
        <button class="live-button" onclick="connectDigitalSamba()">ورود به کلاس</button>
      </div>
    `;
  }
}

function addClass(event) {
  event.preventDefault();

  const name = el("newClassName").value.trim();

  if (!name || classes.includes(name)) {
    alert("نام کلاس نامعتبر یا تکراری است.");
    return;
  }

  classes.push(name);
  saveHakimData();
  renderAdminPanel();
  adminSection("classes");
  alert("کلاس جدید اضافه شد.");
}

/* =========================================
   HAKIM LIVE - مدیریت کلاس آنلاین
========================================= */

async function startLiveClass() {
  if (currentRole !== "teacher") {
    alert("فقط دبیر می‌تواند کلاس را شروع کند.");
    return;
  }

  const { error } = await supabaseClient
    .from("live_class")
    .update({
      is_active: true,
      updated_at: new Date().toISOString()
    })
    .eq("id", 1);

  if (error) {
    console.error(error);
    alert("شروع کلاس انجام نشد. تنظیمات Supabase را بررسی کنید.");
    return;
  }

  alert("کلاس با موفقیت فعال شد.");
  refreshTeacherLiveStatus();
}

async function endLiveClass() {
  if (currentRole !== "teacher") {
    alert("فقط دبیر می‌تواند کلاس را تمام کند.");
    return;
  }

  const { error } = await supabaseClient
    .from("live_class")
    .update({
      is_active: false,
      updated_at: new Date().toISOString()
    })
    .eq("id", 1);

  if (error) {
    console.error(error);
    alert("پایان کلاس انجام نشد. تنظیمات Supabase را بررسی کنید.");
    return;
  }

  alert("کلاس به پایان رسید.");
  refreshTeacherLiveStatus();
}

async function refreshTeacherLiveStatus() {
  const target = el("teacherLiveStatus");
  if (!target) return;

  target.textContent = "در حال بررسی وضعیت کلاس...";

  const { data, error } = await supabaseClient
    .from("live_class")
    .select("is_active")
    .eq("id", 1)
    .single();

  if (error) {
    target.textContent = "خطا در دریافت وضعیت کلاس.";
    console.error(error);
    return;
  }

  target.textContent = data.is_active
    ? "وضعیت کلاس: فعال"
    : "وضعیت کلاس: هنوز شروع نشده است.";
}

async function refreshStudentLiveStatus() {
  const target = el("livePage");
  if (!target) return;

  target.innerHTML = `
    <div class="live-card">
      <h3>کلاس آنلاین HAKIM LIVE</h3>
      <p>در حال بررسی وضعیت کلاس...</p>
    </div>
  `;

  const { data, error } = await supabaseClient
    .from("live_class")
    .select("is_active")
    .eq("id", 1)
    .single();

  if (error) {
    target.innerHTML = `
      <div class="live-card">
        <h3>کلاس آنلاین</h3>
        <p>دریافت وضعیت کلاس با مشکل مواجه شد.</p>
        <button onclick="refreshStudentLiveStatus()">تلاش دوباره</button>
      </div>
    `;
    console.error(error);
    return;
  }

  if (data.is_active) {
    target.innerHTML = `
      <div class="live-card">
        <h3>کلاس آنلاین فعال است</h3>
        <p>دبیر کلاس را شروع کرده است. می‌توانید وارد شوید.</p>
        <button class="live-button" onclick="connectDigitalSamba()">
          ورود به کلاس آنلاین
        </button>
      </div>
    `;
  } else {
    target.innerHTML = `
      <div class="live-card">
        <h3>کلاس هنوز شروع نشده است</h3>
        <p>وقتی دبیر کلاس را شروع کند، امکان ورود برای شما فعال می‌شود.</p>
        <button onclick="refreshStudentLiveStatus()">بررسی دوباره</button>
      </div>
    `;
  }
}

/* ورود دبیر با توکن امن Digital Samba */

async function connectDigitalSamba() {
  if (currentRole !== "teacher") {
    alert("ورود امن دانش‌آموز هنوز راه‌اندازی نشده است.");
    return;
  }

  const newWindow = window.open("about:blank", "_blank");

  try {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error || !data.session) {
      throw new Error("لطفاً دوباره وارد حساب دبیر شوید.");
    }

    const response = await fetch(TOKEN_FUNCTION_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": SUPABASE_KEY,
        "Authorization": `Bearer ${data.session.access_token}`
      },
      body: JSON.stringify({})
    });

    const result = await response.json();

    if (!response.ok || !result.link) {
      throw new Error(result.error || "ساخت لینک ورود ناموفق بود.");
    }

    if (newWindow) {
      newWindow.location.href = result.link;
    } else {
      window.location.href = result.link;
    }

  } catch (error) {
    if (newWindow) newWindow.close();
    console.error(error);
    alert(error.message || "ورود به اتاق ناموفق بود.");
  }
}

function openLiveForStaff(role) {
  if (role !== "teacher") return;
  connectDigitalSamba();
}

/* شروع سامانه */

document.addEventListener("DOMContentLoaded", () => {
  loadHakimData();
  updateStudentHome();
  updateHomeworkStats();
});

/* به‌روزرسانی خودکار وضعیت کلاس هر ۵ ثانیه */

setInterval(() => {
  if (currentRole === "student" && el("livePage") && !el("livePage").hidden) {
    refreshStudentLiveStatus();
  }

  if (currentRole === "teacher" && el("teacherLiveStatus")) {
    refreshTeacherLiveStatus();
  }
}, 5000);
