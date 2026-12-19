/* =====================================
   HAKIM SCHOOL - COMPLETE SCRIPT
   Educational demo + Jitsi Live
===================================== */

let currentRole = "";
let currentUser = null;
let activeClass = "";
let editingItem = null;
let currentFormType = "";
let jitsiApi = null;
let jitsiLoading = false;

const roleNames = {
  student: "دانش‌آموز",
  teacher: "دبیر",
  admin: "مدیر"
};

const accounts = {
  admin: { password: "1405", role: "admin", name: "مدیر مدرسه" },
  teacher: { password: "1234", role: "teacher", name: "دبیر مدرسه" },
  student: { password: "1111", role: "student", name: "علی رضایی", studentId: 1 }
};

let students = [
  {id:1,first:"علی",last:"رضایی",className:"هشتم ۱"},
  {id:2,first:"محمد",last:"احمدی",className:"هشتم ۱"},
  {id:3,first:"امیر",last:"کریمی",className:"هشتم ۱"},
  {id:4,first:"آرین",last:"محمدی",className:"هشتم ۱"},
  {id:5,first:"پارسا",last:"حسینی",className:"هشتم ۱"},
  {id:6,first:"مهدی",last:"جعفری",className:"هشتم ۱"},
  {id:7,first:"رضا",last:"موسوی",className:"هشتم ۱"},
  {id:8,first:"سینا",last:"قاسمی",className:"هشتم ۱"},
  {id:9,first:"امیرعلی",last:"اکبری",className:"هشتم ۱"},
  {id:10,first:"یاسین",last:"صادقی",className:"هشتم ۱"},

  {id:11,first:"محمدطاها",last:"افسری",className:"هشتم ۲"},
  {id:12,first:"آراد",last:"رحیمی",className:"هشتم ۲"},
  {id:13,first:"عرفان",last:"نجفی",className:"هشتم ۲"},
  {id:14,first:"پارسا",last:"قنبری",className:"هشتم ۲"},
  {id:15,first:"حسین",last:"مرادی",className:"هشتم ۲"},
  {id:16,first:"علی",last:"رستمی",className:"هشتم ۲"},
  {id:17,first:"کیان",last:"شریفی",className:"هشتم ۲"},
  {id:18,first:"مبین",last:"کاظمی",className:"هشتم ۲"},
  {id:19,first:"سامیار",last:"عباسی",className:"هشتم ۲"},
  {id:20,first:"طاها",last:"نوری",className:"هشتم ۲"},

  {id:21,first:"آرمین",last:"باقری",className:"هشتم ۳"},
  {id:22,first:"امیرحسین",last:"زمانی",className:"هشتم ۳"},
  {id:23,first:"اشکان",last:"بابایی",className:"هشتم ۳"},
  {id:24,first:"سجاد",last:"یزدانی",className:"هشتم ۳"},
  {id:25,first:"محمد",last:"زارعی",className:"هشتم ۳"},
  {id:26,first:"ماهان",last:"طاهری",className:"هشتم ۳"},
  {id:27,first:"شایان",last:"فلاح",className:"هشتم ۳"},
  {id:28,first:"ایلیا",last:"اسدی",className:"هشتم ۳"},
  {id:29,first:"بردیا",last:"حیدری",className:"هشتم ۳"},
  {id:30,first:"نیما",last:"جعفری",className:"هشتم ۳"}
];

let homework = [
  {id:1,title:"حل تمرین صفحه ۴۵",subject:"ریاضی",className:"هشتم ۱",date:"1405/10/25"},
  {id:2,title:"مطالعه درس پنجم",subject:"علوم",className:"هشتم ۲",date:"1405/10/26"}
];

let exams = [
  {id:1,title:"آزمون فصل سوم",subject:"علوم",className:"هشتم ۱",date:"1405/10/28"},
  {id:2,title:"آزمون درس پنجم",subject:"فارسی",className:"هشتم ۲",date:"1405/10/29"}
];

let grades = [
  {id:1,studentId:1,subject:"ریاضی",score:"۱۹",term:"نوبت اول"},
  {id:2,studentId:1,subject:"علوم",score:"۱۸",term:"نوبت اول"},
  {id:3,studentId:2,subject:"ریاضی",score:"۱۷",term:"نوبت اول"},
  {id:4,studentId:11,subject:"فارسی",score:"۲۰",term:"نوبت اول"}
];

let attendance = [
  {id:1,studentId:1,date:"1405/10/20",status:"حاضر"},
  {id:2,studentId:2,date:"1405/10/20",status:"غایب"},
  {id:3,studentId:11,date:"1405/10/20",status:"حاضر"}
];

const schedule = [
  ["شنبه","ریاضی","علوم","فارسی","عربی"],
  ["یکشنبه","زبان","مطالعات","ریاضی","ورزش"],
  ["دوشنبه","علوم","فارسی","عربی","ریاضی"],
  ["سه‌شنبه","مطالعات","زبان","علوم","هنر"],
  ["چهارشنبه","فارسی","ریاضی","ورزش","مطالعات"]
];

function $(id) {
  return document.getElementById(id);
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#039;"
  })[char]);
}

/* ---------- ورود ---------- */

function showLogin(role) {
  currentRole = role;
  $("roleSection").hidden = true;
  $("loginSection").hidden = false;
  $("loginTitle").textContent = "ورود " + roleNames[role];
  $("loginError").textContent = "";
  $("username").value = "";
  $("password").value = "";
}

function backToRoles() {
  $("roleSection").hidden = false;
  $("loginSection").hidden = true;
}

function login() {
  const username = $("username").value.trim();
  const password = $("password").value;
  const account = accounts[username];

  if (!account || account.password !== password || account.role !== currentRole) {
    $("loginError").textContent = "نام کاربری یا رمز عبور اشتباه است.";
    return;
  }

  currentUser = { ...account, username };
  currentRole = account.role;

  $("loginPage").hidden = true;
  $("dashboard").hidden = false;

  $("userName").textContent = account.name;
  $("welcomeName").textContent = account.name;
  $("userRole").textContent = roleNames[account.role];
  $("userAvatar").textContent = account.name.charAt(0);

  applyPermissions();
  renderAll();
  openPage("home");
}

function logout() {
  leaveOnlineClass();
  currentUser = null;
  currentRole = "";
  $("dashboard").hidden = true;
  $("loginPage").hidden = false;
  backToRoles();
}

/* ---------- دسترسی‌ها ---------- */

function applyPermissions() {
  const isTeacher = currentRole === "teacher";
  const isAdmin = currentRole === "admin";
  const isStudent = currentRole === "student";

  $("addHomeworkBtn").hidden = !isTeacher;
  $("addExamBtn").hidden = !isTeacher;
  $("addAttendanceBtn").hidden = !isTeacher;
  $("addGradeBtn").hidden = !(isTeacher || isAdmin);

  document.querySelector('[data-page="classes"]').hidden = isStudent;
}

function canManage(type) {
  if (currentRole === "teacher") {
    return ["homework","exams","grades","attendance","students"].includes(type);
  }
  if (currentRole === "admin") {
    return type === "grades";
  }
  return false;
}

/* ---------- صفحات ---------- */

function openPage(page) {
  const allowed = [
    "home","classes","schedule","homework",
    "exams","grades","attendance","live"
  ];

  if (!allowed.includes(page)) return;
  if (currentRole === "student" && page === "classes") return;

  document.querySelectorAll(".page").forEach(section => {
    section.hidden = true;
  });

  $("page-" + page).hidden = false;

  document.querySelectorAll(".nav-link").forEach(button => {
    button.classList.toggle("active", button.dataset.page === page);
  });

  const titles = {
    home:"داشبورد",
    classes:"کلاس‌ها",
    schedule:"برنامه هفتگی",
    homework:"تکالیف",
    exams:"آزمون‌ها",
    grades:"کارنامه و نمرات",
    attendance:"حضور و غیاب",
    live:"حکیم لایو"
  };

  $("pageTitle").textContent = titles[page];

  if (page === "classes") renderClasses();
  if (page === "schedule") renderSchedule();
  if (page === "homework") renderHomework();
  if (page === "exams") renderExams();
  if (page === "grades") renderGrades();
  if (page === "attendance") renderAttendance();

  $("sidebar").classList.remove("open");
}

function toggleSidebar() {
  $("sidebar").classList.toggle("open");
}

function renderAll() {
  $("statClasses").textContent = "۳";
  $("statHomework").textContent = homework.length;
  $("statExams").textContent = exams.length;
  $("statAttendance").textContent = attendance.length;

  renderClasses();
  renderSchedule();
  renderHomework();
  renderExams();
  renderGrades();
  renderAttendance();
}

/* ---------- کلاس‌ها ---------- */

function renderClasses() {
  const classes = ["هشتم ۱","هشتم ۲","هشتم ۳"];

  $("classList").innerHTML = classes.map(className => {
    const count = students.filter(s => s.className === className).length;

    return `
      <button class="class-card" onclick="showClass('${className}')">
        <b>🏫 ${className}</b>
        <span>${count} دانش‌آموز</span>
      </button>
    `;
  }).join("");
}

function showClass(className) {
  activeClass = className;
  $("classDetails").hidden = false;
  $("classTitle").textContent = "دانش‌آموزان " + className;
  renderStudents();
  $("classDetails").scrollIntoView({behavior:"smooth"});
}

function closeClass() {
  $("classDetails").hidden = true;
  activeClass = "";
}

function renderStudents() {
  const list = students.filter(s => s.className === activeClass);

  $("studentList").innerHTML = `
    ${currentRole === "teacher" ? `
      <div class="panel-heading">
        <span class="muted">فهرست دانش‌آموزان</span>
        <button class="small-btn" onclick="openForm('students')">＋ دانش‌آموز جدید</button>
      </div>` : ""}
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>ردیف</th><th>نام</th><th>نام خانوادگی</th><th>کلاس</th>
          ${currentRole === "teacher" ? "<th>عملیات</th>" : ""}
          </tr>
        </thead>
        <tbody>
          ${list.map((s,index) => `
            <tr>
              <td>${index+1}</td>
              <td>${escapeHTML(s.first)}</td>
              <td>${escapeHTML(s.last)}</td>
              <td>${escapeHTML(s.className)}</td>
              ${currentRole === "teacher" ? `
                <td>
                  <button class="action-btn" onclick="editItem('students',${s.id})">ویرایش</button>
                  <button class="action-btn danger" onclick="deleteItem('students',${s.id})">حذف</button>
                </td>` : ""}
            </tr>`).join("")}
        </tbody>
      </table>
    </div>
  `;
}

/* ---------- برنامه هفتگی ---------- */

function renderSchedule() {
  $("scheduleContent").innerHTML = `
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>روز</th><th>زنگ اول</th><th>زنگ دوم</th><th>زنگ سوم</th><th>زنگ چهارم</th></tr>
        </thead>
        <tbody>
          ${schedule.map(row => `
            <tr>${row.map(cell => `<td>${escapeHTML(cell)}</td>`).join("")}</tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

/* ---------- تکالیف ---------- */

function renderHomework() {
  const list = currentRole === "student"
    ? homework.filter(item => item.className === "هشتم ۱")
    : homework;

  $("homeworkList").innerHTML = makeTable(
    ["عنوان تکلیف","درس","کلاس","مهلت"],
    list.map(item => [item.title,item.subject,item.className,item.date]),
    list,
    "homework"
  );
}

/* ---------- آزمون‌ها ---------- */

function renderExams() {
  const list = currentRole === "student"
    ? exams.filter(item => item.className === "هشتم ۱")
    : exams;

  $("examList").innerHTML = makeTable(
    ["عنوان آزمون","درس","کلاس","تاریخ"],
    list.map(item => [item.title,item.subject,item.className,item.date]),
    list,
    "exams"
  );
}

/* ---------- کارنامه ---------- */

function studentName(id) {
  const student = students.find(s => s.id === Number(id));
  return student ? student.first + " " + student.last : "دانش‌آموز نامشخص";
}

function renderGrades() {
  let list = grades;

  if (currentRole === "student") {
    list = grades.filter(g => g.studentId === currentUser.studentId);
  }

  $("gradeList").innerHTML = makeTable(
    ["نام دانش‌آموز","درس","نمره","نوبت"],
    list.map(item => [
      studentName(item.studentId),
      item.subject,
      item.score,
      item.term
    ]),
    list,
    "grades"
  );
}

/* ---------- حضور و غیاب ---------- */

function renderAttendance() {
  let list = attendance;

  if (currentRole === "student") {
    list = attendance.filter(a => a.studentId === currentUser.studentId);
  }

  $("attendanceList").innerHTML = makeTable(
    ["نام دانش‌آموز","تاریخ","وضعیت"],
    list.map(item => [
      studentName(item.studentId),
      item.date,
      item.status
    ]),
    list,
    "attendance"
  );
}

/* ---------- جدول عمومی ---------- */

function makeTable(headers, rows, items, type) {
  const canEdit =
    currentRole === "teacher" ||
    (currentRole === "admin" && type === "grades");

  if (!rows.length) {
    return `<p class="muted">هنوز اطلاعاتی ثبت نشده است.</p>`;
  }

  return `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            ${headers.map(h => `<th>${h}</th>`).join("")}
            ${canEdit ? "<th>عملیات</th>" : ""}
          </tr>
        </thead>
        <tbody>
          ${rows.map((row,index) => `
            <tr>
              ${row.map(cell => `<td>${escapeHTML(cell)}</td>`).join("")}
              ${canEdit ? `
                <td>
                  <button class="action-btn" onclick="editItem('${type}',${items[index].id})">ویرایش</button>
                  <button class="action-btn danger" onclick="deleteItem('${type}',${items[index].id})">حذف</button>
                </td>` : ""}
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

/* ---------- فرم ثبت و ویرایش ---------- */

function openForm(type,item=null) {
  if (!canManage(type)) {
    alert("شما اجازه تغییر این بخش را ندارید.");
    return;
  }

  currentFormType = type;
  editingItem = item;

  const titles = {
    homework:"ثبت تکلیف",
    exams:"ثبت آزمون",
    grades:"ثبت نمره",
    attendance:"ثبت حضور و غیاب",
    students:"ثبت دانش‌آموز"
  };

  $("modalTitle").textContent = item ? "ویرایش اطلاعات" : titles[type];

  const fields = {
    homework: [
      field("title","عنوان تکلیف","text",item?.title),
      field("subject","نام درس","text",item?.subject),
      selectField("className","کلاس",["هشتم ۱","هشتم ۲","هشتم ۳"],item?.className || "هشتم ۱"),
      field("date","مهلت انجام","text",item?.date || "1405/10/30")
    ],
    exams: [
      field("title","عنوان آزمون","text",item?.title),
      field("subject","نام درس","text",item?.subject),
      selectField("className","کلاس",["هشتم ۱","هشتم ۲","هشتم ۳"],item?.className || "هشتم ۱"),
      field("date","تاریخ آزمون","text",item?.date || "1405/10/30")
    ],
    grades: [
      selectField("studentId","دانش‌آموز",students.map(s => ({
        value:String(s.id),
        label:s.first+" "+s.last+" - "+s.className
      })),String(item?.studentId || 1)),
      field("subject","نام درس","text",item?.subject),
      field("score","نمره","number",item?.score),
      selectField("term","نوبت",["نوبت اول","نوبت دوم","مستمر"],item?.term || "نوبت اول")
    ],
    attendance: [
      selectField("studentId","دانش‌آموز",students.map(s => ({
        value:String(s.id),
        label:s.first+" "+s.last+" - "+s.className
      })),String(item?.studentId || 1)),
      field("date","تاریخ","text",item?.date || "1405/10/30"),
      selectField("status","وضعیت",["حاضر","غایب","با تأخیر"],item?.status || "حاضر")
    ],
    students: [
      field("first","نام","text",item?.first),
      field("last","نام خانوادگی","text",item?.last),
      selectField("className","کلاس",["هشتم ۱","هشتم ۲","هشتم ۳"],item?.className || activeClass || "هشتم ۱")
    ]
  };

  $("formFields").innerHTML = fields[type].join("");
  $("modal").hidden = false;
}

function field(name,label,type,value="") {
  return `
    <div class="form-field">
      <label>${label}</label>
      <input name="${name}" type="${type}" value="${escapeHTML(value)}" required
        ${type === "number" ? 'min="0" max="20" step="0.25"' : ""}>
    </div>
  `;
}

function selectField(name,label,options,selected) {
  return `
    <div class="form-field">
      <label>${label}</label>
      <select name="${name}" required>
        ${options.map(option => {
          const value = typeof option === "string" ? option : option.value;
          const text = typeof option === "string" ? option : option.label;
          return `<option value="${escapeHTML(value)}" ${String(value) === String(selected) ? "selected" : ""}>${escapeHTML(text)}</option>`;
        }).join("")}
      </select>
    </div>
  `;
}

function saveForm(event) {
  event.preventDefault();

  if (!canManage(currentFormType)) {
    alert("شما اجازه ثبت یا ویرایش این اطلاعات را ندارید.");
    closeModal();
    return;
  }

  const formData = new FormData($("dataForm"));
  const data = Object.fromEntries(formData.entries());

  if (currentFormType === "grades" || currentFormType === "attendance") {
    data.studentId = Number(data.studentId);
  }

  if (currentFormType === "grades") {
    const score = Number(data.score);
    if (!Number.isFinite(score) || score < 0 || score > 20) {
      alert("نمره باید بین صفر تا بیست باشد.");
      return;
    }
  }

  const collections = {homework,exams,grades,attendance,students};
  const collection = collections[currentFormType];

  if (editingItem) {
    const index = collection.findIndex(x => x.id === editingItem.id);
    if (index !== -1) collection[index] = {...collection[index],...data};
  } else {
    const newId = Math.max(0,...collection.map(x => x.id)) + 1;
    collection.push({id:newId,...data});
  }

  const changedType = currentFormType;
  closeModal();
  renderAll();

  if (changedType === "students" && activeClass) renderStudents();
}

function editItem(type,id) {
  if (!canManage(type)) {
    alert("شما اجازه ویرایش این اطلاعات را ندارید.");
    return;
  }

  const collections = {homework,exams,grades,attendance,students};
  const item = collections[type].find(x => x.id === id);
  if (item) openForm(type,item);
}

function deleteItem(type,id) {
  if (!canManage(type)) {
    alert("شما اجازه حذف این اطلاعات را ندارید.");
    return;
  }

  if (!confirm("از حذف این اطلاعات مطمئنی؟")) return;

  const collections = {homework,exams,grades,attendance,students};
  const collection = collections[type];
  const index = collection.findIndex(x => x.id === id);

  if (index !== -1) collection.splice(index,1);

  renderAll();
  if (type === "students" && activeClass) renderStudents();
}

function closeModal() {
  $("modal").hidden = true;
  $("dataForm").reset();
  editingItem = null;
  currentFormType = "";
}

/* ---------- HAKIM LIVE - JITSI ---------- */

// همه کاربران باید دقیقاً از همین نام اتاق استفاده کنند.
// این نام صرفاً برای آزمایش است و جایگزین احراز هویت نیست.
const HAKIM_ROOM_NAME = "hakim-highschool-801-live-x7m9q2";

function loadJitsiScript() {
  return new Promise((resolve,reject) => {
    if (window.JitsiMeetExternalAPI) {
      resolve();
      return;
    }

    if (jitsiLoading) {
      const check = setInterval(() => {
        if (window.JitsiMeetExternalAPI) {
          clearInterval(check);
          resolve();
        }
      },300);

      setTimeout(() => {
        clearInterval(check);
        if (!window.JitsiMeetExternalAPI) {
          reject(new Error("Jitsi load timeout"));
        }
      },20000);

      return;
    }

    jitsiLoading = true;
    const script = document.createElement("script");
    script.src = "https://meet.jit.si/external_api.js";

    script.onload = () => {
      jitsiLoading = false;
      resolve();
    };

    script.onerror = () => {
      jitsiLoading = false;
      reject(new Error("Jitsi script failed"));
    };

    document.head.appendChild(script);
  });
}

async function startOnlineClass() {
  if (!currentUser) {
    alert("اول وارد حساب کاربری شو.");
    return;
  }

  if (jitsiApi) return;

  const container = $("jitsiContainer");
  const message = $("liveMessage");
  const joinButton = $("joinClassBtn");

  joinButton.disabled = true;
  joinButton.textContent = "در حال اتصال...";
  message.textContent = "در حال آماده‌سازی کلاس آنلاین...";

  try {
    await loadJitsiScript();

    container.innerHTML = "";

    jitsiApi = new window.JitsiMeetExternalAPI("meet.jit.si", {
      roomName: HAKIM_ROOM_NAME,
      parentNode: container,
      width: "100%",
      height: 560,
      lang: "fa",
      userInfo: {
        displayName: currentUser.name
      },
      configOverwrite: {
        startWithAudioMuted: true,
        startWithVideoMuted: true
      }
    });

    $("leaveClassBtn").hidden = false;
    joinButton.hidden = true;
    message.textContent = "به کلاس آنلاین حکیم متصل شدی.";

    jitsiApi.addEventListener("videoConferenceLeft", () => {
      leaveOnlineClass();
    });

  } catch (error) {
    console.error(error);
    message.textContent = "اتصال برقرار نشد. اینترنت و دسترسی مرورگر رو بررسی کن.";
    alert("اتصال به کلاس انجام نشد. چند لحظه بعد دوباره امتحان کن.");
    jitsiApi = null;
  } finally {
    joinButton.disabled = false;
    joinButton.textContent = "🎥 ورود به کلاس آنلاین";
  }
}

function leaveOnlineClass() {
  if (jitsiApi) {
    const api = jitsiApi;
    jitsiApi = null;
    api.dispose();
  }

  if ($("jitsiContainer")) $("jitsiContainer").innerHTML = "";
  if ($("leaveClassBtn")) $("leaveClassBtn").hidden = true;
  if ($("joinClassBtn")) $("joinClassBtn").hidden = false;
  if ($("liveMessage")) $("liveMessage").textContent = "از کلاس خارج شدی.";
}

/* ---------- شروع اولیه ---------- */

document.addEventListener("DOMContentLoaded",() => {
  $("modal").addEventListener("click",event => {
    if (event.target === $("modal")) closeModal();
  });
});
