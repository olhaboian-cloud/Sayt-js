setInterval(() => {
  document.getElementById("time").textContent = new Date().toLocaleString();
}, 1000);

document.getElementById("browserInfo").textContent = navigator.userAgent;
document.getElementById("searchInput").addEventListener("input", applyFilters);
document.getElementById("typeFilter").addEventListener("change", applyFilters);
document.getElementById("sortBtn").onclick = () => {
  sortDescending = !sortDescending;
  applyFilters();
};
let applicants = JSON.parse(localStorage.getItem("applicants")) || [];

/* SPA навігація */
document.querySelectorAll(".feature").forEach(card => {
  card.addEventListener("click", () => {
    showSection(card.dataset.page);

    if (card.dataset.page === "stats") updateStatsAll();
    if (card.dataset.page === "feedbacks") renderFeedbacks();
  });
});

document.getElementById("bachelorBtn").onclick = () => openForm("bachelor");
document.getElementById("masterBtn").onclick = () => openForm("master");
function showSection(id) {
  document.querySelectorAll("section").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  window.scrollTo(0, 0);
}

function openForm(type) {
  showSection("add");
  document.getElementById("formTitle").textContent =
    type === "bachelor" ? "Бакалаврат" : "Магістратура";

  document.getElementById("form").dataset.type = type;
  setInfo(type);
}

/* =========================
   РЕНДЕР АБІТУРІЄНТІВ
========================= */
function render(list, containerId) {
  const container = document.getElementById(containerId);
  container.innerHTML = "";

  list.forEach(a => {
    container.insertAdjacentHTML("beforeend",
      `<div class="card">
        <div>
          <b>${a.lastName} ${a.firstName}</b><br>
          ${a.specialty} | ${a.score} балів
        </div>
        <div>
          <button class="favoriteBtn" data-id="${a.id}">
            ${a.favorite ? "⭐" : "☆"}
          </button>
          <button class="deleteBtn" data-id="${a.id}">❌</button>
        </div>
      </div>`
    );
  });
  
}
["bachelorList", "masterList"].forEach(listId => {
  const container = document.getElementById(listId);

  container.addEventListener("click", e => {
    const id = e.target.dataset.id;

    if (e.target.classList.contains("deleteBtn")) {
      deleteApplicant(id);
    }

    if (e.target.classList.contains("favoriteBtn")) {
      toggleFavorite(id);
    }
  });
});
let sortDescending = true;
function applyFilters() {
  let filtered = [...applicants];

  const search = document.getElementById("searchInput").value.toLowerCase();
  const type = document.getElementById("typeFilter").value;

  if (search) {
    filtered = filtered.filter(a =>
      a.lastName.toLowerCase().includes(search) ||
      a.firstName.toLowerCase().includes(search)
    );
  }

  if (type !== "all") {
    filtered = filtered.filter(a => a.type === type);
  }

  filtered.sort((a, b) =>
    sortDescending ? b.score - a.score : a.score - b.score
  );

  const bachelors = filtered.filter(a => a.type === "bachelor");
  const masters = filtered.filter(a => a.type === "master");

  render(bachelors, "bachelorList");
  render(masters, "masterList");
}
/* =========================
   ДОДАВАННЯ АБІТУРІЄНТА
========================= */
document.getElementById("form").addEventListener("submit", e => {
  e.preventDefault();

  const newApplicant = {
    id: Date.now(),
    lastName: lastName.value.trim(),
    firstName: firstName.value.trim(),
    phone: phone.value.trim(),
    email: email.value.trim(),
    specialty: specialty.value.trim(),
    score: Number(score.value),
    type: e.target.dataset.type,
    favorite: false
  };

  if (!newApplicant.lastName || !newApplicant.firstName) {
    alert("Заповніть обов'язкові поля!");
    return;
  }

  applicants.push(newApplicant);
  localStorage.setItem("applicants", JSON.stringify(applicants));

  render(applicants.filter(a => a.type === "bachelor"), "bachelorList");
  render(applicants.filter(a => a.type === "master"), "masterList");

  updateStatsAll();
  showSection("list");

  e.target.reset();
});
function setInfo(type) {
  const panel = document.getElementById("infoPanel");

  if (type === "bachelor") {
    panel.innerHTML = `
      <h3>Бакалаврат</h3>
       <p>Перший рівень вищої освіти для тих, хто прагне здобути фундаментальні знання та розпочати успішну кар'єру.</p>
      <p>В нас ви можете навчатись за такими спеціальностями:</p>
      <ul>
        <li>Комп'ютерні науки</li>
        <li>Інженерія програмного забезпечення</li>
        <li>Комп'ютерна інженерія</li>
        <li>Кібербезпека</li>
      </ul>
      <p><b>Тривалість навчання:</b> 4 роки</p>
    `;
  } else {
    panel.innerHTML = `
      <h3>Магістратура</h3>
     <p>Поглиблена спеціалізація для майбутніх фахівців.</p>
     <p>В нас ви можете навчатись за такими спеціальностями:</p>
      <ul>
        <li>Інженерія програмного забезпечення</li>
        <li>Комп'ютерні науки</li>
        <li>Комп'ютерна інженерія</li>
      </ul>
      <p><b>Тривалість навчання:</b> 1.5–2 роки</p>
    `;
  }
}
/* =========================
   ВИДАЛЕННЯ / ВИБРАНЕ
========================= */
function deleteApplicant(id) {
  const index = applicants.findIndex(a => a.id == id);

  if (index !== -1 && confirm("Видалити цього абітурієнта?")) {
    applicants.splice(index, 1);

    localStorage.setItem("applicants", JSON.stringify(applicants));

    render(applicants.filter(a => a.type === "bachelor"), "bachelorList");
    render(applicants.filter(a => a.type === "master"), "masterList");

    updateStatsAll();
  }
}

function toggleFavorite(id) {
  const app = applicants.find(a => a.id == id);

  if (app) {
    app.favorite = !app.favorite;
    localStorage.setItem("applicants", JSON.stringify(applicants));

    render(applicants.filter(a => a.type === "bachelor"), "bachelorList");
    render(applicants.filter(a => a.type === "master"), "masterList");

    updateStatsAll();
  }
}

/* =========================
   СТАТИСТИКА
========================= */
function updateStatsAll() {
  const bachelor = applicants.filter(a => a.type === "bachelor");
  const master = applicants.filter(a => a.type === "master");
  const favorites = applicants.filter(a => a.favorite);

  const avgBachelor = bachelor.length === 0
    ? 0
    : (bachelor.reduce((s, a) => s + a.score, 0) / bachelor.length).toFixed(2);

  const avgMaster = master.length === 0
    ? 0
    : (master.reduce((s, a) => s + a.score, 0) / master.length).toFixed(2);

  document.getElementById("statsText").innerHTML =
    `Бакалаврат — середній бал: ${avgBachelor}<br>
     Магістратура — середній бал: ${avgMaster}<br>
     Вибраних абітурієнтів: ${favorites.length}`;
     renderChart();
}
let chartInstance = null;

function renderChart() {
  const bachelor = applicants.filter(a => a.type === "bachelor");
  const master = applicants.filter(a => a.type === "master");

  const bachelorAvg = bachelor.length
    ? bachelor.reduce((s, a) => s + a.score, 0) / bachelor.length
    : 0;

  const masterAvg = master.length
    ? master.reduce((s, a) => s + a.score, 0) / master.length
    : 0;

  const ctx = document.getElementById("scoreChart");

  if (chartInstance) {
    chartInstance.destroy(); // щоб не дублювалось
  }

  chartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["Бакалаврат", "Магістратура"],
      datasets: [{
        label: "Середній бал",
        data: [bachelorAvg, masterAvg],
        backgroundColor: ["#3b82f6", "#10b981"]
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: {
          beginAtZero: true,
          max: 200 // якщо у тебе 200-бальна система
        }
      }
    }
  });
}
/* =========================
   ПЕРШИЙ РЕНДЕР
========================= */
render(applicants.filter(a => a.type === "bachelor"), "bachelorList");
render(applicants.filter(a => a.type === "master"), "masterList");
updateStatsAll();

/* =========================
   FEEDBACK MODAL
========================= */
const feedbackModal = document.getElementById("feedbackModal");
const feedbackBtn = document.getElementById("feedbackBtn");
const closeBtn = feedbackModal.querySelector(".close");

feedbackBtn.onclick = () => feedbackModal.style.display = "flex";
closeBtn.onclick = () => feedbackModal.style.display = "none";

window.onclick = e => {
  if (e.target == feedbackModal) feedbackModal.style.display = "none";
};

/* =========================
   СМАЙЛИ РЕЙТИНГ
========================= */
let selectedRating = 0;

const emojis = document.querySelectorAll("#emojiRating span");

emojis.forEach(emoji => {
  emoji.addEventListener("click", () => {
    selectedRating = emoji.dataset.value;

    emojis.forEach(e => e.classList.remove("active"));
    emoji.classList.add("active");
  });
});

/* =========================
   FEEDBACKS
========================= */
let feedbacks = JSON.parse(localStorage.getItem("feedbacks")) || [];

document.getElementById("feedbackForm").addEventListener("submit", e => {
  e.preventDefault();

  const newFeedback = {
    id: Date.now(),
    name: fbName.value.trim(),
    email: fbEmail.value.trim(),
    phone: fbPhone.value.trim(),
    message: fbMessage.value.trim(),
    rating: selectedRating,
    date: new Date().toLocaleString()
  };

  feedbacks.push(newFeedback);
  localStorage.setItem("feedbacks", JSON.stringify(feedbacks));

  renderFeedbacks();

  alert("Відгук збережено!");
  e.target.reset();
  feedbackModal.style.display = "none";

  selectedRating = 0;
  emojis.forEach(e => e.classList.remove("active"));
});

/* =========================
   РЕНДЕР ВІДГУКІВ
========================= */
function renderFeedbacks() {
  const container = document.getElementById("feedbackList");
  container.innerHTML = "";

  feedbacks.forEach(f => {
    container.insertAdjacentHTML("beforeend",
      `<div class="feedback-card">
        <div>
          <b>${f.name}</b> (${f.email})<br>
          <small>${f.phone}</small><br>
          <p>${f.message}</p>
          <p>Оцінка: ${"⭐".repeat(f.rating || 0)}</p>
          <small>${f.date}</small>
        </div>
      </div>`
    );
  });
}