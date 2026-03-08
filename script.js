// Utilitaire de deep copy
const clone = obj => JSON.parse(JSON.stringify(obj));

// 1️⃣ Récupère le planning depuis localStorage
const loadPlan = () => JSON.parse(localStorage.getItem('marathonPlan')) || [];

// 2️⃣ Sauvegarde le planning
const savePlan = plan => localStorage.setItem('marathonPlan', JSON.stringify(plan));

// 3️⃣ Crée le tableau HTML à partir du planning
function renderTable(plan) {
  const tbody = document.querySelector('#planTable tbody');
  tbody.innerHTML = '';
  plan.forEach((row, i) => {
    tbody.innerHTML += `
      <tr>
        <td>${i+1}</td>
        <td><input type="number" step="0.1" value="${row.dist}" required></td>
        <td><input type="number" step="0.01" value="${row.time}" required></td>
        <td><button type="button" data-index="${i}" class="delRow">X</button></td>
      </tr>`;
  });
}

// 4️⃣ Met à jour le graphique
function renderChart(plan) {
  const ctx = document.getElementById('planChart').getContext('2d');
  const labels = plan.map((_, i) => `S${i+1}`);
  const data = plan.map(r => r.dist);
  new Chart(ctx, {
    type: 'line',
    data: { labels, datasets: [{ label: 'Distance (km)', data }] },
    options: { responsive: true }
  });
}

// 5️⃣ Comparaison simple
function diffPlans(oldPlan, newPlan) {
  const diffs = [];
  const maxLen = Math.max(oldPlan.length, newPlan.length);
  for (let i = 0; i < maxLen; i++) {
    const oldRow = oldPlan[i] || { dist: 0, time: 0 };
    const newRow = newPlan[i] || { dist: 0, time: 0 };
    if (oldRow.dist !== newRow.dist) {
      diffs.push(`S${i+1} dist: ${oldRow.dist} → ${newRow.dist}`);
    }
    if (oldRow.time !== newRow.time) {
      diffs.push(`S${i+1} temps: ${oldRow.time} → ${newRow.time}`);
    }
  }
  return diffs.join('\n') || 'Aucun changement.';
}

// 6️⃣ Initialisation
let currentPlan = loadPlan();
renderTable(currentPlan);
renderChart(currentPlan);

// 7️⃣ Gestion d’ajout
document.getElementById('addRow').addEventListener('click', () => {
  currentPlan.push({ dist: 0, time: 0 });
  renderTable(currentPlan);
  renderChart(currentPlan);
});

// 8️⃣ Gestion de suppression
document.body.addEventListener('click', e => {
  if (e.target.classList.contains('delRow')) {
    const idx = +e.target.dataset.index;
    currentPlan.splice(idx, 1);
    renderTable(currentPlan);
    renderChart(currentPlan);
  }
});

// 9️⃣ Enregistrement & comparaison
document.getElementById('planForm').addEventListener('submit', e => {
  e.preventDefault();
  const formData = new FormData(e.target);
  const newPlan = [];
  const rows = document.querySelectorAll('#planTable tbody tr');
  rows.forEach(row => {
    const dist = +row.querySelectorAll('input')[0].value;
    const time = +row.querySelectorAll('input')[1].value;
    newPlan.push({ dist, time });
  });

  const oldPlan = clone(currentPlan);
  currentPlan = newPlan;
  savePlan(currentPlan);
  renderChart(currentPlan);
  document.getElementById('diffOutput').textContent = diffPlans(oldPlan, newPlan);
});
