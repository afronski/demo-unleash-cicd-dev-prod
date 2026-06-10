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
  toggle.addEventListener("click", function () {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    var next = dark ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    toggle.textContent = next === "dark" ? "☀️ Light" : "🌙 Dark";
  });

  // --- Unleash front-end client (feature flags) ---
  var UnleashClient =
    window.UnleashClient ||
    (window.unleashProxyClient && window.unleashProxyClient.UnleashClient) ||
    (window["unleash-proxy-client"] && window["unleash-proxy-client"].UnleashClient);

  function applyFlags(unleash) {
    // theme-switcher: reveal the light/dark toggle (default light, hidden).
    if (unleash.isEnabled("theme-switcher")) {
      toggle.style.display = "inline-block";
    }
    // button-style variant: rounded vs rectangular corners.
    var variant = unleash.getVariant("button-style");
    var shape = variant && variant.enabled && variant.name ? variant.name : "rectangular";
    btn.className = shape === "rounded" ? "rounded" : "rectangular";
  }

  if (UnleashClient && config.url && config.clientKey) {
    try {
      var unleash = new UnleashClient({
        url: config.url,
        clientKey: config.clientKey,
        appName: config.appName || "demo-cicd",
      });
      unleash.on("ready", function () { applyFlags(unleash); });
      unleash.on("update", function () { applyFlags(unleash); });
      unleash.start();
    } catch (e) {
      console.warn("Unleash front-end client failed to start", e);
    }
  }
})();
