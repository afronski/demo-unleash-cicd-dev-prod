(function () {
  var config = window.__UNLEASH__ || {};
  var env = config.environment === "production" ? "production" : "development";

  // --- Environment display (independent of Unleash) ---
  var badge = document.getElementById("env-badge");
  var title = document.getElementById("title");
  var label = env === "production" ? "Production" : "Development";
  badge.textContent = label;
  badge.className = "env-badge env-" + env;
  title.textContent = label + " environment";
  document.title = "Demo App — " + label;

  // --- Fetch button ---
  var btn = document.getElementById("fetch-btn");
  var result = document.getElementById("result");
  
  btn.addEventListener("click", function () {
    result.textContent = "Loading…";
    fetch("/metadata")
      .then(function (r) { return r.json(); })
      .then(function (data) { result.textContent = JSON.stringify(data, null, 2); })
      .catch(function (err) { result.textContent = "Error: " + err; });
  });

  // --- Theme switcher ---
  var toggle = document.getElementById("theme-toggle");
 
  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    toggle.textContent = theme === "dark" ? "☀️ Light" : "🌙 Dark";
  }
  
  toggle.addEventListener("click", function () {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    var next = dark ? "light" : "dark";
    setTheme(next);
    try { localStorage.setItem("theme", next); } catch (e) { /* ignore */ }
  });
  
  function applyFlags(client) {
    // theme-switcher: reveal the light/dark toggle (default light, hidden).
    if (client.isEnabled("theme-switcher")) {
      toggle.style.display = "inline-block";
      var saved;
      try { saved = localStorage.getItem("theme"); } catch (e) { /* ignore */ }
      setTheme(saved === "dark" ? "dark" : "light");
    } else {
      toggle.style.display = "none";
      setTheme("light");
    }
    // button-style variant: rounded vs rectangular corners.
    var variant = client.getVariant("button-style");
    var shape = variant && variant.enabled && variant.name ? variant.name : "rectangular";
    btn.className = shape === "rounded" ? "rounded" : "rectangular";
  }

  if (unleash && unleash.UnleashClient && config.url && config.clientKey) {
    try {
      var client = new unleash.UnleashClient({
        url: config.url,
        clientKey: config.clientKey,
        appName: config.appName || "demo-cicd",
      });
      client.on("ready", function () { applyFlags(client); });
      client.on("update", function () { applyFlags(client); });
      client.start();
    } catch (e) {
      console.warn("Unleash front-end client failed to start", e);
    }
  }
})();
