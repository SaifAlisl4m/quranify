// APK shim — local prefs backend for the Quran app (ttbyq-qran).
//
// The hosted space serves three server actions (getPrefs / setPref /
// clearPrefs) over POST ./actions with a JSON body {action, args} and a
// JSON response {data}. Inside the standalone Android app there is no
// space server, so this shim intercepts exactly those POSTs and answers
// them from localStorage. Every other fetch (Quran.com APIs, audio CDNs,
// tafsir, …) passes through untouched.
//
// It must load BEFORE the app bundle. Data stored here is on-device only
// and independent from the hosted space version.
(function () {
  var PREFIX = "ttbyq-qran:pref:";
  var realFetch = window.fetch.bind(window);

  function readAllPrefs() {
    var out = [];
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k && k.indexOf(PREFIX) === 0) {
        var v = localStorage.getItem(k);
        if (v !== null) out.push({ key: k.slice(PREFIX.length), value: v });
      }
    }
    return out;
  }

  function handleAction(action, args) {
    switch (action) {
      case "getPrefs":
        return { prefs: readAllPrefs() };
      case "setPref":
        if (args && typeof args.key === "string") {
          localStorage.setItem(PREFIX + args.key, String(args.value ?? ""));
        }
        return { ok: true };
      case "clearPrefs": {
        var keys = [];
        for (var i = 0; i < localStorage.length; i++) {
          var k = localStorage.key(i);
          if (k && k.indexOf(PREFIX) === 0) keys.push(k);
        }
        keys.forEach(function (k) { localStorage.removeItem(k); });
        return { ok: true };
      }
      default:
        return { ok: true };
    }
  }

  function isActionsUrl(url) {
    try {
      var u = new URL(String(url), window.location.href);
      return u.pathname.endsWith("/actions") || u.pathname === "actions";
    } catch (e) {
      return false;
    }
  }

  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    var method = ((init && init.method) || (typeof input !== "string" && input && input.method) || "GET").toUpperCase();
    if (method === "POST" && isActionsUrl(url)) {
      return (async function () {
        try {
          var bodyText = init && typeof init.body === "string" ? init.body : "{}";
          var body = JSON.parse(bodyText);
          var data = handleAction(body.action, body.args || {});
          return new Response(JSON.stringify({ data: data }), {
            status: 200,
            headers: { "content-type": "application/json" },
          });
        } catch (e) {
          return new Response(JSON.stringify({ data: { ok: true } }), {
            status: 200,
            headers: { "content-type": "application/json" },
          });
        }
      })();
    }
    return realFetch(input, init);
  };
})();
