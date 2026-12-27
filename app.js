/* ==========================================================================
   NGUYỄN PHÚC DUY — SWISS EXECUTIVE PORTFOLIO ENGINE
   Bilingual EN/VI · Dark/Light · Sliding Filters · GSAP Motion · Chart.js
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

  // Uniform SVG Icon Set (1.75 stroke, square caps — zero unicode glyphs)
  const ICONS = {
    sales: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square" stroke-linejoin="miter"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    ops: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square" stroke-linejoin="miter"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>',
    process: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square" stroke-linejoin="miter"><rect x="3" y="3" width="6" height="6"/><rect x="15" y="3" width="6" height="6"/><rect x="9" y="15" width="6" height="6"/><path d="M9 6h6"/><path d="M6 9v3h12V9"/><path d="M12 12v3"/></svg>',
    finance: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square" stroke-linejoin="miter"><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/><line x1="2" y1="20" x2="22" y2="20"/></svg>',
    data: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square" stroke-linejoin="miter"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/></svg>',
    strategy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square" stroke-linejoin="miter"><circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    arrowRight: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square" aria-hidden="true"><line x1="2" y1="8" x2="13" y2="8"/><polyline points="9 4 13 8 9 12"/></svg>',
    expand: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square" aria-hidden="true"><polyline points="10 2 14 2 14 6"/><polyline points="6 14 2 14 2 10"/><line x1="14" y1="2" x2="9" y2="7"/><line x1="2" y1="14" x2="7" y2="9"/></svg>',
    chart: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square" aria-hidden="true"><line x1="3" y1="13" x2="3" y2="9"/><line x1="8" y1="13" x2="8" y2="4"/><line x1="13" y1="13" x2="13" y2="7"/></svg>',
    check: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true"><polyline points="3 8.5 6.5 12 13 4.5"/></svg>'
  };

  // DOM Cache
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  const els = {
    header: $("#siteHeader"),
    scrollProgress: $("#scrollProgress"),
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
    filterIndicator: $("#filterIndicator"),
    projectsGrid: $("#projectsGrid"),
    skillsGrid: $("#skillsGrid"),
    certsChips: $("#certsChips"),
    contactTitle: $("#contactTitle"),
    contactForm: $("#contactForm"),
    formNote: $("#formNote"),
    // Modal
    modal: $("#caseModal"),
    modalDialog: $("#modalDialog"),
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

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // =========================================================================
  // THEME & LANGUAGE MANAGEMENT
  // =========================================================================

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("pd_theme", theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", theme === "dark" ? "#0B0D10" : "#F4F6F8");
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
      if (t[key] !== undefined) {
        node.textContent = key === "backToTop" ? t[key].replace(/\s*↑\s*$/, "") : t[key];
      }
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

    requestAnimationFrame(() => updateFilterIndicator(true));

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

    if (state.activeProjectId) {
      populateModal(state.activeProjectId);
    }
  }

  // =========================================================================
  // RENDERERS (Swiss Architectural Structure)
  // =========================================================================

  function renderHeroMeta() {
    const lang = state.lang;
    els.heroTags.innerHTML = DATA.heroTags[lang]
      .map((tag) => `<span class="cap-item">${tag}</span>`)
      .join("");

    els.heroStats.innerHTML = DATA.heroStats
      .map(
        (s) => `
        <div class="ledger-cell">
          <div class="stat-val" data-raw-val="${s.val}">${s.val}</div>
          <div class="stat-lbl">${s[lang]}</div>
        </div>`
      )
      .join("");

    els.trustPills.innerHTML = DATA.trustOrgs
      .map((org) => `<span class="trust-item">${org}</span>`)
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
        const hiddenAttr = item.collapsed && !state.expExpanded ? "hidden" : "";
        const proofHtml = item.proof
          ? `
            <div class="exp-proof" data-lightbox-src="${item.proof.src}" data-lightbox-cap="${item.proof.cap[lang]}" role="button" tabindex="0" aria-label="${item.proof.cap[lang]}">
              <img src="${item.proof.src}" alt="${item.proof.cap[lang]}" loading="lazy" />
              <div class="exp-proof-cap">
                <span>${item.proof.cap[lang]}</span>
                ${ICONS.expand}
              </div>
            </div>`
          : "";

        return `
          <article class="exp-entry" ${hiddenAttr}>
            <div class="exp-aside">
              <span class="exp-period">${item.period}</span>
              <h3 class="exp-company">${item.company}</h3>
              <div class="exp-role">${item.role[lang]}</div>
              <div class="exp-kpis">
                ${item.metrics[lang].map((m) => `<div class="exp-kpi-item">${m}</div>`).join("")}
              </div>
            </div>
            <div class="exp-main">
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
        <button type="button" class="filter-tab ${state.filter === f.id ? "is-active" : ""}" data-filter="${f.id}" role="tab" aria-selected="${state.filter === f.id}">
          ${f[lang]}
        </button>`
      )
      .join("");
  }

  function updateFilterIndicator(instant = false) {
    const active = els.filterBar.querySelector(".filter-tab.is-active");
    if (!active || !els.filterIndicator) return;
    if (instant) {
      els.filterIndicator.style.transition = "none";
    }
    const barRect = els.filterBar.getBoundingClientRect();
    const tabRect = active.getBoundingClientRect();
    const x = tabRect.left - barRect.left;
    els.filterIndicator.style.width = `${tabRect.width}px`;
    els.filterIndicator.style.transform = `translateX(${x}px)`;
    if (instant) {
      void els.filterIndicator.offsetWidth;
      els.filterIndicator.style.transition = "";
    }
  }

  function getFilteredProjects() {
    if (state.filter === "all") return DATA.projects;
    return DATA.projects.filter((p) => p.category === state.filter);
  }

  function renderProjects() {
    const lang = state.lang;
    const t = DATA.ui[lang];
    const list = getFilteredProjects();
    const hasFeatured = state.filter === "all" && list.length > 0;
    const hasClosingWide = list.length > 1 && (hasFeatured ? (list.length - 1) % 2 === 1 : list.length % 2 === 1);

    els.projectsGrid.innerHTML = list
      .map((p, index) => {
        const isFeatured = (hasFeatured && index === 0) || (hasClosingWide && index === list.length - 1);
        if (isFeatured) {
          return `
            <article class="project-card is-featured" data-project-id="${p.id}" tabindex="0" role="button" aria-label="${p.title[lang]}">
              <div class="project-lead-col">
                <div class="project-top-meta">
                  <span class="project-meta-left">
                    <span class="project-num">${p.num}</span>
                    <span>/</span>
                    <span class="project-cat-label">${p.catLabel[lang]}</span>
                  </span>
                  <span class="project-year">${p.year}</span>
                </div>
                <h3 class="project-title">${p.title[lang]}</h3>
                <p class="project-role-sub">${p.role[lang]}</p>
                <p class="project-summary">${p.summary[lang]}</p>
                <div class="project-tools">
                  ${p.tools.slice(0, 5).map((tool) => `<span class="tool-item">${tool}</span>`).join("")}
                </div>
              </div>
              <div class="project-data-col">
                <div class="project-kpi-list">
                  ${p.cardKpis[lang].map((k) => `<div class="project-kpi-row">${k}</div>`).join("")}
                </div>
                <div class="project-footer">
                  <span class="inspect-cta">${t.inspectLabel} ${ICONS.arrowRight}</span>
                  <span class="chart-badge">${ICONS.chart} ${p.chart.badge}</span>
                </div>
              </div>
            </article>`;
        }

        return `
          <article class="project-card" data-project-id="${p.id}" tabindex="0" role="button" aria-label="${p.title[lang]}">
            <div class="project-lead-col">
              <div class="project-top-meta">
                <span class="project-meta-left">
                  <span class="project-num">${p.num}</span>
                  <span>/</span>
                  <span class="project-cat-label">${p.catLabel[lang]}</span>
                </span>
                <span class="project-year">${p.year}</span>
              </div>
              <h3 class="project-title">${p.title[lang]}</h3>
              <p class="project-role-sub">${p.role[lang]}</p>
              <p class="project-summary">${p.summary[lang]}</p>
            </div>
            <div class="project-data-col">
              <div class="project-kpi-list">
                ${p.cardKpis[lang].map((k) => `<div class="project-kpi-row">${k}</div>`).join("")}
              </div>
              <div class="project-tools">
                ${p.tools.slice(0, 4).map((tool) => `<span class="tool-item">${tool}</span>`).join("")}
              </div>
              <div class="project-footer">
                <span class="inspect-cta">${t.inspectLabel} ${ICONS.arrowRight}</span>
                <span class="chart-badge">${ICONS.chart} ${p.chart.badge}</span>
              </div>
            </div>
          </article>`;
      })
      .join("");
  }

  function renderSkills() {
    const lang = state.lang;
    els.skillsGrid.innerHTML = DATA.skills
      .map(
        (s) => `
        <article class="skill-cell">
          <div class="skill-head">
            <span class="skill-icon" aria-hidden="true">${ICONS[s.icon] || ICONS.data}</span>
            <h3>${s.title[lang]}</h3>
          </div>
          <ul class="skill-list">
            ${s.items[lang].map((i) => `<li>${i}</li>`).join("")}
          </ul>
        </article>`
      )
      .join("");

    els.certsChips.innerHTML = DATA.certs[lang]
      .map((c) => `<li class="cert-row">${ICONS.check}<span>${c}</span></li>`)
      .join("");
  }

  // =========================================================================
  // CASE STUDY MODAL + SWISS CHART.JS DASHBOARDS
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
    }, 200);
  }

  function populateModal(projectId) {
    const lang = state.lang;
    const list = getFilteredProjects();
    let idx = list.findIndex((p) => p.id === projectId);
    const activeList = idx >= 0 ? list : DATA.projects;
    if (idx < 0) idx = activeList.findIndex((p) => p.id === projectId);
    const p = activeList[idx];
    if (!p) return;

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
      .map((tool) => `<span class="modal-tool-tag">${tool}</span>`)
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
    const textCol = isDark ? "#C4C9D2" : "#3E444C";
    const gridCol = isDark ? "rgba(255,255,255,0.08)" : "rgba(17,19,21,0.08)";
    const emerald = isDark ? "#2EC492" : "#0E4D3B";
    const navy = isDark ? "#60A5FA" : "#1E3A5F";
    const ochre = isDark ? "#E2B55A" : "#B8862D";
    const vermilion = isDark ? "#F05A48" : "#C83222";
    const mutedRed = isDark ? "rgba(240,90,72,0.45)" : "rgba(200,50,34,0.38)";
    const slate = isDark ? "#64748B" : "#94A3B8";

    const palette = [emerald, navy, ochre, vermilion, slate, isDark ? "#94E2C6" : "#3C826D"];

    const datasets = cfg.datasets.map((ds) => {
      let bg;
      let border;
      if (ds.colorRole === "palette") {
        bg = palette;
        border = isDark ? "#12151A" : "#FFFFFF";
      } else if (ds.colorBySign) {
        bg = ds.data.map((v) => (v < 0 ? vermilion : emerald));
        border = bg;
      } else if (ds.highlightTail) {
        const cut = ds.data.length - ds.highlightTail;
        bg = ds.data.map((_, i) => (i >= cut ? mutedRed : i === cut - 1 ? ochre : emerald));
        border = ds.data.map((_, i) => (i >= cut ? vermilion : i === cut - 1 ? ochre : emerald));
      } else if (ds.colorRole === "gold") {
        bg = ochre;
        border = ochre;
      } else if (ds.colorRole === "sage") {
        bg = navy;
        border = navy;
      } else {
        bg = cfg.type === "radar" ? (isDark ? "rgba(46,196,146,0.22)" : "rgba(14,77,59,0.18)") : emerald;
        border = emerald;
      }

      return {
        label: ds.label[lang],
        data: ds.data,
        backgroundColor: bg,
        borderColor: border,
        borderWidth: cfg.type === "doughnut" ? 2 : cfg.type === "radar" ? 2 : 1,
        borderRadius: 0,
        pointBackgroundColor: emerald
      };
    });

    const isAxisChart = cfg.type === "bar";
    const options = {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: cfg.indexAxis || "x",
      animation: { duration: prefersReducedMotion() ? 0 : 520, easing: "easeOutQuart" },
      plugins: {
        legend: {
          display: cfg.datasets.length > 1 || cfg.type === "doughnut",
          position: cfg.type === "doughnut" ? "right" : "top",
          labels: { color: textCol, font: { family: "Be Vietnam Pro", size: 11, weight: "500" }, boxWidth: 10, boxHeight: 10, padding: 12 }
        },
        tooltip: {
          backgroundColor: isDark ? "#181C23" : "#111315",
          titleColor: "#F4F6F8",
          bodyColor: "#D2DBE0",
          padding: 10,
          cornerRadius: 2
        }
      },
      scales: isAxisChart
        ? {
            x: {
              grid: { color: gridCol },
              ticks: { color: textCol, font: { family: "JetBrains Mono", size: 10.5 } }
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
              ticks: { stepSize: 2, color: textCol, backdropColor: "transparent", font: { family: "JetBrains Mono", size: 10 } },
              grid: { color: gridCol },
              angleLines: { color: gridCol },
              pointLabels: { color: textCol, font: { family: "Be Vietnam Pro", size: 11, weight: "500" } }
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
  // FULLSCREEN IMAGE LIGHTBOX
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
    }, 180);
  }

  // =========================================================================
  // AUTHORED MOTION CHOREOGRAPHY (GSAP + ScrollTrigger + Progress Rail)
  // Content stays visible by default when GSAP/JS is absent or reduced-motion.
  // =========================================================================

  let scrollTicking = false;
  function updateScrollProgress() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / max));
      if (els.scrollProgress) {
        els.scrollProgress.style.transform = `scaleX(${ratio})`;
      }
      scrollTicking = false;
    });
  }

  function animateHeroCounters() {
    const nodes = $$("#heroStats .stat-val");
    nodes.forEach((node) => {
      const raw = node.dataset.rawVal || node.textContent.trim();
      const match = raw.match(/^([+-]?)(\d+(?:\.\d+)?)(.*)$/);
      if (!match) return;
      const sign = match[1];
      const target = parseFloat(match[2]);
      const suffix = match[3];
      const decimals = (match[2].split(".")[1] || "").length;
      const obj = { val: 0 };
      window.gsap.to(obj, {
        val: target,
        duration: 0.9,
        delay: 0.18,
        ease: "power3.out",
        onUpdate: () => {
          node.textContent = `${sign}${obj.val.toFixed(decimals)}${suffix}`;
        },
        onComplete: () => {
          node.textContent = raw;
        }
      });
    });
  }

  function animateFilteredCards() {
    if (typeof window.gsap === "undefined" || prefersReducedMotion()) return;
    const cards = $$("#projectsGrid .project-card");
    if (!cards.length) return;
    window.gsap.fromTo(
      cards,
      { opacity: 0, y: 12 },
      {
        opacity: 1,
        y: 0,
        duration: 0.34,
        stagger: { each: 0.045, from: "start" },
        ease: "power3.out",
        clearProps: "transform,opacity"
      }
    );
  }

  function initMotion() {
    updateScrollProgress();
    if (typeof window.gsap === "undefined") return;

    const gsap = window.gsap;
    if (typeof window.ScrollTrigger !== "undefined") {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Hero Dossier Focal Sequence
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".hero-top-rule", { scaleX: 0, duration: 0.65 })
        .from(
          [".hero-greeting", ".hero-title", ".hero-bio", ".hero-actions", ".hero-capabilities"],
          { y: 18, opacity: 0, duration: 0.55, stagger: 0.06, clearProps: "transform,opacity" },
          "-=0.4"
        )
        .from(
          ".hero-portrait",
          { clipPath: "inset(0 0 10% 0)", opacity: 0, duration: 0.68, clearProps: "clipPath,opacity" },
          "-=0.55"
        );

      animateHeroCounters();

      // Selective ScrollTrigger reveals (restraint — crisp architectural cadence)
      if (typeof window.ScrollTrigger !== "undefined") {
        $$(".section-rule").forEach((rule) => {
          gsap.from(rule, {
            scaleX: 0,
            duration: 0.65,
            ease: "power3.out",
            scrollTrigger: { trigger: rule, start: "top 90%", once: true }
          });
        });

        $$(".scroll-reveal").forEach((block) => {
          gsap.from(block, {
            y: 14,
            opacity: 0,
            duration: 0.4,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: block, start: "top 95%", once: true }
          });
        });
      }
    });
  }

  // =========================================================================
  // EVENT LISTENERS & OBSERVERS
  // =========================================================================

  function bindEvents() {
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    window.addEventListener(
      "resize",
      () => {
        updateFilterIndicator(true);
        if (window.innerWidth > 980 && !els.mobileDrawer.hidden) {
          els.mobileDrawer.hidden = true;
          els.navToggle.setAttribute("aria-expanded", "false");
        }
      },
      { passive: true }
    );

    $$(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
    });

    els.themeToggle.addEventListener("click", () => {
      applyTheme(state.theme === "dark" ? "light" : "dark");
    });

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

    els.toggleExp.addEventListener("click", () => {
      state.expExpanded = !state.expExpanded;
      renderExperience();
      if (!state.expExpanded) {
        document.getElementById("experience").scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
      }
    });

    els.filterBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-tab");
      if (!btn || btn.dataset.filter === state.filter) return;
      state.filter = btn.dataset.filter;
      renderFilters();
      renderProjects();
      requestAnimationFrame(() => updateFilterIndicator(false));
      animateFilteredCards();
    });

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

    els.modalClose.addEventListener("click", closeModal);
    els.modal.querySelector("[data-close-modal]").addEventListener("click", closeModal);
    els.lightboxClose.addEventListener("click", closeLightbox);
    els.lightbox.querySelector("[data-close-lightbox]").addEventListener("click", closeLightbox);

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

  if (document.readyState === "complete") {
    initMotion();
    updateFilterIndicator(true);
  } else {
    window.addEventListener("load", () => {
      initMotion();
      updateFilterIndicator(true);
    });
  }
})();
