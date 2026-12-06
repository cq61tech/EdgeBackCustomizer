(function () {
  const REPO = "cq61tech/EdgeBackCustomizer";
  const RELEASE_FALLBACK = "https://github.com/" + REPO + "/releases";

  // 1) Slow blur-to-sharp reveal observer
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  requestAnimationFrame(() => {
    document.querySelectorAll(".hero .reveal").forEach((el) => {
      el.classList.add("is-visible");
    });
  });

  // 2) iOS spring press feedback
  document.querySelectorAll(".springable").forEach((el) => {
    el.addEventListener("pointerdown", () => el.classList.add("is-pressed"));
    const release = () => el.classList.remove("is-pressed");
    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", release);
    el.addEventListener("pointerleave", release);
  });

  // 3) Interactive Edge Back Pill preview controls
  const stage = document.getElementById("ebcStage");
  const backPill = document.getElementById("demoBackPill");

  document.querySelectorAll("[data-ebc-shape]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const shape = btn.getAttribute("data-ebc-shape");
      if (backPill && shape) backPill.setAttribute("data-shape", shape);
      document.querySelectorAll("[data-ebc-shape]").forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  document.querySelectorAll("[data-ebc-style]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const style = btn.getAttribute("data-ebc-style");
      if (backPill && style) backPill.setAttribute("data-style", style);
      document.querySelectorAll("[data-ebc-style]").forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  document.querySelectorAll("[data-ebc-edge]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const edge = btn.getAttribute("data-ebc-edge");
      if (stage && edge) stage.setAttribute("data-edge", edge);
      document.querySelectorAll("[data-ebc-edge]").forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  // 4) Modals (Links, Changelog, Lightbox)
  const linksModal = document.getElementById("linksModal");
  const changelogModal = document.getElementById("changelogModal");
  const lightboxModal = document.getElementById("lightboxModal");
  const lightboxImg = document.getElementById("lightboxImg");

  function openModal(modal) {
    if (!modal) return;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.getElementById("openLinksBtn")?.addEventListener("click", () => openModal(linksModal));
  document.getElementById("openChangelogBtn")?.addEventListener("click", () => openModal(changelogModal));

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.closest(".modal-backdrop")));
  });

  [linksModal, changelogModal, lightboxModal].forEach((m) => {
    m?.addEventListener("click", (e) => {
      if (e.target === m) closeModal(m);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      [linksModal, changelogModal, lightboxModal].forEach(closeModal);
    }
  });

  document.querySelectorAll("[data-zoom-src]").forEach((wrap) => {
    wrap.addEventListener("click", () => {
      const src = wrap.getAttribute("data-zoom-src");
      const alt = wrap.getAttribute("data-zoom-alt") || "";
      if (src && lightboxImg) {
        lightboxImg.src = src;
        lightboxImg.alt = alt;
        openModal(lightboxModal);
      }
    });
  });

  // 5) Fetch latest GitHub release
  function formatMB(bytes) {
    if (!bytes || bytes <= 0) return "";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderMarkdown(md) {
    if (!md || !md.trim()) return "<p>No changelog provided for this release.</p>";
    const lines = md.replace(/\r\n/g, "\n").split("\n");
    let html = "";
    let inList = false;

    for (const raw of lines) {
      const line = raw.trim();
      if (!line) {
        if (inList) {
          html += "</ul>";
          inList = false;
        }
        continue;
      }
      if (/^#{1,3}\s+/.test(line)) {
        if (inList) {
          html += "</ul>";
          inList = false;
        }
        const text = escapeHtml(line.replace(/^#{1,3}\s+/, ""));
        html += "<h4>" + text + "</h4>";
      } else if (/^[-*]\s+/.test(line)) {
        if (!inList) {
          html += "<ul>";
          inList = true;
        }
        const text = escapeHtml(line.replace(/^[-*]\s+/, ""))
          .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
          .replace(/`([^`]+)`/g, "<code>$1</code>");
        html += "<li>" + text + "</li>";
      } else {
        if (inList) {
          html += "</ul>";
          inList = false;
        }
        const text = escapeHtml(line)
          .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
          .replace(/`([^`]+)`/g, "<code>$1</code>");
        html += "<p>" + text + "</p>";
      }
    }
    if (inList) html += "</ul>";
    return html;
  }

  async function loadLatestRelease() {
    const verEl = document.getElementById("releaseVersion");
    const dateEl = document.getElementById("releaseDate");
    const dlBtn = document.getElementById("dlRelease");
    const dlMeta = document.getElementById("dlReleaseMeta");
    const changelogBody = document.getElementById("changelogBody");

    try {
      let resp = await fetch("https://api.github.com/repos/" + REPO + "/releases/latest", {
        headers: { Accept: "application/vnd.github+json" }
      });
      let data = null;

      if (resp.ok) {
        data = await resp.json();
      } else {
        const listResp = await fetch("https://api.github.com/repos/" + REPO + "/releases?per_page=1", {
          headers: { Accept: "application/vnd.github+json" }
        });
        if (listResp.ok) {
          const arr = await listResp.json();
          if (Array.isArray(arr) && arr.length > 0) data = arr[0];
        }
      }

      if (!data) throw new Error("No release found");

      const tag = data.tag_name || data.name || "Latest";
      if (verEl) verEl.textContent = tag;
      if (dateEl && data.published_at) {
        const d = new Date(data.published_at);
        dateEl.textContent = "Published " + d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
      }

      const apks = (data.assets || []).filter((a) => a.name && a.name.toLowerCase().endsWith(".apk"));
      const releaseApk = apks.find((a) => !a.name.toLowerCase().includes("debug")) || apks[0];

      if (releaseApk && dlBtn) {
        dlBtn.href = releaseApk.browser_download_url;
        if (dlMeta) {
          const size = formatMB(releaseApk.size);
          dlMeta.textContent = tag + (size ? " \u00b7 " + size : "") + " \u00b7 Universal APK";
        }
      } else if (dlBtn) {
        dlBtn.href = data.html_url || RELEASE_FALLBACK;
      }

      if (changelogBody) {
        changelogBody.innerHTML =
          "<h4>" + escapeHtml(data.name || tag) + "</h4>" + renderMarkdown(data.body || "");
      }
    } catch (_) {
      if (verEl) verEl.textContent = "v0.8.0";
      if (dateEl) dateEl.textContent = "View releases on GitHub";
      if (changelogBody) {
        changelogBody.innerHTML =
          '<p>Could not load release notes automatically. <a href="' +
          RELEASE_FALLBACK +
          '" target="_blank" rel="noopener">Open GitHub Releases</a>.</p>';
      }
    }
  }

  loadLatestRelease();
})();
