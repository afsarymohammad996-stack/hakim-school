let selectedRole = "";
let liveStream = null;
let boardInitialized = false;
let boardDrawing = false;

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
    attendance: "attendancePage",
    live: "livePage"
  };

  Object.values(pages).forEach(function(id) {
    document.getElementById(id).hidden = true;
  });

  if (pages[page]) {
    document.getElementById(pages[page]).hidden = false;
  }

  if (page === "live") {
    requestAnimationFrame(function() {
      initializeBoard();
    });
  }

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

/* تکالیف و آزمون‌ها */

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

/* حضور و غیاب */

function filterAttendance(type, button) {
  const rows = document.querySelectorAll(".attendance-row");

  rows.forEach(function(row) {
    row.hidden = type !== "all" && row.dataset.status !== type;
  });

  document.querySelectorAll(".attendance-tab").forEach(function(tab) {
    tab.classList.remove("active");
  });

  button.classList.add("active");
}

/* =========================
   HAKIM LIVE
========================= */

/* شروع کلاس و دریافت اجازه دوربین و میکروفون */

async function startLive() {
  const startButton = document.getElementById("startLiveButton");
  const video = document.getElementById("localVideo");
  const placeholder = document.getElementById("videoPlaceholder");

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    alert("مرورگر اجازه دسترسی به دوربین و میکروفون را نمی‌دهد. سایت را با اتصال امن HTTPS یا localhost باز کن.");
    return;
  }

  startButton.disabled = true;
  startButton.textContent = "در حال اتصال...";

  try {
    liveStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true
    });

    video.srcObject = liveStream;

    placeholder.hidden = true;
    video.hidden = false;

    document.getElementById("micButton").disabled = false;
    document.getElementById("cameraButton").disabled = false;

    document.getElementById("micButton").textContent = "🎙 خاموش کردن میکروفون";
    document.getElementById("cameraButton").textContent = "📷 خاموش کردن دوربین";

    startButton.textContent = "کلاس فعال است";
    startButton.disabled = true;

  } catch (error) {
    console.error(error);

    startButton.disabled = false;
    startButton.textContent = "▶ شروع کلاس";

    if (error.name === "NotAllowedError" ||
        error.name === "PermissionDeniedError") {
      alert("اجازه دسترسی به دوربین یا میکروفون داده نشد. مجوزهای مرورگر را بررسی کن.");
    } else if (error.name === "NotFoundError") {
      alert("دوربین یا میکروفون در دستگاه پیدا نشد.");
    } else {
      alert("اتصال به دوربین و میکروفون انجام نشد. دوباره تلاش کن.");
    }
  }
}

/* روشن و خاموش کردن میکروفون */

function toggleMic() {
  if (!liveStream) return;

  const audioTracks = liveStream.getAudioTracks();

  if (!audioTracks.length) return;

  const enabled = !audioTracks[0].enabled;

  audioTracks.forEach(function(track) {
    track.enabled = enabled;
  });

  document.getElementById("micButton").textContent =
    enabled ? "🎙 خاموش کردن میکروفون" : "🔇 روشن کردن میکروفون";
}

/* روشن و خاموش کردن دوربین */

function toggleCamera() {
  if (!liveStream) return;

  const videoTracks = liveStream.getVideoTracks();

  if (!videoTracks.length) return;

  const enabled = !videoTracks[0].enabled;

  videoTracks.forEach(function(track) {
    track.enabled = enabled;
  });

  document.getElementById("cameraButton").textContent =
    enabled ? "📷 خاموش کردن دوربین" : "📷 روشن کردن دوربین";
}

/* خروج از کلاس */

function stopLive() {
  if (liveStream) {
    liveStream.getTracks().forEach(function(track) {
      track.stop();
    });

    liveStream = null;
  }

  const video = document.getElementById("localVideo");

  video.srcObject = null;
  video.hidden = true;

  document.getElementById("videoPlaceholder").hidden = false;

  document.getElementById("startLiveButton").disabled = false;
  document.getElementById("startLiveButton").textContent = "▶ شروع کلاس";

  document.getElementById("micButton").disabled = true;
  document.getElementById("cameraButton").disabled = true;

  document.getElementById("micButton").textContent = "🎙 میکروفون";
  document.getElementById("cameraButton").textContent = "📷 دوربین";
}

/* چت آزمایشی کلاس */

function sendLiveMessage(event) {
  event.preventDefault();

  const input = document.getElementById("chatInput");
  const messages = document.getElementById("chatMessages");

  const message = input.value.trim();

  if (!message) return;

  const messageBox = document.createElement("div");
  messageBox.className = "chat-message own-message";

  const name = document.createElement("strong");
  name.textContent = "شما";

  const text = document.createElement("p");
  text.textContent = message;

  messageBox.appendChild(name);
  messageBox.appendChild(text);

  messages.appendChild(messageBox);

  input.value = "";
  messages.scrollTop = messages.scrollHeight;
}

/* تخته هوشمند */

function initializeBoard() {
  if (boardInitialized) return;

  const canvas = document.getElementById("liveBoard");
  if (!canvas) return;

  const context = canvas.getContext("2d");

  function resizeBoard() {
    const rect = canvas.getBoundingClientRect();

    if (!rect.width) return;

    const oldImage = canvas.width && canvas.height
      ? canvas.toDataURL()
      : null;

    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;

    context.setTransform(
      window.devicePixelRatio, 0,
      0, window.devicePixelRatio,
      0, 0
    );

    context.fillStyle = "#FFFFFF";
    context.fillRect(0, 0, rect.width, rect.height);

    if (oldImage) {
      const image = new Image();

      image.onload = function() {
        context.drawImage(
          image,
          0, 0,
          rect.width,
          rect.height
        );
      };

      image.src = oldImage;
    }
  }

  resizeBoard();

  window.addEventListener("resize", resizeBoard);

  function getPosition(event) {
    const rect = canvas.getBoundingClientRect();

    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };
  }

  canvas.addEventListener("pointerdown", function(event) {
    boardDrawing = true;

    const position = getPosition(event);

    context.beginPath();
    context.moveTo(position.x, position.y);

    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener("pointermove", function(event) {
    if (!boardDrawing) return;

    const position = getPosition(event);

    context.lineWidth = 3;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.strokeStyle = "#17263D";

    context.lineTo(position.x, position.y);
    context.stroke();
  });

  function stopDrawing() {
    boardDrawing = false;
    context.beginPath();
  }

  canvas.addEventListener("pointerup", stopDrawing);
  canvas.addEventListener("pointercancel", stopDrawing);
  canvas.addEventListener("pointerleave", stopDrawing);

  boardInitialized = true;
}

function clearBoard() {
  const canvas = document.getElementById("liveBoard");
  const context = canvas.getContext("2d");
  const rect = canvas.getBoundingClientRect();

  context.clearRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = "#FFFFFF";
  context.fillRect(0, 0, rect.width, rect.height);
}

/* خروج از حساب */

function logout() {
  stopLive();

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
