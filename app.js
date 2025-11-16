 
const STORAGE_KEY = 'expenses_v1';
const USERNAME_KEY = 'username';
const BUDGET_KEY = 'monthlyBudget';
const LAST_UPDATE_KEY = 'expenses_last_update';

 
function loadExpenses(){
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch(e){
    console.error(e); return [];
  }
}
function saveExpenses(arr){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
   
  localStorage.setItem(LAST_UPDATE_KEY, Date.now());
}
function formatCurrency(n){
  return "₹" + Number(n || 0).toLocaleString('en-IN', {maximumFractionDigits:2});
}

 
function getUsername(){
  return localStorage.getItem(USERNAME_KEY) || 'friend';
}
function setUsername(name){
  if(typeof name !== 'string') return;
  localStorage.setItem(USERNAME_KEY, name);
   
  localStorage.setItem('username_last_update', Date.now());
}
function getMonthlyBudget(){
  const raw = localStorage.getItem(BUDGET_KEY);
  return raw ? Number(raw) : 30000;
}
function setMonthlyBudget(n){
  const val = Number(n) || 0;
  localStorage.setItem(BUDGET_KEY, String(val));
  localStorage.setItem('budget_last_update', Date.now());
}

 
function computeStats(expenses){
  const total = expenses.reduce((s,e)=> s + Number(e.amount||0), 0);
  const byCat = {};
  expenses.forEach(e => byCat[e.category || 'Misc'] = (byCat[e.category || 'Misc']||0) + Number(e.amount||0));
  const topCategory = Object.keys(byCat).sort((a,b)=> byCat[b]-byCat[a])[0] || '—';
  return {total, topCategory, byCat};
}

 
window.ExpenseApp = {
 
  loadExpenses,
  saveExpenses,
  formatCurrency,
  computeStats,
  STORAGE_KEY,

   
  getUsername,
  setUsername,
  getMonthlyBudget,
  setMonthlyBudget
};