/* ==========================================================================
   NGUYỄN PHÚC DUY — INTERACTIVE PORTFOLIO ENGINE
   Bilingual EN/VI · Dark/Light · Category Filters · Zoom Modals · Chart.js
   ========================================================================== */

(() => {
  "use strict";

  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const state = {
    lang: localStorage.getItem("pd_lang") || "en",
    theme: localStorage.getItem("pd_theme") || "light",
    filter: "all",
    expExpanded: false,
    activeProjectId: null,
    chartInstance: null
  };

  // SVG icons for the 6 Skills cards
  const SKILL_ICONS = {
    sales: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    ops: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>',
    process: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="3" width="6" height="6" rx="1"/><rect x="9" y="15" width="6" height="6" rx="1"/><path d="M9 6h6"/><path d="M6 9v3a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V9"/></svg>',
    finance: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/></svg>',
    data: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/></svg>',
    strategy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>'
  };

  // DOM Cache
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  const els = {
    header: $("#siteHeader"),
    themeToggle: $("#themeToggle"),
    navToggle: $("#navToggle"),
    mobileDrawer: $("#mobileDrawer"),
    heroTitle: $("#heroTitle"),
    heroTags: $("#heroTags"),
    heroStats: $("#heroStats"),
    trustPills: $("#trustPills"),
    aboutTitle: $("#aboutTitle"),
    aboutParagraphs: $("#aboutParagraphs"),
    aboutMeta: $("#aboutMeta"),
    expList: $("#experienceList"),
    toggleExp: $("#toggleExperience"),
    filterBar: $("#filterBar"),
    projectsGrid: $("#projectsGrid"),
    skillsGrid: $("#skillsGrid"),
    certsChips: $("#certsChips"),
    contactTitle: $("#contactTitle"),
    contactForm: $("#contactForm"),
    formNote: $("#formNote"),
    // Modal
    modal: $("#caseModal"),
    modalDialog: $("#modalDialog"),
    modalHeader: $("#modalHeader"),
    modalNum: $("#modalNum"),
    modalCat: $("#modalCat"),
    modalYear: $("#modalYear"),
    modalTitle: $("#modalTitle"),
    modalRole: $("#modalRole"),
    modalScroll: $("#modalScroll"),
    modalKpis: $("#modalKpis"),
    modalChartTitle: $("#modalChartTitle"),
    modalChartBadge: $("#modalChartBadge"),
    modalChartCanvas: $("#modalChartCanvas"),
    modalChartNote: $("#modalChartNote"),
    modalNarrative: $("#modalNarrative"),
    modalTools: $("#modalTools"),
    modalGalleryWrap: $("#modalGalleryWrap"),
    modalGallery: $("#modalGallery"),
    modalPrev: $("#modalPrev"),
    modalNext: $("#modalNext"),
    modalCounter: $("#modalCounter"),
    modalClose: $("#modalClose"),
    // Lightbox
    lightbox: $("#lightbox"),
    lightboxImg: $("#lightboxImg"),
    lightboxCap: $("#lightboxCap"),
    lightboxClose: $("#lightboxClose")
  };

  // =========================================================================
  // THEME & LANGUAGE MANAGEMENT
  // =========================================================================

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("pd_theme", theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", theme === "dark" ? "#0b1411" : "#1f5445");
    // Re-render live Chart.js colors if modal is currently open
    if (state.activeProjectId) {
      const proj = DATA.projects.find((p) => p.id === state.activeProjectId);
      if (proj) renderModalChart(proj);
    }
  }

  function applyLanguage(lang) {
    state.lang = lang;
    document.documentElement.lang = lang;
    localStorage.setItem("pd_lang", lang);

    $$(".lang-btn").forEach((btn) => {
      const active = btn.dataset.lang === lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    const t = DATA.ui[lang];
    $$("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      if (t[key] !== undefined) node.textContent = t[key];
    });

    els.heroTitle.innerHTML = t.heroTitleHtml;
    els.aboutTitle.innerHTML = t.aboutTitleHtml;
    els.contactTitle.innerHTML = t.contactTitleHtml;

    renderHeroMeta();
    renderAbout();
    renderExperience();
    renderFilters();
    renderProjects();
    renderSkills();

    // Update form placeholders
    if (lang === "vi") {
      $("#fName").placeholder = "Nguyễn Văn A";
      $("#fEmail").placeholder = "hr@company.com";
      $("#fSubject").placeholder = "Management Trainee — Vận hành";
      $("#fMessage").placeholder = "Trao đổi về cơ hội Management Trainee hoặc Vận hành...";
    } else {
      $("#fName").placeholder = "Jane Doe";
      $("#fEmail").placeholder = "jane@company.com";
      $("#fSubject").placeholder = "Management Trainee — Operations";
      $("#fMessage").placeholder = "Let's connect regarding upcoming MT or Operations opportunities...";
    }

    // Refresh open modal content live if open
    if (state.activeProjectId) {
      populateModal(state.activeProjectId);
    }
  }

  // =========================================================================
  // RENDERERS
  // =========================================================================

  function renderHeroMeta() {
    const lang = state.lang;
    els.heroTags.innerHTML = DATA.heroTags[lang]
      .map((tag) => `<span class="hero-tag">${tag}</span>`)
      .join("");

    els.heroStats.innerHTML = DATA.heroStats
      .map(
        (s) => `
        <div class="stat-item">
          <div class="stat-val">${s.val}</div>
          <div class="stat-lbl">${s[lang]}</div>
        </div>`
      )
      .join("");

    els.trustPills.innerHTML = DATA.trustOrgs
      .map((org) => `<span class="trust-pill">${org}</span>`)
      .join("");
  }

  function renderAbout() {
    const lang = state.lang;
    els.aboutParagraphs.innerHTML = DATA.aboutParagraphs[lang]
      .map((p) => `<p>${p}</p>`)
      .join("");

    els.aboutMeta.innerHTML = DATA.aboutMeta[lang]
      .map(
        (m) => `
        <div>
          <span class="meta-block-lbl">${m.lbl}</span>
          <span class="meta-block-val">${m.val}</span>
          <span class="meta-block-sub">${m.sub}</span>
        </div>`
      )
      .join("");
  }

  function renderExperience() {
    const lang = state.lang;
    els.expList.innerHTML = DATA.experience
      .map((item) => {
        const isCollapsed = item.collapsed && !state.expExpanded;
        const hiddenAttr = isCollapsed ? "hidden" : "";
        const collapsedCls = item.collapsed ? (state.expExpanded ? "is-collapsed is-visible" : "is-collapsed") : "";
        const hasProof = Boolean(item.proof);
        const proofHtml = hasProof
          ? `
            <div class="exp-proof-card" data-lightbox-src="${item.proof.src}" data-lightbox-cap="${item.proof.cap[lang]}" role="button" tabindex="0" aria-label="${item.proof.cap[lang]}">
              <img src="${item.proof.src}" alt="${item.proof.cap[lang]}" loading="lazy" />
              <div class="exp-proof-cap">
                <span>${item.proof.cap[lang]}</span>
                <span>⤢</span>
              </div>
            </div>`
          : "";

        return `
          <article class="exp-card glass ${collapsedCls}" ${hiddenAttr}>
            <div class="exp-top">
              <div>
                <h3 class="exp-company">${item.company}</h3>
                <div class="exp-role">${item.role[lang]}</div>
              </div>
              <span class="exp-period">${item.period}</span>
            </div>
            <div class="exp-metrics">
              ${item.metrics[lang].map((m) => `<span class="kpi-pill">${m}</span>`).join("")}
            </div>
            <div class="exp-layout ${hasProof ? "has-proof" : ""}">
              <div class="exp-narrative">
                ${item.paragraphs[lang].map((p) => `<p>${p}</p>`).join("")}
              </div>
              ${proofHtml}
            </div>
          </article>`;
      })
      .join("");

    const t = DATA.ui[lang];
    els.toggleExp.setAttribute("aria-expanded", String(state.expExpanded));
    els.toggleExp.querySelector("span").textContent = state.expExpanded ? t.expShowLess : t.expShowMore;
  }

  function renderFilters() {
    const lang = state.lang;
    els.filterBar.innerHTML = DATA.filters
      .map(
        (f) => `
        <button type="button" class="filter-pill ${state.filter === f.id ? "is-active" : ""}" data-filter="${f.id}" role="tab" aria-selected="${state.filter === f.id}">
          ${f[lang]}
        </button>`
      )
      .join("");
  }

  function getFilteredProjects() {
    if (state.filter === "all") return DATA.projects;
    return DATA.projects.filter((p) => p.category === state.filter);
  }

  function renderProjects() {
    const lang = state.lang;
    const t = DATA.ui[lang];
    const list = getFilteredProjects();

    els.projectsGrid.innerHTML = list
      .map(
        (p) => `
        <article class="project-card glass reveal is-in" data-project-id="${p.id}" tabindex="0" role="button" aria-label="${p.title[lang]}">
          <div class="project-banner" style="--p:${p.gradient}">
            <div class="project-banner-top">
              <span class="project-cat-tag">${p.catLabel[lang]}</span>
              <span class="project-num">${p.num}</span>
            </div>
            <div>
              <h3 class="project-title">${p.title[lang]}</h3>
              <p class="project-role-sub">${p.role[lang]}</p>
            </div>
          </div>
          <div class="project-body">
            <p class="project-summary">${p.summary[lang]}</p>
            <div class="project-kpis">
              ${p.cardKpis[lang].map((k) => `<span class="kpi-pill">${k}</span>`).join("")}
            </div>
            <div class="project-tools">
              ${p.tools.slice(0, 4).map((tool) => `<span class="tool-chip">${tool}</span>`).join("")}
            </div>
            <div class="project-footer">
              <span class="inspect-cta">${t.inspectLabel} <span>→</span></span>
              <span class="chart-mini-badge">◈ ${p.chart.badge}</span>
            </div>
          </div>
        </article>`
      )
      .join("");
  }

  function renderSkills() {
    const lang = state.lang;
    els.skillsGrid.innerHTML = DATA.skills
      .map(
        (s) => `
        <article class="skill-card glass reveal is-in">
          <div class="skill-icon">${SKILL_ICONS[s.icon] || SKILL_ICONS.data}</div>
          <h3>${s.title[lang]}</h3>
          <ul class="skill-list">
            ${s.items[lang].map((i) => `<li>${i}</li>`).join("")}
          </ul>
        </article>`
      )
      .join("");

    els.certsChips.innerHTML = DATA.certs[lang]
      .map((c) => `<span class="cert-pill">${c}</span>`)
      .join("");
  }

  // =========================================================================
  // SPRING ZOOM-IN / ZOOM-OUT CASE STUDY MODAL + CHART.JS DASHBOARDS
  // =========================================================================

  function openModal(projectId) {
    state.activeProjectId = projectId;
    populateModal(projectId);

    els.modal.hidden = false;
    els.modal.classList.remove("is-closing");
    document.body.classList.add("modal-open");

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        els.modal.classList.add("is-open");
        els.modalDialog.focus();
      });
    });
  }

  function closeModal() {
    if (els.modal.hidden) return;
    els.modal.classList.remove("is-open");
    els.modal.classList.add("is-closing");

    setTimeout(() => {
      els.modal.hidden = true;
      els.modal.classList.remove("is-closing");
      document.body.classList.remove("modal-open");
      state.activeProjectId = null;
      destroyChart();
    }, 240);
  }

  function populateModal(projectId) {
    const lang = state.lang;
    const list = getFilteredProjects();
    let idx = list.findIndex((p) => p.id === projectId);
    const activeList = idx >= 0 ? list : DATA.projects;
    if (idx < 0) idx = activeList.findIndex((p) => p.id === projectId);
    const p = activeList[idx];
    if (!p) return;

    els.modalHeader.style.setProperty("--modal-gradient", p.gradient);
    els.modalNum.textContent = p.num;
    els.modalCat.textContent = p.catLabel[lang];
    els.modalYear.textContent = p.year;
    els.modalTitle.textContent = p.title[lang];
    els.modalRole.textContent = p.role[lang];

    els.modalKpis.innerHTML = p.modalKpis[lang]
      .map(
        (k) => `
        <div class="modal-kpi-card">
          <div class="modal-kpi-val">${k.val}</div>
          <div class="modal-kpi-lbl">${k.lbl}</div>
        </div>`
      )
      .join("");

    els.modalNarrative.innerHTML = p.narrative[lang]
      .map((para) => `<p>${para}</p>`)
      .join("");

    els.modalTools.innerHTML = p.tools
      .map((tool) => `<span class="kpi-pill">${tool}</span>`)
      .join("");

    if (p.gallery && p.gallery.length > 0) {
      els.modalGalleryWrap.hidden = false;
      els.modalGallery.innerHTML = p.gallery
        .map(
          (g) => `
          <div class="gallery-item ${g.contain ? "is-contain" : ""}" data-lightbox-src="${g.src}" data-lightbox-cap="${g.cap[lang]}" role="button" tabindex="0">
            <img src="${g.src}" alt="${g.cap[lang]}" loading="lazy" />
            <div class="gallery-cap">${g.cap[lang]}</div>
          </div>`
        )
        .join("");
    } else {
      els.modalGalleryWrap.hidden = true;
      els.modalGallery.innerHTML = "";
    }

    els.modalCounter.textContent = `${idx + 1} / ${activeList.length}`;
    els.modalPrev.onclick = () => {
      const prevIdx = (idx - 1 + activeList.length) % activeList.length;
      state.activeProjectId = activeList[prevIdx].id;
      populateModal(activeList[prevIdx].id);
      els.modalScroll.scrollTop = 0;
    };
    els.modalNext.onclick = () => {
      const nextIdx = (idx + 1) % activeList.length;
      state.activeProjectId = activeList[nextIdx].id;
      populateModal(activeList[nextIdx].id);
      els.modalScroll.scrollTop = 0;
    };

    renderModalChart(p);
  }

  function destroyChart() {
    if (state.chartInstance) {
      state.chartInstance.destroy();
      state.chartInstance = null;
    }
  }

  function renderModalChart(project) {
    destroyChart();
    const lang = state.lang;
    const cfg = project.chart;
    els.modalChartTitle.textContent = cfg.title[lang];
    els.modalChartBadge.textContent = cfg.badge;
    els.modalChartNote.textContent = cfg.note[lang];

    if (typeof window.Chart === "undefined") return;

    const isDark = state.theme === "dark";
    const textCol = isDark ? "#e6e8e8" : "#22332c";
    const gridCol = isDark ? "rgba(255,255,255,0.08)" : "rgba(20,34,29,0.08)";
    const forest = isDark ? "#3fb38d" : "#1f5445";
    const forestDeep = isDark ? "#28755c" : "#14382e";
    const sage = isDark ? "#72cfb0" : "#5c9984";
    const gold = isDark ? "#d9bb87" : "#c4a574";
    const coral = isDark ? "#e06c60" : "#b94a3e";
    const mutedBar = isDark ? "rgba(224,108,96,0.45)" : "rgba(185,74,62,0.35)";

    const palette = [forestDeep, forest, "#3c826d", gold, "#d9c094", sage];

    const datasets = cfg.datasets.map((ds) => {
      let bg;
      let border;
      if (ds.colorRole === "palette") {
        bg = palette;
        border = isDark ? "#111213" : "#ffffff";
      } else if (ds.colorBySign) {
        bg = ds.data.map((v) => (v < 0 ? coral : forest));
        border = bg;
      } else if (ds.highlightTail) {
        const cut = ds.data.length - ds.highlightTail;
        bg = ds.data.map((_, i) => (i >= cut ? mutedBar : i === cut - 1 ? gold : forest));
        border = ds.data.map((_, i) => (i >= cut ? coral : i === cut - 1 ? gold : forest));
      } else if (ds.colorRole === "gold") {
        bg = gold;
        border = gold;
      } else if (ds.colorRole === "sage") {
        bg = sage;
        border = sage;
      } else {
        bg = cfg.type === "radar" ? (isDark ? "rgba(78,179,146,0.28)" : "rgba(31,84,69,0.24)") : forest;
        border = forest;
      }

      return {
        label: ds.label[lang],
        data: ds.data,
        backgroundColor: bg,
        borderColor: border,
        borderWidth: cfg.type === "doughnut" ? 2 : cfg.type === "radar" ? 2.2 : 1,
        borderRadius: cfg.type === "bar" ? 6 : 0,
        pointBackgroundColor: forest
      };
    });

    const isAxisChart = cfg.type === "bar";
    const options = {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: cfg.indexAxis || "x",
      animation: { duration: 680, easing: "easeOutQuart" },
      plugins: {
        legend: {
          display: cfg.datasets.length > 1 || cfg.type === "doughnut",
          position: cfg.type === "doughnut" ? "right" : "top",
          labels: { color: textCol, font: { family: "Be Vietnam Pro", size: 11, weight: "600" }, boxWidth: 12, padding: 12 }
        },
        tooltip: {
          backgroundColor: isDark ? "#142620" : "#14382e",
          titleColor: "#f4faf7",
          bodyColor: "#dcebe5",
          padding: 10,
          cornerRadius: 10
        }
      },
      scales: isAxisChart
        ? {
            x: {
              grid: { color: gridCol },
              ticks: { color: textCol, font: { family: "Be Vietnam Pro", size: 11 } }
            },
            y: {
              grid: { color: gridCol },
              ticks: { color: textCol, font: { family: "Be Vietnam Pro", size: 11 } }
            }
          }
        : cfg.type === "radar"
        ? {
            r: {
              min: 0,
              max: 10,
              ticks: { stepSize: 2, color: textCol, backdropColor: "transparent", font: { size: 10 } },
              grid: { color: gridCol },
              angleLines: { color: gridCol },
              pointLabels: { color: textCol, font: { family: "Be Vietnam Pro", size: 11, weight: "600" } }
            }
          }
        : {}
    };

    const ctx = els.modalChartCanvas.getContext("2d");
    state.chartInstance = new window.Chart(ctx, {
      type: cfg.type,
      data: { labels: cfg.labels[lang], datasets },
      options
    });
  }

  // =========================================================================
  // FULLSCREEN IMAGE LIGHTBOX (ZOOM IN / OUT)
  // =========================================================================

  function openLightbox(src, caption) {
    els.lightboxImg.src = src;
    els.lightboxImg.alt = caption || "";
    els.lightboxCap.textContent = caption || "";
    els.lightbox.hidden = false;
    els.lightbox.classList.remove("is-closing");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        els.lightbox.classList.add("is-open");
      });
    });
  }

  function closeLightbox() {
    if (els.lightbox.hidden) return;
    els.lightbox.classList.remove("is-open");
    els.lightbox.classList.add("is-closing");
    setTimeout(() => {
      els.lightbox.hidden = true;
      els.lightbox.classList.remove("is-closing");
    }, 210);
  }

  // =========================================================================
  // EVENT LISTENERS & OBSERVERS
  // =========================================================================

  function bindEvents() {
    // Scroll header shrink
    window.addEventListener(
      "scroll",
      () => {
        els.header.classList.toggle("is-scrolled", window.scrollY > 14);
      },
      { passive: true }
    );

    // Language switch
    $$(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
    });

    // Theme toggle
    els.themeToggle.addEventListener("click", () => {
      applyTheme(state.theme === "dark" ? "light" : "dark");
    });

    // Mobile drawer
    els.navToggle.addEventListener("click", () => {
      const open = els.mobileDrawer.hidden;
      els.mobileDrawer.hidden = !open;
      els.navToggle.setAttribute("aria-expanded", String(open));
    });
    $$(".mobile-link").forEach((link) => {
      link.addEventListener("click", () => {
        els.mobileDrawer.hidden = true;
        els.navToggle.setAttribute("aria-expanded", "false");
      });
    });

    // Progressive Experience expand/collapse
    els.toggleExp.addEventListener("click", () => {
      state.expExpanded = !state.expExpanded;
      renderExperience();
      if (!state.expExpanded) {
        document.getElementById("experience").scrollIntoView({ behavior: "smooth" });
      }
    });

    // Category filter click
    els.filterBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-pill");
      if (!btn) return;
      state.filter = btn.dataset.filter;
      renderFilters();
      renderProjects();
    });

    // Project card open modal (click or Enter/Space)
    els.projectsGrid.addEventListener("click", (e) => {
      const card = e.target.closest(".project-card");
      if (card) openModal(card.dataset.projectId);
    });
    els.projectsGrid.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const card = e.target.closest(".project-card");
        if (card) {
          e.preventDefault();
          openModal(card.dataset.projectId);
        }
      }
    });

    // Lightbox trigger delegation (Experience map & Modal galleries)
    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-lightbox-src]");
      if (trigger) {
        e.stopPropagation();
        openLightbox(trigger.dataset.lightboxSrc, trigger.dataset.lightboxCap);
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const trigger = e.target.closest("[data-lightbox-src]");
        if (trigger) {
          e.preventDefault();
          openLightbox(trigger.dataset.lightboxSrc, trigger.dataset.lightboxCap);
        }
      }
    });

    // Modal & Lightbox close controls
    els.modalClose.addEventListener("click", closeModal);
    els.modal.querySelector("[data-close-modal]").addEventListener("click", closeModal);
    els.lightboxClose.addEventListener("click", closeLightbox);
    els.lightbox.querySelector("[data-close-lightbox]").addEventListener("click", closeLightbox);

    // Keyboard shortcuts (Escape, Left/Right inside modal)
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!els.lightbox.hidden) return closeLightbox();
        if (!els.modal.hidden) return closeModal();
        if (!els.mobileDrawer.hidden) {
          els.mobileDrawer.hidden = true;
          els.navToggle.setAttribute("aria-expanded", "false");
        }
      }
      if (!els.modal.hidden && els.lightbox.hidden) {
        if (e.key === "ArrowRight") els.modalNext.click();
        if (e.key === "ArrowLeft") els.modalPrev.click();
      }
    });

    // Contact form validation + mailto
    els.contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const t = DATA.ui[state.lang];
      const name = $("#fName").value.trim();
      const email = $("#fEmail").value.trim();
      const subject = $("#fSubject").value.trim();
      const message = $("#fMessage").value.trim();

      if (!name || !email || !subject || !message) {
        els.formNote.textContent = t.formErrEmpty;
        els.formNote.classList.add("is-error");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        els.formNote.textContent = t.formErrEmail;
        els.formNote.classList.add("is-error");
        return;
      }

      els.formNote.classList.remove("is-error");
      els.formNote.textContent = t.formSuccess;

      const body = `From: ${name} (${email})\n\n${message}`;
      const mailto = `mailto:Duyphuc093@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;
      els.contactForm.reset();
    });

    // Scroll Reveal observer
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    $$(".reveal").forEach((el) => revealObs.observe(el));

    // Active nav link observer
    const navObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            $$(".nav-link").forEach((a) => a.classList.toggle("is-active", a.dataset.section === id));
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    ["home", "about", "experience", "projects", "skills", "contact"].forEach((id) => {
      const sec = document.getElementById(id);
      if (sec) navObs.observe(sec);
    });
  }

  // =========================================================================
  // BOOTSTRAP
  // =========================================================================

  applyTheme(state.theme);
  applyLanguage(state.lang);
  bindEvents();
})();
