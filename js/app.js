/* OnOff.Software HRMS — site behaviour and the product preview engine. */
(function () {
  "use strict";

  var D = window.ONOFF_DEMO_DATA;
  if (!D) {
    return;
  }

  var moneyFmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
  var numFmt = new Intl.NumberFormat("en-IN");
  var MONTHS_FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");

  function qa(selector, root) {
    return (root || document).querySelector(selector);
  }

  function qaAll(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function setHTML(id, html) {
    var node = document.getElementById(id);
    if (node) {
      node.innerHTML = html;
    }
  }

  function setText(id, text) {
    var node = document.getElementById(id);
    if (node) {
      node.textContent = text;
    }
  }

  function money(value) {
    return moneyFmt.format(value);
  }

  function count(value) {
    return numFmt.format(value);
  }

  function parseISO(iso) {
    var parts = String(iso).split("-");
    return { y: Number(parts[0]), m: Number(parts[1]), d: Number(parts[2]) };
  }

  function fmtDate(iso) {
    var p = parseISO(iso);
    return p.d + " " + MONTHS_FULL[p.m - 1] + " " + p.y;
  }

  function fmtShort(iso) {
    var p = parseISO(iso);
    return p.d + " " + MONTHS_SHORT[p.m - 1] + " " + p.y;
  }

  function fmtDayMonth(iso) {
    var p = parseISO(iso);
    return p.d + " " + MONTHS_SHORT[p.m - 1];
  }

  function fmtWeekdayDate(iso) {
    var p = parseISO(iso);
    var d = new Date(Date.UTC(p.y, p.m - 1, p.d));
    return WEEKDAYS[d.getUTCDay()] + " " + p.d + " " + MONTHS_SHORT[p.m - 1];
  }

  function fmtRange(from, to) {
    var a = parseISO(from);
    var b = parseISO(to);
    if (from === to) {
      return fmtDayMonth(from);
    }
    if (a.m === b.m && a.y === b.y) {
      return a.d + "–" + b.d + " " + MONTHS_SHORT[a.m - 1];
    }
    return fmtDayMonth(from) + " to " + fmtDayMonth(to);
  }

  function tenureText(joined, until) {
    var a = parseISO(joined);
    var b = parseISO(until || "2026-12-10");
    var years = b.y - a.y;
    var months = b.m - a.m;
    if (b.d < a.d) {
      months -= 1;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    var parts = [];
    if (years > 0) {
      parts.push(years + (years === 1 ? " year" : " years"));
    }
    if (months > 0) {
      parts.push(months + (months === 1 ? " month" : " months"));
    }
    if (!parts.length) {
      parts.push("under a month");
    }
    return parts.join(" ");
  }

  function initials(name) {
    return String(name).split(/\s+/).filter(function (w) {
      return /^[A-Za-z]/.test(w);
    }).map(function (w) {
      return w[0];
    }).slice(0, 2).join("").toUpperCase();
  }

  function statusDotClass(status) {
    if (status === "Probation") {
      return "status-dot is-probation";
    }
    if (status === "Exited") {
      return "status-dot is-exited";
    }
    return "status-dot";
  }

  var byId = {};
  D.employees.forEach(function (employee) {
    byId[employee.id] = employee;
  });

  var state = {
    screen: "dashboard",
    module: "home",
    employeeId: "IRD26-0001",
    gateKey: null,
    fileTab: "profile",
    leaveTab: "overview",
    payrollFilter: "all",
    candScope: "all",
    searchIndex: -1
  };

  /* ---------- Toast ---------- */

  var toastEl = document.getElementById("toast");
  var toastTimer = null;

  function toast(message) {
    if (!toastEl) {
      return;
    }
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) {
      clearTimeout(toastTimer);
    }
    toastTimer = setTimeout(function () {
      toastEl.hidden = true;
    }, 2600);
  }

  /* ---------- Reveals and counters ---------- */

  function initReveals() {
    var items = qaAll("[data-reveal]");
    if (!("IntersectionObserver" in window) || (REDUCED && REDUCED.matches)) {
      items.forEach(function (item) {
        item.classList.add("is-revealed");
      });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (item) {
      observer.observe(item);
    });
  }

  function animateCounter(node) {
    var target = Number(node.getAttribute("data-count")) || 0;
    var start = 0;
    var duration = 800;
    var began = null;
    function step(now) {
      if (began === null) {
        began = now;
      }
      var progress = Math.min(1, (now - began) / duration);
      var eased = 1 - Math.pow(1 - progress, 3);
      node.textContent = numFmt.format(Math.round(start + (target - start) * eased));
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }
    requestAnimationFrame(step);
  }

  function initCounters() {
    if (REDUCED && REDUCED.matches) {
      return;
    }
    var nodes = qaAll("[data-count]");
    if (!("IntersectionObserver" in window)) {
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    nodes.forEach(function (node) {
      observer.observe(node);
    });
  }

  /* ---------- Mobile menu ---------- */

  function initMobileMenu() {
    var toggle = qa(".menu-toggle");
    var panel = document.getElementById("mobile-menu");
    if (!toggle || !panel) {
      return;
    }
    function close() {
      panel.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
    }
    toggle.addEventListener("click", function () {
      var open = panel.hidden;
      panel.hidden = !open;
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    qaAll("a", panel).forEach(function (link) {
      link.addEventListener("click", close);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !panel.hidden) {
        close();
        toggle.focus();
      }
    });
  }

  /* ---------- Demo navigation ---------- */

  var railEl = document.getElementById("demo-rail");
  var navEl = document.getElementById("demo-nav");
  var liveEl = document.getElementById("demo-live");
  var searchInput = document.getElementById("menu-search");
  var searchResults = document.getElementById("menu-results");

  function icon(id) {
    return '<svg class="icon" aria-hidden="true"><use href="#' + id + '"/></svg>';
  }

  function moduleByKey(key) {
    for (var i = 0; i < D.nav.length; i += 1) {
      if (D.nav[i].key === key) {
        return D.nav[i];
      }
    }
    return null;
  }

  function currentGate() {
    return state.gateKey ? D.gates[state.gateKey] : null;
  }

  function navActive(screen) {
    if (state.screen === "gate") {
      return screen.gate === state.gateKey;
    }
    if (state.screen === "employee") {
      return screen.key === "employees";
    }
    return screen.key === state.screen;
  }

  function renderRail() {
    if (!railEl) {
      return;
    }
    railEl.innerHTML = D.nav.map(function (mod) {
      var active = mod.key === state.module;
      return '<button class="rail-item" type="button" data-module="' + esc(mod.key) + '" ' +
        (active ? 'aria-current="true"' : 'tabindex="-1"') + '>' +
        icon(mod.icon) + '<span>' + esc(mod.label) + '</span></button>';
    }).join("");
  }

  function renderNav() {
    if (!navEl) {
      return;
    }
    var mod = moduleByKey(state.module) || D.nav[0];
    navEl.innerHTML = mod.screens.map(function (screen) {
      var active = navActive(screen);
      var attrs = screen.gate
        ? 'data-gate="' + esc(screen.gate) + '"'
        : 'data-nav-screen="' + esc(screen.key) + '"';
      var mark = screen.gate ? '<span class="gate-mark">full product</span>' : "";
      return '<button class="nav-item" type="button" ' + attrs + ' ' +
        (active ? 'aria-current="page"' : 'tabindex="-1"') + '>' +
        esc(screen.label) + mark + '</button>';
    }).join("");
  }

  function updateChips(key) {
    qaAll(".preview-chips [data-demo-jump]").forEach(function (button) {
      var on = button.getAttribute("data-demo-jump") === key;
      button.classList.toggle("is-active", on);
      button.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function presentScreen(key, options) {
    options = options || {};
    var screenEl = qa('.app-screen[data-screen="' + key + '"]');
    var meta = D.screenMeta[key];
    if (!screenEl || !meta) {
      return;
    }

    qaAll(".app-screen").forEach(function (screen) {
      screen.hidden = true;
      screen.classList.remove("is-entering");
    });
    screenEl.hidden = false;
    if (!options.silent) {
      void screenEl.offsetWidth;
      screenEl.classList.add("is-entering");
    }

    state.screen = key;
    var crumbScreen = meta.label;
    var live = meta.summary;
    var moduleKey = meta.module;

    if (key === "employee") {
      var employee = byId[state.employeeId] || D.employees[0];
      crumbScreen = employee.name;
      live = "Employee file for " + employee.name + ". " + meta.summary;
      moduleKey = "people";
    } else if (key === "gate") {
      var gate = currentGate();
      if (gate) {
        crumbScreen = gate.title;
        live = gate.title + ". " + meta.summary;
        moduleKey = gate.module;
      }
    } else {
      state.gateKey = null;
    }

    state.module = moduleKey;
    renderRail();
    renderNav();

    var mod = moduleByKey(moduleKey);
    setText("crumb-module", mod ? mod.label : meta.label);
    setText("crumb-screen", crumbScreen);

    if (options.silent) {
      return;
    }

    var outlet = document.getElementById("demo-outlet");
    if (outlet) {
      outlet.scrollTop = 0;
    }
    var heading = screenEl.querySelector("h2[tabindex='-1']");
    if (heading) {
      heading.focus({ preventScroll: true });
    }

    document.title = crumbScreen + " · OnOff.Software HRMS preview";
    if (liveEl) {
      liveEl.textContent = crumbScreen + ". " + live;
    }
    updateChips(key === "gate" ? null : key);

    if (!options.fromHash) {
      var hash = "#preview/" + key;
      if (key === "employee") {
        hash += "/" + state.employeeId;
      }
      if (key === "gate") {
        hash = "#preview/gate/" + state.gateKey;
      }
      try {
        history.replaceState(null, "", hash);
      } catch (error) {
        // Some embedded or file:// hosts refuse history updates; the preview still works.
      }
    }
  }

  function showScreen(key, options) {
    options = options || {};
    if (key === "employee") {
      if (options.employeeId && byId[options.employeeId]) {
        state.employeeId = options.employeeId;
      }
      renderEmployeeFile(byId[state.employeeId] || D.employees[0]);
      presentScreen("employee", options);
      return;
    }
    presentScreen(key, options);
  }

  function openGate(key, options) {
    var gate = D.gates[key];
    if (!gate) {
      return;
    }
    state.gateKey = key;
    setText("gate-title", gate.title);
    setText("gate-lede", gate.lede);
    setHTML("gate-features", gate.features.map(function (feature) {
      return "<li>" + esc(feature) + "</li>";
    }).join(""));
    var primary = document.getElementById("gate-primary");
    if (primary) {
      primary.textContent = gate.closestLabel;
      primary.setAttribute("data-gate-closest", gate.closest);
    }
    presentScreen("gate", options);
  }

  function selectModule(key) {
    var mod = moduleByKey(key);
    if (!mod) {
      return;
    }
    state.module = key;
    renderRail();
    renderNav();

    var meta = D.screenMeta[state.screen];
    var stays = false;
    if (state.screen === "gate") {
      var gate = currentGate();
      stays = !!gate && gate.module === key;
    } else if (meta) {
      stays = meta.module === key;
    }
    if (stays) {
      return;
    }

    var first = mod.screens[0];
    if (first.gate) {
      openGate(first.gate);
    } else {
      showScreen(first.key);
    }
  }

  function jumpToDemo(key, sourceEl) {
    if (!key) {
      return;
    }
    if (key === "employee") {
      state.employeeId = state.employeeId || D.employees[0].id;
      showScreen("employee");
    } else if (D.gates[key] && !D.screenMeta[key]) {
      openGate(key);
    } else {
      showScreen(key);
    }
    updateChips(key);
    var insideDemo = sourceEl && sourceEl.closest && sourceEl.closest(".appdemo");
    if (!insideDemo) {
      var preview = document.getElementById("preview");
      if (preview) {
        preview.scrollIntoView({
          behavior: REDUCED && REDUCED.matches ? "auto" : "smooth",
          block: "start"
        });
      }
    }
  }

  /* ---------- Menu search ---------- */

  var searchEntries = [];
  D.nav.forEach(function (mod) {
    mod.screens.forEach(function (screen) {
      searchEntries.push({
        label: screen.label,
        module: mod.label,
        key: screen.gate ? "gate:" + screen.gate : screen.key
      });
    });
  });
  searchEntries.push({ label: "Employee file", module: "People", key: "employee" });

  function closeSearch() {
    if (!searchResults || !searchInput) {
      return;
    }
    searchResults.hidden = true;
    searchInput.setAttribute("aria-expanded", "false");
    state.searchIndex = -1;
    state.searchMatches = [];
  }

  function paintSearchHighlight() {
    if (!searchResults) {
      return;
    }
    qaAll("[data-search-key]", searchResults).forEach(function (option) {
      var index = Number(option.getAttribute("data-search-index"));
      var on = index === state.searchIndex;
      option.setAttribute("aria-selected", on ? "true" : "false");
      option.classList.toggle("is-active", on);
    });
  }

  function openSearchResults(query) {
    if (!searchResults || !searchInput) {
      return;
    }
    var q = String(query || "").trim().toLowerCase();
    if (!q) {
      closeSearch();
      return;
    }
    var matches = searchEntries.filter(function (entry) {
      return (entry.label + " " + entry.module).toLowerCase().indexOf(q) !== -1;
    }).slice(0, 8);
    state.searchMatches = matches;
    state.searchIndex = matches.length ? 0 : -1;
    searchResults.innerHTML = matches.length
      ? matches.map(function (entry, index) {
          return '<li role="option" data-search-key="' + esc(entry.key) + '" data-search-index="' + index + '" aria-selected="' + (index === 0 ? "true" : "false") + '">' +
            '<span>' + esc(entry.label) + '</span><span class="result-path">' + esc(entry.module) + '</span></li>';
        }).join("")
      : '<li class="no-results" role="option" aria-disabled="true">No menu items found</li>';
    searchResults.hidden = false;
    searchInput.setAttribute("aria-expanded", "true");
  }

  function chooseSearch(key) {
    if (!key) {
      return;
    }
    if (key.indexOf("gate:") === 0) {
      openGate(key.slice(5));
    } else if (key === "employee") {
      showScreen("employee");
    } else {
      showScreen(key);
    }
    if (searchInput) {
      searchInput.value = "";
    }
    closeSearch();
  }

  function initSearch() {
    if (!searchInput || !searchResults) {
      return;
    }
    searchInput.addEventListener("input", function () {
      openSearchResults(searchInput.value);
    });
    searchInput.addEventListener("keydown", function (event) {
      var matches = state.searchMatches || [];
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        if (!matches.length) {
          return;
        }
        event.preventDefault();
        var delta = event.key === "ArrowDown" ? 1 : -1;
        state.searchIndex = (state.searchIndex + delta + matches.length) % matches.length;
        paintSearchHighlight();
      } else if (event.key === "Enter") {
        if (state.searchIndex >= 0 && matches[state.searchIndex]) {
          event.preventDefault();
          chooseSearch(matches[state.searchIndex].key);
        }
      } else if (event.key === "Escape") {
        closeSearch();
        searchInput.focus();
      }
    });
    searchResults.addEventListener("click", function (event) {
      var option = event.target.closest("[data-search-key]");
      if (option) {
        chooseSearch(option.getAttribute("data-search-key"));
      }
    });
    document.addEventListener("click", function (event) {
      if (!event.target.closest(".appdemo-search-wrap")) {
        closeSearch();
      }
    });
  }

  /* ---------- Dashboard ---------- */

  function compositionHTML(parts) {
    return parts.map(function (part) {
      return '<span class="' + part.tone + '" style="flex:' + part.value + ' 1 0%" aria-hidden="true"></span>';
    }).join("");
  }

  function legendHTML(items, total) {
    return items.map(function (item) {
      return '<div><div class="legend-top"><i class="swatch ' + item.swatch + '"></i>' + esc(item.name) + '</div>' +
        '<div class="legend-value"><strong>' + count(item.value) + '</strong><em>' + Math.round((item.value / total) * 100) + '%</em></div>' +
        '<p class="legend-note">' + esc(item.note) + '</p></div>';
    }).join("");
  }

  function mixHTML(items, total) {
    var rule = items.map(function (item) {
      return '<span class="seg-' + item.tone + '" style="flex:' + item.count + ' 1 0%" aria-hidden="true"></span>';
    }).join("");
    var list = items.map(function (item) {
      return '<div class="mix-row"><i class="swatch swatch-' + item.tone + '"></i><span>' + esc(item.name) + '</span>' +
        '<b>' + count(item.count) + '</b><em>' + Math.round((item.count / total) * 100) + '%</em></div>';
    }).join("");
    return '<div class="mix-rule">' + rule + '</div><div class="mix-list">' + list + '</div>';
  }

  function renderDashboard() {
    var data = D.dashboard;
    var total = data.headcount.active;
    var today = data.today;

    setHTML("dash-composition", compositionHTML([
      { tone: "seg-present", value: today.present },
      { tone: "seg-leave", value: today.onLeave },
      { tone: "seg-unmarked", value: today.notMarked }
    ]));

    setHTML("dash-legend", legendHTML([
      { name: "Present", value: today.present, swatch: "swatch-present", note: "A punch is recorded." },
      { name: "On leave", value: today.onLeave, swatch: "swatch-leave", note: "Approved leave, no punch." },
      { name: "Not marked", value: today.notMarked, swatch: "swatch-unmarked", note: "Attendance not processed." }
    ], total));

    setText("dash-foot", data.headcount.newThisMonth + " joined this month, " + data.headcount.leftThisMonth +
      " left this month, " + data.headcount.averageTenureYears + " years average tenure.");

    setHTML("dash-attention", data.attention.map(function (item) {
      var attr = item.target.type === "gate"
        ? 'data-gate="' + esc(item.target.key) + '"'
        : 'data-demo-jump="' + esc(item.target.key) + '"';
      return '<button class="' + (item.count ? "" : "is-zero ") + 'attention-item" type="button" ' + attr + '>' +
        '<strong>' + count(item.count) + '</strong><span>' + esc(item.label) + '</span></button>';
    }).join(""));

    var maxDepartment = Math.max.apply(null, data.departments.map(function (d) { return d.count; }));
    setHTML("dash-departments", data.departments.map(function (dept) {
      return '<div class="bar-row"><span class="bar-name">' + esc(dept.name) + '</span>' +
        '<span class="bar-track"><span class="bar-fill" style="width:' + Math.round((dept.count / maxDepartment) * 100) + '%"></span></span>' +
        '<span class="bar-count">' + count(dept.count) + '</span></div>';
    }).join(""));

    setHTML("dash-contract", mixHTML(data.contractMix, total));
    setHTML("dash-gender", mixHTML(data.genderMix, total));

    var maxWeek = Math.max.apply(null, data.sevenDay.map(function (d) { return d.value; }));
    var weekEl = document.getElementById("dash-week");
    if (weekEl) {
      weekEl.setAttribute("role", "img");
      weekEl.setAttribute("aria-label", data.sevenDay.map(function (d) {
        return d.label + ": " + d.value + " present";
      }).join(". "));
    }
    setHTML("dash-week", data.sevenDay.map(function (day) {
      var pct = maxWeek ? Math.round((day.value / maxWeek) * 100) : 0;
      return '<div class="week-col' + (day.today ? " is-today" : "") + '">' +
        '<span class="week-value">' + count(day.value) + '</span>' +
        '<span class="week-track"><span class="week-fill" style="height:' + pct + '%"></span></span>' +
        '<span class="week-label">' + esc(day.label) + '</span></div>';
    }).join(""));

    var payroll = data.latestPayroll;
    var payrollStatus = payroll.status === "Locked" ? "st-locked"
      : payroll.status === "Paid" ? "st-paid"
      : payroll.status === "Closed" ? "st-closed" : "st-draft";
    setHTML("dash-payroll",
      '<p class="payroll-period">' + fmtDate(payroll.periodStart) + ' – ' + fmtDate(payroll.periodEnd) + '</p>' +
      '<p class="payroll-net"><strong>' + money(payroll.net) + '</strong><span>net pay</span></p>' +
      '<div class="payroll-split"><div><span>Gross earnings</span><b>' + money(payroll.gross) + '</b></div>' +
      '<div><span>Deductions</span><b>' + money(payroll.deductions) + '</b></div></div>' +
      '<div class="payroll-foot"><span class="status-badge ' + payrollStatus + '">' + esc(payroll.status) + '</span>' +
      '<span>' + payroll.payslipCount + ' payslips</span><button class="link-btn" type="button" data-demo-jump="payroll">Open payroll</button></div>');

    setHTML("dash-leave", data.leaveRequests.map(function (request) {
      return '<tr><td>' + esc(request.employee) + '</td><td>' + esc(request.type) + '</td>' +
        '<td>' + fmtRange(request.from, request.to) + '</td><td class="num">' + request.days + '</td></tr>';
    }).join(""));

    setHTML("dash-movement", '<div class="movement"><div><h4>New joiners</h4>' +
      data.joiners.map(function (person) {
        return '<div class="movement-row"><div><span class="name">' + esc(person.name) + '</span>' +
          '<span class="meta">' + esc(person.meta) + '</span></div><time>' + fmtDayMonth(person.date) + '</time></div>';
      }).join("") +
      '</div><div><h4>Leaving</h4>' +
      data.exits.map(function (person) {
        return '<div class="movement-row"><div><span class="name">' + esc(person.name) + '</span>' +
          '<span class="meta">' + esc(person.meta) + '</span></div><time>' + fmtDayMonth(person.date) + '</time></div>';
      }).join("") + '</div></div>');

    var maxMonth = 1;
    data.headcountMonths.forEach(function (month) {
      maxMonth = Math.max(maxMonth, month.joined, month.left);
    });
    var headcountEl = document.getElementById("dash-headcount");
    if (headcountEl) {
      headcountEl.setAttribute("role", "img");
      headcountEl.setAttribute("aria-label", "Headcount movement over six months: " +
        data.headcountMonths.map(function (month) {
          return month.label + ", " + month.joined + " joined, " + month.left + " left";
        }).join(". "));
    }
    setHTML("dash-headcount",
      '<div class="month-legend"><span><i class="swatch swatch-present"></i>Joined</span><span><i class="swatch swatch-leave"></i>Left</span></div>' +
      '<div class="month-bars">' + data.headcountMonths.map(function (month) {
        return '<div class="month-col"><div class="month-pair">' +
          '<span class="joined" style="height:' + Math.round((month.joined / maxMonth) * 100) + '%"></span>' +
          '<span class="left" style="height:' + Math.round((month.left / maxMonth) * 100) + '%"></span>' +
          '</div><span class="month-label">' + esc(month.label) + '</span></div>';
      }).join("") + '</div>');
    var joinedTotal = data.headcountMonths.reduce(function (sum, m) { return sum + m.joined; }, 0);
    var leftTotal = data.headcountMonths.reduce(function (sum, m) { return sum + m.left; }, 0);
    setText("dash-headcount-foot", joinedTotal + " joined and " + leftTotal + " left over the last six months.");

    setHTML("dash-anniversaries", '<div class="date-list">' + data.anniversaries.map(function (item) {
      var p = parseISO(item.date);
      return '<div class="date-row"><span class="date-chip"><b>' + p.d + '</b><span>' + MONTHS_SHORT[p.m - 1] + '</span></span>' +
        '<span class="date-text"><b>' + esc(item.name) + '</b><span>' + esc(item.meta) + '</span></span>' +
        '<span class="date-side">' + item.years + ' years</span></div>';
    }).join("") + '</div>');

    setHTML("dash-holidays", '<div class="date-list">' + data.holidays.map(function (item) {
      var p = parseISO(item.date);
      return '<div class="date-row"><span class="date-chip"><b>' + p.d + '</b><span>' + MONTHS_SHORT[p.m - 1] + '</span></span>' +
        '<span class="date-text"><b>' + esc(item.name) + '</b><span>' + (item.isPublic ? "Public holiday" : "Company holiday") + '</span></span>' +
        '<span class="date-side"><span class="chip">' + (item.isPublic ? "Public" : "Company") + '</span></span></div>';
    }).join("") + '</div>');

    setHTML("dash-filings", '<div class="date-list">' + data.filings.map(function (item) {
      var p = parseISO(item.due);
      return '<div class="date-row"><span class="date-chip"><b>' + p.d + '</b><span>' + MONTHS_SHORT[p.m - 1] + '</span></span>' +
        '<span class="date-text"><b>' + esc(item.name) + '</b><span>For ' + esc(item.period) + '</span></span>' +
        '<span class="date-side"><span class="chip ' + (item.overdue ? "chip--danger" : "chip--live") + '">' + esc(item.status) + '</span></span></div>';
    }).join("") + '</div>');
  }

  /* ---------- Employees ---------- */

  function renderEmployees(query) {
    var q = String(query || "").trim().toLowerCase();
    var active = D.employees.filter(function (employee) {
      return employee.status !== "Exited";
    });
    var matches = active.filter(function (employee) {
      if (!q) {
        return true;
      }
      return (employee.name + " " + employee.id + " " + employee.department + " " + employee.designation).toLowerCase().indexOf(q) !== -1;
    });
    var shown = matches.slice(0, 10);
    var body = document.getElementById("emp-rows");
    var empty = document.getElementById("emp-empty");
    var scroll = body ? body.closest(".table-scroll") : null;

    if (body) {
      body.innerHTML = shown.map(function (employee) {
        return '<tr><td><div class="emp-cell"><span class="monogram" aria-hidden="true">' + esc(employee.monogram) + '</span><div>' +
          '<button class="emp-name" type="button" data-employee="' + esc(employee.id) + '">' + esc(employee.name) + '</button>' +
          '<span class="emp-meta">' + esc(employee.id) + ', device ' + esc(employee.id) + '</span></div></div></td>' +
          '<td>' + esc(employee.department) + '</td><td>' + esc(employee.designation) + '</td>' +
          '<td>' + fmtShort(employee.joined) + '</td>' +
          '<td><span class="status-inline"><i class="' + statusDotClass(employee.status) + '" aria-hidden="true"></i>' + esc(employee.status) + '</span></td>' +
          '<td><button class="table-link" type="button" data-employee="' + esc(employee.id) + '">View file</button></td></tr>';
      }).join("");
    }
    if (empty) {
      empty.hidden = shown.length > 0;
    }
    if (scroll) {
      scroll.hidden = shown.length === 0;
    }
    setText("emp-count", q ? shown.length + " matching of 200" : "1–10 of 200");
  }

  /* ---------- Employee file ---------- */

  function factsHTML(pairs) {
    return pairs.map(function (pair) {
      return '<div><dt>' + esc(pair[0]) + '</dt><dd>' + esc(pair[1]) + '</dd></div>';
    }).join("");
  }

  function upwardChain(employee) {
    var chain = [];
    var current = employee;
    var guard = 0;
    while (current.managerId && byId[current.managerId] && guard < 10) {
      current = byId[current.managerId];
      chain.push(current);
      guard += 1;
    }
    return chain;
  }

  function renderEmployeeFile(employee) {
    state.employeeId = employee.id;
    setText("file-monogram", employee.monogram);
    setText("file-name", employee.name);
    setText("file-code", employee.id);
    setText("file-status", employee.status);
    setText("file-role", employee.designation + ", " + employee.department);

    var dot = qa(".file-meta .status-dot");
    if (dot) {
      dot.className = statusDotClass(employee.status);
    }

    var tenure = employee.status === "Exited" && employee.relieved
      ? "On the register for " + tenureText(employee.joined, employee.relieved) + " until " + fmtDate(employee.relieved) + "."
      : "On the register for " + tenureText(employee.joined) + " since " + fmtDate(employee.joined) + ".";
    setText("file-tenure", tenure);

    setHTML("file-employment-facts", factsHTML([
      ["Department", employee.department],
      ["Designation", employee.designation],
      ["Category", employee.category],
      ["Employment type", employee.employmentType],
      ["Grade", employee.grade],
      ["Location", employee.location],
      ["Team", employee.team],
      ["Shift", employee.shift]
    ]));

    setHTML("file-personal-facts", factsHTML([
      ["Father's name", employee.profile.father],
      ["Date of birth", fmtDate(employee.profile.dob)],
      ["Marital status", employee.profile.maritalStatus],
      ["Spouse", employee.profile.spouse],
      ["Mobile", employee.profile.mobile],
      ["Address", employee.profile.address]
    ]));

    setHTML("file-official-blocks",
      '<div class="fact-block"><h4>Service dates</h4><dl class="fact-grid">' +
      factsHTML([
        ["Applied", fmtShort(employee.applied)],
        ["Confirmed", employee.confirmed === "—" ? "—" : fmtShort(employee.confirmed)],
        ["Probation", employee.employmentType === "Probation" ? "In progress" : "Complete"]
      ]) + '</dl></div>' +
      '<div class="fact-block"><h4>Work contact</h4><dl class="fact-grid">' +
      factsHTML([
        ["Email", employee.profile.email],
        ["Mobile", employee.profile.mobile],
        ["Extension", "—"]
      ]) + '</dl></div>' +
      '<div class="fact-block"><h4>Payroll and statutory</h4><dl class="fact-grid">' +
      factsHTML([
        ["Bank", employee.profile.bank],
        ["Account", employee.profile.account],
        ["IFSC", employee.profile.ifsc],
        ["Provident fund", employee.profile.pf]
      ]) + '</dl></div>' +
      '<div class="fact-block"><h4>Identification</h4><dl class="fact-grid">' +
      factsHTML([
        ["ESI", employee.profile.esi],
        ["PAN", employee.profile.pan],
        ["Blood group", employee.profile.bloodGroup],
        ["Qualification", employee.profile.qualification]
      ]) + '</dl></div>');

    setHTML("file-shift-facts", factsHTML([
      ["Shift", employee.shift],
      ["Weekly off", employee.weeklyOff]
    ]));

    setHTML("file-mini",
      '<div class="mini-list"><h4>Family</h4>' +
      employee.family.map(function (row) { return "<p>" + esc(row.relation) + ": " + esc(row.name) + "</p>"; }).join("") + '</div>' +
      '<div class="mini-list"><h4>Education</h4>' +
      employee.education.map(function (row) { return "<p>" + esc(row.qualification) + ", " + esc(row.year) + "</p>"; }).join("") + '</div>' +
      '<div class="mini-list"><h4>Experience</h4>' +
      employee.experience.map(function (row) { return "<p>" + esc(row.role) + ", " + esc(row.employer) + "</p>"; }).join("") + '</div>' +
      '<div class="mini-list"><h4>Languages</h4><p>' + employee.profile.languages.map(esc).join(", ") + '</p></div>');

    var manager = employee.managerId ? byId[employee.managerId] : null;
    setHTML("file-record",
      '<div><dt>Employee code</dt><dd>' + esc(employee.id) + '</dd></div>' +
      '<div><dt>Device code</dt><dd>' + esc(employee.id) + '</dd></div>' +
      '<div><dt>Joined</dt><dd>' + fmtShort(employee.joined) + '</dd></div>' +
      '<div><dt>Employment type</dt><dd>' + esc(employee.employmentType) + '</dd></div>' +
      '<div><dt>Establishment</dt><dd>MET-01</dd></div>' +
      '<div><dt>Reports to</dt><dd>' + esc(manager ? manager.name : "—") + '</dd></div>');

    var chain = upwardChain(employee);
    var chainEl = document.getElementById("file-chain");
    if (chainEl) {
      chainEl.innerHTML = chain.length
        ? chain.map(function (person, index) {
            var tag = index === 0 ? "Direct manager" : "Level " + (index + 1);
            return '<li class="chain-item"><span class="chain-no">' + (index + 1) + '</span>' +
              '<span class="monogram" aria-hidden="true">' + esc(person.monogram) + '</span>' +
              '<span class="chain-person"><b>' + esc(person.name) + '</b><span>' + esc(person.id) + ' · ' + esc(person.designation) + '</span></span>' +
              '<span class="chip chain-tag">' + tag + '</span></li>';
          }).join("")
        : '<li class="panel-foot">No reporting manager on record.</li>';
    }

    var reports = D.employees.filter(function (person) {
      return person.managerId === employee.id && person.status !== "Exited";
    });
    setText("file-reports-count", reports.length + (reports.length === 1 ? " person" : " people"));
    var reportsEl = document.getElementById("file-reports");
    if (reportsEl) {
      reportsEl.innerHTML = reports.length
        ? reports.map(function (person) {
            return '<li class="report-item"><span class="monogram" aria-hidden="true">' + esc(person.monogram) + '</span>' +
              '<span class="chain-person"><b>' + esc(person.name) + '</b><span>' + esc(person.id) + ' · ' + esc(person.designation) + '</span></span>' +
              '<span class="chip chain-tag">Direct report</span></li>';
          }).join("")
        : '<li class="panel-foot">No direct reports.</li>';
    }

    setFileTab(state.fileTab);
  }

  function setFileTab(tab) {
    state.fileTab = tab;
    qaAll("[data-file-tab]").forEach(function (button) {
      var on = button.getAttribute("data-file-tab") === tab;
      button.classList.toggle("is-active", on);
      button.setAttribute("aria-pressed", on ? "true" : "false");
    });
    var profile = document.getElementById("file-profile");
    var reporting = document.getElementById("file-reporting");
    if (profile) {
      profile.hidden = tab !== "profile";
    }
    if (reporting) {
      reporting.hidden = tab !== "reporting";
    }
  }

  /* ---------- Org chart ---------- */

  function activeEmployees() {
    return D.employees.filter(function (employee) {
      return employee.status !== "Exited";
    });
  }

  function directReports(employeeId) {
    return activeEmployees().filter(function (employee) {
      return employee.managerId === employeeId;
    });
  }

  function orgSummaryText() {
    var people = activeEmployees();
    var roots = people.filter(function (employee) { return !employee.managerId; });
    var lines = roots.reduce(function (sum, root) { return sum + directReports(root.id).length; }, 0);
    return people.length + " people, " + lines + " direct lines";
  }

  function buildOrgNode(employee) {
    var reports = directReports(employee.id);
    var toggle = reports.length
      ? '<button class="org-toggle" type="button" aria-expanded="true" aria-label="Collapse ' + esc(employee.name) + '">−</button>'
      : "";
    return '<li><div class="org-card" data-org-id="' + esc(employee.id) + '">' +
      '<span class="monogram" aria-hidden="true">' + esc(employee.monogram) + '</span>' +
      '<b>' + esc(employee.name) + '</b><span>' + esc(employee.designation) + '</span>' +
      '<span class="org-code">' + esc(employee.id) + '</span>' + toggle + '</div>' +
      (reports.length ? '<ul>' + reports.map(buildOrgNode).join("") + '</ul>' : "") + '</li>';
  }

  function renderOrg() {
    var tree = document.getElementById("org-tree");
    var roots = activeEmployees().filter(function (employee) { return !employee.managerId; });
    if (tree) {
      tree.innerHTML = roots.map(buildOrgNode).join("");
    }
    setText("org-summary", orgSummaryText());
  }

  function childList(item) {
    for (var i = 0; i < item.children.length; i += 1) {
      if (item.children[i].tagName === "UL") {
        return item.children[i];
      }
    }
    return null;
  }

  function setOrgExpanded(expanded) {
    qaAll(".org-toggle").forEach(function (toggle) {
      setOrgToggle(toggle, expanded);
    });
  }

  function setOrgToggle(toggle, expanded) {
    toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
    toggle.textContent = expanded ? "−" : "+";
    var card = toggle.closest(".org-card");
    var name = card ? card.querySelector("b") : null;
    toggle.setAttribute("aria-label", (expanded ? "Collapse " : "Expand ") + (name ? name.textContent : "reports"));
    var list = toggle.closest("li") ? childList(toggle.closest("li")) : null;
    if (list) {
      list.hidden = !expanded;
    }
  }

  function filterOrg(query) {
    var q = String(query || "").trim().toLowerCase();
    var cards = qaAll(".org-card");
    var tree = document.getElementById("org-tree");
    var empty = document.getElementById("org-empty");
    var matches = 0;
    cards.forEach(function (card) {
      var employee = byId[card.getAttribute("data-org-id")];
      var hit = !q || (employee && (employee.name + " " + employee.id + " " + employee.designation).toLowerCase().indexOf(q) !== -1);
      card.classList.toggle("is-match", !!q && !!hit);
      card.classList.toggle("is-dim", !!q && !hit);
      if (hit) {
        matches += 1;
      }
    });
    if (empty) {
      empty.hidden = !q || matches > 0;
    }
    if (tree) {
      tree.hidden = !!q && matches === 0;
    }
    setText("org-summary", q ? matches + " matches in " + cards.length + " people" : orgSummaryText());
  }

  /* ---------- Leave ---------- */

  function renderLeave() {
    var leave = D.leave;
    setHTML("leave-months", leave.months.map(function (month) {
      var holidays = month.holidays
        ? month.holidays + (month.holidays === 1 ? " holiday" : " holidays")
        : "";
      return '<div class="year-month' + (month.current ? " is-current" : "") + '">' +
        '<span>' + esc(month.name) + '</span><b>' + month.away + '</b><em>' + holidays + '</em></div>';
    }).join(""));

    setHTML("leave-holidays", '<div class="date-list">' + leave.nextHolidays.map(function (holiday) {
      var p = parseISO(holiday.date);
      return '<div class="date-row"><span class="date-chip"><b>' + p.d + '</b><span>' + MONTHS_SHORT[p.m - 1] + '</span></span>' +
        '<span class="date-text"><b>' + esc(holiday.name) + '</b><span>' + esc(holiday.note) + '</span></span>' +
        '<span class="date-side"><span class="chip chip--live">Paid</span></span></div>';
    }).join("") + '</div>');

    var balances = leave.balances;
    setHTML("leave-balances",
      '<div class="table-scroll"><table class="app-table balance-table">' +
      '<caption class="visually-hidden">Leave balances for ' + esc(balances.employee) + '</caption>' +
      '<thead><tr><th scope="col">Leave type</th><th scope="col" class="num">Opening</th><th scope="col" class="num">Accrued</th>' +
      '<th scope="col" class="num">Consumed</th><th scope="col" class="num">Available</th><th scope="col" class="num">Allocated</th></tr></thead><tbody>' +
      balances.items.map(function (item) {
        return '<tr><td>' + esc(item.type) + '</td><td class="num">' + item.opening + '</td><td class="num">' + item.accrued + '</td>' +
          '<td class="num">' + item.consumed + '</td><td class="num">' + item.available + '</td><td class="num">' + item.allocated + '</td></tr>';
      }).join("") +
      '</tbody></table></div>');

    renderLeaveRows(qa("#leave-search") ? qa("#leave-search").value : "");
    setLeaveTab(state.leaveTab);
  }

  function renderLeaveRows(query) {
    var q = String(query || "").trim().toLowerCase();
    var rows = D.leave.requests.filter(function (request) {
      return !q || (request.employee + " " + request.type + " " + request.status).toLowerCase().indexOf(q) !== -1;
    });
    setHTML("leave-rows", rows.map(function (request) {
      var statusClass = request.status === "Approved" ? "is-approved"
        : request.status === "Rejected" ? "is-rejected" : "is-pending";
      var action = request.status === "Pending"
        ? '<button class="mini-link" type="button" data-leave-action="approve" data-leave-person="' + esc(request.employee) + '">Approve</button>' +
          '<button class="mini-link" type="button" data-leave-action="reject" data-leave-person="' + esc(request.employee) + '">Reject</button>'
        : '<button class="mini-link" type="button" data-toast="The full product opens the decision record for this request.">View</button>';
      return '<tr><td>' + esc(request.code) + '</td><td>' + esc(request.employee) + '</td><td>' + esc(request.type) + '</td>' +
        '<td>' + fmtShort(request.applied) + '</td><td>' + fmtRange(request.from, request.to) + '</td>' +
        '<td class="num">' + request.days + '</td><td><span class="status-text ' + statusClass + '">' + esc(request.status) + '</span></td>' +
        '<td>' + esc(request.appliedBy) + '</td><td><div class="row-actions">' + action + '</div></td></tr>';
    }).join(""));
    setText("leave-count", rows.length + (rows.length === 1 ? " request" : " requests"));
  }

  function setLeaveTab(tab) {
    state.leaveTab = tab;
    qaAll("[data-leave-tab]").forEach(function (button) {
      var on = button.getAttribute("data-leave-tab") === tab;
      button.classList.toggle("is-active", on);
      button.setAttribute("aria-pressed", on ? "true" : "false");
    });
    var overview = document.getElementById("leave-overview");
    var requests = document.getElementById("leave-requests");
    if (overview) {
      overview.hidden = tab !== "overview";
    }
    if (requests) {
      requests.hidden = tab !== "requests";
    }
  }

  /* ---------- Attendance ---------- */

  function markInfo(status) {
    if (status === "present") {
      return { cls: "mk-x", mark: "X", label: "Present" };
    }
    if (status === "absent") {
      return { cls: "mk-a", mark: "A", label: "Absent" };
    }
    return { cls: "mk-e", mark: "–", label: "Not processed" };
  }

  function renderAttendance() {
    var attendance = D.attendance;

    setHTML("att-week", attendance.week.map(function (day) {
      return '<div class="week-day' + (day.today ? " is-today" : "") + (day.off ? " is-off" : "") + '">' +
        '<span>' + esc(day.label) + '</span><b>' + esc(day.day) + '</b>' +
        '<em>' + (day.today ? "Today" : "") + '</em></div>';
    }).join(""));

    var head = '<tr><th scope="col">Employee</th>' + attendance.days.map(function (day) {
      return '<th scope="col"' + (day.today ? ' class="is-today"' : "") + '>' +
        '<span class="ts-weekday">' + esc(day.label) + '</span><span class="ts-day">' + esc(day.day) + '</span></th>';
    }).join("") + '</tr>';
    setHTML("att-head", head);

    var totals = { present: 0, absent: 0, unprocessed: 0, off: 0 };
    setHTML("att-rows", attendance.employees.map(function (employee) {
      var present = 0;
      var absent = 0;
      var cells = attendance.days.map(function (day, index) {
        var status = employee.marks[index];
        totals[status] = (totals[status] || 0) + 1;
        if (status === "present") {
          present += 1;
        }
        if (status === "absent") {
          absent += 1;
        }
        if (status === "off") {
          return '<td class="att-cell"><span class="att-off">off</span></td>';
        }
        var info = markInfo(status);
        var detail = status === "present"
          ? info.label + ", " + employee.times.in + " to " + employee.times.out
          : info.label;
        var time = status === "present" ? employee.times.in + "–" + employee.times.out
          : status === "absent" ? "No punch" : "—";
        return '<td class="att-cell"><button class="att-mark" type="button" data-att-employee="' + esc(employee.id) +
          '" data-att-day="' + esc(day.key) + '" aria-label="' + esc(employee.name + ", " + day.label + " " + day.day + ", " + detail) + '">' +
          '<span class="mk ' + info.cls + '">' + info.mark + '</span><span class="att-time">' + time + '</span></button></td>';
      }).join("");
      return '<tr><th scope="row"><div class="ts-person"><span class="monogram" aria-hidden="true">' + esc(employee.monogram) + '</span>' +
        '<span><b>' + esc(employee.name) + '</b><span>' + present + ' present, ' + absent + ' absent</span></span></div></th>' + cells + '</tr>';
    }).join(""));

    setText("att-totals", totals.present + " present, " + totals.absent + " absent, " + totals.unprocessed + " not processed");
    setText("att-figures", attendance.employees.length + " people · " + (attendance.employees.length * attendance.days.length) + " marks · " + attendance.days.length + " days");

    var detail = attendance.defaultDetail;
    showAttendanceDetail(detail.employeeId, detail.dayKey);
  }

  function showAttendanceDetail(employeeId, dayKey) {
    var employee = null;
    for (var i = 0; i < D.attendance.employees.length; i += 1) {
      if (D.attendance.employees[i].id === employeeId) {
        employee = D.attendance.employees[i];
      }
    }
    var day = null;
    var dayIndex = -1;
    D.attendance.days.forEach(function (candidate, index) {
      if (candidate.key === dayKey) {
        day = candidate;
        dayIndex = index;
      }
    });
    if (!employee || !day) {
      return;
    }
    var status = employee.marks[dayIndex];
    var dateLabel = fmtWeekdayDate(dayKey);
    var html;
    if (status === "present") {
      html = "<b>" + dateLabel + "</b> · " + esc(employee.name) + " · " + employee.times.in + "–" + employee.times.out + " · " + employee.times.worked;
    } else if (status === "absent") {
      html = "<b>" + dateLabel + "</b> · " + esc(employee.name) + " · Absent. No punch recorded.";
    } else if (status === "unprocessed") {
      html = "<b>" + dateLabel + "</b> · " + esc(employee.name) + " · Not processed for this day.";
    } else {
      html = "<b>" + dateLabel + "</b> · " + esc(employee.name) + " · Weekly off.";
    }
    setHTML("att-detail", html);
  }

  /* ---------- Salary ---------- */

  function renderSalary() {
    var salary = D.salary;
    var total = salary.componentCount;
    setHTML("salary-composition", compositionHTML([
      { tone: "seg-present", value: salary.directions[0].count },
      { tone: "seg-danger", value: salary.directions[1].count },
      { tone: "seg-blue", value: salary.directions[2].count }
    ]));

    setHTML("salary-legend", salary.directions.map(function (direction) {
      return '<div><div class="legend-top"><i class="swatch swatch-' + direction.tone + '"></i>' + esc(direction.name) + '</div>' +
        '<strong>' + Math.round((direction.count / total) * 100) + '%</strong>' +
        '<p>' + esc(direction.count) + ' components. ' + esc(direction.note) + '</p></div>';
    }).join(""));

    setHTML("salary-structures", '<div class="slab-list">' + salary.structures.map(function (slab) {
      return '<div class="slab-row"><b>' + esc(slab.name) + '</b>' +
        '<span class="slab-mix">' + esc(slab.mix) + '</span>' +
        '<span>' + slab.components + ' components</span>' +
        (slab.perDay ? '<span class="chip">Per day</span>' : '') +
        '<button class="mini-link" type="button" data-toast="The full product opens the ' + esc(slab.name) + ' slab and its component values.">View</button></div>';
    }).join("") + '</div>');
  }

  /* ---------- Payroll ---------- */

  function renderPayrollLifecycle() {
    var activeIndex = D.payroll.lifecycle.indexOf(D.payroll.activeStage);
    setHTML("payroll-lifecycle", D.payroll.lifecycle.map(function (stage, index) {
      var cls = index < activeIndex ? "is-done" : index === activeIndex ? "is-current" : "";
      return '<li class="' + cls + '"' + (index === activeIndex ? ' aria-current="step"' : "") + '>' +
        '<span class="lc-dot" aria-hidden="true"></span>' + esc(stage) + '</li>';
    }).join(""));
  }

  function renderPayrollRows(filter) {
    var runs = D.payroll.runs.filter(function (run) {
      return filter === "all" || run.status === filter;
    });
    setHTML("payroll-rows", runs.map(function (run) {
      var statusClass = run.status === "Draft" ? "st-draft"
        : run.status === "Paid" ? "st-paid"
        : run.status === "Closed" ? "st-closed" : "st-locked";
      var actions = run.actions.map(function (action) {
        return '<button class="row-action" type="button" data-payroll-action="' + esc(action) + '" data-run="' + esc(run.run) + '">' + esc(action) + '</button>';
      }).join("");
      return '<tr><td><b>' + esc(run.short) + '</b></td><td>' + esc(run.establishment) + '</td><td>' + esc(run.type) + '</td>' +
        '<td class="num">' + (run.payslips || "—") + '</td>' +
        '<td class="num">' + (run.net ? money(run.net) : "—") + '</td>' +
        '<td>' + esc(run.run) + '</td>' +
        '<td><span class="status-badge ' + statusClass + '">' + esc(run.status) + '</span></td>' +
        '<td><div class="row-actions">' + actions + '</div></td></tr>';
    }).join(""));
  }

  function renderPayroll() {
    renderPayrollLifecycle();
    renderPayrollRows(state.payrollFilter);
    setHTML("statutory-files", '<div class="statutory-list-app">' + D.payroll.statutoryFiles.map(function (file) {
      var statusClass = file.status === "Filed" ? "st-paid" : file.status === "Upcoming" ? "st-draft" : "st-locked";
      return '<div class="statutory-row"><b>' + esc(file.name) + '</b><span>' + esc(file.period) + '</span><span>' + esc(file.due) + '</span>' +
        '<span class="status-badge ' + statusClass + '">' + esc(file.status) + '</span>' +
        '<button class="row-action" type="button" data-toast="Download prepares the ' + esc(file.name) + ' file in the full product.">Download</button></div>';
    }).join("") + '</div>');
  }

  function setPayrollFilter(filter) {
    state.payrollFilter = filter;
    qaAll("[data-payroll-filter]").forEach(function (button) {
      var on = button.getAttribute("data-payroll-filter") === filter;
      button.classList.toggle("is-active", on);
      button.setAttribute("aria-pressed", on ? "true" : "false");
    });
    renderPayrollRows(filter);
  }

  /* ---------- Payslip ---------- */

  function renderPayslip() {
    var slip = D.payslip;
    var employee = byId[slip.employeeId];
    if (!employee) {
      return;
    }
    setText("ps-employee", employee.name + " · " + employee.id);
    setText("ps-period", slip.periodLabel);
    setHTML("ps-facts", factsHTML([
      ["Department", employee.department],
      ["Designation", employee.designation],
      ["Date of joining", fmtShort(employee.joined)],
      ["Monthly salary", money(slip.monthlySalary)],
      ["Working days", slip.workingDays],
      ["Paid days", slip.paidDays],
      ["Loss of pay", slip.lopDays],
      ["Employee code", employee.id]
    ]));

    var lineCount = Math.max(slip.earnings.length, slip.deductions.length);
    var lines = "";
    for (var i = 0; i < lineCount; i += 1) {
      var earning = slip.earnings[i];
      var deduction = slip.deductions[i];
      lines += '<tr><td>' + (earning ? esc(earning.name) : "") + '</td><td class="num">' + (earning ? money(earning.amount) : "") + '</td>' +
        '<td>' + (deduction ? esc(deduction.name) : "") + '</td><td class="num">' + (deduction ? money(deduction.amount) : "") + '</td></tr>';
    }
    setHTML("ps-lines", lines);
    setText("ps-gross", money(slip.gross));
    setText("ps-deductions", money(slip.deductionsTotal));
    setText("ps-net", money(slip.net));
    setText("ps-employer", "Employer contributions: " + slip.employer.map(function (item) {
      return esc(item.name) + " " + money(item.amount);
    }).join(", ") + ".");
    setText("ps-number", slip.number);
  }

  /* ---------- Candidates ---------- */

  function stageClass(stage) {
    return "stage stage-" + String(stage).toLowerCase();
  }

  function renderCandidates() {
    var data = D.candidates;
    setText("cand-total", count(data.total));
    qaAll("[data-cand-scope]").forEach(function (button) {
      var on = button.getAttribute("data-cand-scope") === state.candScope;
      button.classList.toggle("is-active", on);
      button.setAttribute("aria-pressed", on ? "true" : "false");
    });

    var queryEl = document.getElementById("cand-search");
    var q = queryEl ? queryEl.value.trim().toLowerCase() : "";
    var rows = data.rows.filter(function (row) {
      var scopeOk = state.candScope === "all" || row.scopes.indexOf(state.candScope) !== -1;
      var queryOk = !q || (row.name + " " + row.id + " " + row.role).toLowerCase().indexOf(q) !== -1;
      return scopeOk && queryOk;
    });

    setHTML("cand-rows", rows.map(function (row) {
      return '<tr><td><div class="cand-cell"><span class="monogram" aria-hidden="true">' + esc(row.monogram) + '</span><span>' +
        '<b>' + esc(row.name) + '</b><span>' + esc(row.id) + '</span></span></div></td>' +
        '<td>' + fmtDayMonth(row.date) + '<br><span class="emp-meta">' + esc(row.relative) + '</span></td>' +
        '<td>' + esc(row.role) + '</td><td>' + esc(row.experience) + '</td>' +
        '<td><span class="' + stageClass(row.stage) + '">' + esc(row.stage) + '</span></td>' +
        '<td><button class="table-link" type="button" data-toast="The full product opens the candidate file for ' + esc(row.name) + '.">View file</button></td></tr>';
    }).join(""));

    var empty = document.getElementById("cand-empty");
    var scroll = document.getElementById("cand-rows") ? document.getElementById("cand-rows").closest(".table-scroll") : null;
    if (empty) {
      empty.hidden = rows.length > 0;
    }
    if (scroll) {
      scroll.hidden = rows.length === 0;
    }
    setText("cand-footnote", "Showing " + rows.length + " of " + data.total + " candidates in this preview.");

    setHTML("cand-week", '<div class="date-list">' + data.week.map(function (item) {
      var p = parseISO(item.date);
      return '<div class="date-row"><span class="date-chip"><b>' + p.d + '</b><span>' + MONTHS_SHORT[p.m - 1] + '</span></span>' +
        '<span class="date-text"><b>' + esc(item.name) + '</b><span>' + esc(item.meta) + '</span></span>' +
        '<span class="date-side">' + esc(item.time) + '</span></div>';
    }).join("") + '</div>');

    var totalRounds = data.rounds.reduce(function (sum, round) { return sum + round.count; }, 0);
    setHTML("cand-rounds",
      '<div class="pipeline">' + data.rounds.map(function (round) {
        return '<span style="flex:' + round.count + ' 1 0%" aria-hidden="true"></span>';
      }).join("") + '</div>' +
      '<div class="mix-list">' + data.rounds.map(function (round) {
        return '<div class="mix-row"><span>' + esc(round.name) + '</span><b>' + round.count + '</b>' +
          '<em>' + Math.round((round.count / totalRounds) * 100) + '%</em></div>';
      }).join("") + '</div>');
  }

  function setCandScope(scope) {
    state.candScope = scope;
    renderCandidates();
  }

  /* ---------- Inputs and interactions ---------- */

  function scrollDemoTo(id) {
    var target = document.getElementById(id);
    var outlet = document.getElementById("demo-outlet");
    if (!target) {
      return;
    }
    var profile = document.getElementById("file-profile");
    var reporting = document.getElementById("file-reporting");
    if (profile && reporting) {
      if (target.closest("#file-profile") && profile.hidden) {
        setFileTab("profile");
      }
      if (target.closest("#file-reporting") && reporting.hidden) {
        setFileTab("reporting");
      }
    }
    var behavior = REDUCED && REDUCED.matches ? "auto" : "smooth";
    if (outlet && outlet.scrollHeight > outlet.clientHeight + 4) {
      var delta = target.getBoundingClientRect().top - outlet.getBoundingClientRect().top - 12;
      outlet.scrollTo({ top: outlet.scrollTop + delta, behavior: behavior });
    } else {
      target.scrollIntoView({ behavior: behavior, block: "start" });
    }
  }

  function bindInputs() {
    var demo = qa(".appdemo");
    var demoMenu = qa(".appdemo-menu");
    if (demo && demoMenu) {
      demoMenu.addEventListener("click", function () {
        var closed = demo.classList.toggle("is-nav-closed");
        demoMenu.setAttribute("aria-expanded", closed ? "false" : "true");
        demoMenu.setAttribute("aria-label", closed ? "Expand side navigation" : "Collapse side navigation");
      });
    }

    var empSearch = document.getElementById("emp-search");
    if (empSearch) {
      empSearch.addEventListener("input", function () {
        renderEmployees(empSearch.value);
      });
    }
    var empClear = document.getElementById("emp-clear");
    if (empClear && empSearch) {
      empClear.addEventListener("click", function () {
        empSearch.value = "";
        renderEmployees("");
        empSearch.focus();
      });
    }

    var orgSearch = document.getElementById("org-search");
    if (orgSearch) {
      orgSearch.addEventListener("input", function () {
        filterOrg(orgSearch.value);
      });
    }
    var orgClear = document.getElementById("org-clear");
    if (orgClear && orgSearch) {
      orgClear.addEventListener("click", function () {
        orgSearch.value = "";
        filterOrg("");
        orgSearch.focus();
      });
    }
    var orgExpand = document.getElementById("org-expand");
    if (orgExpand) {
      orgExpand.addEventListener("click", function () {
        setOrgExpanded(true);
      });
    }
    var orgCollapse = document.getElementById("org-collapse");
    if (orgCollapse) {
      orgCollapse.addEventListener("click", function () {
        setOrgExpanded(false);
      });
    }

    var leaveSearch = document.getElementById("leave-search");
    if (leaveSearch) {
      leaveSearch.addEventListener("input", function () {
        renderLeaveRows(leaveSearch.value);
      });
    }

    var candSearch = document.getElementById("cand-search");
    if (candSearch) {
      candSearch.addEventListener("input", renderCandidates);
    }
    var candClear = document.getElementById("cand-clear");
    if (candClear && candSearch) {
      candClear.addEventListener("click", function () {
        candSearch.value = "";
        state.candScope = "all";
        renderCandidates();
        candSearch.focus();
      });
    }

    var gatePrimary = document.getElementById("gate-primary");
    if (gatePrimary) {
      gatePrimary.addEventListener("click", function () {
        var closest = gatePrimary.getAttribute("data-gate-closest");
        if (closest) {
          jumpToDemo(closest, gatePrimary);
        }
      });
    }
  }

  function bindRoving(container, selector) {
    if (!container) {
      return;
    }
    container.addEventListener("keydown", function (event) {
      if (["ArrowDown", "ArrowUp", "Home", "End"].indexOf(event.key) === -1) {
        return;
      }
      var items = qaAll(selector, container);
      if (!items.length) {
        return;
      }
      var index = items.indexOf(document.activeElement);
      if (index === -1) {
        index = 0;
      }
      var next = index;
      if (event.key === "ArrowDown") {
        next = (index + 1) % items.length;
      } else if (event.key === "ArrowUp") {
        next = (index - 1 + items.length) % items.length;
      } else if (event.key === "Home") {
        next = 0;
      } else if (event.key === "End") {
        next = items.length - 1;
      }
      event.preventDefault();
      items[next].focus();
    });
  }

  function bindGlobalClicks() {
    document.addEventListener("click", function (event) {
      var target = event.target;

      var orgToggle = target.closest(".org-toggle");
      if (orgToggle) {
        event.preventDefault();
        event.stopPropagation();
        var expanded = orgToggle.getAttribute("aria-expanded") === "true";
        setOrgToggle(orgToggle, !expanded);
        return;
      }

      var jump = target.closest("[data-demo-jump]");
      if (jump) {
        event.preventDefault();
        jumpToDemo(jump.getAttribute("data-demo-jump"), jump);
        return;
      }

      var moduleButton = target.closest("[data-module]");
      if (moduleButton) {
        selectModule(moduleButton.getAttribute("data-module"));
        return;
      }

      var navButton = target.closest("[data-nav-screen]");
      if (navButton) {
        showScreen(navButton.getAttribute("data-nav-screen"));
        return;
      }

      var gateButton = target.closest("[data-gate]");
      if (gateButton) {
        event.preventDefault();
        openGate(gateButton.getAttribute("data-gate"));
        return;
      }

      var employeeButton = target.closest("[data-employee]");
      if (employeeButton) {
        event.preventDefault();
        showScreen("employee", { employeeId: employeeButton.getAttribute("data-employee") });
        return;
      }

      var fileTab = target.closest("[data-file-tab]");
      if (fileTab) {
        setFileTab(fileTab.getAttribute("data-file-tab"));
        return;
      }

      var leaveTab = target.closest("[data-leave-tab]");
      if (leaveTab) {
        setLeaveTab(leaveTab.getAttribute("data-leave-tab"));
        return;
      }

      var leaveAction = target.closest("[data-leave-action]");
      if (leaveAction) {
        toast("Read-only preview. The full product records the decision and notifies the employee.");
        return;
      }

      var payrollFilter = target.closest("[data-payroll-filter]");
      if (payrollFilter) {
        setPayrollFilter(payrollFilter.getAttribute("data-payroll-filter"));
        return;
      }

      var payrollAction = target.closest("[data-payroll-action]");
      if (payrollAction) {
        var action = payrollAction.getAttribute("data-payroll-action");
        var run = payrollAction.getAttribute("data-run");
        if (action === "Files") {
          toast("The full product opens the statutory files for " + run + ".");
        } else if (action === "View") {
          toast("The full product opens the payslips for " + run + ".");
        } else {
          toast("Read-only preview. The full product moves " + run + " to " + action + ".");
        }
        return;
      }

      var candScope = target.closest("[data-cand-scope]");
      if (candScope) {
        setCandScope(candScope.getAttribute("data-cand-scope"));
        return;
      }

      var scrollTo = target.closest("[data-scroll-to]");
      if (scrollTo) {
        scrollDemoTo(scrollTo.getAttribute("data-scroll-to"));
        return;
      }

      var attMark = target.closest("[data-att-employee]");
      if (attMark) {
        showAttendanceDetail(attMark.getAttribute("data-att-employee"), attMark.getAttribute("data-att-day"));
        return;
      }

      var toastButton = target.closest("[data-toast]");
      if (toastButton) {
        toast(toastButton.getAttribute("data-toast"));
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        if (toastEl) {
          toastEl.hidden = true;
        }
        closeSearch();
      }
    });
  }

  /* ---------- Init ---------- */

  function parseHash() {
    var raw = window.location.hash || "";
    var marker = "#preview/";
    if (raw.indexOf(marker) !== 0) {
      return false;
    }
    var parts = raw.slice(marker.length).split("/");
    var key = parts[0];

    if (key === "employee") {
      if (parts[1] && byId[parts[1]]) {
        state.employeeId = parts[1];
      }
      showScreen("employee", { fromHash: true });
      return true;
    }
    if (key === "gate") {
      if (parts[1] && D.gates[parts[1]]) {
        openGate(parts[1], { fromHash: true });
        return true;
      }
      return false;
    }
    if (key && key !== "gate" && key !== "employee" && D.screenMeta[key]) {
      showScreen(key, { fromHash: true });
      return true;
    }
    return false;
  }

  function enhanceScrollRegions() {
    qaAll(".table-scroll, .org-canvas, .payslip-desk").forEach(function (region) {
      if (!region.hasAttribute("tabindex")) {
        region.setAttribute("tabindex", "0");
      }
      if (!region.hasAttribute("role")) {
        region.setAttribute("role", "region");
      }
      if (!region.hasAttribute("aria-label")) {
        region.setAttribute("aria-label", "Scrollable content");
      }
    });
  }

  function scrollToPreview() {
    var preview = document.getElementById("preview");
    if (preview) {
      preview.scrollIntoView({ block: "start" });
    }
  }

  function boot() {
    initMobileMenu();
    initReveals();
    initCounters();
    initSearch();

    renderDashboard();
    renderEmployees("");
    renderEmployeeFile(byId[state.employeeId] || D.employees[0]);
    renderOrg();
    setOrgExpanded(true);
    renderLeave();
    renderAttendance();
    renderSalary();
    renderPayroll();
    renderPayslip();
    renderCandidates();

    bindInputs();
    bindGlobalClicks();
    bindRoving(railEl, ".rail-item");
    bindRoving(navEl, ".nav-item");
    enhanceScrollRegions();

    var fromHash = parseHash();
    if (!fromHash) {
      presentScreen("dashboard", { silent: true });
    } else {
      scrollToPreview();
      window.addEventListener("load", scrollToPreview, { once: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
