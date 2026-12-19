
let selectedRole = "";

function showLogin(role) {
  selectedRole = role;

  const titles = {
    student: "ورود دانش‌آموز",
    teacher: "ورود دبیر",
    admin: "ورود مدیر"
  };

  document.getElementById("roleSection").hidden = true;
  document.getElementById("loginSection").hidden = false;

  document.getElementById("loginTitle").textContent = titles[role];
  document.getElementById("message").textContent = "";
}

function backToRoles() {
  document.getElementById("loginSection").hidden = true;
  document.getElementById("roleSection").hidden = false;

  document.getElementById("username").value = "";
  document.getElementById("password").value = "";
}

function login(event) {
  event.preventDefault();

  if (selectedRole === "student") {
    document.getElementById("roleSection").hidden = true;
    document.getElementById("loginSection").hidden = true;
    document.getElementById("studentDashboard").hidden = false;

    document.querySelector(".header").style.display = "none";
    document.querySelector("footer").style.display = "none";

    showStudentPage("home");
    return;
  }

  document.getElementById("message").textContent =
    "پنل این بخش هنوز ساخته نشده است.";
}

function showStudentPage(page) {
  const pages = {
    home: "studentHome",
    grades: "gradesPage",
    schedule: "schedulePage",
    homework: "homeworkPage",
    attendance: "attendancePage"
  };

  Object.values(pages).forEach(function(id) {
    document.getElementById(id).hidden = true;
  });

  if (pages[page]) {
    document.getElementById(pages[page]).hidden = false;
  }

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

function filterHomework(type, button) {
  const cards = document.querySelectorAll(".task-card");

  cards.forEach(function(card) {
    card.hidden = type !== "all" && card.dataset.type !== type;
  });

  document.querySelectorAll(".homework-tab").forEach(function(tab) {
    tab.classList.remove("active");
  });

  button.classList.add("active");
}

function markHomeworkDone(button) {
  const card = button.closest(".task-card");
  const status = card.querySelector(".task-status");

  if (!status || !status.classList.contains("pending")) {
    return;
  }

  status.textContent = "انجام‌شده";
  status.classList.remove("pending");
  status.classList.add("completed");

  button.textContent = "انجام شد ✓";
  button.disabled = true;

  updateHomeworkStats();
}

function updateHomeworkStats() {
  const cards = document.querySelectorAll(
    '.task-card[data-type="homework"]'
  );

  const pending = document.querySelectorAll(
    '.task-card[data-type="homework"] .task-status.pending'
  );

  document.getElementById("totalHomework").textContent =
    cards.length.toLocaleString("fa-IR");

  document.getElementById("pendingHomework").textContent =
    pending.length.toLocaleString("fa-IR");
}

/* فیلتر حضور و غیاب */

function filterAttendance(type, button) {
  const rows = document.querySelectorAll(".attendance-row");

  rows.forEach(function(row) {
    const status = row.dataset.status;

    row.hidden = type !== "all" && status !== type;
  });

  document.querySelectorAll(".attendance-tab").forEach(function(tab) {
    tab.classList.remove("active");
  });

  button.classList.add("active");
}

function logout() {
  document.getElementById("studentDashboard").hidden = true;
  document.getElementById("roleSection").hidden = false;
  document.getElementById("loginSection").hidden = true;

  document.querySelector(".header").style.display = "flex";
  document.querySelector("footer").style.display = "block";

  document.getElementById("username").value = "";
  document.getElementById("password").value = "";
  document.getElementById("message").textContent = "";

  selectedRole = "";

  showStudentPage("home");
}
