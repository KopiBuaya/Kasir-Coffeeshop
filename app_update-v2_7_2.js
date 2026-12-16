/*
 * D'PAWIRO POS Standalone Update v2.7.2
 * Focused fixes only:
 * 1. Category selection triggers menu refresh cleanly.
 * 2. Receipt logo stays saved across app exit/re-open and re-applies on load/render.
 */
(function () {
  "use strict";

  var KEY_LOGO = "dpawiro_v272_receipt_logo";
  var KEY_CFG = "dpawiro_v272_receipt_cfg";

  function loadLogo() {
    try {
      var saved = localStorage.getItem(KEY_LOGO);
      if (saved && saved.indexOf("blob:") !== 0) return saved;

      var rawCfg = localStorage.getItem(KEY_CFG);
      if (rawCfg) {
        var cfg = JSON.parse(rawCfg);
        var fromCfg = cfg && (cfg.receiptLogo || cfg.logo);
        if (fromCfg && fromCfg.indexOf("blob:") !== 0) return fromCfg;
      }

      if (window.state && typeof window.state === "object") {
        var fromState =
          window.state.receiptLogo ||
          (window.state.settings && (window.state.settings.receiptLogo || window.state.settings.logo));
        if (fromState && fromState.indexOf("blob:") !== 0) return fromState;
      }
    } catch (_) {}
    return "";
  }

  function saveLogo(dataUrl) {
    if (!dataUrl || typeof dataUrl !== "string" || dataUrl.indexOf("blob:") === 0) return;
    try {
      localStorage.setItem(KEY_LOGO, dataUrl);
      var rawCfg = localStorage.getItem(KEY_CFG);
      var cfg = rawCfg ? JSON.parse(rawCfg) : {};
      cfg.receiptLogo = dataUrl;
      cfg.logo = dataUrl;
      cfg.updatedAt = new Date().toISOString();
      localStorage.setItem(KEY_CFG, JSON.stringify(cfg));

      if (window.state && typeof window.state === "object") {
        window.state.receiptLogo = dataUrl;
        if (!window.state.settings || typeof window.state.settings !== "object") {
          window.state.settings = {};
        }
        window.state.settings.receiptLogo = dataUrl;
        window.state.settings.logo = dataUrl;
        if (typeof window.saveLocalState === "function") {
          try { window.saveLocalState(); } catch (_) {}
        }
      }
    } catch (_) {}
    showLogo(dataUrl);
  }

  function showLogo(explicitSrc) {
    var src = typeof explicitSrc === "string" && explicitSrc ? explicitSrc : loadLogo();
    if (!src) return;

    var list = document.querySelectorAll(
      "#receiptLogo, #strukLogo, #logoStruk, #logoPreview, #receiptLogoPreview, #strukLogoPreview, .receipt-logo, .struk-logo, .logo-struk, [data-receipt-logo], [data-struk-logo]"
    );
    list.forEach(function (el) {
      if (el.tagName === "IMG") {
        el.src = src;
        el.style.display = "";
      } else {
        var existing = el.querySelector("img");
        if (existing) {
          existing.src = src;
          existing.style.display = "";
        } else {
          var img = document.createElement("img");
          img.src = src;
          img.alt = "Logo Struk";
          img.style.maxWidth = "180px";
          img.style.maxHeight = "84px";
          img.style.objectFit = "contain";
          el.appendChild(img);
        }
      }
    });
  }

  function compressLogo(file, callback) {
    if (!file || !window.FileReader) return;
    var reader = new FileReader();
    reader.onload = function (evt) {
      var img = new Image();
      img.onload = function () {
        var maxW = 320, maxH = 180;
        var w = img.width || maxW, h = img.height || maxH;
        var ratio = Math.min(maxW / w, maxH / h, 1);
        var canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(w * ratio));
        canvas.height = Math.max(1, Math.round(h * ratio));
        var ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        var mime = file.type === "image/png" ? "image/png" : "image/jpeg";
        callback(canvas.toDataURL(mime, 0.82));
      };
      img.src = evt.target.result;
    };
    reader.readAsDataURL(file);
  }

  // 1. Category click -> trigger menu list render cleanly
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t) return;
    var catEl = t.closest("[data-category], [data-cat], .cat, .cat-btn, .category-btn");
    if (catEl) {
      setTimeout(function () {
        if (typeof window.renderMenu === "function") {
          try { window.renderMenu(); } catch (_) {}
        } else if (typeof window.render === "function") {
          try { window.render(); } catch (_) {}
        }
      }, 25);
    }
    setTimeout(function () { showLogo(); }, 60);
  }, false);

  // 2. Logo file selection -> compress & save persistently
  document.addEventListener("change", function (e) {
    var inp = e.target;
    if (!inp || inp.tagName !== "INPUT" || inp.type !== "file") return;
    var meta = ((inp.id || "") + " " + (inp.name || "") + " " + (inp.getAttribute("data-role") || "")).toLowerCase();
    var boxText = inp.parentElement ? (inp.parentElement.textContent || "").toLowerCase() : "";
    if (meta.indexOf("logo") !== -1 || meta.indexOf("struk") !== -1 || boxText.indexOf("logo") !== -1) {
      var file = inp.files && inp.files[0];
      if (file) {
        compressLogo(file, function (dataUrl) {
          saveLogo(dataUrl);
        });
      }
    }
  }, false);

  window.addEventListener("load", function () {
    showLogo();
  });
})();
