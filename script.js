
let selectedRole = "";
let currentRole = "";

const demoAccounts = {
  student: { username: "student", password: "Hakim1407", name: "دانش‌آموز" },
  teacher: { username: "teacher", password: "Hakim1406", name: "دبیر" },
  admin: { username: "admin", password: "Hakim1405", name: "مدیر" }
};

const roleNames = {
  student: "دانش‌آموز",
  teacher: "دبیر",
  admin: "مدیر"
};

const pageNames = {
  home: "داشبورد",
  grades: "نمرات",
  schedule: "برنامه هفتگی",
  homework: "تکالیف و آزمون‌ها",
  attendance: "حضور و غیاب",
  live: "کلاس آنلاین",
  management: "مدیریت سامانه"
};

let assignments = JSON.parse(localStorage.getItem("hakimAssignments") || "null") || [
  { title: "تمرین ریاضی", description: "حل تمرین‌های فصل دوم" },
  { title: "تحقیق علوم", description: "تحقیق درباره انرژی" },
  { title: "تمرین فارسی", description: "نوشتن خلاصه درس" }
];

function selectRole(role) {
  selectedRole = role;

  document.querySelectorAll(".role-btn").forEach(button => {
    button.classList.remove("selected");
  });

  const buttons = document.querySelectorAll(".role-btn");
  const index = ["student", "teacher", "admin"].indexOf(role);

  if (index >= 0) buttons[index].classList.add("selected");

  document.getElementById("loginMessage").textContent =
    "نقش " + roleNames[role] + " انتخاب شد.";
}

document.getElementById("loginForm").addEventListener("submit", function(event) {
  event.preventDefault();

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;
  const message = document.getElementById("loginMessage");

  if (!selectedRole) {
    message.textContent = "لطفاً ابتدا نقش خود را انتخاب کنید.";
    return;
  }

  const account = demoAccounts[selectedRole];

  if (username !== account.username || password !== account.password) {
    message.textContent = "نام کاربری یا رمز عبور اشتباه است.";
    return;
  }

  currentRole = selectedRole;
  openDashboard(account.name);
});

function openDashboard(name) {
  document.getElementById("loginScreen").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");

  document.getElementById("userName").textContent = name;
  document.getElementById("userRole").textContent = roleNames[currentRole];
  document.getElementById("welcomeName").textContent = name;
  document.getElementById("userAvatar").textContent = name[0];

  document.querySelectorAll(".staff-only").forEach(item => {
    item.style.display =
      currentRole === "student" ? "none" : "flex";
  });

  renderAssignments();
  showPage("home");
}

function showPage(page) {
  if (page === "management" && currentRole === "student") {
    page = "home";
  }

  document.querySelectorAll(".page").forEach(section => {
    section.classList.add("hidden");
  });

  const target = document.getElementById(page + "Page");
  if (target) target.classList.remove("hidden");

  document.querySelectorAll(".nav-item").forEach(item => {
    item.classList.toggle("active", item.dataset.page === page);
  });

  document.getElementById("pageTitle").textContent =
    pageNames[page] || "داشبورد";

  document.getElementById("sidebar").classList.remove("open");
}

document.querySelectorAll(".nav-item").forEach(item => {
  item.addEventListener("click", () => showPage(item.dataset.page));
});

function toggleSidebar() {
  document.getElementById("sidebar").classList.toggle("open");
}

function logout() {
  currentRole = "";
  selectedRole = "";

  document.getElementById("app").classList.add("hidden");
  document.getElementById("loginScreen").classList.remove("hidden");

  document.getElementById("loginForm").reset();
  document.getElementById("loginMessage").textContent = "";

  document.querySelectorAll(".role-btn").forEach(button => {
    button.classList.remove("selected");
  });
}

function connectDigitalSamba() {
  window.open(
    "https://123321wq.digitalsamba.com/hakim-live",
    "_blank",
    "noopener"
  );
}

document.getElementById("assignmentForm").addEventListener("submit", function(event) {
  event.preventDefault();

  if (currentRole === "student") return;

  const title = document.getElementById("assignmentTitle").value.trim();
  const description = document.getElementById("assignmentDescription").value.trim();

  if (!title || !description) return;

  assignments.unshift({ title, description });

  localStorage.setItem("hakimAssignments", JSON.stringify(assignments));

  this.reset();
  renderAssignments();

  alert("تکلیف با موفقیت ثبت شد.");
});

function renderAssignments() {
  const list = document.getElementById("assignmentList");
  if (!list) return;

  list.innerHTML = "";

  assignments.forEach(item => {
    const row = document.createElement("div");
    row.className = "task-item";

    const details = document.createElement("div");
    const title = document.createElement("strong");
    const description = document.createElement("p");

    title.textContent = item.title;
    description.textContent = item.description;

    details.append(title, description);

    const status = document.createElement("span");
    status.className = "status pending";
    status.textContent = "در انتظار";

    row.append(details, status);
    list.appendChild(row);
  });

  document.getElementById("taskCount").textContent = assignments.length;
}
