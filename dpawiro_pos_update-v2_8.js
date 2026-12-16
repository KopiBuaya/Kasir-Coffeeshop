/*
 * D'PAWIRO POS Update Module v2.8
 * Fixes:
 * 1. Bottom navigation active tab/indicator synchronization on click/programmatic switch.
 * 2. Receipt logo persistence across app exit/reload & Firestore/localStorage sync (compressed data URL + safe merge).
 */

(function (global) {
  "use strict";

  const DPawiroUpdate = {
    version: "2.8",
    storageKeys: {
      receiptLogo: "dpawiro_receipt_logo_v28",
      settings: "dpawiro_pos_settings_v28",
      activeTab: "dpawiro_active_bottom_tab_v28"
    },

    /**
     * Synchronizes active state & highlight on bottom navigation items
     * and optionally switches target view/page.
     * Supports selectors like [data-tab], [data-page], [data-target], or href="#...".
     */
    setActiveBottomNav(targetKey, options = {}) {
      const {
        navSelector = ".bottom-nav, [data-bottom-nav], nav.fixed-bottom, #bottomNav",
        itemSelector = "button, a, .nav-item, .bottom-nav-item, [role='tab']",
        activeClass = "active",
        persist = true
      } = options;

      if (!targetKey) return;
      const normalizedKey = String(targetKey).trim();

      if (persist) {
        try {
          localStorage.setItem(this.storageKeys.activeTab, normalizedKey);
        } catch (err) {
          console.warn("Gagal menyimpan tab aktif:", err);
        }
      }

      const containers = document.querySelectorAll(navSelector);
      const items = containers.length
        ? Array.from(containers).flatMap((c) => Array.from(c.querySelectorAll(itemSelector)))
        : Array.from(document.querySelectorAll(itemSelector));

      items.forEach((el) => {
        const key =
          el.getAttribute("data-tab") ||
          el.getAttribute("data-page") ||
          el.getAttribute("data-target") ||
          (el.getAttribute("href") || "").replace(/^#/, "") ||
          (el.textContent || "").trim();

        const isMatch = key === normalizedKey;
        el.classList.toggle(activeClass, isMatch);
        el.setAttribute("aria-selected", isMatch ? "true" : "false");
        el.setAttribute("aria-current", isMatch ? "page" : "false");

        // Monochrome high-contrast fallback styling if CSS class isn't already styled
        if (el.dataset.autoMonochrome === "true") {
          el.style.backgroundColor = isMatch ? "#111111" : "#FFFFFF";
          el.style.color = isMatch ? "#FFFFFF" : "#111111";
          el.style.borderColor = "#111111";
        }
      });

      // Switch view section if matching view exists
      const views = document.querySelectorAll("[data-view], [data-page-content], .tab-panel");
      if (views.length) {
        views.forEach((view) => {
          const viewKey =
            view.getAttribute("data-view") ||
            view.getAttribute("data-page-content") ||
            view.id ||
            "";
          const matched = viewKey === normalizedKey;
          view.classList.toggle("active", matched);
          view.classList.toggle("hidden", !matched);
          if (matched) {
            view.style.display = "";
          }
        });
      }

      document.dispatchEvent(
        new CustomEvent("dpawiro:bottomNavChanged", { detail: { tab: normalizedKey } })
      );
    },

    /**
     * Binds delegated click handler to bottom navigation so tapping any item
     * reliably moves the active indicator and prevents stale highlights.
     */
    bindBottomNav(options = {}) {
      const {
        navSelector = ".bottom-nav, [data-bottom-nav], nav.fixed-bottom, #bottomNav",
        itemSelector = "button, a, .nav-item, .bottom-nav-item, [role='tab']",
        activeClass = "active"
      } = options;

      const handler = (event) => {
        const item = event.target.closest(itemSelector);
        if (!item) return;
        const navContainer = item.closest(navSelector);
        if (document.querySelector(navSelector) && !navContainer) return;

        if (item.tagName === "A" && (item.getAttribute("href") || "").startsWith("#")) {
          event.preventDefault();
        }

        const key =
          item.getAttribute("data-tab") ||
          item.getAttribute("data-page") ||
          item.getAttribute("data-target") ||
          (item.getAttribute("href") || "").replace(/^#/, "") ||
          (item.textContent || "").trim();

        if (key) {
          this.setActiveBottomNav(key, { navSelector, itemSelector, activeClass, persist: true });
        }
      };

      document.addEventListener("click", handler, true);

      // Restore last active tab on load if available
      try {
        const savedTab = localStorage.getItem(this.storageKeys.activeTab);
        if (savedTab) {
          this.setActiveBottomNav(savedTab, { navSelector, itemSelector, activeClass, persist: false });
        }
      } catch (err) {
        console.warn("Gagal memuat tab aktif tersimpan:", err);
      }
    },

    /**
     * Compresses an uploaded image File/Blob into a compact persistent Data URL (JPEG/PNG)
     * so it survives page reloads, app restarts, and storage quotas cleanly.
     */
    compressLogoToDataUrl(file, maxWidth = 320, maxHeight = 180, quality = 0.82) {
      return new Promise((resolve, reject) => {
        if (!file) {
          reject(new Error("File logo tidak ditemukan."));
          return;
        }

        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Gagal membaca file logo."));
        reader.onload = (e) => {
          const img = new Image();
          img.onerror = () => reject(new Error("Format gambar logo tidak valid."));
          img.onload = () => {
            let { width, height } = img;
            const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
            width = Math.max(1, Math.round(width * ratio));
            height = Math.max(1, Math.round(height * ratio));

            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext("2d");
            // Fill white background for clean thermal receipt printing
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(0, 0, width, height);
            ctx.drawImage(img, 0, 0, width, height);

            const mimeType = file.type === "image/png" ? "image/png" : "image/jpeg";
            const dataUrl = canvas.toDataURL(mimeType, quality);
            resolve(dataUrl);
          };
          img.src = e.target.result;
        };
        reader.readAsDataURL(file);
      });
    },

    /**
     * Saves receipt logo persistently to dedicated key + settings object.
     * Avoids temporary blob: URLs that break after closing/reopening the app.
     */
    saveReceiptLogo(dataUrl, outletId = "default") {
      if (!dataUrl || typeof dataUrl !== "string" || dataUrl.startsWith("blob:")) {
        return false;
      }

      const logoKey = `${this.storageKeys.receiptLogo}_${outletId}`;
      try {
        localStorage.setItem(logoKey, dataUrl);
        localStorage.setItem(this.storageKeys.receiptLogo, dataUrl);

        const rawSettings = localStorage.getItem(this.storageKeys.settings);
        const settings = rawSettings ? JSON.parse(rawSettings) : {};
        settings.receiptLogo = dataUrl;
        settings.logo = dataUrl;
        settings.updatedAt = new Date().toISOString();
        localStorage.setItem(this.storageKeys.settings, JSON.stringify(settings));

        this.renderReceiptLogo(dataUrl);
        return true;
      } catch (err) {
        console.error("Gagal menyimpan logo struk ke localStorage:", err);
        return false;
      }
    },

    /**
     * Loads saved receipt logo from settings / outlet key / fallback key.
     */
    loadReceiptLogo(outletId = "default") {
      try {
        const rawSettings = localStorage.getItem(this.storageKeys.settings);
        if (rawSettings) {
          const parsed = JSON.parse(rawSettings);
          const fromSettings = parsed.receiptLogo || parsed.logo;
          if (fromSettings && !fromSettings.startsWith("blob:")) {
            return fromSettings;
          }
        }

        const outletLogo = localStorage.getItem(`${this.storageKeys.receiptLogo}_${outletId}`);
        if (outletLogo && !outletLogo.startsWith("blob:")) {
          return outletLogo;
        }

        const fallbackLogo = localStorage.getItem(this.storageKeys.receiptLogo);
        if (fallbackLogo && !fallbackLogo.startsWith("blob:")) {
          return fallbackLogo;
        }
      } catch (err) {
        console.warn("Gagal memuat logo struk:", err);
      }
      return "";
    },

    /**
     * Safely merges incoming settings (e.g., from Firestore/server sync)
     * so an empty logo field on remote/default objects never wipes out a saved logo.
     */
    mergeSettingsSafely(incomingSettings = {}, outletId = "default") {
      const existingLogo = this.loadReceiptLogo(outletId);
      const incomingLogo =
        incomingSettings && typeof incomingSettings === "object"
          ? incomingSettings.receiptLogo || incomingSettings.logo || ""
          : "";

      const resolvedLogo =
        incomingLogo && !incomingLogo.startsWith("blob:") ? incomingLogo : existingLogo;

      const merged = {
        ...(incomingSettings || {}),
        receiptLogo: resolvedLogo,
        logo: resolvedLogo
      };

      if (resolvedLogo) {
        this.saveReceiptLogo(resolvedLogo, outletId);
      }

      return merged;
    },

    /**
     * Renders the logo into preview containers and receipt templates.
     */
    renderReceiptLogo(dataUrl = null) {
      const logoSrc = dataUrl || this.loadReceiptLogo();
      const targets = document.querySelectorAll(
        "#receiptLogoPreview, #strukLogoPreview, .receipt-logo-preview, .struk-logo-img, [data-receipt-logo]"
      );

      targets.forEach((el) => {
        if (el.tagName === "IMG") {
          if (logoSrc) {
            el.src = logoSrc;
            el.style.display = "";
            el.classList.remove("hidden");
          } else {
            el.removeAttribute("src");
            el.style.display = "none";
          }
        } else if (logoSrc) {
          el.innerHTML = `<img src="${logoSrc}" alt="Logo Struk D'PAWIRO" style="max-width:160px;max-height:80px;object-fit:contain;" />`;
        } else {
          el.innerHTML = "";
        }
      });
    },

    /**
     * Binds file input change event for uploading & saving receipt logo.
     */
    bindLogoUpload(inputSelector = "#receiptLogoInput, #strukLogoInput, input[type='file'][data-receipt-logo-input]", outletId = "default") {
      const inputs = document.querySelectorAll(inputSelector);
      inputs.forEach((input) => {
        input.addEventListener("change", async (event) => {
          const file = event.target.files && event.target.files[0];
          if (!file) return;
          try {
            const compressed = await this.compressLogoToDataUrl(file);
            this.saveReceiptLogo(compressed, outletId);
          } catch (err) {
            console.error("Error upload logo struk:", err);
          }
        });
      });
    },

    init(options = {}) {
      const outletId = options.outletId || "default";
      this.bindBottomNav(options.bottomNav || {});
      this.bindLogoUpload(options.logoInputSelector, outletId);
      this.renderReceiptLogo(this.loadReceiptLogo(outletId));

      // Re-apply saved logo after page becomes visible or finishes loading
      document.addEventListener("DOMContentLoaded", () => {
        this.renderReceiptLogo(this.loadReceiptLogo(outletId));
      });
      window.addEventListener("load", () => {
        this.renderReceiptLogo(this.loadReceiptLogo(outletId));
      });
    }
  };

  if (typeof global !== "undefined") {
    global.DPawiroUpdate = DPawiroUpdate;
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => DPawiroUpdate.init());
    } else {
      DPawiroUpdate.init();
    }
  }
})(typeof window !== "undefined" ? window : this);
