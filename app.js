const STORAGE = {
  groups: [],
  teachers: [],
  lessons: [],
};

function load() {
  try {
    const raw = localStorage.getItem("ais_schedule_v1");
    if (raw) {
      const parsed = JSON.parse(raw);
      Object.assign(STORAGE, parsed);
    } else {
      seed();
      save();
    }
  } catch (e) {
    console.error(e);
    seed();
    save();
  }
}
function save() {
  localStorage.setItem("ais_schedule_v1", JSON.stringify(STORAGE));
}

function seed() {
  if (STORAGE.groups.length === 0)
    STORAGE.groups = ["ИС-31", "ИС-32", "ПМИ-21"];
  if (STORAGE.teachers.length === 0)
    STORAGE.teachers = ["Иванов И.И.", "Петрова А.А."];
  if (STORAGE.lessons.length === 0) {
    STORAGE.lessons = [
      {
        id: id(),
        subject: "Математика",
        date: todayOffset(0),
        time: "09:00",
        room: "101",
        group: "ИС-31",
        week: "all",
        teacher: "Иванов И.И.",
        type: "лекция",
      },
      {
        id: id(),
        subject: "Физика",
        date: todayOffset(1),
        time: "11:00",
        room: "202",
        group: "ИС-32",
        week: "1",
        teacher: "Петрова А.А.",
        type: "практика",
      },
    ];
  }
}

function id() {
  return Math.random().toString(36).slice(2, 9);
}
function todayOffset(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

const inpGroup = document.getElementById("inpGroup");
const btnAddGroup = document.getElementById("btnAddGroup");
const groupsList = document.getElementById("groupsList");

const inpTeacher = document.getElementById("inpTeacher");
const btnAddTeacher = document.getElementById("btnAddTeacher");
const teachersList = document.getElementById("teachersList");

const lessonGroup = document.getElementById("lessonGroup");
const lessonTeacher = document.getElementById("lessonTeacher");
const btnAddLesson = document.getElementById("btnAddLesson");
const btnClearAll = document.getElementById("btnClearAll");

const viewDate = document.getElementById("viewDate");
const btnToday = document.getElementById("btnToday");
const results = document.getElementById("results");

const filterSubject = document.getElementById("filterSubject");
const filterTeacher = document.getElementById("filterTeacher");
const filterGroup = document.getElementById("filterGroup");
const filterTime = document.getElementById("filterTime");
const filterType = document.getElementById("filterType");
const btnSearch = document.getElementById("btnSearch");
const btnReset = document.getElementById("btnReset");

const allLessonsWrap = document.getElementById("allLessonsWrap");

load();
renderAll();

btnAddGroup.addEventListener("click", () => {
  const v = inpGroup.value.trim();
  if (!v) return alert("Введите название группы");
  if (!STORAGE.groups.includes(v)) STORAGE.groups.push(v);
  inpGroup.value = "";
  save();
  renderGroups();
  renderSelectors();
  renderAll();
});

btnAddTeacher.addEventListener("click", () => {
  const v = inpTeacher.value.trim();
  if (!v) return alert("Введите фамилию и инициалы");
  if (!STORAGE.teachers.includes(v)) STORAGE.teachers.push(v);
  inpTeacher.value = "";
  save();
  renderTeachers();
  renderSelectors();
  renderAll();
});

btnAddLesson.addEventListener("click", () => {
  const subject = document.getElementById("lessonSubject").value.trim();
  const date = document.getElementById("lessonDate").value;
  const time = document.getElementById("lessonTime").value;
  const room = document.getElementById("lessonRoom").value.trim();
  const group = lessonGroup.value;
  const week = document.getElementById("lessonWeek").value;
  const teacher = lessonTeacher.value;
  const type = document.getElementById("lessonType").value;

  if (!subject || !date || !time || !group) {
    return alert("Заполните обязательные поля: предмет, дата, время, группа");
  }
  const item = {
    id: id(),
    subject,
    date,
    time,
    room,
    group,
    week,
    teacher,
    type,
  };
  STORAGE.lessons.push(item);
  save();
  renderAll();
  clearLessonForm();
  alert("Занятие добавлено");
});

btnClearAll.addEventListener("click", () => {
  if (!confirm("Удалить все занятия и справочники?")) return;
  STORAGE.groups = [];
  STORAGE.teachers = [];
  STORAGE.lessons = [];
  save();
  load();
  renderAll();
  renderGroups();
  renderTeachers();
  renderSelectors();
});

btnToday.addEventListener("click", () => {
  viewDate.value = new Date().toISOString().slice(0, 10);
  renderByDate();
});

btnSearch.addEventListener("click", () => {
  renderByDate();
});
btnReset.addEventListener("click", () => {
  filterSubject.value = "";
  filterTeacher.value = "";
  filterGroup.value = "";
  filterTime.value = "";
  filterType.value = "";
  viewDate.value = "";
  renderAll();
});

function renderGroups() {
  groupsList.innerHTML = "";
  STORAGE.groups.forEach((g) => {
    const el = document.createElement("div");
    el.className = "row small-muted";
    el.style.justifyContent = "space-between";
    el.innerHTML = `<div>${g}</div><div class=actions><button data-g="${g}" class="secondary" onclick="removeGroup('${g}')">Удалить</button></div>`;
    groupsList.appendChild(el);
  });
}

function renderTeachers() {
  teachersList.innerHTML = "";
  STORAGE.teachers.forEach((t) => {
    const el = document.createElement("div");
    el.className = "row small-muted";
    el.style.justifyContent = "space-between";
    el.innerHTML = `<div>${t}</div><div class=actions><button data-t="${t}" class="secondary" onclick="removeTeacher('${t}')">Удалить</button></div>`;
    teachersList.appendChild(el);
  });
}

function renderSelectors() {
  lessonGroup.innerHTML = "";
  filterGroup.innerHTML = '<option value="">Все группы</option>';
  STORAGE.groups.forEach((g) => {
    const o = document.createElement("option");
    o.value = g;
    o.textContent = g;
    lessonGroup.appendChild(o);
    const o2 = o.cloneNode(true);
    filterGroup.appendChild(o2);
  });
  lessonTeacher.innerHTML = "";
  const optEmpty = document.createElement("option");
  optEmpty.value = "";
  optEmpty.textContent = "(не указан)";
  lessonTeacher.appendChild(optEmpty);
  STORAGE.teachers.forEach((t) => {
    const o = document.createElement("option");
    o.value = t;
    o.textContent = t;
    lessonTeacher.appendChild(o);
  });
}

function clearLessonForm() {
  document.getElementById("lessonSubject").value = "";
  document.getElementById("lessonDate").value = "";
  document.getElementById("lessonTime").value = "";
  document.getElementById("lessonRoom").value = "";
}

function renderByDate() {
  const date = viewDate.value;
  const subj = filterSubject.value.trim().toLowerCase();
  const teacher = filterTeacher.value.trim().toLowerCase();
  const group = filterGroup.value;
  const time = filterTime.value.trim();
  const type = filterType.value;

  let rows = STORAGE.lessons.slice();
  if (date) rows = rows.filter((r) => r.date === date);
  if (subj) rows = rows.filter((r) => r.subject.toLowerCase().includes(subj));
  if (teacher)
    rows = rows.filter((r) =>
      (r.teacher || "").toLowerCase().includes(teacher)
    );
  if (group) rows = rows.filter((r) => r.group === group);
  if (time) rows = rows.filter((r) => r.time === time);
  if (type) rows = rows.filter((r) => r.type === type);

  renderResults(rows);
}

function renderAll() {
  renderGroups();
  renderTeachers();
  renderSelectors();
  renderResults(STORAGE.lessons);
  renderAllTable();
}

function renderResults(rows) {
  if (!rows) rows = [];
  if (rows.length === 0) {
    results.innerHTML = '<div class="small-muted">Ничего не найдено</div>';
    return;
  }
  let html =
    "<table><thead><tr><th>Дата</th><th>Время</th><th>Предмет</th><th>Группа</th><th>Преподаватель</th><th>Аудитория</th><th>Тип</th><th></th></tr></thead><tbody>";
  rows.sort((a, b) => (a.date + b.time).localeCompare(b.date + b.time));
  rows.forEach((r) => {
    html += `<tr data-id="${r.id}"><td>${r.date}</td><td>${
      r.time
    }</td><td><div class=meta>${escapeHtml(r.subject)}</div></td><td>${
      r.group
    }</td><td>${r.teacher || ""}</td><td>${r.room || ""}</td><td>${
      r.type || ""
    }</td><td><div class=actions><button onclick="editLesson('${
      r.id
    }')" class="secondary">Изменить</button><button onclick="deleteLesson('${
      r.id
    }')" class="btn-danger">Удалить</button></div></td></tr>`;
  });
  html += "</tbody></table>";
  results.innerHTML = html;
}

function renderAllTable() {
  if (STORAGE.lessons.length === 0) {
    allLessonsWrap.innerHTML = '<div class="small-muted">Нет записей</div>';
    return;
  }
  let html =
    "<table><thead><tr><th>Дата</th><th>Время</th><th>Предмет</th><th>Группа</th><th>Преподаватель</th><th>Аудитория</th><th>Тип</th></tr></thead><tbody>";
  STORAGE.lessons
    .slice()
    .sort((a, b) => (a.date + b.time).localeCompare(b.date + b.time))
    .forEach((r) => {
      html += `<tr><td>${r.date}</td><td>${r.time}</td><td>${escapeHtml(
        r.subject
      )}</td><td>${r.group}</td><td>${r.teacher || ""}</td><td>${
        r.room || ""
      }</td><td>${r.type || ""}</td></tr>`;
    });
  html += "</tbody></table>";
  allLessonsWrap.innerHTML = html;
}

window.deleteLesson = function (id) {
  if (!confirm("Удалить занятие?")) return;
  STORAGE.lessons = STORAGE.lessons.filter((x) => x.id !== id);
  save();
  renderAll();
};
window.editLesson = function (id) {
  const item = STORAGE.lessons.find((x) => x.id === id);
  if (!item) return alert("Не найдено");
  document.getElementById("lessonSubject").value = item.subject;
  document.getElementById("lessonDate").value = item.date;
  document.getElementById("lessonTime").value = item.time;
  document.getElementById("lessonRoom").value = item.room;
  document.getElementById("lessonWeek").value = item.week || "all";
  lessonGroup.value = item.group;
  lessonTeacher.value = item.teacher || "";
  document.getElementById("lessonType").value = item.type || "лекция";

  STORAGE.lessons = STORAGE.lessons.filter((x) => x.id !== id);
  save();
  renderAll();
  alert(
    'Запись загружена в форму. Нажмите "Добавить занятие" чтобы сохранить изменения.'
  );
};

window.removeGroup = function (g) {
  if (
    !confirm(
      "Удалить группу: " +
        g +
        "?\nЭто удалит её из справочников, занятия останутся с текстовым значением."
    )
  )
    return;
  STORAGE.groups = STORAGE.groups.filter((x) => x !== g);
  save();
  renderGroups();
  renderSelectors();
};
window.removeTeacher = function (t) {
  if (!confirm("Удалить преподавателя: " + t + "?")) return;
  STORAGE.teachers = STORAGE.teachers.filter((x) => x !== t);
  save();
  renderTeachers();
  renderSelectors();
};

function escapeHtml(s) {
  return (s + "").replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      }[c])
  );
}

document.addEventListener("DOMContentLoaded", () => {
  viewDate.value = "";
  document.getElementById("lessonDate").value = "";
});
