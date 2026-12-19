/* =====================================
   HAKIM SCHOOL - MAIN SCRIPT
===================================== */

let selectedRole = "";
let currentRole = "";

const SUPABASE_URL = "https://hyetxihayjtzkddfqoba.supabase.co";
const SUPABASE_KEY = "sb_publishable_ULGV5ssG4ukFovnWJD6e_g_yGR3dyyr";

const TEACHER_UID = "b37e4fa3-7d75-461a-a663-408d91f1f03e";

const TOKEN_FUNCTION_URL =
  "https://hyetxihayjtzkddfqoba.supabase.co/functions/v1/digital-samba-token";

const ROOM_URL = "https://123321wq.digitalsamba.com/hakim-live";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const demoAccounts = {
  student: {
    username: "student",
    password: "Hakim1407"
  },
  admin: {
    username: "admin",
    password: "Hakim1405"
  }
};

function el(id) {
  return document.getElementById(id);
}

function hideAll() {
  [
    "roleSection",
    "loginSection",
    "studentDashboard",
    "teacherDashboard",
    "adminDashboard"
  ].forEach(id => {
    el(id).hidden = true;
  });
}

function showLogin(role) {
  selectedRole = role;
  hideAll();

  el("loginSection").hidden = false;

  const titles = {
    student: "ورود دانش‌آموز",
    teacher: "ورود دبیر",
    admin: "ورود مدیر"
  };

  el("loginTitle").textContent = titles[role];
  el("message").textContent = "";
  el("username").value = "";
  el("password").value = "";
}

function backToRoles() {
  hideAll();
  el("roleSection").hidden = false;
  selectedRole = "";
}

async function login(event) {
  event.preventDefault();

  const username = el("username").value.trim();
  const password = el("password").value;

  el("message").textContent = "در حال بررسی اطلاعات...";

  try {
    if (selectedRole === "student") {
      if (
        username === demoAccounts.student.username &&
        password === demoAccounts.student.password
      ) {
        currentRole = "student";
        openDashboard("student");
        return;
      }

      throw new Error("نام کاربری یا رمز دانش‌آموز اشتباه است.");
    }

    if (selectedRole === "admin") {
      if (
        username === demoAccounts.admin.username &&
        password === demoAccounts.admin.password
      ) {
        currentRole = "admin";
        openDashboard("admin");
        return;
      }

      throw new Error("نام کاربری یا رمز مدیر اشتباه است.");
    }

    if (selectedRole === "teacher") {
      const { data, error } =
        await supabaseClient.auth.signInWithPassword({
          email: username,
          password: password
        });

      if (error) {
        throw new Error("ایمیل یا رمز دبیر اشتباه است.");
      }

      if (!data.user || data.user.id !== TEACHER_UID) {
        await supabaseClient.auth.signOut();
        throw new Error("این حساب اجازه ورود به پنل دبیر را ندارد.");
      }

      currentRole = "teacher";
      openDashboard("teacher");
    }

  } catch (error) {
    el("message").textContent =
      error.message || "ورود ناموفق بود.";
  }
}

function openDashboard(role) {
  hideAll();

  currentRole = role;

  const dashboard = {
    student: "studentDashboard",
    teacher: "teacherDashboard",
    admin: "adminDashboard"
  };

  el(dashboard[role]).hidden = false;

  if (role === "teacher") {
    renderTeacherLists();
  }
}

async function logout() {
  if (currentRole === "teacher") {
    await supabaseClient.auth.signOut();
  }

  currentRole = "";
  selectedRole = "";

  hideAll();
  el("roleSection").hidden = false;
}

/* =====================================
   STUDENT PAGES
===================================== */

function showStudentPage(page, button) {
  document.querySelectorAll("#studentDashboard .page")
    .forEach(item => item.hidden = true);

  const target = el("student-" + page);

  if (target) target.hidden = false;

  document.querySelectorAll("#studentDashboard .tabs button")
    .forEach(btn => btn.classList.remove("active"));

  if (button) button.classList.add("active");
}

/* =====================================
   TEACHER AND ADMIN PAGES
===================================== */

function showStaffPage(role, page, button) {
  const dashboard = el(role + "Dashboard");

  dashboard.querySelectorAll(".page")
    .forEach(item => item.hidden = true);

  const target = el(role + "-" + page);

  if (target) target.hidden = false;

  dashboard.querySelectorAll(".tabs button")
    .forEach(btn => btn.classList.remove("active"));

  if (button) button.classList.add("active");

  if (role === "teacher") {
    renderTeacherLists();
  }
}

/* =====================================
   LOCAL DATA
===================================== */

function getStoredData(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

function saveStoredData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function addGrade() {
  const student = el("gradeStudent").value.trim();
  const subject = el("gradeSubject").value.trim();
  const value = Number(el("gradeValue").value);

  if (!student || !subject || !Number.isFinite(value) ||
      value < 0 || value > 20) {
    alert("اطلاعات نمره را درست وارد کنید.");
    return;
  }

  const grades = getStoredData("hakim_grades");

  grades.push({
    student,
    subject,
    value
  });

  saveStoredData("hakim_grades", grades);

  el("gradeStudent").value = "";
  el("gradeSubject").value = "";
  el("gradeValue").value = "";

  renderTeacherLists();
  alert("نمره ثبت شد.");
}

function addAssignment() {
  const title = el("assignmentTitle").value.trim();
  const subject = el("assignmentSubject").value.trim();
  const deadline = el("assignmentDeadline").value.trim();

  if (!title || !subject) {
    alert("عنوان تکلیف و نام درس را وارد کنید.");
    return;
  }

  const assignments = getStoredData("hakim_assignments");

  assignments.push({
    title,
    subject,
    deadline
  });

  saveStoredData("hakim_assignments", assignments);

  el("assignmentTitle").value = "";
  el("assignmentSubject").value = "";
  el("assignmentDeadline").value = "";

  renderTeacherLists();
  alert("تکلیف ثبت شد.");
}

function addAttendance() {
  const student = el("attendanceStudent").value.trim();
  const status = el("attendanceStatus").value;

  if (!student) {
    alert("نام دانش‌آموز را وارد کنید.");
    return;
  }

  const records = getStoredData("hakim_attendance");

  records.push({
    student,
    status,
    date: new Date().toLocaleDateString("fa-IR")
  });

  saveStoredData("hakim_attendance", records);

  el("attendanceStudent").value = "";

  renderTeacherLists();
  alert("وضعیت حضور و غیاب ثبت شد.");
}

function renderTeacherLists() {
  if (!el("teacherGradeList")) return;

  const grades = getStoredData("hakim_grades");
  const assignments = getStoredData("hakim_assignments");
  const attendance = getStoredData("hakim_attendance");

  el("teacherGradeList").innerHTML = grades.map(item => `
    <article class="item">
      <strong>${escapeHTML(item.student)}</strong>
      <p>${escapeHTML(item.subject)} - نمره: ${item.value}</p>
    </article>
  `).join("");

  el("teacherAssignmentList").innerHTML = assignments.map(item => `
    <article class="item">
      <strong>${escapeHTML(item.title)}</strong>
      <p>${escapeHTML(item.subject)}</p>
      <small>مهلت: ${escapeHTML(item.deadline || "تعیین نشده")}</small>
    </article>
  `).join("");

  el("teacherAttendanceList").innerHTML = attendance.map(item => `
    <article class="item">
      <strong>${escapeHTML(item.student)}</strong>
      <p>${escapeHTML(item.status)} - ${escapeHTML(item.date)}</p>
    </article>
  `).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

/* =====================================
   DIGITAL SAMBA
   Room is activated manually on its site.
===================================== */

async function connectDigitalSamba() {
  // Demo student/admin accounts cannot receive
  // secure private-room tokens.
  if (currentRole !== "teacher") {
    alert(
      "ورود به اتاق خصوصی برای حساب‌های آزمایشی دانش‌آموز و مدیر فعال نیست. برای این کار باید حساب واقعی و احراز هویت امن ساخته شود."
    );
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
      throw new Error(
        result.error || "ساخت لینک ورود ناموفق بود."
      );
    }

    if (newWindow) {
      newWindow.location.href = result.link;
    } else {
      window.location.href = result.link;
    }

  } catch (error) {
    if (newWindow) newWindow.close();

    console.error(error);

    alert(error.message || "ورود به کلاس ناموفق بود.");
  }
}

/* =====================================
   INITIAL SETUP
===================================== */

document.addEventListener("DOMContentLoaded", () => {
  hideAll();
  el("roleSection").hidden = false;
});
