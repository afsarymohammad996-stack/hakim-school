
let selectedRole = "";
let currentRole = "";
let currentStudentName = "";

const demoAccounts = {
  student: {
    username: "student",
    password: "Hakim1407",
    name: "دانش‌آموز نمونه"
  },
  teacher: {
    username: "teacher",
    password: "Hakim1406",
    name: "دبیر"
  },
  admin: {
    username: "admin",
    password: "Hakim1405",
    name: "مدیر"
  }
};

const pageNames = {
  home: "داشبورد",
  grades: "نمرات و کارنامه من",
  schedule: "برنامه هفتگی من",
  attendance: "حضور و غیاب من",
  homework: "تکالیف و آزمون‌ها",
  management: "مدیریت آموزشی",
  live: "حکیم لایو"
};

function loadData(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

let grades = loadData("hakimGrades");
let attendanceRecords = loadData("hakimAttendance");
let assignments = loadData("hakimAssignments");

function saveData() {
  localStorage.setItem("hakimGrades", JSON.stringify(grades));
  localStorage.setItem("hakimAttendance", JSON.stringify(attendanceRecords));
  localStorage.setItem("hakimAssignments", JSON.stringify(assignments));
}

function selectRole(role) {
  selectedRole = role;

  document.querySelectorAll(".role-btn").forEach(button => {
    button.classList.remove("selected");
  });

  const index = ["student", "teacher", "admin"].indexOf(role);
  document.querySelectorAll(".role-btn")[index]?.classList.add("selected");

  document.getElementById("loginMessage").textContent =
    "نقش انتخاب‌شده: " + role;
}

document.getElementById("loginForm").addEventListener("submit", function(event) {
  event.preventDefault();

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;
  const message = document.getElementById("loginMessage");

  if (!selectedRole) {
    message.textContent = "ابتدا نقش خود را انتخاب کنید.";
    return;
  }

  const account = demoAccounts[selectedRole];

  if (username !== account.username || password !== account.password) {
    message.textContent = "نام کاربری یا رمز عبور اشتباه است.";
    return;
  }

  currentRole = selectedRole;
  currentStudentName = selectedRole === "student" ? account.name : "";

  openDashboard(account.name);
});

function isStaff() {
  return currentRole === "teacher" || currentRole === "admin";
}

function openDashboard(name) {
  document.getElementById("loginScreen").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");

  document.getElementById("userName").textContent = name;
  document.getElementById("userRole").textContent =
    currentRole === "student" ? "دانش‌آموز" :
    currentRole === "teacher" ? "دبیر" : "مدیر";

  document.getElementById("welcomeName").textContent = name;
  document.getElementById("userAvatar").textContent = name[0];
  document.getElementById("dashboardRole").textContent =
    currentRole === "student" ? "دانش‌آموز" :
    currentRole === "teacher" ? "دبیر" : "مدیر";

  renderNavigation();
  renderAll();
  showPage("home");
}

function renderNavigation() {
  const navigation = document.getElementById("navigation");

  const studentMenus = [
    ["home", "🏠", "داشبورد"],
    ["grades", "📊", "نمرات و کارنامه من"],
    ["attendance", "✅", "حضور و غیاب من"],
    ["schedule", "📅", "برنامه هفتگی من"],
    ["live", "🎥", "حکیم لایو"]
  ];

  const staffMenus = [
    ["home", "🏠", "داشبورد"],
    ["management", "📊", "مدیریت نمرات"],
    ["management", "✅", "مدیریت حضور و غیاب"],
    ["schedule", "📅", "برنامه هفتگی"],
    ["homework", "📝", "تکالیف و آزمون‌ها"],
    ["live", "🎥", "حکیم لایو"]
  ];

  const menus = currentRole === "student" ? studentMenus : staffMenus;

  navigation.innerHTML = "";

  menus.forEach(([page, icon, label], index) => {
    const button = document.createElement("button");
    button.className = "nav-item";
    button.dataset.page = page;
    button.textContent = icon + "  " + label;

    if (page === "management" && index === 2) {
      button.onclick = () => {
        showPage("management");
        document.getElementById("attendanceStudent")?.focus();
      };
    } else {
      button.onclick = () => showPage(page);
    }

    navigation.appendChild(button);
  });
}

function showPage(page) {
  const allowed = currentRole === "student"
    ? ["home", "grades", "attendance", "schedule", "live"]
    : ["home", "management", "schedule", "homework", "live"];

  if (!allowed.includes(page)) page = "home";

  document.querySelectorAll(".page").forEach(section => {
    section.classList.add("hidden");
  });

  document.getElementById(page + "Page").classList.remove("hidden");

  document.querySelectorAll(".nav-item").forEach(item => {
    item.classList.toggle("active", item.dataset.page === page);
  });

  document.getElementById("pageTitle").textContent = pageNames[page];
  document.getElementById("sidebar").classList.remove("open");

  renderAll();
}

function renderAll() {
  renderGrades();
  renderAttendance();
  renderManagementTables();
  renderAssignments();

  const ownGrades = grades.filter(item =>
    item.student === currentStudentName
  );

  const average = ownGrades.length
    ? (ownGrades.reduce((sum, item) => sum + Number(item.score), 0) /
       ownGrades.length).toFixed(2)
    : "--";

  document.getElementById("averageGrade").textContent =
    currentRole === "student" ? average : "--";

  document.getElementById("taskCount").textContent = assignments.length;
}

function cell(value) {
  const td = document.createElement("td");
  td.textContent = value;
  return td;
}

function emptyRow(table, message, count) {
  if (count) return;
  const row = document.createElement("tr");
  const td = cell(message);
  td.colSpan = 4;
  row.appendChild(td);
  table.appendChild(row);
}

function renderGrades() {
  const table = document.getElementById("gradesTable");
  table.innerHTML = "";

  const records = grades.filter(item =>
    currentRole !== "student" || item.student === currentStudentName
  );

  records.forEach(item => {
    const row = document.createElement("tr");
    row.append(
      cell(item.student),
      cell(item.subject),
      cell(item.score)
    );
    table.appendChild(row);
  });

  emptyRow(table, "هنوز نمره‌ای ثبت نشده است.", records.length);
}

function renderAttendance() {
  const table = document.getElementById("attendanceTable");
  table.innerHTML = "";

  const records = attendanceRecords.filter(item =>
    currentRole !== "student" || item.student === currentStudentName
  );

  records.forEach(item => {
    const row = document.createElement("tr");
    row.append(
      cell(item.student),
      cell(item.date),
      cell(item.status)
    );
    table.appendChild(row);
  });

  emptyRow(table, "هنوز گزارشی ثبت نشده است.", records.length);
}

function renderManagementTables() {
  const gradeTable = document.getElementById("manageGradesTable");
  const attendanceTable = document.getElementById("manageAttendanceTable");

  gradeTable.innerHTML = "";
  attendanceTable.innerHTML = "";

  if (!isStaff()) return;

  grades.forEach((item, index) => {
    const row = document.createElement("tr");
    row.append(cell(item.student), cell(item.subject), cell(item.score));

    const actions = document.createElement("td");
    actions.append(
      actionButton("ویرایش", () => editGrade(index)),
      actionButton("حذف", () => deleteGrade(index), true)
    );

    row.appendChild(actions);
    gradeTable.appendChild(row);
  });

  attendanceRecords.forEach((item, index) => {
    const row = document.createElement("tr");
    row.append(cell(item.student), cell(item.date), cell(item.status));

    const actions = document.createElement("td");
    actions.append(
      actionButton("ویرایش", () => editAttendance(index)),
      actionButton("حذف", () => deleteAttendance(index), true)
    );

    row.appendChild(actions);
    attendanceTable.appendChild(row);
  });

  emptyRow(gradeTable, "نمره‌ای ثبت نشده است.", grades.length);
  emptyRow(attendanceTable, "گزارشی ثبت نشده است.", attendanceRecords.length);
}

function actionButton(label, callback, danger = false) {
  const button = document.createElement("button");
  button.className = danger ? "table-action danger" : "table-action";
  button.textContent = label;
  button.onclick = callback;
  return button;
}

document.getElementById("gradeForm").addEventListener("submit", function(event) {
  event.preventDefault();
  if (!isStaff()) return;

  const student = document.getElementById("gradeStudent").value.trim();
  const subject = document.getElementById("gradeSubject").value.trim();
  const score = Number(document.getElementById("gradeScore").value);

  if (!student || !subject || !Number.isFinite(score) || score < 0 || score > 20) {
    alert("اطلاعات نمره معتبر نیست.");
    return;
  }

  grades.push({ student, subject, score });
  saveData();
  this.reset();
  renderAll();
  alert("نمره ثبت شد.");
});

document.getElementById("attendanceForm").addEventListener("submit", function(event) {
  event.preventDefault();
  if (!isStaff()) return;

  const student = document.getElementById("attendanceStudent").value.trim();
  const date = document.getElementById("attendanceDate").value;
  const status = document.getElementById("attendanceStatus").value;

  if (!student || !date) {
    alert("اطلاعات حضور و غیاب را کامل کنید.");
    return;
  }

  attendanceRecords.push({ student, date, status });
  saveData();
  this.reset();
  renderAll();
  alert("حضور و غیاب ثبت شد.");
});

document.getElementById("assignmentForm").addEventListener("submit", function(event) {
  event.preventDefault();
  if (!isStaff()) return;

  const title = document.getElementById("assignmentTitle").value.trim();
  const description = document.getElementById("assignmentDescription").value.trim();

  if (!title || !description) return;

  assignments.unshift({ title, description });
  saveData();
  this.reset();
  renderAll();
  alert("تکلیف ثبت شد.");
});

function editGrade(index) {
  if (!isStaff()) return;

  const score = prompt("نمره جدید از صفر تا بیست:", grades[index].score);
  if (score === null) return;

  const number = Number(score);
  if (!Number.isFinite(number) || number < 0 || number > 20) {
    alert("نمره معتبر نیست.");
    return;
  }

  grades[index].score = number;
  saveData();
  renderAll();
}

function deleteGrade(index) {
  if (!isStaff() || !confirm("نمره حذف شود؟")) return;
  grades.splice(index, 1);
  saveData();
  renderAll();
}

function editAttendance(index) {
  if (!isStaff()) return;

  const status = prompt(
    "وضعیت جدید را بنویسید: حاضر، غایب، تأخیر یا موجه",
    attendanceRecords[index].status
  );

  if (status === null) return;

  const valid = ["حاضر", "غایب", "تأخیر", "موجه"];
  if (!valid.includes(status.trim())) {
    alert("وضعیت معتبر نیست.");
    return;
  }

  attendanceRecords[index].status = status.trim();
  saveData();
  renderAll();
}

function deleteAttendance(index) {
  if (!isStaff() || !confirm("گزارش حذف شود؟")) return;
  attendanceRecords.splice(index, 1);
  saveData();
  renderAll();
}

function renderAssignments() {
  const list = document.getElementById("assignmentList");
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
    status.textContent = "فعال";

    row.append(details, status);
    list.appendChild(row);
  });
}

function toggleSidebar() {
  document.getElementById("sidebar").classList.toggle("open");
}

function connectDigitalSamba() {
  window.open(
    "https://123321wq.digitalsamba.com/hakim-live",
    "_blank",
    "noopener"
  );
}

function logout() {
  currentRole = "";
  currentStudentName = "";
  selectedRole = "";

  document.getElementById("app").classList.add("hidden");
  document.getElementById("loginScreen").classList.remove("hidden");
  document.getElementById("loginForm").reset();
  document.getElementById("loginMessage").textContent = "";

  document.querySelectorAll(".role-btn").forEach(button => {
    button.classList.remove("selected");
  });
}
