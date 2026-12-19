@import url('https://fonts.googleapis.com/css2?family=Vazirmatn:wght@300;400;500;600;700;800&display=swap');

:root {
  --bg: #080d14;
  --panel: #101a28;
  --panel2: #17263d;
  --blue: #2878d0;
  --blue2: #3998f5;
  --text: #f4f7fb;
  --muted: #a7b5c8;
  --border: #26374e;
  --green: #27ae80;
  --red: #df5965;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font-family: 'Vazirmatn', sans-serif;
  line-height: 1.8;
}

button, input, select { font: inherit; }
button { cursor: pointer; }

.header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px max(5%, calc((100% - 1150px) / 2));
  background: #0e1928;
  border-bottom: 1px solid var(--border);
}

.logo {
  width: 52px;
  height: 52px;
  display: grid;
  place-items: center;
  border-radius: 15px;
  background: var(--blue);
  font-size: 20px;
  font-weight: 800;
}

.header h1 { margin: 0; font-size: 19px; letter-spacing: 1px; }
.header p { margin: 0; color: var(--muted); font-size: 12px; }

main { width: min(1100px, 92%); margin: 28px auto 60px; }

.hero {
  padding: 35px 28px;
  margin-bottom: 24px;
  border: 1px solid var(--border);
  border-radius: 22px;
  background: linear-gradient(120deg, #172c48, #102035);
  text-align: center;
}

.hero-tag {
  display: inline-block;
  padding: 3px 14px;
  border-radius: 20px;
  background: #2878d033;
  color: #85c1ff;
  font-size: 12px;
}

.hero h2 { margin: 12px 0 4px; font-size: 27px; }
.hero p { margin: 0; color: var(--muted); }

.panel, .dashboard {
  padding: 25px;
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 20px;
}

.panel h2 { margin-top: 0; }

.role-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px;
}

.role-card {
  min-height: 145px;
  padding: 20px 12px;
  color: var(--text);
  background: var(--panel2);
  border: 1px solid var(--border);
  border-radius: 15px;
  transition: .2s;
}

.role-card:hover {
  border-color: var(--blue2);
  transform: translateY(-3px);
}

.role-card span { display: block; font-size: 27px; }
.role-card strong { display: block; font-size: 17px; }
.role-card small { color: var(--muted); }

.login-panel { max-width: 470px; margin: auto; }
.login-panel form { display: flex; flex-direction: column; gap: 10px; }
.login-panel label { margin-top: 8px; color: var(--muted); }

input, select {
  width: 100%;
  min-width: 0;
  padding: 12px 14px;
  color: var(--text);
  background: #0a1320;
  border: 1px solid var(--border);
  border-radius: 10px;
  outline: none;
}

input:focus, select:focus { border-color: var(--blue2); }
select option { background: var(--panel); }

.primary-button, .logout-button, .back-button {
  padding: 11px 18px;
  border: 0;
  border-radius: 10px;
  color: white;
  font-weight: 600;
}

.primary-button { background: var(--blue); }
.primary-button:hover { background: var(--blue2); }
.logout-button { background: #9c3442; }
.back-button { background: #26374e; margin-bottom: 12px; }

.message { min-height: 24px; color: #ff929a; margin: 0; }
.hint { color: var(--muted); font-size: 13px; }

.dashboard { margin-top: 24px; }
.dashboard-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
}

.dashboard-head h2 { margin: 0; }
.dashboard-head p { margin: 2px 0 0; color: var(--muted); }

.tabs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  padding-bottom: 15px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--border);
}

.tabs button {
  padding: 8px 14px;
  color: var(--muted);
  background: #17263d;
  border: 1px solid var(--border);
  border-radius: 9px;
}

.tabs button.active, .tabs button:hover {
  color: white;
  background: var(--blue);
  border-color: var(--blue);
}

.page h3 { margin-top: 0; }

.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  margin: 18px 0;
}

.stat {
  padding: 18px;
  background: var(--panel2);
  border: 1px solid var(--border);
  border-radius: 14px;
  text-align: center;
}

.stat span, .stat strong, .stat small { display: block; }
.stat span { font-size: 24px; }
.stat strong { font-size: 23px; }
.stat small { color: var(--muted); }

.notice, .item {
  padding: 15px;
  margin: 12px 0;
  background: var(--panel2);
  border: 1px solid var(--border);
  border-radius: 12px;
}

.notice p, .item p { margin: 4px 0; }
.item small { color: var(--muted); }

.table-wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; min-width: 420px; }
th, td { padding: 12px; text-align: right; border-bottom: 1px solid var(--border); }
th { color: #8fc6ff; background: #17263d; }

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 18px;
}

footer {
  padding: 20px;
  color: var(--muted);
  text-align: center;
  border-top: 1px solid var(--border);
  font-size: 12px;
}

[hidden] { display: none !important; }

@media (max-width: 700px) {
  main { width: 94%; margin-top: 18px; }
  .hero { padding: 25px 15px; }
  .hero h2 { font-size: 21px; }
  .panel, .dashboard { padding: 17px; }
  .role-grid { grid-template-columns: 1fr; }
  .role-card { min-height: 105px; }
  .stats { grid-template-columns: 1fr; }
  .dashboard-head { align-items: flex-start; }
  .tabs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .tabs button { font-size: 12px; padding: 8px 5px; }
  .form-grid { grid-template-columns: 1fr; }
}

@media (max-width: 380px) {
  .header h1 { font-size: 16px; }
  .logo { width: 44px; height: 44px; }
  .dashboard-head h2 { font-size: 18px; }
}
