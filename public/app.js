(function () {
  "use strict";

  var STORAGE_KEYS = {
    TX: "kb_pro_transactions_v1",
    KHATA: "kb_pro_khata_v1",
    BUDGET: "kb_pro_budget_v1",
    REMINDER: "kb_pro_reminder_v1",
    PROFILE: "kb_pro_profile_v1",
    AD_COUNTER: "kb_pro_ad_counter_v1"
  };

  var NOTIF_CHANNEL_ID = "kharchabook_exact_alerts";

  // Google Official Test Ad Unit IDs
  var ADMOB_CONFIG = {
    BANNER_ID: "ca-app-pub-3940256099942544/6300978111",
    INTERSTITIAL_ID: "ca-app-pub-3940256099942544/1033173712"
  };

  var state = {
    transactions: [],
    khata: [],
    budgetLimit: 0,
    reminderTime: "",
    profile: {
      name: "",
      role: "Personal",
      instantNotif: true
    },
    entryType: "expense",
    khataType: "lena",
    adActionCount: 0,
    interstitialReady: false,
    bannerShown: false
  };

  var confirmCallback = null;
  var initialized = false;

  // ---------- Helpers ----------
  function formatINR(amount) {
    var num = Number(amount) || 0;
    return "₹" + num.toLocaleString("en-IN", {
      minimumFractionDigits: num % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2
    });
  }

  function getTodayISO() {
    var now = new Date();
    var offset = now.getTimezoneOffset();
    var local = new Date(now.getTime() - offset * 60000);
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
    var btn = document.getElementById(btnId);
    var spinner = document.getElementById(spinnerId);
    if (btn) btn.disabled = isLoading;
    if (spinner) {
      if (isLoading) spinner.classList.remove("hidden");
      else spinner.classList.add("hidden");
    }
  }

  function showToast(message) {
    var container = document.getElementById("toast-container");
    if (!container) return;
    var el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    container.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 2800);
  }

  function openModal(id) {
    var modal = document.getElementById(id);
    if (modal) modal.classList.remove("hidden");
  }

  function closeModal(id) {
    var modal = document.getElementById(id);
    if (modal) modal.classList.add("hidden");
  }

  function openConfirm(title, message, onConfirm) {
    var titleEl = document.getElementById("confirm-title");
    var msgEl = document.getElementById("confirm-message");
    if (titleEl) titleEl.textContent = title;
    if (msgEl) msgEl.textContent = message;
    confirmCallback = onConfirm;
    openModal("modal-confirm");
  }

  // ---------- Storage ----------
  function loadState() {
    try {
      var txRaw = localStorage.getItem(STORAGE_KEYS.TX);
      var khataRaw = localStorage.getItem(STORAGE_KEYS.KHATA);
      var budgetRaw = localStorage.getItem(STORAGE_KEYS.BUDGET);
      var reminderRaw = localStorage.getItem(STORAGE_KEYS.REMINDER);
      var profileRaw = localStorage.getItem(STORAGE_KEYS.PROFILE);
      var adRaw = localStorage.getItem(STORAGE_KEYS.AD_COUNTER);

      state.transactions = txRaw ? JSON.parse(txRaw) : [];
      state.khata = khataRaw ? JSON.parse(khataRaw) : [];
      state.budgetLimit = budgetRaw ? Number(budgetRaw) : 0;
      state.reminderTime = reminderRaw || "";
      state.adActionCount = adRaw ? Number(adRaw) : 0;

      if (profileRaw) {
        var parsed = JSON.parse(profileRaw);
        state.profile.name = parsed.name || "";
        state.profile.role = parsed.role || "Personal";
        state.profile.instantNotif = parsed.instantNotif !== false;
      }
    } catch (e) {
      state.transactions = [];
      state.khata = [];
    }
  }

  function saveTransactions() {
    try {
      localStorage.setItem(STORAGE_KEYS.TX, JSON.stringify(state.transactions));
    } catch (e) {
      showToast("Storage full on device");
    }
  }

  function saveKhata() {
    try {
      localStorage.setItem(STORAGE_KEYS.KHATA, JSON.stringify(state.khata));
    } catch (e) {
      showToast("Storage full on device");
    }
  }

  function saveProfile() {
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(state.profile));
    } catch (e) {}
  }

  // ---------- Capacitor Plugins & Offline Notifications ----------
  function getCapacitorPlugins() {
    if (window.Capacitor && window.Capacitor.Plugins) {
      return window.Capacitor.Plugins;
    }
    return {};
  }

  async function initNotificationChannel() {
    var plugins = getCapacitorPlugins();
    var LocalNotifications = plugins.LocalNotifications;
    if (!LocalNotifications) return;

    try {
      await LocalNotifications.requestPermissions();
      if (LocalNotifications.createChannel) {
        await LocalNotifications.createChannel({
          id: NOTIF_CHANNEL_ID,
          name: "KharchaBook Offline Alerts",
          description: "Exact daily reminders and instant expense notifications",
          importance: 5,
          visibility: 1,
          vibration: true
        });
      }
    } catch (e) {}
  }

  async function sendInstantOfflineNotification(title, body) {
    if (!state.profile.instantNotif) return;
    var plugins = getCapacitorPlugins();
    var LocalNotifications = plugins.LocalNotifications;
    if (!LocalNotifications) return;

    try {
      var perm = await LocalNotifications.checkPermissions();
      if (perm && perm.display !== "granted") {
        perm = await LocalNotifications.requestPermissions();
        if (!perm || perm.display !== "granted") return;
      }

      var notifId = Math.floor(2000 + (Date.now() % 80000));
      var fireTime = new Date(Date.now() + 800);

      await LocalNotifications.schedule({
        notifications: [
          {
            id: notifId,
            title: title,
            body: body,
            channelId: NOTIF_CHANNEL_ID,
            schedule: {
              at: fireTime,
              allowWhileIdle: true
            }
          }
        ]
      });
    } catch (e) {}
  }

  async function scheduleExactDailyReminder(timeStr) {
    var plugins = getCapacitorPlugins();
    var LocalNotifications = plugins.LocalNotifications;
    var userName = state.profile.name ? state.profile.name + ", " : "";

    if (!LocalNotifications) {
      showToast("Daily reminder saved for " + timeStr);
      return;
    }

    try {
      var perm = await LocalNotifications.requestPermissions();
      if (perm && perm.display !== "granted") {
        showToast("Allow notification permission in phone Settings");
        return;
      }

      if (LocalNotifications.checkExactNotificationSetting && LocalNotifications.changeExactNotificationSetting) {
        try {
          var exactStatus = await LocalNotifications.checkExactNotificationSetting();
          if (exactStatus && exactStatus.exact_alarm !== "granted") {
            await LocalNotifications.changeExactNotificationSetting();
          }
        } catch (ex) {}
      }

      await LocalNotifications.cancel({ notifications: [{ id: 1001 }] });

      var parts = timeStr.split(":");
      var hour = parseInt(parts[0], 10);
      var minute = parseInt(parts[1], 10);

      await LocalNotifications.schedule({
        notifications: [
          {
            id: 1001,
            title: "KharchaBook Pro Daily Reminder",
            body: userName + "don't forget to log today's expenses and check your Khata.",
            channelId: NOTIF_CHANNEL_ID,
            schedule: {
              on: { hour: hour, minute: minute },
              repeats: true,
              allowWhileIdle: true
            }
          }
        ]
      });

      showToast("Exact offline daily reminder set for " + timeStr);
    } catch (err) {
      showToast("Daily reminder saved for " + timeStr);
    }
  }

  async function cancelOfflineReminder() {
    var plugins = getCapacitorPlugins();
    var LocalNotifications = plugins.LocalNotifications;
    if (LocalNotifications) {
      try {
        await LocalNotifications.cancel({ notifications: [{ id: 1001 }] });
      } catch (e) {}
    }
  }

  // ---------- AdMob (Online Only, Zero Interference) ----------
  async function initAdMob() {
    if (!navigator.onLine) return;
    var plugins = getCapacitorPlugins();
    var AdMob = plugins.AdMob;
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
    var plugins = getCapacitorPlugins();
    var AdMob = plugins.AdMob;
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

    if (!navigator.onLine || state.adActionCount % 5 !== 0) return;
    var plugins = getCapacitorPlugins();
    var AdMob = plugins.AdMob;
    if (!AdMob || !state.interstitialReady) return;

    try {
      await AdMob.showInterstitial();
      state.interstitialReady = false;
      prepareInterstitial();
    } catch (err) {
      state.interstitialReady = false;
    }
  }

  // ---------- Rendering ----------
  function renderHeaderGreeting() {
    var greetEl = document.getElementById("header-user-greeting");
    if (!greetEl) return;
    if (state.profile.name) {
      greetEl.textContent = state.profile.name + " • " + formatMonthLabel();
    } else {
      greetEl.textContent = formatMonthLabel();
    }
  }

  function populateMonthFilter() {
    var selectEl = document.getElementById("filter-month");
    if (!selectEl) return;
    var prevVal = selectEl.value || "ALL";
    var monthsMap = {};
    var currentMonth = getCurrentMonthKey();
    monthsMap[currentMonth] = true;

    state.transactions.forEach(function (tx) {
      if (tx.date && tx.date.length >= 7) {
        monthsMap[tx.date.slice(0, 7)] = true;
      }
    });

    var sortedMonths = Object.keys(monthsMap).sort().reverse();
    var html = '<option value="ALL">All Months</option>';
    sortedMonths.forEach(function (ym) {
      var label = ym === currentMonth ? "Current Month (" + ym + ")" : ym;
      html += '<option value="' + ym + '">' + label + '</option>';
    });
    selectEl.innerHTML = html;
    if (monthsMap[prevVal] || prevVal === "ALL") {
      selectEl.value = prevVal;
    }
  }

  function renderBalancesAndBudget() {
    var totalIn = 0;
    var totalOut = 0;
    var cashBal = 0;
    var upiBal = 0;
    var currentMonthExpense = 0;

    var currentMonth = getCurrentMonthKey();

    for (var i = 0; i < state.transactions.length; i++) {
      var tx = state.transactions[i];
      var amt = Number(tx.amount) || 0;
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

    var net = totalIn - totalOut;
    document.getElementById("net-balance").textContent = formatINR(net);
    document.getElementById("cash-balance").textContent = formatINR(cashBal);
    document.getElementById("upi-balance").textContent = formatINR(upiBal);
    document.getElementById("total-income").textContent = formatINR(totalIn);
    document.getElementById("total-expense").textContent = formatINR(totalOut);

    var limit = state.budgetLimit;
    var summaryEl = document.getElementById("budget-summary-text");
    var barEl = document.getElementById("budget-progress-bar");
    var pctEl = document.getElementById("budget-percent-label");
    var badgeEl = document.getElementById("budget-alert-badge");

    if (limit > 0) {
      var pct = Math.round((currentMonthExpense / limit) * 100);
      var clampedPct = Math.min(pct, 100);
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
    var listEl = document.getElementById("transaction-list");
    var searchInput = document.getElementById("search-tx");
    var filterSelect = document.getElementById("filter-mode");
    var monthSelect = document.getElementById("filter-month");

    var searchVal = (searchInput ? searchInput.value : "").trim().toLowerCase();
    var modeFilter = filterSelect ? filterSelect.value : "ALL";
    var monthFilter = monthSelect ? monthSelect.value : "ALL";

    var filtered = state.transactions.filter(function (tx) {
      var matchMode = modeFilter === "ALL" || tx.mode === modeFilter;
      var matchMonth = monthFilter === "ALL" || (tx.date && tx.date.indexOf(monthFilter) === 0);
      var hay = (tx.category + " " + (tx.note || "") + " " + tx.date).toLowerCase();
      var matchSearch = !searchVal || hay.indexOf(searchVal) !== -1;
      return matchMode && matchMonth && matchSearch;
    });

    document.getElementById("tx-count-pill").textContent = String(filtered.length);

    if (filtered.length === 0) {
      listEl.innerHTML = '<div class="empty-state">No matching transactions found.</div>';
      return;
    }

    var fragment = document.createDocumentFragment();
    filtered.forEach(function (tx) {
      var row = document.createElement("div");
      row.className = "tx-item";
      var sign = tx.type === "income" ? "+" : "-";
      var noteText = tx.note ? " • " + escapeHTML(tx.note) : "";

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
    var totalLena = 0;
    var totalDena = 0;

    state.khata.forEach(function (item) {
      var amt = Number(item.amount) || 0;
      if (item.type === "lena") totalLena += amt;
      else totalDena += amt;
    });

    document.getElementById("total-lena").textContent = formatINR(totalLena);
    document.getElementById("total-dena").textContent = formatINR(totalDena);
    document.getElementById("khata-count-pill").textContent = String(state.khata.length);

    var listEl = document.getElementById("khata-list");
    if (state.khata.length === 0) {
      listEl.innerHTML = '<div class="empty-state">No pending Udhar / Len-Den records.</div>';
      return;
    }

    var fragment = document.createDocumentFragment();
    state.khata.forEach(function (item) {
      var row = document.createElement("div");
      row.className = "tx-item";
      var typeLabel = item.type === "lena" ? "LENA" : "DENA";
      var amtClass = item.type === "lena" ? "income" : "expense";
      var noteText = item.note ? " • " + escapeHTML(item.note) : "";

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
    var monthSelect = document.getElementById("filter-month");
    var selectedMonth = monthSelect && monthSelect.value !== "ALL" ? monthSelect.value : getCurrentMonthKey();

    var subtitleEl = document.getElementById("insights-subtitle");
    if (subtitleEl) {
      subtitleEl.textContent = "Expense breakdown (" + selectedMonth + ")";
    }

    var monthExpenses = state.transactions.filter(function (tx) {
      return tx.type === "expense" && tx.date && tx.date.indexOf(selectedMonth) === 0;
    });

    var totalMonthSpend = 0;
    var upiSpend = 0;
    var cashSpend = 0;
    var categoryTotals = {};

    monthExpenses.forEach(function (tx) {
      var amt = Number(tx.amount) || 0;
      totalMonthSpend += amt;
      if (tx.mode === "UPI") upiSpend += amt;
      else cashSpend += amt;
      categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + amt;
    });

    document.getElementById("insights-total-badge").textContent = formatINR(totalMonthSpend);

    var breakdownEl = document.getElementById("category-breakdown-list");
    var sortedCats = Object.entries(categoryTotals).sort(function (a, b) {
      return b[1] - a[1];
    });

    if (sortedCats.length === 0) {
      breakdownEl.innerHTML = '<div class="empty-state">Add expenses to view category insights.</div>';
    } else {
      breakdownEl.innerHTML = sortedCats
        .map(function (pair) {
          var cat = pair[0];
          var amt = pair[1];
          var pct = totalMonthSpend > 0 ? Math.round((amt / totalMonthSpend) * 100) : 0;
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

    var upiPct = totalMonthSpend > 0 ? Math.round((upiSpend / totalMonthSpend) * 100) : 0;
    var cashPct = totalMonthSpend > 0 ? Math.round((cashSpend / totalMonthSpend) * 100) : 0;

    document.getElementById("insight-upi-spend").textContent = formatINR(upiSpend) + " (" + upiPct + "%)";
    document.getElementById("insight-upi-bar").style.width = upiPct + "%";
    document.getElementById("insight-cash-spend").textContent = formatINR(cashSpend) + " (" + cashPct + "%)";
    document.getElementById("insight-cash-bar").style.width = cashPct + "%";
  }

  function renderAll() {
    renderHeaderGreeting();
    populateMonthFilter();
    renderBalancesAndBudget();
    renderTransactionList();
    renderKhata();
    renderInsights();
    var dot = document.getElementById("reminder-active-dot");
    if (dot) {
      if (state.reminderTime) dot.classList.remove("hidden");
      else dot.classList.add("hidden");
    }
  }

  // ---------- Action Handlers ----------
  async function handleSaveTransaction() {
    var amountEl = document.getElementById("tx-amount");
    var modeEl = document.getElementById("tx-mode");
    var categoryEl = document.getElementById("tx-category");
    var dateEl = document.getElementById("tx-date");
    var noteEl = document.getElementById("tx-note");

    var amountVal = parseFloat(amountEl.value);
    if (!amountVal || amountVal <= 0) {
      showToast("Please enter a valid amount");
      amountEl.focus();
      return;
    }

    setButtonLoading("btn-save-tx", "spinner-save-tx", true);
    await new Promise(function (r) { setTimeout(r, 140); });

    var todayStr = getTodayISO();
    var entry = {
      id: Date.now().toString() + Math.floor(Math.random() * 100),
      type: state.entryType,
      amount: amountVal,
      mode: modeEl.value,
      category: categoryEl.value,
      date: dateEl.value || todayStr,
      note: noteEl.value.trim()
    };

    state.transactions.unshift(entry);
    saveTransactions();
    renderAll();

    amountEl.value = "";
    noteEl.value = "";
    setButtonLoading("btn-save-tx", "spinner-save-tx", false);

    // Calculate today's spend & monthly budget for personalized offline notification
    var userNamePrefix = state.profile.name ? "Hi " + state.profile.name + ", " : "";
    var todaySpend = state.transactions
      .filter(function (t) { return t.type === "expense" && t.date === todayStr; })
      .reduce(function (acc, t) { return acc + Number(t.amount); }, 0);

    if (state.entryType === "expense") {
      if (state.budgetLimit > 0) {
        var cm = getCurrentMonthKey();
        var monthSpent = state.transactions
          .filter(function (t) { return t.type === "expense" && t.date.indexOf(cm) === 0; })
          .reduce(function (acc, t) { return acc + Number(t.amount); }, 0);
        var pct = Math.round((monthSpent / state.budgetLimit) * 100);

        if (pct >= 80) {
          showToast("Budget Alert: " + pct + "% of monthly limit used");
          sendInstantOfflineNotification(
            "Budget Alert (" + pct + "% Used)",
            userNamePrefix + "you spent " + formatINR(amountVal) + " on " + entry.category + ". Monthly total: " + formatINR(monthSpent) + " of " + formatINR(state.budgetLimit) + "."
          );
        } else {
          showToast("Expense saved");
          sendInstantOfflineNotification(
            "Expense Logged: " + formatINR(amountVal),
            userNamePrefix + formatINR(amountVal) + " spent on " + entry.category + " (" + entry.mode + "). Today's total spend: " + formatINR(todaySpend) + "."
          );
        }
      } else {
        showToast("Expense saved");
        sendInstantOfflineNotification(
          "Expense Logged: " + formatINR(amountVal),
          userNamePrefix + formatINR(amountVal) + " spent on " + entry.category + " (" + entry.mode + "). Today's total spend: " + formatINR(todaySpend) + "."
        );
      }
    } else {
      showToast("Income saved");
      sendInstantOfflineNotification(
        "Income Added: +" + formatINR(amountVal),
        userNamePrefix + formatINR(amountVal) + " received via " + entry.mode + " (" + entry.category + ")."
      );
    }

    maybeShowInterstitial();
  }

  async function handleSaveKhata() {
    var personEl = document.getElementById("khata-person");
    var amountEl = document.getElementById("khata-amount");
    var dateEl = document.getElementById("khata-date");
    var noteEl = document.getElementById("khata-note");

    var personVal = personEl.value.trim();
    var amountVal = parseFloat(amountEl.value);

    if (!personVal) {
      showToast("Please enter person's name");
      personEl.focus();
      return;
    }
    if (!amountVal || amountVal <= 0) {
      showToast("Please enter a valid amount");
      amountEl.focus();
      return;
    }

    setButtonLoading("btn-save-khata", "spinner-save-khata", true);
    await new Promise(function (r) { setTimeout(r, 140); });

    var kType = state.khataType;
    state.khata.unshift({
      id: Date.now().toString() + Math.floor(Math.random() * 100),
      type: kType,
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
    showToast("Khata entry saved");

    var userNamePrefix = state.profile.name ? state.profile.name + ", " : "";
    var actionText = kType === "lena" ? "to receive from " : "to pay to ";
    sendInstantOfflineNotification(
      "Khata Record Updated",
      userNamePrefix + formatINR(amountVal) + " recorded " + actionText + personVal + "."
    );

    maybeShowInterstitial();
  }

  async function handleSaveProfile() {
    var nameEl = document.getElementById("input-user-name");
    var roleEl = document.getElementById("input-user-role");
    var notifEl = document.getElementById("toggle-instant-notif");

    setButtonLoading("btn-save-profile", "spinner-save-profile", true);
    await new Promise(function (r) { setTimeout(r, 140); });

    state.profile.name = nameEl.value.trim();
    state.profile.role = roleEl.value;
    state.profile.instantNotif = notifEl.checked;
    saveProfile();
    renderHeaderGreeting();

    if (state.reminderTime) {
      await scheduleExactDailyReminder(state.reminderTime);
    }

    setButtonLoading("btn-save-profile", "spinner-save-profile", false);
    closeModal("modal-profile");
    showToast("Profile updated");
  }

  async function handleSaveBudget() {
    var inputEl = document.getElementById("input-budget-limit");
    var val = parseFloat(inputEl.value);
    if (isNaN(val) || val < 0) {
      showToast("Enter a valid budget limit");
      return;
    }

    setButtonLoading("btn-save-budget", "spinner-save-budget", true);
    await new Promise(function (r) { setTimeout(r, 140); });

    state.budgetLimit = val;
    try {
      localStorage.setItem(STORAGE_KEYS.BUDGET, String(val));
    } catch (e) {}
    renderBalancesAndBudget();

    setButtonLoading("btn-save-budget", "spinner-save-budget", false);
    closeModal("modal-budget");
    showToast(val > 0 ? "Monthly budget set to " + formatINR(val) : "Monthly budget cleared");
  }

  async function handleSaveReminder() {
    var timeEl = document.getElementById("input-reminder-time");
    var timeVal = timeEl.value;
    if (!timeVal) {
      showToast("Select a reminder time");
      return;
    }

    setButtonLoading("btn-save-reminder", "spinner-save-reminder", true);
    state.reminderTime = timeVal;
    try {
      localStorage.setItem(STORAGE_KEYS.REMINDER, timeVal);
    } catch (e) {}
    await scheduleExactDailyReminder(timeVal);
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
    showToast("Daily reminder turned off");
  }

  function downloadFileSafely(blob, fileName) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  async function exportCSVData() {
    if (state.transactions.length === 0) {
      showToast("No transactions available to export");
      return;
    }

    setButtonLoading("btn-export-csv", "spinner-export", true);
    var iconEl = document.getElementById("icon-export");
    if (iconEl) iconEl.classList.add("hidden");

    await new Promise(function (r) { setTimeout(r, 180); });

    try {
      var headers = ["Date", "Type", "Category", "Mode", "Amount", "Note"];
      var rows = state.transactions.map(function (tx) {
        return [
          tx.date,
          tx.type.toUpperCase(),
          '"' + String(tx.category).replace(/"/g, '""') + '"',
          tx.mode,
          tx.amount,
          '"' + String(tx.note || "").replace(/"/g, '""') + '"'
        ];
      });

      var csvString = [headers.join(",")].concat(rows.map(function (r) { return r.join(","); })).join("\n");
      var fileName = "KharchaBook_Pro_" + getTodayISO() + ".csv";
      var blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });

      var shared = false;
      if (typeof File !== "undefined" && navigator.canShare && navigator.share) {
        try {
          var file = new File([blob], fileName, { type: "text/csv" });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: "KharchaBook Pro Statement",
              text: "Offline Ledger CSV Export",
              files: [file]
            });
            shared = true;
            showToast("CSV exported and shared");
          }
        } catch (shareErr) {
          if (shareErr && shareErr.name === "AbortError") shared = true;
        }
      }

      if (!shared) {
        downloadFileSafely(blob, fileName);
        showToast("CSV exported (" + fileName + ")");
      }
    } catch (err) {
      showToast("Unable to export CSV");
    } finally {
      setButtonLoading("btn-export-csv", "spinner-export", false);
      if (iconEl) iconEl.classList.remove("hidden");
    }
  }

  function exportJSONBackup() {
    var payload = {
      app: "KharchaBook Pro",
      exportedAt: new Date().toISOString(),
      profile: state.profile,
      budgetLimit: state.budgetLimit,
      transactions: state.transactions,
      khata: state.khata
    };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    var fileName = "KharchaBook_Backup_" + getTodayISO() + ".json";
    downloadFileSafely(blob, fileName);
    showToast("Offline backup downloaded");
  }

  function handleRestoreFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function (ev) {
      try {
        var data = JSON.parse(ev.target.result);
        if (!Array.isArray(data.transactions) || !Array.isArray(data.khata)) {
          showToast("Invalid backup file format");
          return;
        }
        state.transactions = data.transactions;
        state.khata = data.khata;
        if (typeof data.budgetLimit === "number") {
          state.budgetLimit = data.budgetLimit;
          localStorage.setItem(STORAGE_KEYS.BUDGET, String(state.budgetLimit));
        }
        if (data.profile && typeof data.profile === "object") {
          state.profile.name = data.profile.name || "";
          state.profile.role = data.profile.role || "Personal";
          state.profile.instantNotif = data.profile.instantNotif !== false;
          saveProfile();
        }
        saveTransactions();
        saveKhata();
        renderAll();
        closeModal("modal-profile");
        showToast("Data restored successfully");
      } catch (err) {
        showToast("Failed to read backup file");
      }
    };
    reader.readAsText(file);
  }

  // ---------- Global Event Delegation ----------
  function setupEventListeners() {
    document.addEventListener("click", function (e) {
      var target = e.target;

      // Bottom Navigation
      var navBtn = target.closest(".nav-btn");
      if (navBtn) {
        var viewId = navBtn.getAttribute("data-target");
        document.querySelectorAll(".nav-btn").forEach(function (b) { b.classList.remove("active"); });
        document.querySelectorAll(".tab-view").forEach(function (v) { v.classList.remove("active"); });
        navBtn.classList.add("active");
        var view = document.getElementById(viewId);
        if (view) view.classList.add("active");
        var scroller = document.getElementById("main-scroll");
        if (scroller) scroller.scrollTop = 0;
        return;
      }

      // Entry Type Toggle
      var entryTypeBtn = target.closest("[data-entry-type]");
      if (entryTypeBtn) {
        state.entryType = entryTypeBtn.getAttribute("data-entry-type");
        document.querySelectorAll("[data-entry-type]").forEach(function (b) { b.classList.remove("active"); });
        entryTypeBtn.classList.add("active");
        return;
      }

      // Quick Amount Chips
      var chipBtn = target.closest("[data-quick-amt]");
      if (chipBtn) {
        var addAmt = Number(chipBtn.getAttribute("data-quick-amt")) || 0;
        var amtInput = document.getElementById("tx-amount");
        if (amtInput) {
          var current = parseFloat(amtInput.value) || 0;
          amtInput.value = String(current + addAmt);
        }
        return;
      }

      // Khata Type Toggle
      var khataTypeBtn = target.closest("[data-khata-type]");
      if (khataTypeBtn) {
        state.khataType = khataTypeBtn.getAttribute("data-khata-type");
        document.querySelectorAll("[data-khata-type]").forEach(function (b) { b.classList.remove("active"); });
        khataTypeBtn.classList.add("active");
        return;
      }

      // Save Buttons
      if (target.closest("#btn-save-tx")) {
        handleSaveTransaction();
        return;
      }
      if (target.closest("#btn-save-khata")) {
        handleSaveKhata();
        return;
      }

      // Profile Modal
      if (target.closest("#btn-open-profile")) {
        document.getElementById("input-user-name").value = state.profile.name || "";
        document.getElementById("input-user-role").value = state.profile.role || "Personal";
        document.getElementById("toggle-instant-notif").checked = state.profile.instantNotif !== false;
        openModal("modal-profile");
        return;
      }
      if (target.closest("#btn-save-profile")) {
        handleSaveProfile();
        return;
      }
      if (target.closest("#btn-backup-json")) {
        exportJSONBackup();
        return;
      }
      if (target.closest("#btn-restore-trigger")) {
        var fileIn = document.getElementById("input-restore-file");
        if (fileIn) fileIn.click();
        return;
      }

      // Budget Modal
      if (target.closest("#btn-open-budget")) {
        var inputEl = document.getElementById("input-budget-limit");
        if (inputEl) inputEl.value = state.budgetLimit || "";
        openModal("modal-budget");
        return;
      }
      if (target.closest("#btn-save-budget")) {
        handleSaveBudget();
        return;
      }

      // Reminder Modal
      if (target.closest("#btn-open-reminder")) {
        var timeEl = document.getElementById("input-reminder-time");
        var statusNote = document.getElementById("reminder-status-note");
        if (timeEl && state.reminderTime) timeEl.value = state.reminderTime;
        if (statusNote) {
          statusNote.textContent = state.reminderTime
            ? "Active daily offline alarm set for " + state.reminderTime + "."
            : "Triggers exact offline system notification daily at your chosen time.";
        }
        openModal("modal-reminder");
        return;
      }
      if (target.closest("#btn-save-reminder")) {
        handleSaveReminder();
        return;
      }
      if (target.closest("#btn-disable-reminder")) {
        handleDisableReminder();
        return;
      }

      // Export CSV
      if (target.closest("#btn-export-csv")) {
        exportCSVData();
        return;
      }

      // Delete Transaction
      var delBtn = target.closest("[data-del-tx]");
      if (delBtn) {
        var txId = delBtn.getAttribute("data-del-tx");
        openConfirm("Delete Transaction", "Remove this entry permanently from your ledger?", function () {
          state.transactions = state.transactions.filter(function (t) { return t.id !== txId; });
          saveTransactions();
          renderAll();
          showToast("Transaction deleted");
        });
        return;
      }

      // Settle Khata
      var settleBtn = target.closest("[data-settle-khata]");
      if (settleBtn) {
        var kId = settleBtn.getAttribute("data-settle-khata");
        var record = state.khata.find(function (k) { return k.id === kId; });
        if (record) {
          openConfirm(
            "Settle Khata Record",
            "Mark " + record.person + "'s " + formatINR(record.amount) + " (" + record.type.toUpperCase() + ") as settled?",
            function () {
              state.khata = state.khata.filter(function (k) { return k.id !== kId; });
              saveKhata();
              renderKhata();
              showToast("Khata settled");
            }
          );
        }
        return;
      }

      // Modal Close & Confirm
      var closeBtn = target.closest("[data-close-modal]");
      if (closeBtn) {
        closeModal(closeBtn.getAttribute("data-close-modal"));
        return;
      }
      if (target.closest("#btn-confirm-cancel")) {
        confirmCallback = null;
        closeModal("modal-confirm");
        return;
      }
      if (target.closest("#btn-confirm-ok")) {
        if (typeof confirmCallback === "function") confirmCallback();
        confirmCallback = null;
        closeModal("modal-confirm");
        return;
      }
    });

    document.addEventListener("submit", function (e) {
      e.preventDefault();
    });

    var searchInput = document.getElementById("search-tx");
    if (searchInput) searchInput.addEventListener("input", renderTransactionList);

    var filterSelect = document.getElementById("filter-mode");
    if (filterSelect) filterSelect.addEventListener("change", renderTransactionList);

    var monthSelect = document.getElementById("filter-month");
    if (monthSelect) {
      monthSelect.addEventListener("change", function () {
        renderTransactionList();
        renderInsights();
      });
    }

    var restoreInput = document.getElementById("input-restore-file");
    if (restoreInput) {
      restoreInput.addEventListener("change", function (e) {
        if (e.target.files && e.target.files[0]) {
          handleRestoreFile(e.target.files[0]);
          e.target.value = "";
        }
      });
    }

    window.addEventListener("online", initAdMob);
  }

  // ---------- Safe Boot ----------
  function bootApp() {
    if (initialized) return;
    initialized = true;

    loadState();
    var today = getTodayISO();
    var txDateEl = document.getElementById("tx-date");
    var khataDateEl = document.getElementById("khata-date");

    if (txDateEl) txDateEl.value = today;
    if (khataDateEl) khataDateEl.value = today;

    setupEventListeners();
    renderAll();
    initNotificationChannel();
    initAdMob();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootApp);
  } else {
    bootApp();
  }
})();
