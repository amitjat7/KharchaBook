// Safe Storage Wrapper
const safeStore = {
  _mem: {},
  get(k) {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return this._mem[k] || null;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, v);
    } catch (e) {
      this._mem[k] = v;
    }
  }
};

// State Storage (100% Offline)
let transactions = JSON.parse(safeStore.get('kb_tx_v1') || '[]');
let monthlyBudget = Number(safeStore.get('kb_budget_v1') || 0);
let currentType = 'expense';

// DOM Elements
const totalBalanceEl = document.getElementById('totalBalance');
const cashBalanceEl = document.getElementById('cashBalance');
const upiBalanceEl = document.getElementById('upiBalance');
const budgetTextEl = document.getElementById('budgetText');
const budgetProgressEl = document.getElementById('budgetProgress');
const budgetAlertMsgEl = document.getElementById('budgetAlertMsg');
const transactionListEl = document.getElementById('transactionList');

// Toggle Expense / Income
document.getElementById('btnExpense').onclick = () => {
  currentType = 'expense';
  document.getElementById('btnExpense').classList.add('active');
  document.getElementById('btnIncome').classList.remove('active');
};

document.getElementById('btnIncome').onclick = () => {
  currentType = 'income';
  document.getElementById('btnIncome').classList.add('active');
  document.getElementById('btnExpense').classList.remove('active');
};

// Save Entry
document.getElementById('saveEntryBtn').onclick = () => {
  const amount = Number(document.getElementById('amountInput').value);
  const mode = document.getElementById('modeInput').value;
  const category = document.getElementById('categoryInput').value;
  const note = document.getElementById('noteInput').value.trim();

  if (!amount || amount <= 0) {
    alert('Kripya sahi rakam (Amount) daalein!');
    return;
  }

  const entry = {
    id: Date.now(),
    type: currentType,
    amount,
    mode,
    category,
    note,
    date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
  };

  transactions.unshift(entry);
  safeStore.set('kb_tx_v1', JSON.stringify(transactions));

  document.getElementById('amountInput').value = '';
  document.getElementById('noteInput').value = '';
  renderApp();
};

// Delete Single Entry
window.deleteEntry = (id) => {
  transactions = transactions.filter(t => t.id !== id);
  safeStore.set('kb_tx_v1', JSON.stringify(transactions));
  renderApp();
};

// Set Monthly Budget
document.getElementById('setBudgetBtn').onclick = () => {
  const val = prompt('Apna Monthly Budget (₹) set karein:', monthlyBudget || 10000);
  if (val !== null && !isNaN(val) && Number(val) >= 0) {
    monthlyBudget = Number(val);
    safeStore.set('kb_budget_v1', monthlyBudget);
    renderApp();
  }
};

// Clear All History
document.getElementById('clearAllBtn').onclick = () => {
  if (confirm('Kya aap saara purana hisab delete karna chahte hain?')) {
    transactions = [];
    safeStore.set('kb_tx_v1', '[]');
    renderApp();
  }
};

// Export / Share Report (Android Share + CSV Download + Interstitial Ad)
document.getElementById('exportCsvBtn').onclick = async () => {
  if (transactions.length === 0) {
    alert('Report ke liye koi entry nahi hai!');
    return;
  }

  await showInterstitialAd();

  let summaryText = `📒 KharchaBook Hisab Report\nTotal Balance: ${totalBalanceEl.textContent}\nCash: ${cashBalanceEl.textContent} | UPI: ${upiBalanceEl.textContent}\n\n`;
  let csv = 'Date,Type,Category,Mode,Amount,Note\n';

  transactions.forEach(t => {
    const sign = t.type === 'income' ? '+' : '-';
    summaryText += `${t.date}: ${t.category} (${t.mode}) ${sign}₹${t.amount} ${t.note ? '- ' + t.note : ''}\n`;
    csv += `${t.date},${t.type},${t.category},${t.mode},${t.amount},"${t.note}"\n`;
  });

  // Android Native Share (WhatsApp / Save to Drive / Copy)
  if (navigator.share) {
    try {
      await navigator.share({
        title: 'KharchaBook Hisab Report',
        text: summaryText
      });
      return;
    } catch (e) {}
  }

  // Fallback CSV Download
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `KharchaBook_Report_${Date.now()}.csv`;
  a.click();
};

// Main Render Function
function renderApp() {
  let cash = 0, upi = 0, monthExpense = 0;

  transactionListEl.innerHTML = '';

  transactions.forEach(t => {
    if (t.type === 'income') {
      if (t.mode === 'Cash') cash += t.amount;
      else upi += t.amount;
    } else {
      if (t.mode === 'Cash') cash -= t.amount;
      else upi -= t.amount;
      monthExpense += t.amount;
    }

    const li = document.createElement('li');
    li.className = 'tx-item';
    li.innerHTML = `
      <div class="tx-info">
        <strong>${t.category} ${t.note ? `(${t.note})` : ''}</strong>
        <small>${t.date} • ${t.mode}</small>
      </div>
      <div style="display:flex; align-items:center; gap:10px;">
        <span class="tx-amount ${t.type}">
          ${t.type === 'income' ? '+' : '-'}₹${t.amount}
        </span>
        <button onclick="deleteEntry(${t.id})" style="border:none; background:none; font-size:1rem; cursor:pointer;">🗑️</button>
      </div>
    `;
    transactionListEl.appendChild(li);
  });

  const total = cash + upi;
  totalBalanceEl.textContent = `₹${total.toLocaleString('en-IN')}`;
  cashBalanceEl.textContent = `₹${cash.toLocaleString('en-IN')}`;
  upiBalanceEl.textContent = `₹${upi.toLocaleString('en-IN')}`;

  // Budget Bar & Alert
  budgetTextEl.textContent = `₹${monthlyBudget.toLocaleString('en-IN')}`;
  if (monthlyBudget > 0) {
    const pct = Math.min(100, Math.round((monthExpense / monthlyBudget) * 100));
    budgetProgressEl.style.width = `${pct}%`;
    budgetProgressEl.style.background = pct >= 80 ? '#dc2626' : '#16a34a';

    if (pct >= 80) {
      budgetAlertMsgEl.textContent = `⚠️ Alert: Aapne budget ka ${pct}% (₹${monthExpense}) kharch kar diya hai!`;
      triggerOfflineNotification('⚠️ Budget Alert!', `Aapne ₹${monthlyBudget} ke budget ka ${pct}% kharch kar diya hai.`);
    } else {
      budgetAlertMsgEl.textContent = '';
    }
  }
}

// ==========================================
// OFFLINE NOTIFICATIONS (Capacitor Native)
// ==========================================
async function setupDailyNotification() {
  try {
    if (window.Capacitor && window.Capacitor.Plugins.LocalNotifications) {
      const { LocalNotifications } = window.Capacitor.Plugins;
      const perm = await LocalNotifications.requestPermissions();
      if (perm.display === 'granted') {
        await LocalNotifications.schedule({
          notifications: [{
            title: 'Aaj ka hisab likha kya? 📝',
            body: 'Apne aaj ke kharch aur bachat ko 10 second mein update karein.',
            id: 101,
            schedule: { on: { hour: 21, minute: 0 }, repeats: true }
          }]
        });
      }
    }
  } catch (e) {}
}

async function triggerOfflineNotification(title, body) {
  try {
    if (window.Capacitor && window.Capacitor.Plugins.LocalNotifications) {
      const { LocalNotifications } = window.Capacitor.Plugins;
      await LocalNotifications.schedule({
        notifications: [{
          title,
          body,
          id: 102,
          schedule: { at: new Date(Date.now() + 1000) }
        }]
      });
    }
  } catch (e) {}
}

// ==========================================
// GOOGLE ADMOB (Data ON hote hi chalega)
// ==========================================
async function initAdMob() {
  try {
    if (!navigator.onLine) return;
    if (window.Capacitor && window.Capacitor.Plugins.AdMob) {
      const { AdMob } = window.Capacitor.Plugins;
      await AdMob.initialize();
      await AdMob.showBanner({
        adId: 'ca-app-pub-3940256099942544/6300978111',
        adSize: 'ADAPTIVE_BANNER',
        position: 'BOTTOM_CENTER'
      });
    }
  } catch (e) {}
}

async function showInterstitialAd() {
  try {
    if (!navigator.onLine) return;
    if (window.Capacitor && window.Capacitor.Plugins.AdMob) {
      const { AdMob } = window.Capacitor.Plugins;
      await AdMob.prepareInterstitial({
        adId: 'ca-app-pub-3940256099942544/1033173712'
      });
      await AdMob.showInterstitial();
    }
  } catch (e) {}
}

// App Start
renderApp();
setupDailyNotification();
initAdMob();
window.addEventListener('online', initAdMob);
