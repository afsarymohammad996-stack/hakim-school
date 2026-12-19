
/* =========================================
   HAKIM SCHOOL - COMPLETE SCRIPT
   SUPABASE AUTH VERSION
========================================= */

/* =========================================
   SUPABASE CONNECTION
========================================= */

const SUPABASE_URL = "https://hyetxihayjtzkddfqoba.supabase.co";

const SUPABASE_KEY = "sb_publishable_ULGV5ssG4ukFovnWJD6e_g_yGR3dyyr";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

/* =========================================
   GLOBAL VARIABLES
========================================= */

let selectedRole = "";
let currentRole = "";
let currentUser = null;
let currentUserProfile = null;

let liveStream = null;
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

/* =========================================
   GENERAL FUNCTIONS
========================================= */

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

/* =========================================
   LOCAL DEMO DATA
========================================= */

function saveHakimData() {
  const data = {
    grades,
    attendanceRecords,
    assignments,
    classes,
    livePermissions
  };

  try {
    localStorage.setItem(
      "hakimSchoolData",
      JSON.stringify(data)
    );
  } catch (error) {
    console.error("Save error:", error);
  }
}

function loadHakimData() {
  try {
    const saved = localStorage.getItem("hakimSchoolData");

    if (!saved) return;

    const data = JSON.parse(saved);

    if (Array.isArray(data.grades)) {
      grades = data.grades;
    }

    if (Array.isArray(data.attendanceRecords)) {
      attendanceRecords = data.attendanceRecords;
    }

    if (Array.isArray(data.assignments)) {
      assignments = data.assignments;
    }

    if (Array.isArray(data.classes)) {
      classes = data.classes;
    }

    if (data.livePermissions) {
      livePermissions = data.livePermissions;
    }

  } catch (error) {
    console.error("Load error:", error);
  }
}

/* =========================================
   LOGIN - SUPABASE AUTH
========================================= */

function showLogin(role) {
  selectedRole = role;

  const titles = {
    student: "ورود دانش‌آموز",
    teacher: "ورود دبیر",
    admin: "ورود مدیر"
  };

  if (el("roleSection")) {
    el("roleSection").hidden = true;
  }

  if (el("loginSection")) {
    el("loginSection").hidden = false;
  }

  if (el("loginTitle")) {
    el("loginTitle").textContent =
      titles[role] || "ورود";
  }

  if (el("message")) {
    el("message").textContent = "";
  }
}

function backToRoles() {
  if (el("loginSection")) {
    el("loginSection").hidden = true;
  }

  if (el("roleSection")) {
    el("roleSection").hidden = false;
  }

  if (el("message")) {
    el("message").textContent = "";
  }

  selectedRole = "";
}

async function login(event) {
  event.preventDefault();

  const email = el("username")?.value.trim();
  const password = el("password")?.value;

  const message = el("message");

  if (!email || !password || !selectedRole) {
    if (message) {
      message.textContent =
        "ایمیل، رمز عبور و نقش خود را بررسی کنید.";
    }

    return;
  }

  const submitButton = el("loginSection")?.querySelector(
    'button[type="submit"]'
  );

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = "در حال ورود...";
  }

  if (message) {
    message.textContent = "";
  }

  try {
    const { data, error } =
      await supabaseClient.auth.signInWithPassword({
        email,
        password
      });

    if (error) {
      throw error;
    }

    const { data: profile, error: profileError } =
      await supabaseClient
        .from("profiles")
        .select("id, full_name, role, class_name")
        .eq("id", data.user.id)
        .single();

    if (profileError || !profile) {
      await supabaseClient.auth.signOut();

      throw new Error(
        "پروفایل این حساب در سامانه مدرسه ثبت نشده است."
      );
    }

    if (profile.role !== selectedRole) {
      await supabaseClient.auth.signOut();

      throw new Error(
        "نقش انتخاب‌شده با حساب کاربری شما مطابقت ندارد."
      );
    }

    currentUser = data.user;
    currentUserProfile = profile;
    currentRole = profile.role;

    if (el("loginSection")) {
      el("loginSection").hidden = true;
    }

    if (currentRole === "student") {
      hideStaffPanels();

      if (el("studentDashboard")) {
        el("studentDashboard").hidden = false;
      }

      showStudentPage("home");
    }

    if (currentRole === "teacher") {
      showTeacherPanel();
    }

    if (currentRole === "admin") {
      showAdminPanel();
    }

  } catch (error) {
    console.error("Login error:", error);

    if (message) {
      message.textContent =
        error.message || "ورود انجام نشد.";
    }

  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = "ورود";
    }
  }
}

/* =========================================
   RESTORE SESSION
========================================= */

async function restoreLoginSession() {
  try {
    const { data, error } =
      await supabaseClient.auth.getSession();

    if (error) {
      throw error;
    }

    const user = data.session?.user;

    if (!user) return;

    const { data: profile, error: profileError } =
      await supabaseClient
        .from("profiles")
        .select("id, full_name, role, class_name")
        .eq("id", user.id)
        .single();

    if (profileError || !profile) {
      await supabaseClient.auth.signOut();
      return;
    }

    currentUser = user;
    currentUserProfile = profile;
    currentRole = profile.role;

    if (el("roleSection")) {
      el("roleSection").hidden = true;
    }

    if (el("loginSection")) {
      el("loginSection").hidden = true;
    }

    if (currentRole === "student") {
      if (el("studentDashboard")) {
        el("studentDashboard").hidden = false;
      }

      showStudentPage("home");
    }

    if (currentRole === "teacher") {
      showTeacherPanel();
    }

    if (currentRole === "admin") {
      showAdminPanel();
    }

  } catch (error) {
    console.error("Session restore error:", error);
  }
}

/* =========================================
   LOGOUT
========================================= */

function hideStaffPanels() {
  ["teacherDashboard", "adminDashboard"].forEach(id => {
    if (el(id)) {
      el(id).hidden = true;
    }
  });
}

async function logout() {
  stopLive();

  try {
    const { error } =
      await supabaseClient.auth.signOut();

    if (error) {
      throw error;
    }

  } catch (error) {
    console.error("Logout error:", error);
    alert("خروج از حساب با مشکل مواجه شد.");
    return;
  }

  hideStaffPanels();

  if (el("studentDashboard")) {
    el("studentDashboard").hidden = true;
  }

  if (el("loginSection")) {
    el("loginSection").hidden = true;
  }

  if (el("roleSection")) {
    el("roleSection").hidden = false;
  }

  if (el("username")) el("username").value = "";
  if (el("password")) el("password").value = "";
  if (el("message")) el("message").textContent = "";

  selectedRole = "";
  currentRole = "";
  currentUser = null;
  currentUserProfile = null;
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

  Object.values(pages).forEach(id => {
    if (el(id)) {
      el(id).hidden = true;
    }
  });

  if (pages[page] && el(pages[page])) {
    el(pages[page]).hidden = false;
  }

  if (page === "live") {
    requestAnimationFrame(initializeBoard);
  }

  if (page === "homework") {
    updateHomeworkStats();
  }
}

/* =========================================
   STUDENT HOMEWORK
========================================= */

function filterHomework(type, button) {
  document.querySelectorAll(".homework-tab").forEach(item => {
    item.classList.remove("active");
  });

  if (button) {
    button.classList.add("active");
  }

  document.querySelectorAll(".task-card").forEach(card => {
    card.hidden =
      type !== "all" && card.dataset.type !== type;
  });
}

function markHomeworkDone(button) {
  const card = button.closest(".task-card");

  if (!card) return;

  const status = card.querySelector(".task-status");

  if (status) {
    status.textContent = "انجام شده";
    status.classList.remove("pending");
    status.classList.add("completed");
  }

  button.textContent = "انجام شد";
  button.disabled = true;

  card.classList.add("completed");

  updateHomeworkStats();
}

function updateHomeworkStats() {
  const cards = [
    ...document.querySelectorAll(".task-card")
  ];

  const homework = cards.filter(
    c => c.dataset.type === "homework"
  );

  const exams = cards.filter(
    c => c.dataset.type === "exam"
  );

  const pending = homework.filter(
    c => !c.classList.contains("completed")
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
   STUDENT ATTENDANCE
========================================= */

function filterAttendance(type, button) {
  document.querySelectorAll(".attendance-tab").forEach(item => {
    item.classList.remove("active");
  });

  if (button) {
    button.classList.add("active");
  }

  document.querySelectorAll(".attendance-row").forEach(row => {
    row.hidden =
      type !== "all" && row.dataset.status !== type;
  });
}

/* =========================================
   TEACHER PANEL
========================================= */

function showTeacherPanel() {
  if (el("studentDashboard")) {
    el("studentDashboard").hidden = true;
  }

  if (el("adminDashboard")) {
    el("adminDashboard").hidden = true;
  }

  let panel = el("teacherDashboard");

  if (!panel) {
    panel = document.createElement("main");
    panel.id = "teacherDashboard";
    panel.className = "dashboard";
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
      <h2>پنل دبیران | HAKIM SCHOOL</h2>
      <button onclick="logout()">خروج</button>
    </div>

    <div class="dashboard-content">
      <h3>خوش آمدید، ${safeText(
        currentUserProfile?.full_name || "دبیر گرامی"
      )}</h3>

      <div class="dashboard-cards">
        <div class="dashboard-card">
          <h3>${classes.length}</h3>
          <p>کلاس‌ها</p>
        </div>

        <div class="dashboard-card">
          <h3>${students.length}</h3>
          <p>دانش‌آموزان</p>
        </div>

        <div class="dashboard-card">
          <h3>${grades.length}</h3>
          <p>نمرات ثبت‌شده</p>
        </div>

        <div class="dashboard-card">
          <h3>${assignments.length}</h3>
          <p>تکالیف و آزمون‌ها</p>
        </div>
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

      ${classes.map(c => `
        <div class="dashboard-card">
          <h3>کلاس ${safeText(c)}</h3>
          <p>${students.filter(s => s.className === c).length} دانش‌آموز</p>

          <button onclick="showClassStudents('${safeText(c)}')">
            مشاهده دانش‌آموزان
          </button>
        </div>
      `).join("")}

      <div id="classStudents"></div>
    `;
  }

  if (section === "grades") {
    content.innerHTML = `
      <h3>ثبت نمره</h3>

      <form class="staff-form" onsubmit="addGrade(event)">
        <label>کلاس</label>

        <select id="gradeClass" required>
          ${classes.map(c => `
            <option value="${safeText(c)}">
              ${safeText(c)}
            </option>
          `).join("")}
        </select>

        <label>دانش‌آموز</label>

        <select id="gradeStudent" required>
          ${students.map(s => `
            <option value="${safeText(s.id)}">
              ${safeText(s.name)}
            </option>
          `).join("")}
        </select>

        <label>نام درس</label>
        <input id="gradeSubject" required>

        <label>نمره از ۲۰</label>
        <input
          id="gradeValue"
          type="number"
          min="0"
          max="20"
          step="0.25"
          required
        >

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

        <select id="attendanceStudent">
          ${students.map(s => `
            <option value="${safeText(s.id)}">
              ${safeText(s.name)} - ${safeText(s.className)}
            </option>
          `).join("")}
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
        <input id="assignmentDeadline">

        <button type="submit">ثبت</button>
      </form>

      ${renderAssignments()}
    `;
  }

  if (section === "live") {
    content.innerHTML = `
      <h3>مدیریت کلاس آنلاین</h3>

      <label>
        <input
          type="checkbox"
          ${livePermissions.microphone ? "checked" : ""}
          onchange="setLivePermission('microphone', this.checked)"
        >
        اجازه استفاده دانش‌آموزان از میکروفون
      </label>

      <br>

      <label>
        <input
          type="checkbox"
          ${livePermissions.board ? "checked" : ""}
          onchange="setLivePermission('board', this.checked)"
        >
        اجازه استفاده دانش‌آموزان از تخته
      </label>

      <br><br>

      <button onclick="openLiveForStaff('teacher')">
        ورود به کلاس آنلاین
      </button>
    `;
  }
}

function showClassStudents(className) {
  const target = el("classStudents");

  if (!target) return;

  const list = students.filter(
    s => s.className === className
  );

  target.innerHTML = `
    <h3>دانش‌آموزان کلاس ${safeText(className)}</h3>

    ${list.map(s => `
      <p>
        ${safeText(s.name)} -
        ${safeText(s.id)}
      </p>
    `).join("")}
  `;
}

/* =========================================
   ADD GRADE
========================================= */

function addGrade(event) {
  event.preventDefault();

  const student = students.find(
    s => s.id === el("gradeStudent").value
  );

  const className = el("gradeClass").value;
  const subject = el("gradeSubject").value.trim();
  const value = Number(el("gradeValue").value);

  if (!student || student.className !== className) {
    alert("دانش‌آموز انتخاب‌شده متعلق به این کلاس نیست.");
    return;
  }

  if (
    !subject ||
    !Number.isFinite(value) ||
    value < 0 ||
    value > 20
  ) {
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

  teacherSection("grades");

  alert("نمره به‌صورت آزمایشی ثبت شد.");
}

function renderGrades() {
  if (!grades.length) {
    return "<p>هنوز نمره‌ای ثبت نشده است.</p>";
  }

  return `
    <div class="table-wrapper">
      <table>
        <tr>
          <th>دانش‌آموز</th>
          <th>کلاس</th>
          <th>درس</th>
          <th>نمره</th>
        </tr>

        ${grades.map(g => `
          <tr>
            <td>${safeText(g.student)}</td>
            <td>${safeText(g.className)}</td>
            <td>${safeText(g.subject)}</td>
            <td>${safeText(g.value)}</td>
          </tr>
        `).join("")}
      </table>
    </div>
  `;
}

/* =========================================
   ADD ATTENDANCE
========================================= */

function addAttendance(event) {
  event.preventDefault();

  const student = students.find(
    s => s.id === el("attendanceStudent").value
  );

  const status = el("attendanceStatus").value;

  if (!student) return;

  attendanceRecords.push({
    student: student.name,
    className: student.className,
    status,
    date: new Date().toLocaleDateString("fa-IR")
  });

  saveHakimData();

  teacherSection("attendance");

  alert("حضور و غیاب به‌صورت آزمایشی ثبت شد.");
}

function renderAttendance() {
  if (!attendanceRecords.length) {
    return "<p>هنوز موردی ثبت نشده است.</p>";
  }

  return `
    <div class="table-wrapper">
      <table>
        <tr>
          <th>دانش‌آموز</th>
          <th>کلاس</th>
          <th>وضعیت</th>
          <th>تاریخ</th>
        </tr>

        ${attendanceRecords.map(a => `
          <tr>
            <td>${safeText(a.student)}</td>
            <td>${safeText(a.className)}</td>
            <td>${safeText(a.status)}</td>
            <td>${safeText(a.date)}</td>
          </tr>
        `).join("")}
      </table>
    </div>
  `;
}

/* =========================================
   ASSIGNMENTS
========================================= */

function addAssignment(event) {
  event.preventDefault();

  assignments.push({
    title: el("assignmentTitle").value.trim(),
    subject: el("assignmentSubject").value.trim(),
    type: el("assignmentType").value,
    deadline:
      el("assignmentDeadline").value.trim() ||
      "تعیین نشده"
  });

  saveHakimData();

  teacherSection("assignments");

  alert("تکلیف یا آزمون به‌صورت آزمایشی ثبت شد.");
}

function renderAssignments() {
  if (!assignments.length) {
    return "<p>موردی ثبت نشده است.</p>";
  }

  return `
    <div class="table-wrapper">
      <table>
        <tr>
          <th>عنوان</th>
          <th>درس</th>
          <th>نوع</th>
          <th>مهلت</th>
        </tr>

        ${assignments.map(a => `
          <tr>
            <td>${safeText(a.title)}</td>
            <td>${safeText(a.subject)}</td>
            <td>${safeText(a.type)}</td>
            <td>${safeText(a.deadline)}</td>
          </tr>
        `).join("")}
      </table>
    </div>
  `;
}

function setLivePermission(type, value) {
  if (currentRole !== "teacher") return;

  livePermissions[type] = value;

  saveHakimData();
}

/* =========================================
   ADMIN PANEL
========================================= */

function showAdminPanel() {
  if (el("studentDashboard")) {
    el("studentDashboard").hidden = true;
  }

  if (el("teacherDashboard")) {
    el("teacherDashboard").hidden = true;
  }

  let panel = el("adminDashboard");

  if (!panel) {
    panel = document.createElement("main");
    panel.id = "adminDashboard";
    panel.className = "dashboard";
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
      <h2>پنل مدیریت | HAKIM SCHOOL</h2>
      <button onclick="logout()">خروج</button>
    </div>

    <div class="dashboard-content">
      <h3>
        خوش آمدید،
        ${safeText(
          currentUserProfile?.full_name || "مدیر سامانه"
        )}
      </h3>

      <div class="dashboard-cards">
        <div class="dashboard-card">
          <h3>${students.length}</h3>
          <p>دانش‌آموزان نمونه</p>
        </div>

        <div class="dashboard-card">
          <h3>${classes.length}</h3>
          <p>کلاس‌ها</p>
        </div>

        <div class="dashboard-card">
          <h3>${grades.length}</h3>
          <p>نمرات آزمایشی</p>
        </div>

        <div class="dashboard-card">
          <h3>${attendanceRecords.length}</h3>
          <p>سوابق آزمایشی حضور و غیاب</p>
        </div>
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

      <p>تعداد دانش‌آموزان نمونه: ${students.length}</p>
      <p>تعداد کلاس‌ها: ${classes.length}</p>
      <p>تعداد نمرات آزمایشی: ${grades.length}</p>
      <p>تعداد تکالیف و آزمون‌ها: ${assignments.length}</p>
    `;
  }

  if (section === "users") {
    content.innerHTML = `
      <h3>کاربران نمونه سامانه</h3>

      ${students.map(s => `
        <div class="dashboard-card">
          ${safeText(s.name)}
          - کلاس ${safeText(s.className)}
        </div>
      `).join("")}

      <p>فهرست کاربران واقعی هنوز به دیتابیس متصل نشده است.</p>
    `;
  }

  if (section === "classes") {
    content.innerHTML = `
      <h3>مدیریت کلاس‌های آزمایشی</h3>

      <form class="staff-form" onsubmit="addClass(event)">
        <label>نام کلاس جدید</label>
        <input id="newClassName" required>

        <button type="submit">افزودن کلاس</button>
      </form>

      ${classes.map(c => `
        <div class="dashboard-card">
          کلاس ${safeText(c)}
          -
          ${students.filter(s => s.className === c).length}
          دانش‌آموز نمونه
        </div>
      `).join("")}
    `;
  }

  if (section === "records") {
    content.innerHTML = `
      <h3>نظارت بر اطلاعات آزمایشی</h3>

      <h4>نمرات</h4>
      ${renderGrades()}

      <h4>حضور و غیاب</h4>
      ${renderAttendance()}
    `;
  }

  if (section === "live") {
    content.innerHTML = `
      <h3>نظارت بر کلاس آنلاین</h3>

      <p>مدیر می‌تواند وارد صفحه کلاس شود.</p>
      <p>مدیریت مجوزهای کلاس در اختیار دبیر است.</p>

      <button onclick="openLiveForStaff('admin')">
        ورود به کلاس
      </button>
    `;
  }
}

function addClass(event) {
  event.preventDefault();

  if (currentRole !== "admin") return;

  const name = el("newClassName").value.trim();

  if (!name || classes.includes(name)) {
    alert("نام کلاس نامعتبر یا تکراری است.");
    return;
  }

  classes.push(name);

  saveHakimData();

  adminSection("classes");
}

/* =========================================
   STAFF LIVE ACCESS
========================================= */

function openLiveForStaff(role) {
  if (role !== "teacher" && role !== "admin") {
    return;
  }

  currentRole = role;

  hideStaffPanels();

  if (el("studentDashboard")) {
    el("studentDashboard").hidden = false;
  }

  showStudentPage("live");
}

/* =========================================
   LIVE CAMERA AND MICROPHONE
========================================= */

async function startLive() {
  if (liveStream) return;

  if (!navigator.mediaDevices?.getUserMedia) {
    alert(
      "برای استفاده از دوربین و میکروفون، سایت باید روی HTTPS یا localhost اجرا شود."
    );
    return;
  }

  const startButton = el("startLiveButton");

  if (startButton) {
    startButton.disabled = true;
    startButton.textContent = "در حال اتصال...";
  }

  try {
    liveStream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 1280 },
        height: { ideal: 720 }
      },
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      }
    });

    const video = el("localVideo");

    if (video) {
      video.srcObject = liveStream;
      video.muted = true;
      video.hidden = false;
      await video.play();
    }

    if (el("videoPlaceholder")) {
      el("videoPlaceholder").hidden = true;
    }

    const micTrack = liveStream.getAudioTracks()[0];
    const cameraTrack = liveStream.getVideoTracks()[0];

    if (el("micButton")) {
      el("micButton").disabled = !micTrack;
      el("micButton").textContent = micTrack
        ? "قطع میکروفون"
        : "میکروفون پیدا نشد";
    }

    if (el("cameraButton")) {
      el("cameraButton").disabled = !cameraTrack;
      el("cameraButton").textContent = cameraTrack
        ? "قطع دوربین"
        : "دوربین پیدا نشد";
    }

    if (startButton) {
      startButton.disabled = false;
      startButton.textContent = "کلاس فعال است";
    }

  } catch (error) {
    console.error("Live Error:", error);

    if (liveStream) {
      liveStream.getTracks().forEach(track => track.stop());
      liveStream = null;
    }

    if (startButton) {
      startButton.disabled = false;
      startButton.textContent = "▶ شروع کلاس";
    }

    if (error.name === "NotAllowedError") {
      alert("اجازه دسترسی به دوربین یا میکروفون داده نشده است.");
    } else if (error.name === "NotFoundError") {
      alert("دوربین یا میکروفون پیدا نشد.");
    } else if (error.name === "NotReadableError") {
      alert("دوربین یا میکروفون در برنامه دیگری در حال استفاده است.");
    } else {
      alert("خطا در فعال‌سازی: " + error.name);
    }
  }
}

function toggleMic() {
  if (!liveStream) {
    alert("ابتدا کلاس را شروع کن.");
    return;
  }

  const track = liveStream.getAudioTracks()[0];

  if (!track) {
    alert("میکروفون در دسترس نیست.");
    return;
  }

  track.enabled = !track.enabled;

  if (el("micButton")) {
    el("micButton").textContent = track.enabled
      ? "قطع میکروفون"
      : "فعال‌کردن میکروفون";
  }
}

function toggleCamera() {
  if (!liveStream) {
    alert("ابتدا کلاس را شروع کن.");
    return;
  }

  const track = liveStream.getVideoTracks()[0];

  if (!track) {
    alert("دوربین در دسترس نیست.");
    return;
  }

  track.enabled = !track.enabled;

  if (el("cameraButton")) {
    el("cameraButton").textContent = track.enabled
      ? "قطع دوربین"
      : "فعال‌کردن دوربین";
  }
}

function stopLive() {
  if (liveStream) {
    liveStream.getTracks().forEach(track => track.stop());
    liveStream = null;
  }

  if (el("localVideo")) {
    el("localVideo").srcObject = null;
    el("localVideo").hidden = true;
  }

  if (el("videoPlaceholder")) {
    el("videoPlaceholder").hidden = false;
  }

  if (el("startLiveButton")) {
    el("startLiveButton").disabled = false;
    el("startLiveButton").textContent = "▶ شروع کلاس";
  }

  if (el("micButton")) {
    el("micButton").disabled = true;
    el("micButton").textContent = "🎙 میکروفون";
  }

  if (el("cameraButton")) {
    el("cameraButton").disabled = true;
    el("cameraButton").textContent = "📷 دوربین";
  }
}

/* =========================================
   LIVE CHAT - LOCAL DEMO ONLY
========================================= */

function sendLiveMessage(event) {
  event.preventDefault();

  const input = el("chatInput");
  const messages = el("chatMessages");

  if (!input || !messages || !input.value.trim()) {
    return;
  }

  const messageBox = document.createElement("div");
  messageBox.className = "chat-message";

  const name = document.createElement("strong");

  name.textContent =
    currentRole === "teacher"
      ? "دبیر"
      : currentRole === "admin"
        ? "مدیر"
        : "دانش‌آموز";

  const text = document.createElement("p");
  text.textContent = input.value.trim();

  messageBox.append(name, text);

  messages.appendChild(messageBox);

  input.value = "";
  messages.scrollTop = messages.scrollHeight;
}

/* =========================================
   SMART BOARD - LOCAL DEMO ONLY
========================================= */

function initializeBoard() {
  const canvas = el("liveBoard");

  if (!canvas || boardInitialized) return;

  const ctx = canvas.getContext("2d");

  if (!ctx) return;

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const oldCanvas = document.createElement("canvas");

    oldCanvas.width = canvas.width;
    oldCanvas.height = canvas.height;

    if (canvas.width && canvas.height) {
      oldCanvas.getContext("2d").drawImage(
        canvas,
        0,
        0
      );
    }

    canvas.width = rect.width;
    canvas.height = rect.height;

    if (oldCanvas.width && oldCanvas.height) {
      ctx.drawImage(
        oldCanvas,
        0,
        0,
        canvas.width,
        canvas.height
      );
    }
  }

  resizeCanvas();

  window.addEventListener("resize", resizeCanvas);

  function getPosition(event) {
    const rect = canvas.getBoundingClientRect();

    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };
  }

  canvas.addEventListener("pointerdown", event => {
    boardDrawing = true;

    const point = getPosition(event);

    ctx.beginPath();
    ctx.moveTo(point.x, point.y);

    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener("pointermove", event => {
    if (!boardDrawing) return;

    const point = getPosition(event);

    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#17263D";

    ctx.lineTo(point.x, point.y);
    ctx.stroke();
  });

  function stopDrawing() {
    boardDrawing = false;
    ctx.closePath();
  }

  canvas.addEventListener("pointerup", stopDrawing);
  canvas.addEventListener("pointercancel", stopDrawing);

  boardInitialized = true;
}

function clearBoard() {
  const canvas = el("liveBoard");

  if (!canvas) return;

  const ctx = canvas.getContext("2d");

  ctx.clearRect(
    0,
    0,
    canvas.width,
    canvas.height
  );
}

/* =========================================
   DIGITAL SAMBA
========================================= */

function connectDigitalSamba() {
  const roomUrl =
    "https://123321wq.digitalsamba.com/hakim-live";

  window.open(roomUrl, "_blank");
}

/* =========================================
   APPLICATION START
========================================= */

document.addEventListener("DOMContentLoaded", async () => {
  loadHakimData();

  updateHomeworkStats();

  if (el("micButton")) {
    el("micButton").disabled = true;
  }

  if (el("cameraButton")) {
    el("cameraButton").disabled = true;
  }

  await restoreLoginSession();
});
/* =========================================
   HAKIM SCHOOL - COMPLETE SCRIPT
   SUPABASE AUTH VERSION
========================================= */

/* =========================================
   SUPABASE CONNECTION
========================================= */

const SUPABASE_URL = "https://hyetxihayjtzkddfqoba.supabase.co";

const SUPABASE_KEY = "sb_publishable_ULGV5ssG4ukFovnWJD6e_g_yGR3dyyr";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

/* =========================================
   GLOBAL VARIABLES
========================================= */

let selectedRole = "";
let currentRole = "";
let currentUser = null;
let currentUserProfile = null;

let liveStream = null;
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

/* =========================================
   GENERAL FUNCTIONS
========================================= */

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

/* =========================================
   LOCAL DEMO DATA
========================================= */

function saveHakimData() {
  const data = {
    grades,
    attendanceRecords,
    assignments,
    classes,
    livePermissions
  };

  try {
    localStorage.setItem(
      "hakimSchoolData",
      JSON.stringify(data)
    );
  } catch (error) {
    console.error("Save error:", error);
  }
}

function loadHakimData() {
  try {
    const saved = localStorage.getItem("hakimSchoolData");

    if (!saved) return;

    const data = JSON.parse(saved);

    if (Array.isArray(data.grades)) {
      grades = data.grades;
    }

    if (Array.isArray(data.attendanceRecords)) {
      attendanceRecords = data.attendanceRecords;
    }

    if (Array.isArray(data.assignments)) {
      assignments = data.assignments;
    }

    if (Array.isArray(data.classes)) {
      classes = data.classes;
    }

    if (data.livePermissions) {
      livePermissions = data.livePermissions;
    }

  } catch (error) {
    console.error("Load error:", error);
  }
}

/* =========================================
   LOGIN - SUPABASE AUTH
========================================= */

function showLogin(role) {
  selectedRole = role;

  const titles = {
    student: "ورود دانش‌آموز",
    teacher: "ورود دبیر",
    admin: "ورود مدیر"
  };

  if (el("roleSection")) {
    el("roleSection").hidden = true;
  }

  if (el("loginSection")) {
    el("loginSection").hidden = false;
  }

  if (el("loginTitle")) {
    el("loginTitle").textContent =
      titles[role] || "ورود";
  }

  if (el("message")) {
    el("message").textContent = "";
  }
}

function backToRoles() {
  if (el("loginSection")) {
    el("loginSection").hidden = true;
  }

  if (el("roleSection")) {
    el("roleSection").hidden = false;
  }

  if (el("message")) {
    el("message").textContent = "";
  }

  selectedRole = "";
}

async function login(event) {
  event.preventDefault();

  const email = el("username")?.value.trim();
  const password = el("password")?.value;

  const message = el("message");

  if (!email || !password || !selectedRole) {
    if (message) {
      message.textContent =
        "ایمیل، رمز عبور و نقش خود را بررسی کنید.";
    }

    return;
  }

  const submitButton = el("loginSection")?.querySelector(
    'button[type="submit"]'
  );

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = "در حال ورود...";
  }

  if (message) {
    message.textContent = "";
  }

  try {
    const { data, error } =
      await supabaseClient.auth.signInWithPassword({
        email,
        password
      });

    if (error) {
      throw error;
    }

    const { data: profile, error: profileError } =
      await supabaseClient
        .from("profiles")
        .select("id, full_name, role, class_name")
        .eq("id", data.user.id)
        .single();

    if (profileError || !profile) {
      await supabaseClient.auth.signOut();

      throw new Error(
        "پروفایل این حساب در سامانه مدرسه ثبت نشده است."
      );
    }

    if (profile.role !== selectedRole) {
      await supabaseClient.auth.signOut();

      throw new Error(
        "نقش انتخاب‌شده با حساب کاربری شما مطابقت ندارد."
      );
    }

    currentUser = data.user;
    currentUserProfile = profile;
    currentRole = profile.role;

    if (el("loginSection")) {
      el("loginSection").hidden = true;
    }

    if (currentRole === "student") {
      hideStaffPanels();

      if (el("studentDashboard")) {
        el("studentDashboard").hidden = false;
      }

      showStudentPage("home");
    }

    if (currentRole === "teacher") {
      showTeacherPanel();
    }

    if (currentRole === "admin") {
      showAdminPanel();
    }

  } catch (error) {
    console.error("Login error:", error);

    if (message) {
      message.textContent =
        error.message || "ورود انجام نشد.";
    }

  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = "ورود";
    }
  }
}

/* =========================================
   RESTORE SESSION
========================================= */

async function restoreLoginSession() {
  try {
    const { data, error } =
      await supabaseClient.auth.getSession();

    if (error) {
      throw error;
    }

    const user = data.session?.user;

    if (!user) return;

    const { data: profile, error: profileError } =
      await supabaseClient
        .from("profiles")
        .select("id, full_name, role, class_name")
        .eq("id", user.id)
        .single();

    if (profileError || !profile) {
      await supabaseClient.auth.signOut();
      return;
    }

    currentUser = user;
    currentUserProfile = profile;
    currentRole = profile.role;

    if (el("roleSection")) {
      el("roleSection").hidden = true;
    }

    if (el("loginSection")) {
      el("loginSection").hidden = true;
    }

    if (currentRole === "student") {
      if (el("studentDashboard")) {
        el("studentDashboard").hidden = false;
      }

      showStudentPage("home");
    }

    if (currentRole === "teacher") {
      showTeacherPanel();
    }

    if (currentRole === "admin") {
      showAdminPanel();
    }

  } catch (error) {
    console.error("Session restore error:", error);
  }
}

/* =========================================
   LOGOUT
========================================= */

function hideStaffPanels() {
  ["teacherDashboard", "adminDashboard"].forEach(id => {
    if (el(id)) {
      el(id).hidden = true;
    }
  });
}

async function logout() {
  stopLive();

  try {
    const { error } =
      await supabaseClient.auth.signOut();

    if (error) {
      throw error;
    }

  } catch (error) {
    console.error("Logout error:", error);
    alert("خروج از حساب با مشکل مواجه شد.");
    return;
  }

  hideStaffPanels();

  if (el("studentDashboard")) {
    el("studentDashboard").hidden = true;
  }

  if (el("loginSection")) {
    el("loginSection").hidden = true;
  }

  if (el("roleSection")) {
    el("roleSection").hidden = false;
  }

  if (el("username")) el("username").value = "";
  if (el("password")) el("password").value = "";
  if (el("message")) el("message").textContent = "";

  selectedRole = "";
  currentRole = "";
  currentUser = null;
  currentUserProfile = null;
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

  Object.values(pages).forEach(id => {
    if (el(id)) {
      el(id).hidden = true;
    }
  });

  if (pages[page] && el(pages[page])) {
    el(pages[page]).hidden = false;
  }

  if (page === "live") {
    requestAnimationFrame(initializeBoard);
  }

  if (page === "homework") {
    updateHomeworkStats();
  }
}

/* =========================================
   STUDENT HOMEWORK
========================================= */

function filterHomework(type, button) {
  document.querySelectorAll(".homework-tab").forEach(item => {
    item.classList.remove("active");
  });

  if (button) {
    button.classList.add("active");
  }

  document.querySelectorAll(".task-card").forEach(card => {
    card.hidden =
      type !== "all" && card.dataset.type !== type;
  });
}

function markHomeworkDone(button) {
  const card = button.closest(".task-card");

  if (!card) return;

  const status = card.querySelector(".task-status");

  if (status) {
    status.textContent = "انجام شده";
    status.classList.remove("pending");
    status.classList.add("completed");
  }

  button.textContent = "انجام شد";
  button.disabled = true;

  card.classList.add("completed");

  updateHomeworkStats();
}

function updateHomeworkStats() {
  const cards = [
    ...document.querySelectorAll(".task-card")
  ];

  const homework = cards.filter(
    c => c.dataset.type === "homework"
  );

  const exams = cards.filter(
    c => c.dataset.type === "exam"
  );

  const pending = homework.filter(
    c => !c.classList.contains("completed")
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
   STUDENT ATTENDANCE
========================================= */

function filterAttendance(type, button) {
  document.querySelectorAll(".attendance-tab").forEach(item => {
    item.classList.remove("active");
  });

  if (button) {
    button.classList.add("active");
  }

  document.querySelectorAll(".attendance-row").forEach(row => {
    row.hidden =
      type !== "all" && row.dataset.status !== type;
  });
}

/* =========================================
   TEACHER PANEL
========================================= */

function showTeacherPanel() {
  if (el("studentDashboard")) {
    el("studentDashboard").hidden = true;
  }

  if (el("adminDashboard")) {
    el("adminDashboard").hidden = true;
  }

  let panel = el("teacherDashboard");

  if (!panel) {
    panel = document.createElement("main");
    panel.id = "teacherDashboard";
    panel.className = "dashboard";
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
      <h2>پنل دبیران | HAKIM SCHOOL</h2>
      <button onclick="logout()">خروج</button>
    </div>

    <div class="dashboard-content">
      <h3>خوش آمدید، ${safeText(
        currentUserProfile?.full_name || "دبیر گرامی"
      )}</h3>

      <div class="dashboard-cards">
        <div class="dashboard-card">
          <h3>${classes.length}</h3>
          <p>کلاس‌ها</p>
        </div>

        <div class="dashboard-card">
          <h3>${students.length}</h3>
          <p>دانش‌آموزان</p>
        </div>

        <div class="dashboard-card">
          <h3>${grades.length}</h3>
          <p>نمرات ثبت‌شده</p>
        </div>

        <div class="dashboard-card">
          <h3>${assignments.length}</h3>
          <p>تکالیف و آزمون‌ها</p>
        </div>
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

      ${classes.map(c => `
        <div class="dashboard-card">
          <h3>کلاس ${safeText(c)}</h3>
          <p>${students.filter(s => s.className === c).length} دانش‌آموز</p>

          <button onclick="showClassStudents('${safeText(c)}')">
            مشاهده دانش‌آموزان
          </button>
        </div>
      `).join("")}

      <div id="classStudents"></div>
    `;
  }

  if (section === "grades") {
    content.innerHTML = `
      <h3>ثبت نمره</h3>

      <form class="staff-form" onsubmit="addGrade(event)">
        <label>کلاس</label>

        <select id="gradeClass" required>
          ${classes.map(c => `
            <option value="${safeText(c)}">
              ${safeText(c)}
            </option>
          `).join("")}
        </select>

        <label>دانش‌آموز</label>

        <select id="gradeStudent" required>
          ${students.map(s => `
            <option value="${safeText(s.id)}">
              ${safeText(s.name)}
            </option>
          `).join("")}
        </select>

        <label>نام درس</label>
        <input id="gradeSubject" required>

        <label>نمره از ۲۰</label>
        <input
          id="gradeValue"
          type="number"
          min="0"
          max="20"
          step="0.25"
          required
        >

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

        <select id="attendanceStudent">
          ${students.map(s => `
            <option value="${safeText(s.id)}">
              ${safeText(s.name)} - ${safeText(s.className)}
            </option>
          `).join("")}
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
        <input id="assignmentDeadline">

        <button type="submit">ثبت</button>
      </form>

      ${renderAssignments()}
    `;
  }

  if (section === "live") {
    content.innerHTML = `
      <h3>مدیریت کلاس آنلاین</h3>

      <label>
        <input
          type="checkbox"
          ${livePermissions.microphone ? "checked" : ""}
          onchange="setLivePermission('microphone', this.checked)"
        >
        اجازه استفاده دانش‌آموزان از میکروفون
      </label>

      <br>

      <label>
        <input
          type="checkbox"
          ${livePermissions.board ? "checked" : ""}
          onchange="setLivePermission('board', this.checked)"
        >
        اجازه استفاده دانش‌آموزان از تخته
      </label>

      <br><br>

      <button onclick="openLiveForStaff('teacher')">
        ورود به کلاس آنلاین
      </button>
    `;
  }
}

function showClassStudents(className) {
  const target = el("classStudents");

  if (!target) return;

  const list = students.filter(
    s => s.className === className
  );

  target.innerHTML = `
    <h3>دانش‌آموزان کلاس ${safeText(className)}</h3>

    ${list.map(s => `
      <p>
        ${safeText(s.name)} -
        ${safeText(s.id)}
      </p>
    `).join("")}
  `;
}

/* =========================================
   ADD GRADE
========================================= */

function addGrade(event) {
  event.preventDefault();

  const student = students.find(
    s => s.id === el("gradeStudent").value
  );

  const className = el("gradeClass").value;
  const subject = el("gradeSubject").value.trim();
  const value = Number(el("gradeValue").value);

  if (!student || student.className !== className) {
    alert("دانش‌آموز انتخاب‌شده متعلق به این کلاس نیست.");
    return;
  }

  if (
    !subject ||
    !Number.isFinite(value) ||
    value < 0 ||
    value > 20
  ) {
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

  teacherSection("grades");

  alert("نمره به‌صورت آزمایشی ثبت شد.");
}

function renderGrades() {
  if (!grades.length) {
    return "<p>هنوز نمره‌ای ثبت نشده است.</p>";
  }

  return `
    <div class="table-wrapper">
      <table>
        <tr>
          <th>دانش‌آموز</th>
          <th>کلاس</th>
          <th>درس</th>
          <th>نمره</th>
        </tr>

        ${grades.map(g => `
          <tr>
            <td>${safeText(g.student)}</td>
            <td>${safeText(g.className)}</td>
            <td>${safeText(g.subject)}</td>
            <td>${safeText(g.value)}</td>
          </tr>
        `).join("")}
      </table>
    </div>
  `;
}

/* =========================================
   ADD ATTENDANCE
========================================= */

function addAttendance(event) {
  event.preventDefault();

  const student = students.find(
    s => s.id === el("attendanceStudent").value
  );

  const status = el("attendanceStatus").value;

  if (!student) return;

  attendanceRecords.push({
    student: student.name,
    className: student.className,
    status,
    date: new Date().toLocaleDateString("fa-IR")
  });

  saveHakimData();

  teacherSection("attendance");

  alert("حضور و غیاب به‌صورت آزمایشی ثبت شد.");
}

function renderAttendance() {
  if (!attendanceRecords.length) {
    return "<p>هنوز موردی ثبت نشده است.</p>";
  }

  return `
    <div class="table-wrapper">
      <table>
        <tr>
          <th>دانش‌آموز</th>
          <th>کلاس</th>
          <th>وضعیت</th>
          <th>تاریخ</th>
        </tr>

        ${attendanceRecords.map(a => `
          <tr>
            <td>${safeText(a.student)}</td>
            <td>${safeText(a.className)}</td>
            <td>${safeText(a.status)}</td>
            <td>${safeText(a.date)}</td>
          </tr>
        `).join("")}
      </table>
    </div>
  `;
}

/* =========================================
   ASSIGNMENTS
========================================= */

function addAssignment(event) {
  event.preventDefault();

  assignments.push({
    title: el("assignmentTitle").value.trim(),
    subject: el("assignmentSubject").value.trim(),
    type: el("assignmentType").value,
    deadline:
      el("assignmentDeadline").value.trim() ||
      "تعیین نشده"
  });

  saveHakimData();

  teacherSection("assignments");

  alert("تکلیف یا آزمون به‌صورت آزمایشی ثبت شد.");
}

function renderAssignments() {
  if (!assignments.length) {
    return "<p>موردی ثبت نشده است.</p>";
  }

  return `
    <div class="table-wrapper">
      <table>
        <tr>
          <th>عنوان</th>
          <th>درس</th>
          <th>نوع</th>
          <th>مهلت</th>
        </tr>

        ${assignments.map(a => `
          <tr>
            <td>${safeText(a.title)}</td>
            <td>${safeText(a.subject)}</td>
            <td>${safeText(a.type)}</td>
            <td>${safeText(a.deadline)}</td>
          </tr>
        `).join("")}
      </table>
    </div>
  `;
}

function setLivePermission(type, value) {
  if (currentRole !== "teacher") return;

  livePermissions[type] = value;

  saveHakimData();
}

/* =========================================
   ADMIN PANEL
========================================= */

function showAdminPanel() {
  if (el("studentDashboard")) {
    el("studentDashboard").hidden = true;
  }

  if (el("teacherDashboard")) {
    el("teacherDashboard").hidden = true;
  }

  let panel = el("adminDashboard");

  if (!panel) {
    panel = document.createElement("main");
    panel.id = "adminDashboard";
    panel.className = "dashboard";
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
      <h2>پنل مدیریت | HAKIM SCHOOL</h2>
      <button onclick="logout()">خروج</button>
    </div>

    <div class="dashboard-content">
      <h3>
        خوش آمدید،
        ${safeText(
          currentUserProfile?.full_name || "مدیر سامانه"
        )}
      </h3>

      <div class="dashboard-cards">
        <div class="dashboard-card">
          <h3>${students.length}</h3>
          <p>دانش‌آموزان نمونه</p>
        </div>

        <div class="dashboard-card">
          <h3>${classes.length}</h3>
          <p>کلاس‌ها</p>
        </div>

        <div class="dashboard-card">
          <h3>${grades.length}</h3>
          <p>نمرات آزمایشی</p>
        </div>

        <div class="dashboard-card">
          <h3>${attendanceRecords.length}</h3>
          <p>سوابق آزمایشی حضور و غیاب</p>
        </div>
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

      <p>تعداد دانش‌آموزان نمونه: ${students.length}</p>
      <p>تعداد کلاس‌ها: ${classes.length}</p>
      <p>تعداد نمرات آزمایشی: ${grades.length}</p>
      <p>تعداد تکالیف و آزمون‌ها: ${assignments.length}</p>
    `;
  }

  if (section === "users") {
    content.innerHTML = `
      <h3>کاربران نمونه سامانه</h3>

      ${students.map(s => `
        <div class="dashboard-card">
          ${safeText(s.name)}
          - کلاس ${safeText(s.className)}
        </div>
      `).join("")}

      <p>فهرست کاربران واقعی هنوز به دیتابیس متصل نشده است.</p>
    `;
  }

  if (section === "classes") {
    content.innerHTML = `
      <h3>مدیریت کلاس‌های آزمایشی</h3>

      <form class="staff-form" onsubmit="addClass(event)">
        <label>نام کلاس جدید</label>
        <input id="newClassName" required>

        <button type="submit">افزودن کلاس</button>
      </form>

      ${classes.map(c => `
        <div class="dashboard-card">
          کلاس ${safeText(c)}
          -
          ${students.filter(s => s.className === c).length}
          دانش‌آموز نمونه
        </div>
      `).join("")}
    `;
  }

  if (section === "records") {
    content.innerHTML = `
      <h3>نظارت بر اطلاعات آزمایشی</h3>

      <h4>نمرات</h4>
      ${renderGrades()}

      <h4>حضور و غیاب</h4>
      ${renderAttendance()}
    `;
  }

  if (section === "live") {
    content.innerHTML = `
      <h3>نظارت بر کلاس آنلاین</h3>

      <p>مدیر می‌تواند وارد صفحه کلاس شود.</p>
      <p>مدیریت مجوزهای کلاس در اختیار دبیر است.</p>

      <button onclick="openLiveForStaff('admin')">
        ورود به کلاس
      </button>
    `;
  }
}

function addClass(event) {
  event.preventDefault();

  if (currentRole !== "admin") return;

  const name = el("newClassName").value.trim();

  if (!name || classes.includes(name)) {
    alert("نام کلاس نامعتبر یا تکراری است.");
    return;
  }

  classes.push(name);

  saveHakimData();

  adminSection("classes");
}

/* =========================================
   STAFF LIVE ACCESS
========================================= */

function openLiveForStaff(role) {
  if (role !== "teacher" && role !== "admin") {
    return;
  }

  currentRole = role;

  hideStaffPanels();

  if (el("studentDashboard")) {
    el("studentDashboard").hidden = false;
  }

  showStudentPage("live");
}

/* =========================================
   LIVE CAMERA AND MICROPHONE
========================================= */

async function startLive() {
  if (liveStream) return;

  if (!navigator.mediaDevices?.getUserMedia) {
    alert(
      "برای استفاده از دوربین و میکروفون، سایت باید روی HTTPS یا localhost اجرا شود."
    );
    return;
  }

  const startButton = el("startLiveButton");

  if (startButton) {
    startButton.disabled = true;
    startButton.textContent = "در حال اتصال...";
  }

  try {
    liveStream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 1280 },
        height: { ideal: 720 }
      },
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      }
    });

    const video = el("localVideo");

    if (video) {
      video.srcObject = liveStream;
      video.muted = true;
      video.hidden = false;
      await video.play();
    }

    if (el("videoPlaceholder")) {
      el("videoPlaceholder").hidden = true;
    }

    const micTrack = liveStream.getAudioTracks()[0];
    const cameraTrack = liveStream.getVideoTracks()[0];

    if (el("micButton")) {
      el("micButton").disabled = !micTrack;
      el("micButton").textContent = micTrack
        ? "قطع میکروفون"
        : "میکروفون پیدا نشد";
    }

    if (el("cameraButton")) {
      el("cameraButton").disabled = !cameraTrack;
      el("cameraButton").textContent = cameraTrack
        ? "قطع دوربین"
        : "دوربین پیدا نشد";
    }

    if (startButton) {
      startButton.disabled = false;
      startButton.textContent = "کلاس فعال است";
    }

  } catch (error) {
    console.error("Live Error:", error);

    if (liveStream) {
      liveStream.getTracks().forEach(track => track.stop());
      liveStream = null;
    }

    if (startButton) {
      startButton.disabled = false;
      startButton.textContent = "▶ شروع کلاس";
    }

    if (error.name === "NotAllowedError") {
      alert("اجازه دسترسی به دوربین یا میکروفون داده نشده است.");
    } else if (error.name === "NotFoundError") {
      alert("دوربین یا میکروفون پیدا نشد.");
    } else if (error.name === "NotReadableError") {
      alert("دوربین یا میکروفون در برنامه دیگری در حال استفاده است.");
    } else {
      alert("خطا در فعال‌سازی: " + error.name);
    }
  }
}

function toggleMic() {
  if (!liveStream) {
    alert("ابتدا کلاس را شروع کن.");
    return;
  }

  const track = liveStream.getAudioTracks()[0];

  if (!track) {
    alert("میکروفون در دسترس نیست.");
    return;
  }

  track.enabled = !track.enabled;

  if (el("micButton")) {
    el("micButton").textContent = track.enabled
      ? "قطع میکروفون"
      : "فعال‌کردن میکروفون";
  }
}

function toggleCamera() {
  if (!liveStream) {
    alert("ابتدا کلاس را شروع کن.");
    return;
  }

  const track = liveStream.getVideoTracks()[0];

  if (!track) {
    alert("دوربین در دسترس نیست.");
    return;
  }

  track.enabled = !track.enabled;

  if (el("cameraButton")) {
    el("cameraButton").textContent = track.enabled
      ? "قطع دوربین"
      : "فعال‌کردن دوربین";
  }
}

function stopLive() {
  if (liveStream) {
    liveStream.getTracks().forEach(track => track.stop());
    liveStream = null;
  }

  if (el("localVideo")) {
    el("localVideo").srcObject = null;
    el("localVideo").hidden = true;
  }

  if (el("videoPlaceholder")) {
    el("videoPlaceholder").hidden = false;
  }

  if (el("startLiveButton")) {
    el("startLiveButton").disabled = false;
    el("startLiveButton").textContent = "▶ شروع کلاس";
  }

  if (el("micButton")) {
    el("micButton").disabled = true;
    el("micButton").textContent = "🎙 میکروفون";
  }

  if (el("cameraButton")) {
    el("cameraButton").disabled = true;
    el("cameraButton").textContent = "📷 دوربین";
  }
}

/* =========================================
   LIVE CHAT - LOCAL DEMO ONLY
========================================= */

function sendLiveMessage(event) {
  event.preventDefault();

  const input = el("chatInput");
  const messages = el("chatMessages");

  if (!input || !messages || !input.value.trim()) {
    return;
  }

  const messageBox = document.createElement("div");
  messageBox.className = "chat-message";

  const name = document.createElement("strong");

  name.textContent =
    currentRole === "teacher"
      ? "دبیر"
      : currentRole === "admin"
        ? "مدیر"
        : "دانش‌آموز";

  const text = document.createElement("p");
  text.textContent = input.value.trim();

  messageBox.append(name, text);

  messages.appendChild(messageBox);

  input.value = "";
  messages.scrollTop = messages.scrollHeight;
}

/* =========================================
   SMART BOARD - LOCAL DEMO ONLY
========================================= */

function initializeBoard() {
  const canvas = el("liveBoard");

  if (!canvas || boardInitialized) return;

  const ctx = canvas.getContext("2d");

  if (!ctx) return;

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const oldCanvas = document.createElement("canvas");

    oldCanvas.width = canvas.width;
    oldCanvas.height = canvas.height;

    if (canvas.width && canvas.height) {
      oldCanvas.getContext("2d").drawImage(
        canvas,
        0,
        0
      );
    }

    canvas.width = rect.width;
    canvas.height = rect.height;

    if (oldCanvas.width && oldCanvas.height) {
      ctx.drawImage(
        oldCanvas,
        0,
        0,
        canvas.width,
        canvas.height
      );
    }
  }

  resizeCanvas();

  window.addEventListener("resize", resizeCanvas);

  function getPosition(event) {
    const rect = canvas.getBoundingClientRect();

    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };
  }

  canvas.addEventListener("pointerdown", event => {
    boardDrawing = true;

    const point = getPosition(event);

    ctx.beginPath();
    ctx.moveTo(point.x, point.y);

    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener("pointermove", event => {
    if (!boardDrawing) return;

    const point = getPosition(event);

    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#17263D";

    ctx.lineTo(point.x, point.y);
    ctx.stroke();
  });

  function stopDrawing() {
    boardDrawing = false;
    ctx.closePath();
  }

  canvas.addEventListener("pointerup", stopDrawing);
  canvas.addEventListener("pointercancel", stopDrawing);

  boardInitialized = true;
}

function clearBoard() {
  const canvas = el("liveBoard");

  if (!canvas) return;

  const ctx = canvas.getContext("2d");

  ctx.clearRect(
    0,
    0,
    canvas.width,
    canvas.height
  );
}

/* =========================================
   DIGITAL SAMBA
========================================= */

function connectDigitalSamba() {
  const roomUrl =
    "https://123321wq.digitalsamba.com/hakim-live";

  window.open(roomUrl, "_blank");
}

/* =========================================
   APPLICATION START
========================================= */

document.addEventListener("DOMContentLoaded", async () => {
  loadHakimData();

  updateHomeworkStats();

  if (el("micButton")) {
    el("micButton").disabled = true;
  }

  if (el("cameraButton")) {
    el("cameraButton").disabled = true;
  }

  await restoreLoginSession();
});
