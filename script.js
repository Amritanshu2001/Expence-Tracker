
const USERNAME = "USER"; 

const sampleExpenses = [
  {date: "2025-11-14", category: "Food", desc: "Lunch", amount: 150},
  {date: "2025-11-13", category: "Transport", desc: "Uber to office", amount: 210},
  {date: "2025-11-12", category: "Groceries", desc: "Weekly shop", amount: 980},
  {date: "2025-11-10", category: "Entertainment", desc: "Movie", amount: 300}
];

function formatCurrency(n){
  return "₹" + n.toLocaleString('en-IN');
}

function renderUsername(name){
  document.getElementById('small-username').textContent = name;

}

function renderTable(data){
  const tbody = document.querySelector('#expenses-table tbody');
  tbody.innerHTML = '';
  data.forEach(row=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${row.date}</td>
      <td>${row.category}</td>
      <td>${row.desc}</td>
      <td class="right">${formatCurrency(row.amount)}</td>
    `;
    tbody.appendChild(tr);
  });
}

function computeStats(data){
  const total = data.reduce((s,i)=>s + (i.amount||0), 0);
  const categories = {};
  data.forEach(i => {
    categories[i.category] = (categories[i.category] || 0) + (i.amount||0);
  });
  const topCategory = Object.keys(categories).sort((a,b)=>categories[b]-categories[a])[0] || "—";
  return { total, topCategory };
}

function renderStats(stats){
  document.getElementById('total-expenses').textContent = formatCurrency(stats.total);
  
  const monthlyBudget = 10000;
  const remaining = monthlyBudget - stats.total;
  document.getElementById('budget-remaining').textContent = formatCurrency(Math.max(0, remaining));
  document.getElementById('top-category').textContent = stats.topCategory;
}

function renderSummary(data){
  const list = document.getElementById('summary-list');
  list.innerHTML = '';
  const byCategory = {};
  data.forEach(i => byCategory[i.category] = (byCategory[i.category] || 0) + i.amount);
  for(const cat in byCategory){
    const el = document.createElement('div');
    el.className = 'summary-item';
    el.innerHTML = `<div>${cat}</div><div>${formatCurrency(byCategory[cat])}</div>`;
    list.appendChild(el);
  }
}


document.addEventListener('DOMContentLoaded', () => {
  renderUsername(USERNAME);
  renderTable(sampleExpenses);
  const stats = computeStats(sampleExpenses);
  renderStats(stats);
  renderSummary(sampleExpenses);

  
  
});