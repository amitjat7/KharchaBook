(function () {
  "use strict";

  const STORAGE_KEYS = {
    TX: "kb_pro_transactions_v1",
    KHATA: "kb_pro_khata_v1",
    BUDGET: "kb_pro_budget_v1",
    REMINDER: "kb_pro_reminder_v1",
    AD_COUNTER: "kb_pro_ad_counter_v1"
  };

  // Google Official Test Ad Unit IDs
  const ADMOB_CONFIG = {
    BANNER_ID: "ca-app-pub-3940256099942544/6300978111",
    INTERSTITIAL_ID: "ca-app-pub-3940256099942544/1033173712"
  };

  const state = {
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
  let initialized = false;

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
    return getTodayISO().slice(0, 7);
  }

  function formatMonthLabel() {
    try {
      return new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" });
    } catch (e) {
      return "Offline Ledger";
    }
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

  function showToast(message, type) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const el = document.createElement("div");
    el.className = "toast " + (type || "info");
    el.textContent = message;
    container.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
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
    const titleEl = document.getElementById("confirm-title");
    const msgEl = document.getElementById("confirm-message");
    if (titleEl) titleEl.textContent = title;
    if (msgEl) msgEl.textContent = message;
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
    try {
      localStorage.setItem(STORAGE_KEYS.TX, JSON.stringify(state.transactions));
    } catch (e) {
      showToast("Storage full on device", "error");
    }
  }

  function saveKhata() {
    try {
      localStorage.setItem(STORAGE_KEYS.KHATA, JSON.stringify(state.khata));
    } catch (e) {
      showToast("Storage full on device", "error");
    }
  }

  // ---------- Capacitor Plugins ----------
  function getCapacitorPlugins() {
    if (window.Capacitor && window.Capacitor.Plugins) {
      return window.Capacitor.Plugins;
    }
    return {};
  }

  async function initAdMob() {
    if (!navigator.onLine) return;
    const plugins = getCapacitorPlugins();
    const AdMob = plugins.AdMob;
    if (!AdMob) return;

    try {
      await AdMob.initialize({
        requestTrackingAuthorization: false,
        initializeForTesting: true
      });

      if (!state.bannerShown) {
        await AdMob.showBanner({
          adId: ADMOB_CONFIG.BANNER_ID,
          adSize: "BANNER",
          position: "BOTTOM_CENTER",
          margin: 0,
          isTesting: true
        });
        state.bannerShown = true;
        document.body.classList.add("has-ad-banner");
      }

      await prepareInterstitial();
    } catch (err) {
      document.body.classList.remove("has-ad-banner");
    }
  }

  async function prepareInterstitial() {
    if (!navigator.onLine) return;
    const plugins = getCapacitorPlugins();
    const AdMob = plugins.AdMob;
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
    try {
      localStorage.setItem(STORAGE_KEYS.AD_COUNTER, String(state.adActionCount));
    } catch (e) {}

    if (!navigator.onLine || state.adActionCount % 4 !== 0) return;
    const plugins = getCapacitorPlugins();
    const AdMob = plugins.AdMob;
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
    const plugins = getCapacitorPlugins();
    const LocalNotifications = plugins.LocalNotifications;
    if (!LocalNotifications) {
      showToast("Daily reminder saved for " + timeStr, "success");
      return;
    }

    try {
      const perm = await LocalNotifications.requestPermissions();
      if (perm && perm.display !== "granted") {
        showToast("Please allow notification permission in Settings", "warning");
        return;
      }

      await LocalNotifications.cancel({ notifications: [{ id: 1001 }] });

      const parts = timeStr.split(":");
      const hour = parseInt(parts[0], 10);
      const minute = parseInt(parts[1], 10);

      await LocalNotifications.schedule({
        notifications: [
          {
            id: 1001,
            title: "KharchaBook Pro Reminder",
            body: "Log today's expenses and keep your Khata updated.",
            schedule: {
              on: { hour: hour, minute: minute },
              repeats: true,
              allowWhileIdle: true
            }
          }
        ]
      });
      showToast("Offline daily reminder set for " + timeStr, "success");
    } catch (err) {
      showToast("Daily reminder saved for " + timeStr, "success");
    }
  }

  async function cancelOfflineReminder() {
    const plugins = getCapacitorPlugins();
    const LocalNotifications = plugins.LocalNotifications;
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
        if (tx.date && tx.date.indexOf(currentMonth) === 0) {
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

    const limit = state.budgetLimit;
    const summaryEl = document.getElementById("budget-summary-text");
    const barEl = document.getElementById("budget-progress-bar");
    const pctEl = document.getElementById("budget-percent-label");
    const badgeEl = document.getElementById("budget-alert-badge");

    if (limit > 0) {
      const pct = Math.round((currentMonthExpense / limit) * 100);
      const clampedPct = Math.min(pct, 100);
      summaryEl.textContent = "Spent " + formatINR(currentMonthExpense) + " of " + formatINR(limit);
      barEl.style.width = clampedPct + "%";
      pctEl.textContent = pct + "% used";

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
      summaryEl.textContent = "Spent " + formatINR(currentMonthExpense) + " (No limit set)";
      barEl.style.width = "0%";
      barEl.classList.remove("warn", "danger");
      pctEl.textContent = "Tap Set Limit to track budget";
      badgeEl.classList.add("hidden");
    }
  }

  function renderTransactionList() {
    const listEl = document.getElementById("transaction-list");
    const searchInput = document.getElementById("search-tx");
    const filterSelect = document.getElementById("filter-mode");
    const searchVal = (searchInput ? searchInput.value : "").trim().toLowerCase();
    const modeFilter = filterSelect ? filterSelect.value : "ALL";

    const filtered = state.transactions.filter(function (tx) {
      const matchMode = modeFilter === "ALL" || tx.mode === modeFilter;
      const hay = (tx.category + " " + (tx.note || "") + " " + tx.date).toLowerCase();
      const matchSearch = !searchVal || hay.indexOf(searchVal) !== -1;
      return matchMode && matchSearch;
    });

    document.getElementById("tx-count-pill").textContent = String(filtered.length);

    if (filtered.length === 0) {
      listEl.innerHTML = '<div class="empty-state">No matching transactions found.</div>';
      return;
    }

    const fragment = document.createDocumentFragment();
    filtered.forEach(function (tx) {
      const row = document.createElement("div");
      row.className = "tx-item";
      const sign = tx.type === "income" ? "+" : "-";
      const noteText = tx.note ? " • " + escapeHTML(tx.note) : "";

      row.innerHTML =
        '<div class="tx-left">' +
          '<div class="tx-cat-row">' +
            '<span class="tx-cat">' + escapeHTML(tx.category) + '</span>' +
            '<span class="mode-tag">' + escapeHTML(tx.mode) + '</span>' +
          '</div>' +
          '<div class="tx-meta">' + escapeHTML(tx.date) + noteText + '</div>' +
        '</div>' +
        '<div class="tx-right">' +
          '<span class="tx-amt ' + tx.type + '">' + sign + formatINR(tx.amount) + '</span>' +
          '<button type="button" class="btn-del-item" data-del-tx="' + tx.id + '" aria-label="Delete entry">' +
            '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2">' +
              '<polyline points="3 6 5 6 21 6"></polyline>' +
              '<path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>' +
              '<path d="M10 11v6"></path>' +
              '<path d="M14 11v6"></path>' +
            '</svg>' +
          '</button>' +
        '</div>';
      fragment.appendChild(row);
    });

    listEl.innerHTML = "";
    listEl.appendChild(fragment);
  }

  function renderKhata() {
    let totalLena = 0;
    let totalDena = 0;

    state.khata.forEach(function (item) {
      const amt = Number(item.amount) || 0;
      if (item.type === "lena") totalLena += amt;
      else totalDena += amt;
    });

    document.getElementById("total-lena").textContent = formatINR(totalLena);
    document.getElementById("total-dena").textContent = formatINR(totalDena);
    document.getElementById("khata-count-pill").textContent = String(state.khata.length);

    const listEl = document.getElementById("khata-list");
    if (state.khata.length === 0) {
      listEl.innerHTML = '<div class="empty-state">No pending Udhar / Len-Den records.</div>';
      return;
    }

    const fragment = document.createDocumentFragment();
    state.khata.forEach(function (item) {
      const row = document.createElement("div");
      row.className = "tx-item";
      const typeLabel = item.type === "lena" ? "LENA" : "DENA";
      const amtClass = item.type === "lena" ? "income" : "expense";
      const noteText = item.note ? " • " + escapeHTML(item.note) : "";

      row.innerHTML =
        '<div class="tx-left">' +
          '<div class="tx-cat-row">' +
            '<span class="tx-cat">' + escapeHTML(item.person) + '</span>' +
            '<span class="mode-tag">' + typeLabel + '</span>' +
          '</div>' +
          '<div class="tx-meta">' + escapeHTML(item.date) + noteText + '</div>' +
        '</div>' +
        '<div class="tx-right">' +
          '<span class="tx-amt ' + amtClass + '">' + formatINR(item.amount) + '</span>' +
          '<button type="button" class="btn-settle-item" data-settle-khata="' + item.id + '">Settle</button>' +
        '</div>';
      fragment.appendChild(row);
    });

    listEl.innerHTML = "";
    listEl.appendChild(fragment);
  }

  function renderInsights() {
    const currentMonth = getCurrentMonthKey();
    const monthExpenses = state.transactions.filter(function (tx) {
      return tx.type === "expense" && tx.date && tx.date.indexOf(currentMonth) === 0;
    });

    let totalMonthSpend = 0;
    let upiSpend = 0;
    let cashSpend = 0;
    const categoryTotals = {};

    monthExpenses.forEach(function (tx) {
      const amt = Number(tx.amount) || 0;
      totalMonthSpend += amt;
      if (tx.mode === "UPI") upiSpend += amt;
      else cashSpend += amt;
      categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + amt;
    });

    document.getElementById("insights-total-badge").textContent = formatINR(totalMonthSpend);

    const breakdownEl = document.getElementById("category-breakdown-list");
    const sortedCats = Object.entries(categoryTotals).sort(function (a, b) {
      return b[1] - a[1];
    });

    if (sortedCats.length === 0) {
      breakdownEl.innerHTML = '<div class="empty-state">Add expenses this month to view category insights.</div>';
    } else {
      breakdownEl.innerHTML = sortedCats
        .map(function (pair) {
          const cat = pair[0];
          const amt = pair[1];
          const pct = totalMonthSpend > 0 ? Math.round((amt / totalMonthSpend) * 100) : 0;
          return (
            '<div class="breakdown-row">' +
              '<div class="breakdown-top">' +
                '<span><strong>' + escapeHTML(cat) + '</strong></span>' +
                '<span>' + formatINR(amt) + ' (' + pct + '%)</span>' +
              '</div>' +
              '<div class="progress-track">' +
                '<div class="progress-fill" style="width: ' + pct + '%;"></div>' +
              '</div>' +
            '</div>'
          );
        })
        .join("");
    }

    const upiPct = totalMonthSpend > 0 ? Math.round((upiSpend / totalMonthSpend) * 100) : 0;
    const cashPct = totalMonthSpend > 0 ? Math.round((cashSpend / totalMonthSpend) * 100) : 0;

    document.getElementById("insight-upi-spend").textContent = formatINR(upiSpend) + " (" + upiPct + "%)";
    document.getElementById("insight-upi-bar").style.width = upiPct + "%";
    document.getElementById("insight-cash-spend").textContent = formatINR(cashSpend) + " (" + cashPct + "%)";
    document.getElementById("insight-cash-bar").style.width = cashPct + "%";
  }

  function renderAll() {
    renderBalancesAndBudget();
    renderTransactionList();
    renderKhata();
    renderInsights();
    const dot = document.getElementById("reminder-active-dot");
    if (dot) dot.classList.toggle("hidden", !state.reminderTime);
  }

  // ---------- Action Handlers ----------
  async function handleSaveTransaction() {
    const amountEl = document.getElementById("tx-amount");
    const modeEl = document.getElementById("tx-mode");
    const categoryEl = document.getElementById("tx-category");
    const dateEl = document.getElementById("tx-date");
    const noteEl = document.getElementById("tx-note");

    const amountVal = parseFloat(amountEl.value);
    if (!amountVal || amountVal <= 0) {
      showToast("Please enter a valid amount", "error");
      amountEl.focus();
      return;
    }

    setButtonLoading("btn-save-tx", "spinner-save-tx", true);
    await new Promise(function (r) { setTimeout(r, 150); });

    const entry = {
      id: Date.now().toString() + Math.floor(Math.random() * 100),
      type: state.entryType,
      amount: amountVal,
      mode: modeEl.value,
      category: categoryEl.value,
      date: dateEl.value || getTodayISO(),
      note: noteEl.value.trim()
    };

    state.transactions.unshift(entry);
    saveTransactions();
    renderAll();

    amountEl.value = "";
    noteEl.value = "";
    setButtonLoading("btn-save-tx", "spinner-save-tx", false);

    if (state.entryType === "expense" && state.budgetLimit > 0) {
      const cm = getCurrentMonthKey();
      const spent = state.transactions
        .filter(function (t) { return t.type === "expense" && t.date.indexOf(cm) === 0; })
        .reduce(function (acc, t) { return acc + Number(t.amount); }, 0);
      const pct = Math.round((spent / state.budgetLimit) * 100);
      if (pct >= 80) {
        showToast("Budget Alert: " + pct + "% of monthly limit used", "warning");
      } else {
        showToast("Transaction saved", "success");
      }
    } else {
      showToast("Transaction saved", "success");
    }

    maybeShowInterstitial();
  }

  async function handleSaveKhata() {
    const personEl = document.getElementById("khata-person");
    const amountEl = document.getElementById("khata-amount");
    const dateEl = document.getElementById("khata-date");
    const noteEl = document.getElementById("khata-note");

    const personVal = personEl.value.trim();
    const amountVal = parseFloat(amountEl.value);

    if (!personVal) {
      showToast("Please enter person's name", "error");
      personEl.focus();
      return;
    }
    if (!amountVal || amountVal <= 0) {
      showToast("Please enter a valid amount", "error");
      amountEl.focus();
      return;
    }

    setButtonLoading("btn-save-khata", "spinner-save-khata", true);
    await new Promise(function (r) { setTimeout(r, 150); });

    state.khata.unshift({
      id: Date.now().toString() + Math.floor(Math.random() * 100),
      type: state.khataType,
      person: personVal,
      amount: amountVal,
      date: dateEl.value || getTodayISO(),
      note: noteEl.value.trim()
    });

    saveKhata();
    renderKhata();

    personEl.value = "";
    amountEl.value = "";
    noteEl.value = "";
    setButtonLoading("btn-save-khata", "spinner-save-khata", false);
    showToast("Khata entry saved", "success");
    maybeShowInterstitial();
  }

  async function handleSaveBudget() {
    const inputEl = document.getElementById("input-budget-limit");
    const val = parseFloat(inputEl.value);
    if (isNaN(val) || val < 0) {
      showToast("Enter a valid budget limit", "error");
      return;
    }

    setButtonLoading("btn-save-budget", "spinner-save-budget", true);
    await new Promise(function (r) { setTimeout(r, 150); });

    state.budgetLimit = val;
    try {
      localStorage.setItem(STORAGE_KEYS.BUDGET, String(val));
    } catch (e) {}
    renderBalancesAndBudget();

    setButtonLoading("btn-save-budget", "spinner-save-budget", false);
    closeModal("modal-budget");
    showToast(val > 0 ? "Monthly budget set to " + formatINR(val) : "Monthly budget cleared", "success");
  }

  async function handleSaveReminder() {
    const timeEl = document.getElementById("input-reminder-time");
    const timeVal = timeEl.value;
    if (!timeVal) {
      showToast("Select a reminder time", "error");
      return;
    }

    setButtonLoading("btn-save-reminder", "spinner-save-reminder", true);
    state.reminderTime = timeVal;
    try {
      localStorage.setItem(STORAGE_KEYS.REMINDER, timeVal);
    } catch (e) {}
    await scheduleOfflineReminder(timeVal);
    renderAll();

    setButtonLoading("btn-save-reminder", "spinner-save-reminder", false);
    closeModal("modal-reminder");
  }

  async function handleDisableReminder() {
    state.reminderTime = "";
    try {
      localStorage.removeItem(STORAGE_KEYS.REMINDER);
    } catch (e) {}
    await cancelOfflineReminder();
    renderAll();
    closeModal("modal-reminder");
    showToast("Daily reminder turned off", "info");
  }

  async function exportCSVData() {
    if (state.transactions.length === 0) {
      showToast("No transactions available to export", "warning");
      return;
    }

    setButtonLoading("btn-export-csv", "spinner-export", true);
    const iconEl = document.getElementById("icon-export");
    if (iconEl) iconEl.classList.add("hidden");

    await new Promise(function (r) { setTimeout(r, 200); });

    try {
      const headers = ["Date", "Type", "Category", "Mode", "Amount", "Note"];
      const rows = state.transactions.map(function (tx) {
        return [
          tx.date,
          tx.type.toUpperCase(),
          '"' + String(tx.category).replace(/"/g, '""') + '"',
          tx.mode,
          tx.amount,
          '"' + String(tx.note || "").replace(/"/g, '""') + '"'
        ];
      });

      const csvString = [headers.join(",")].concat(rows.map(function (r) { return r.join(","); })).join("\n");
      const fileName = "KharchaBook_Pro_" + getTodayISO() + ".csv";
      const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });

      let shared = false;
      if (typeof File !== "undefined" && navigator.canShare && navigator.share) {
        try {
          const file = new File([blob], fileName, { type: "text/csv" });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: "KharchaBook Pro Statement",
              text: "Offline Ledger CSV Export",
              files: [file]
            });
            shared = true;
            showToast("CSV exported and shared", "success");
          }
        } catch (shareErr) {
          if (shareErr && shareErr.name === "AbortError") {
            shared = true;
          }
        }
      }

      if (!shared) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        showToast("CSV exported (" + fileName + ")", "success");
      }
    } catch (err) {
      showToast("Unable to export CSV on this device", "error");
    } finally {
      setButtonLoading("btn-export-csv", "spinner-export", false);
      if (iconEl) iconEl.classList.remove("hidden");
    }
  }

  // ---------- Global Delegated Event Wiring ----------
  function setupEventListeners() {
    document.addEventListener("click", function (e) {
      const target = e.target;

      // 1. Bottom Navigation Tabs
      const navBtn = target.closest(".nav-btn");
      if (navBtn) {
        const viewId = navBtn.getAttribute("data-target");
        document.querySelectorAll(".nav-btn").forEach(function (b) { b.classList.remove("active"); });
        document.querySelectorAll(".tab-view").forEach(function (v) { v.classList.remove("active"); });
        navBtn.classList.add("active");
        const view = document.getElementById(viewId);
        if (view) view.classList.add("active");
        const scroller = document.getElementById("main-scroll");
        if (scroller) scroller.scrollTop = 0;
        return;
      }

      // 2. Entry Type Toggle (Expense / Income)
      const entryTypeBtn = target.closest("[data-entry-type]");
      if (entryTypeBtn) {
        state.entryType = entryTypeBtn.getAttribute("data-entry-type");
        document.querySelectorAll("[data-entry-type]").forEach(function (b) { b.classList.remove("active"); });
        entryTypeBtn.classList.add("active");
        return;
      }

      // 3. Khata Type Toggle (Lena / Dena)
      const khataTypeBtn = target.closest("[data-khata-type]");
      if (khataTypeBtn) {
        state.khataType = khataTypeBtn.getAttribute("data-khata-type");
        document.querySelectorAll("[data-khata-type]").forEach(function (b) { b.classList.remove("active"); });
        khataTypeBtn.classList.add("active");
        return;
      }

      // 4. Save Transaction Button
      if (target.closest("#btn-save-tx")) {
        handleSaveTransaction();
        return;
      }

      // 5. Save Khata Button
      if (target.closest("#btn-save-khata")) {
        handleSaveKhata();
        return;
      }

      // 6. Open Budget Modal
      if (target.closest("#btn-open-budget")) {
        const inputEl = document.getElementById("input-budget-limit");
        if (inputEl) inputEl.value = state.budgetLimit || "";
        openModal("modal-budget");
        return;
      }

      // 7. Save Budget Button
      if (target.closest("#btn-save-budget")) {
        handleSaveBudget();
        return;
      }

      // 8. Open Reminder Modal
      if (target.closest("#btn-open-reminder")) {
        const timeEl = document.getElementById("input-reminder-time");
        if (timeEl && state.reminderTime) timeEl.value = state.reminderTime;
        openModal("modal-reminder");
        return;
      }

      // 9. Save / Disable Reminder Buttons
      if (target.closest("#btn-save-reminder")) {
        handleSaveReminder();
        return;
      }
      if (target.closest("#btn-disable-reminder")) {
        handleDisableReminder();
        return;
      }

      // 10. Export CSV Button
      if (target.closest("#btn-export-csv")) {
        exportCSVData();
        return;
      }

      // 11. Delete Transaction Item
      const delBtn = target.closest("[data-del-tx]");
      if (delBtn) {
        const txId = delBtn.getAttribute("data-del-tx");
        openConfirm("Delete Transaction", "Remove this entry permanently from your ledger?", function () {
          state.transactions = state.transactions.filter(function (t) { return t.id !== txId; });
          saveTransactions();
          renderAll();
          showToast("Transaction deleted", "info");
        });
        return;
      }

      // 12. Settle Khata Item
      const settleBtn = target.closest("[data-settle-khata]");
      if (settleBtn) {
        const kId = settleBtn.getAttribute("data-settle-khata");
        const record = state.khata.find(function (k) { return k.id === kId; });
        if (record) {
          openConfirm(
            "Settle Khata Record",
            "Mark " + record.person + "'s " + formatINR(record.amount) + " (" + record.type.toUpperCase() + ") as settled?",
            function () {
              state.khata = state.khata.filter(function (k) { return k.id !== kId; });
              saveKhata();
              renderKhata();
              showToast("Khata settled", "success");
            }
          );
        }
        return;
      }

      // 13. Close Modal Buttons
      const closeBtn = target.closest("[data-close-modal]");
      if (closeBtn) {
        closeModal(closeBtn.getAttribute("data-close-modal"));
        return;
      }

      // 14. Confirm Modal Buttons
      if (target.closest("#btn-confirm-cancel")) {
        confirmCallback = null;
        closeModal("modal-confirm");
        return;
      }
      if (target.closest("#btn-confirm-ok")) {
        if (typeof confirmCallback === "function") {
          confirmCallback();
        }
        confirmCallback = null;
        closeModal("modal-confirm");
        return;
      }
    });

    // Prevent accidental default form submission on Enter key
    document.addEventListener("submit", function (e) {
      e.preventDefault();
    });

    // Search and Filter listeners
    const searchInput = document.getElementById("search-tx");
    if (searchInput) {
      searchInput.addEventListener("input", renderTransactionList);
    }
    const filterSelect = document.getElementById("filter-mode");
    if (filterSelect) {
      filterSelect.addEventListener("change", renderTransactionList);
    }

    window.addEventListener("online", initAdMob);
  }

  // ---------- Safe Boot (Works regardless of DOMContentLoaded timing) ----------
  function bootApp() {
    if (initialized) return;
    initialized = true;

    loadState();
    const today = getTodayISO();
    const txDateEl = document.getElementById("tx-date");
    const khataDateEl = document.getElementById("khata-date");
    const monthLabelEl = document.getElementById("current-month-label");

    if (txDateEl) txDateEl.value = today;
    if (khataDateEl) khataDateEl.value = today;
    if (monthLabelEl) monthLabelEl.textContent = formatMonthLabel();

    setupEventListeners();
    renderAll();
    initAdMob();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootApp);
  } else {
    bootApp();
  }
})();
