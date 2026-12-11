/* Aircraft detail renderer — static/js/detail.js.
   Self-contained (no Chart.js / Leaflet / site.js). Reads the embedded JSON in
   #ac-data and renders identity, classification, evidence, activity stats and
   the event timeline into #detail. */
(function () {
  "use strict";

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === "class") node.className = attrs[k];
        else node.setAttribute(k, attrs[k]);
      });
    }
    (children || []).forEach(function (c) {
      if (c === null || c === undefined) return;
      node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return node;
  }

  function fmt(n) {
    if (n === null || n === undefined || n === "") return "—";
    return Number(n).toLocaleString("en-GB");
  }

  function dt(ts) {
    if (!ts) return "—";
    try {
      return new Date(ts * 1000).toISOString().replace("T", " ").slice(0, 16) + "Z";
    } catch {
      return String(ts);
    }
  }

  function stat(k, v) {
    return el("div", { class: "stat" }, [
      el("div", { class: "k" }, [k]),
      el("div", { class: "v" }, [v])
    ]);
  }

  var TYPE_LABEL = {
    test_flight_candidate: "Test-flight candidate",
    beluga_movement: "Beluga movement",
    repeated_activity: "Repeated activity",
    first_observation: "First observation"
  };

  function render() {
    var host = document.getElementById("detail");
    var dataEl = document.getElementById("ac-data");
    if (!host) return;
    var data;
    try {
      data = JSON.parse(dataEl.textContent);
    } catch {
      host.appendChild(el("p", { class: "empty" }, ["Could not parse aircraft data."]));
      return;
    }
    var a = data.aircraft || {};
    var events = data.events || [];

    // --- header ---
    var header = el("div", { class: "ad-header" });
    header.appendChild(el("h1", { class: "ad-title" }, [
      el("span", { class: "ad-reg" }, [a.registration || a.icao || "Unknown"]),
      a.actype ? el("span", { class: "ad-type" }, [a.actype]) : null
    ]));
    header.appendChild(el("div", { class: "ad-badges" }, [
      el("span", { class: "badge badge-cat" }, [(a.category || "other").replace(/_/g, " ")]),
      el("span", { class: "badge badge-conf-" + (a.confidence || "UNKNOWN") }, [a.confidence || "UNKNOWN"])
    ]));
    var calls = (a.callsigns || "").split("|").filter(Boolean).slice(0, 6).join(", ");
    header.appendChild(el("div", { class: "ad-hex" }, [
      "ICAO " + (a.icao || "?") + (calls ? " · " + calls : "")
    ]));
    host.appendChild(header);

    // --- evidence ---
    if (a.evidence) {
      host.appendChild(el("div", { class: "evidence" }, [
        el("strong", {}, ["Classification evidence: "]),
        document.createTextNode(a.evidence)
      ]));
    }

    // --- activity stats ---
    host.appendChild(el("div", { class: "stats" }, [
      stat("First seen", dt(a.first_ts)),
      stat("Last seen", dt(a.last_ts)),
      stat("Days observed", fmt(a.days_observed)),
      stat("Total points", fmt(a.points)),
      stat("Local points", fmt(a.local_points)),
      stat("Min distance", a.min_dist_km != null ? a.min_dist_km.toFixed(2) + " km" : "—"),
      stat("Max altitude", a.max_alt_ft != null ? fmt(a.max_alt_ft) + " ft" : "—")
    ]));

    // --- event timeline ---
    host.appendChild(el("h2", { class: "section-title" },
      ["Event timeline (" + events.length + ")"]));
    if (!events.length) {
      host.appendChild(el("p", { class: "empty" }, [
        "No events recorded for this aircraft in the processed window."
      ]));
    } else {
      var ul = el("ul", { class: "timeline" });
      events.slice().sort(function (x, y) {
        return (y.date || "").localeCompare(x.date || "");
      }).forEach(function (ev) {
        ul.appendChild(el("li", {}, [
          el("div", { class: "t-date" }, [ev.date || ""]),
          el("div", { class: "t-type t-type-" + (ev.type || "") },
            [TYPE_LABEL[ev.type] || ev.type || "event"]),
          el("div", { class: "t-meta" }, [
            (ev.callsign ? ev.callsign + " · " : "") + fmt(ev.points) + " pts" +
            (ev.min_dist_km != null ? " · " + ev.min_dist_km.toFixed(2) + " km" : "")
          ])
        ]));
      });
      host.appendChild(ul);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
