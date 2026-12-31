(() => {
  const pageTitles = {
    overview: "Overview",
    firewall: "Firewall",
    processes: "Processes",
    detection: "Threat detection",
    alerts: "Alerts",
    activity: "Activity logs",
    settings: "Settings"
  };

  const pageViews = [...document.querySelectorAll(".page-view")];
  const navItems = [...document.querySelectorAll(".nav-item[data-page]")];
  const breadcrumb = document.getElementById("breadcrumbCurrent");
  const sidebar = document.getElementById("sidebar");
  const toast = document.getElementById("toast");
  let toastTimer;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function navigate(page) {
    if (!pageTitles[page]) return;

    pageViews.forEach(view => {
      view.classList.toggle("active", view.id === `page-${page}`);
    });

    navItems.forEach(item => {
      item.classList.toggle("active", item.dataset.page === page);
    });

    breadcrumb.textContent = pageTitles[page];
    sidebar.classList.remove("open");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  navItems.forEach(item => {
    item.addEventListener("click", () => navigate(item.dataset.page));
  });

  document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => navigate(button.dataset.go));
  });

  document.getElementById("mobileMenu").addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });

  document.addEventListener("click", event => {
    if (window.innerWidth > 900 || !sidebar.classList.contains("open")) return;
    if (!sidebar.contains(event.target) && !event.target.closest("#mobileMenu")) {
      sidebar.classList.remove("open");
    }
  });

  document.getElementById("refreshButton").addEventListener("click", () => {
    showToast("Preview refreshed. Live data will be connected later.");
  });

  document.getElementById("notificationButton").addEventListener("click", () => {
    navigate("alerts");
    showToast("Showing illustrative preview alerts.");
  });

  document.getElementById("chartRange").addEventListener("change", event => {
    showToast(`${event.target.value} selected. Chart currently shows sample data.`);
  });

  function filterTable(inputId, tableId, columnIndexes = null) {
    const input = document.getElementById(inputId);
    const table = document.getElementById(tableId);
    if (!input || !table) return;

    input.addEventListener("input", () => {
      const query = input.value.trim().toLowerCase();
      table.querySelectorAll("tbody tr").forEach(row => {
        const cells = [...row.cells];
        const content = (columnIndexes ? columnIndexes.map(i => cells[i]?.textContent || "") : [row.textContent]).join(" ").toLowerCase();
        row.hidden = !content.includes(query);
      });
    });
  }

  filterTable("ruleSearch", "rulesTable");
  filterTable("processSearch", "processTable");
  filterTable("logSearch", "logTable");

  const processFilter = document.getElementById("processFilter");
  if (processFilter) {
    processFilter.addEventListener("change", () => {
      const value = processFilter.value;
      document.querySelectorAll("#processTable tbody tr").forEach(row => {
        const isReview = row.textContent.includes("Review");
        row.hidden = value === "running" ? isReview : value === "review" ? !isReview : false;
      });
      const search = document.getElementById("processSearch");
      if (search && search.value) search.dispatchEvent(new Event("input"));
    });
  }

  const alertFilter = document.getElementById("alertFilter");
  if (alertFilter) {
    alertFilter.addEventListener("change", () => {
      const value = alertFilter.value;
      document.querySelectorAll("#alertQueue .queue-alert").forEach(item => {
        item.hidden = value !== "all" && item.dataset.severity !== value;
      });
    });
  }

  document.querySelectorAll(".settings-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".settings-tab").forEach(item => item.classList.remove("active"));
      document.querySelectorAll(".settings-section").forEach(item => item.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(`setting-${tab.dataset.setting}`).classList.add("active");
    });
  });

  ["exportRules", "exportLogs"].forEach(id => {
    const button = document.getElementById(id);
    if (button) button.addEventListener("click", () => showToast("Export will be available when live data is connected."));
  });

  const date = document.getElementById("currentDate");
  if (date) {
    date.textContent = new Intl.DateTimeFormat("en", {
      weekday: "long",
      day: "2-digit",
      month: "long"
    }).format(new Date()).toUpperCase();
  }

  // This frontend is intentionally a visual preview. It has no access to the
  // local machine, firewall, processes, or Java backend yet.
})();