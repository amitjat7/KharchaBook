(function () {
  "use strict";

  const STORAGE_KEYS = {
    TX: "kb_pro_transactions_v1",
    KHATA: "kb_pro_khata_v1",
    BUDGET: "kb_pro_budget_v1",
    REMINDER: "kb_pro_reminder_v1",
    AD_COUNTER: "kb_pro_ad_counter_v1"
  };

  // Google Official Test Ad Unit IDs (Replace with live IDs before Play Store production release)
  const ADMOB_CONFIG = {
    BANNER_ID: "ca-app-pub-3940256099942544/6300978111",
    INTERSTITIAL_ID: "ca-app-pub-3940256099942544/1033173712"
  };

  let state = {
    transactions: [],
    khata: [],
    budgetLimit: 0,
    reminderTime: "",
    entryType: "expense",
    khataType: "lena",
    adActionCount: 0,
    interstitialReady: false,
    bannerShown: false
  };

  let confirmCallback = null;

  // ---------- Helpers ----------
  function formatINR(amount) {
    const num = Number(amount) || 0;
    return "₹" + num.toLocaleString("en-IN", {
      minimumFractionDigits: num % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2
    });
  }

  function getTodayISO() {
    const now = new Date();
    const offset = now.getTimezoneOffset();
    const local = new Date(now.getTime() - offset * 60000);
    return local.toISOString().split("T")[0];
  }

  function getCurrentMonthKey() {
    return getTodayISO().slice(0, 7); // YYYY-MM
  }

  function formatMonthLabel() {
    const now = new Date();
    return now.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  }

  function escapeHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function setButtonLoading(btnId, spinnerId, isLoading) {
    const btn = document.getElementById(btnId);
    const spinner = document.getElementById(spinnerId);
    if (btn) btn.disabled = isLoading;
    if (spinner) {
      spinner.classList.toggle("hidden", !isLoading);
    }
  }

  function showToast(message, type = "info") {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 2800);
  }

  function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.remove("hidden");
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add("hidden");
  }

  function openConfirm(title, message, onConfirm) {
    document.getElementById("confirm-title").textContent = title;
    document.getElementById("confirm-message").textContent = message;
    confirmCallback = onConfirm;
    openModal("modal-confirm");
  }

  // ---------- Storage ----------
  function loadState() {
    try {
      const txRaw = localStorage.getItem(STORAGE_KEYS.TX);
      const khataRaw = localStorage.getItem(STORAGE_KEYS.KHATA);
      const budgetRaw = localStorage.getItem(STORAGE_KEYS.BUDGET);
      const reminderRaw = localStorage.getItem(STORAGE_KEYS.REMINDER);
      const adRaw = localStorage.getItem(STORAGE_KEYS.AD_COUNTER);

      state.transactions = txRaw ? JSON.parse(txRaw) : [];
      state.khata = khataRaw ? JSON.parse(khataRaw) : [];
      state.budgetLimit = budgetRaw ? Number(budgetRaw) : 0;
      state.reminderTime = reminderRaw || "";
      state.adActionCount = adRaw ? Number(adRaw) : 0;
    } catch (e) {
      state.transactions = [];
      state.khata = [];
    }
  }

  function saveTransactions() {
    localStorage.setItem(STORAGE_KEYS.TX, JSON.stringify(state.transactions));
  }

  function saveKhata() {
    localStorage.setItem(STORAGE_KEYS.KHATA, JSON.stringify(state.khata));
  }

  // ---------- Capacitor Plugins (AdMob & Local Notifications) ----------
  function getCapacitorPlugins() {
    if (window.Capacitor && window.Capacitor.Plugins) {
      return window.Capacitor.Plugins;
    }
    return {};
  }

  async function initAdMob() {
    if (!navigator.onLine) return;
    const { AdMob } = getCapacitorPlugins();
    if (!AdMob) return;

    try {
      await AdMob.initialize({
        requestTrackingAuthorization: false,
        initializeForTesting: true
      });

      if (!state.bannerShown) {
        await AdMob.showBanner({
          adId: ADMOB_CONFIG.BANNER_ID,
          adSize: "ADAPTIVE_BANNER",
          position: "TOP_CENTER",
          margin: 56,
          isTesting: true
        });
        state.bannerShown = true;
      }

      await prepareInterstitial();
    } catch (err) {
      // Fail silently when offline or in browser preview
    }
  }

  async function prepareInterstitial() {
    if (!navigator.onLine) return;
    const { AdMob } = getCapacitorPlugins();
    if (!AdMob) return;

    try {
      await AdMob.prepareInterstitial({
        adId: ADMOB_CONFIG.INTERSTITIAL_ID,
        isTesting: true
      });
      state.interstitialReady = true;
    } catch (err) {
      state.interstitialReady = false;
    }
  }

  async function maybeShowInterstitial() {
    state.adActionCount += 1;
    localStorage.setItem(STORAGE_KEYS.AD_COUNTER, String(state.adActionCount));

    if (!navigator.onLine || state.adActionCount % 4 !== 0) return;
    const { AdMob } = getCapacitorPlugins();
    if (!AdMob || !state.interstitialReady) return;

    try {
      await AdMob.showInterstitial();
      state.interstitialReady = false;
      prepareInterstitial();
    } catch (err) {
      state.interstitialReady = false;
    }
  }

  async function scheduleOfflineReminder(timeStr) {
    const { LocalNotifications } = getCapacitorPlugins();
    if (!LocalNotifications) {
      showToast("Reminder saved (Android notification active on APK)", "success");
      return;
    }

    try {
      const perm = await LocalNotifications.requestPermissions();
      if (perm && perm.display !== "granted") {
        showToast("Notification permission denied", "error");
        return;
      }

      await LocalNotifications.cancel({ notifications: [{ id: 1001 }] });

      const [hourStr, minuteStr] = timeStr.split(":");
      const hour = parseInt(hourStr, 10);
      const minute = parseInt(minuteStr, 10);

      await LocalNotifications.schedule({
        notifications: [
          {
            id: 1001,
            title: "KharchaBook Pro Reminder",
            body: "Log today's expenses and keep your Khata updated.",
            schedule: {
              on: { hour, minute },
              repeats: true,
              allowWhileIdle: true
            }
          }
        ]
      });
      showToast(`Daily offline reminder set for ${timeStr}`, "success");
    } catch (err) {
      showToast("Reminder saved locally", "success");
    }
  }

  async function cancelOfflineReminder() {
    const { LocalNotifications } = getCapacitorPlugins();
    if (LocalNotifications) {
      try {
        await LocalNotifications.cancel({ notifications: [{ id: 1001 }] });
      } catch (e) {}
    }
  }

  // ---------- Rendering ----------
  function renderBalancesAndBudget() {
    let totalIn = 0;
    let totalOut = 0;
    let cashBal = 0;
    let upiBal = 0;
    let currentMonthExpense = 0;

    const currentMonth = getCurrentMonthKey();

    for (let i = 0; i < state.transactions.length; i++) {
      const tx = state.transactions[i];
      const amt = Number(tx.amount) || 0;
      if (tx.type === "income") {
        totalIn += amt;
        if (tx.mode === "Cash") cashBal += amt;
        else upiBal += amt;
      } else {
        totalOut += amt;
        if (tx.mode === "Cash") cashBal -= amt;
        else upiBal -= amt;
        if (tx.date && tx.date.startsWith(currentMonth)) {
          currentMonthExpense += amt;
        }
      }
    }

    const net = totalIn - totalOut;
    document.getElementById("net-balance").textContent = formatINR(net);
    document.getElementById("cash-balance").textContent = formatINR(cashBal);
    document.getElementById("upi-balance").textContent = formatINR(upiBal);
    document.getElementById("total-income").textContent = formatINR(totalIn);
    document.getElementById("total-expense").textContent = formatINR(totalOut);

    // Budget Meter
    const limit = state.budgetLimit;
    const summaryEl = document.getElementById("budget-summary-text");
    const barEl = document.getElementById("budget-progress-bar");
    const pctEl = document.getElementById("budget-percent-label");
    const badgeEl = document.getElementById("budget-alert-badge");

    if (limit > 0) {
      const pct = Math.round((currentMonthExpense / limit) * 100);
      const clampedPct = Math.min(pct, 100);
      summaryEl.textContent = `Spent ${formatINR(currentMonthExpense)} of ${formatINR(limit)}`;
      barEl.style.width = `${clampedPct}%`;
      pctEl.textContent = `${pct}% used`;

      barEl.classList.remove("warn", "danger");
      if (pct >= 100) {
        barEl.classList.add("danger");
        badgeEl.textContent = "Limit Exceeded";
        badgeEl.classList.remove("hidden");
      } else if (pct >= 80) {
        barEl.classList.add("warn");
        badgeEl.textContent = "80%+ Limit Alert";
        badgeEl.classList.remove("hidden");
      } else {
        badgeEl.classList.add("hidden");
      }
    } else {
      summaryEl.textContent = `Spent ${formatINR(currentMonthExpense)} (No limit set)`;
      barEl.style.width = "0%";
      barEl.classList.remove("warn", "danger");
      pctEl.textContent = "Tap Set Limit to track budget";
      badgeEl.classList.add("hidden");
    }
  }

  function renderTransactionList() {
    const listEl = document.getElementById("transaction-list");
    const searchVal = (document.getElementById("search-tx").value || "").trim().toLowerCase();
    const modeFilter = document.getElementById("filter-mode").value;

    const filtered = state.transactions.filter((tx) => {
      const matchMode = modeFilter === "ALL" || tx.mode === modeFilter;
      const hay = `${tx.category} ${tx.note || ""} ${tx.date}`.toLowerCase();
      const matchSearch = !searchVal || hay.includes(searchVal);
      return matchMode && matchSearch;
    });

    document.getElementById("tx-count-pill").textContent = String(filtered.length);

    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="empty-state">No matching transactions found.</div>`;
      return;
    }

    const fragment = document.createDocumentFragment();
    filtered.forEach((tx) => {
      const row = document.createElement("div");
      row.className = "tx-item";
      const sign = tx.type === "income" ? "+" : "-";
      const noteText = tx.note ? ` • ${escapeHTML(tx.note)}` : "";

      row.innerHTML = `
        <div class="tx-left">
          <div class="tx-cat-row">
            <span class="tx-cat">${escapeHTML(tx.category)}</span>
            <span class="mode-tag">${escapeHTML(tx.mode)}</span>
          </div>
          <div class="tx-meta">${escapeHTML(tx.date)}${noteText}</div>
        </div>
        <div class="tx-right">
          <span class="tx-amt ${tx.type}">${sign}${formatINR(tx.amount)}</span>
          <button type="button" class="btn-del-item" data-del-tx="${tx.id}" aria-label="Delete entry">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
              <path d="M10 11v6"></path>
              <path d="M14 11v6"></path>
            </svg>
          </button>
        </div>
      `;
      fragment.appendChild(row);
    });

    listEl.innerHTML = "";
    listEl.appendChild(fragment);
  }

  function renderKhata() {
    let totalLena = 0;
    let totalDena = 0;

    state.khata.forEach((item) => {
      const amt = Number(item.amount) || 0;
      if (item.type === "lena") totalLena += amt;
      else totalDena += amt;
    });

    document.getElementById("total-lena").textContent = formatINR(totalLena);
    document.getElementById("total-dena").textContent = formatINR(totalDena);
    document.getElementById("khata-count-pill").textContent = String(state.khata.length);

    const listEl = document.getElementById("khata-list");
    if (state.khata.length === 0) {
      listEl.innerHTML = `<div class="empty-state">No pending Udhar / Len-Den records.</div>`;
      return;
    }

    const fragment = document.createDocumentFragment();
    state.khata.forEach((item) => {
      const row = document.createElement("div");
      row.className = "tx-item";
      const typeLabel = item.type === "lena" ? "LENA" : "DENA";
      const amtClass = item.type === "lena" ? "income" : "expense";
      const noteText = item.note ? ` • ${escapeHTML(item.note)}` : "";

      row.innerHTML = `
        <div class="tx-left">
          <div class="tx-cat-row">
            <span class="tx-cat">${escapeHTML(item.person)}</span>
            <span class="mode-tag">${typeLabel}</span>
          </div>
          <div class="tx-meta">${escapeHTML(item.date)}${noteText}</div>
        </div>
        <div class="tx-right">
          <span class="tx-amt ${amtClass}">${formatINR(item.amount)}</span>
          <button type="button" class="btn-settle-item" data-settle-khata="${item.id}">Settle</button>
        </div>
      `;
      fragment.appendChild(row);
    });

    listEl.innerHTML = "";
    listEl.appendChild(fragment);
  }

  function renderInsights() {
    const currentMonth = getCurrentMonthKey();
    const monthExpenses = state.transactions.filter(
      (tx) => tx.type === "expense" && tx.date && tx.date.startsWith(currentMonth)
    );

    let totalMonthSpend = 0;
    let upiSpend = 0;
    let cashSpend = 0;
    const categoryTotals = {};

    monthExpenses.forEach((tx) => {
      const amt = Number(tx.amount) || 0;
      totalMonthSpend += amt;
      if (tx.mode === "UPI") upiSpend += amt;
      else cashSpend += amt;

      categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + amt;
    });

    document.getElementById("insights-total-badge").textContent = formatINR(totalMonthSpend);

    const breakdownEl = document.getElementById("category-breakdown-list");
    const sortedCats = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);

    if (sortedCats.length === 0) {
      breakdownEl.innerHTML = `<div class="empty-state">Add expenses this month to view category insights.</div>`;
    } else {
      breakdownEl.innerHTML = sortedCats
        .map(([cat, amt]) => {
          const pct = totalMonthSpend > 0 ? Math.round((amt / totalMonthSpend) * 100) : 0;
          return `
            <div class="breakdown-row">
              <div class="breakdown-top">
                <span><strong>${escapeHTML(cat)}</strong></span>
                <span>${formatINR(amt)} (${pct}%)</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width: ${pct}%;"></div>
              </div>
            </div>
          `;
        })
        .join("");
    }

    const upiPct = totalMonthSpend > 0 ? Math.round((upiSpend / totalMonthSpend) * 100) : 0;
    const cashPct = totalMonthSpend > 0 ? Math.round((cashSpend / totalMonthSpend) * 100) : 0;

    document.getElementById("insight-upi-spend").textContent = `${formatINR(upiSpend)} (${upiPct}%)`;
    document.getElementById("insight-upi-bar").style.width = `${upiPct}%`;
    document.getElementById("insight-cash-spend").textContent = `${formatINR(cashSpend)} (${cashPct}%)`;
    document.getElementById("insight-cash-bar").style.width = `${cashPct}%`;
  }

  function renderAll() {
    renderBalancesAndBudget();
    renderTransactionList();
    renderKhata();
    renderInsights();
    const dot = document.getElementById("reminder-active-dot");
    if (dot) dot.classList.toggle("hidden", !state.reminderTime);
  }

  // ---------- CSV Export & Share ----------
  async function exportCSVData() {
    if (state.transactions.length === 0) {
      showToast("No transactions available to export", "warning");
      return;
    }

    setButtonLoading("btn-export-csv", "spinner-export", true);
    document.getElementById("icon-export").classList.add("hidden");

    await new Promise((r) => setTimeout(r, 250));

    try {
      const headers = ["Date", "Type", "Category", "Mode", "Amount", "Note"];
      const rows = state.transactions.map((tx) => [
        tx.date,
        tx.type.toUpperCase(),
        `"${String(tx.category).replace(/"/g, '""')}"`,
        tx.mode,
        tx.amount,
        `"${String(tx.note || "").replace(/"/g, '""')}"`
      ]);

      const csvString = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
      const fileName = `KharchaBook_Pro_${getTodayISO()}.csv`;
      const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
      const file = new File([blob], fileName, { type: "text/csv" });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: "KharchaBook Pro Statement",
          text: "Offline Ledger CSV Export",
          files: [file]
        });
        showToast("CSV exported and shared", "success");
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast("CSV downloaded successfully", "success");
      }
    } catch (err) {
      if (err && err.name !== "AbortError") {
        showToast("Export cancelled or failed", "warning");
      }
    } finally {
      setButtonLoading("btn-export-csv", "spinner-export", false);
      document.getElementById("icon-export").classList.remove("hidden");
    }
  }

  // ---------- Event Wiring ----------
  function setupEventListeners() {
    // Bottom Tabs
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-target");
        document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
        document.querySelectorAll(".tab-view").forEach((v) => v.classList.remove("active"));
        btn.classList.add("active");
        const view = document.getElementById(target);
        if (view) view.classList.add("active");
        document.getElementById("main-scroll").scrollTop = 0;
      });
    });

    // Transaction Type Toggle
    document.querySelectorAll("[data-entry-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.entryType = btn.getAttribute("data-entry-type");
        document.querySelectorAll("[data-entry-type]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      });
    });

    // Khata Type Toggle
    document.querySelectorAll("[data-khata-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.khataType = btn.getAttribute("data-khata-type");
        document.querySelectorAll("[data-khata-type]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      });
    });

    // Save Transaction
    document.getElementById("transaction-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const amountVal = parseFloat(document.getElementById("tx-amount").value);
      const modeVal = document.getElementById("tx-mode").value;
      const categoryVal = document.getElementById("tx-category").value;
      const dateVal = document.getElementById("tx-date").value || getTodayISO();
      const noteVal = document.getElementById("tx-note").value.trim();

      if (!amountVal || amountVal <= 0) {
        showToast("Please enter a valid amount", "error");
        return;
      }

      setButtonLoading("btn-save-tx", "spinner-save-tx", true);
      await new Promise((r) => setTimeout(r, 180));

      const entry = {
