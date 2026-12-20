const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const inr = v => "₹" + Math.round(v).toLocaleString("en-IN");

/* ---------- Mobile menu ---------- */
const nav = $("#nav");
$("#menuToggle")?.addEventListener("click", () => nav.classList.toggle("open"));
$$(".nav .dropdown > a").forEach(a => {
  a.addEventListener("click", e => {
    if (window.innerWidth <= 900) { e.preventDefault(); a.parentElement.classList.toggle("open"); }
  });
});

/* ---------- Hero slider (home) ---------- */
const slides = $$(".slide");
const dots = $$(".dot");
if (slides.length) {
  const DELAY = 5000; // must match the dot "fill" animation in style.css
  let current = 0, timer;
  const show = i => {
    slides[current].classList.remove("active"); dots[current].classList.remove("active");
    current = (i + slides.length) % slides.length;
    void dots[current].offsetWidth; // restart progress animation
    slides[current].classList.add("active"); dots[current].classList.add("active");
    clearTimeout(timer);
    timer = setTimeout(() => show(current + 1), DELAY); // keeps looping forever
  };
  dots.forEach((d, i) => d.addEventListener("click", () => show(i)));
  $("#heroPrev")?.addEventListener("click", () => show(current - 1));
  $("#heroNext")?.addEventListener("click", () => show(current + 1));
  // swipe on touch screens
  let x0 = null;
  const hero = $(".hero");
  hero.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener("touchend", e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    x0 = null;
  });
  // browsers pause timers in background tabs – restart cleanly when user comes back
  document.addEventListener("visibilitychange", () => { if (!document.hidden) show(current); });
  show(0);
}

/* ---------- Bank partners marquee (home) ---------- */
const BANKS = [
  ["SBI", "State Bank of India", "#2d6cdf", "bank.sbi"], ["HDFC", "HDFC Bank", "#1f3f8f", "hdfcbank.com"], ["ICICI", "ICICI Bank", "#b3282d", "icicibank.com"],
  ["AXIS", "Axis Bank", "#97144d", "axisbank.com"], ["KOTAK", "Kotak Mahindra Bank", "#e2231a", "kotak.com"], ["PNB", "Punjab National Bank", "#a6192e", "pnbindia.in"],
  ["BOB", "Bank of Baroda", "#f15a22", "bankofbaroda.in"], ["CNRB", "Canara Bank", "#0091d5", "canarabank.com"], ["UBI", "Union Bank of India", "#d7262e", "unionbankofindia.co.in"],
  ["BOI", "Bank of India", "#f37021", "bankofindia.co.in"], ["IDFC", "IDFC FIRST Bank", "#9c1d26", "idfcfirstbank.com"], ["IIB", "IndusInd Bank", "#8b2332", "indusind.com"],
  ["YES", "Yes Bank", "#0b4a99", "yesbank.in"], ["FED", "Federal Bank", "#1c5aa6", "federalbank.co.in"], ["IB", "Indian Bank", "#1d4f91", "indianbank.in"],
  ["CBI", "Central Bank of India", "#d42027", "centralbankofindia.co.in"], ["BOM", "Bank of Maharashtra", "#2a59a8", "bankofmaharashtra.in"], ["UCO", "UCO Bank", "#1a5aa8", "ucobank.com"],
  ["IOB", "Indian Overseas Bank", "#1f4e9c", "iob.in"], ["IDBI", "IDBI Bank", "#00836c", "idbibank.in"], ["AU", "AU Small Finance Bank", "#6d2c91", "aubank.in"],
  ["RBL", "RBL Bank", "#21409a", "rblbank.com"], ["BAND", "Bandhan Bank", "#c8102e", "bandhanbank.com"], ["LICHF", "LIC Housing Finance", "#0f4c9c", "lichousing.com"],
  ["PNBHF", "PNB Housing Finance", "#c4161c", "pnbhousing.com"], ["BAJAJ", "Bajaj Finserv", "#0072bc", "bajajfinserv.in"], ["TATA", "Tata Capital", "#1b4d9b", "tatacapital.com"],
  ["ABC", "Aditya Birla Capital", "#c4161c", "adityabirlacapital.com"], ["L&T", "L&T Finance", "#0a5eab", "ltfinance.com"], ["PIRA", "Piramal Finance", "#5b2c83", "piramalfinance.com"],
  ["SHRI", "Shriram Finance", "#e2231a", ""], ["AAVAS", "Aavas Financiers", "#f58220", "aavas.in"], ["HERO", "Hero FinCorp", "#e31e24", "herofincorp.com"],
  ["CHOLA", "Cholamandalam Finance", "#004b8d", "cholamandalam.com"]
];
$$("[data-banks]").forEach(box => {
  const half = Math.ceil(BANKS.length / 2);
  const list = box.dataset.banks === "0" ? BANKS.slice(0, half) : BANKS.slice(half);
  // real bank logos (official site icon), monogram shown if a logo fails to load
  const row = list.map(([m, n, c, d]) =>
    `<div class="bank"><span class="logo-box${d ? "" : " fail"}">${d ? `<img src="https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://${d}&size=128" alt="${n} logo" onerror="this.parentNode.classList.add('fail')">` : ""}<span class="mono" style="color:${c}">${m}</span></span>${n}</div>`).join("");
  // two copies so the scroll loops seamlessly
  box.innerHTML = `<div class="marquee-row">${row}</div><div class="marquee-row" aria-hidden="true">${row}</div>`;
});

/* ---------- Tabs ---------- */
$$(".tab").forEach(tab => tab.addEventListener("click", () => {
  $$(".tab").forEach(t => t.classList.remove("active"));
  $$(".tab-panel").forEach(p => p.classList.remove("active"));
  tab.classList.add("active");
  $("#tab-" + tab.dataset.tab).classList.add("active");
}));

/* ---------- Counters ---------- */
const counterObs = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target;
  let n = 0;
  const t = setInterval(() => {
    const target = +el.dataset.count; // read live: the admin panel value may arrive mid-count
    const step = Math.max(1, Math.ceil(target / 60));
    n = Math.min(target, n + step);
    el.textContent = n.toLocaleString("en-IN");
    if (n >= target) clearInterval(t);
  }, 25);
  counterObs.unobserve(el);
}));
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  $$("[data-count]").forEach(c => {
    c.textContent = "0";
    counterObs.observe(c);
  });
}

/* ---------- EMI calculator (sliders – home) ---------- */
if ($("#amt")) {
  const amt = $("#amt"), rate = $("#rate"), ten = $("#ten");
  const calc = () => {
    const P = +amt.value, r = +rate.value / 1200, n = +ten.value;
    const emi = r === 0 ? P / n : (P * r * (1 + r) ** n) / ((1 + r) ** n - 1);
    $("#amtOut").textContent = P.toLocaleString("en-IN");
    $("#rateOut").textContent = rate.value;
    $("#tenOut").textContent = ten.value;
    $("#emiVal").textContent = inr(emi);
    $("#intVal").textContent = inr(emi * n - P);
    $("#totVal").textContent = inr(emi * n);
  };
  [amt, rate, ten].forEach(i => i.addEventListener("input", calc));
  calc();
}

/* ---------- EMI calculator (full page) ---------- */
const emiForm = $("#emiForm");
if (emiForm) {
  const run = () => {
    const P = +$("#ePrincipal").value, annual = +$("#eRate").value, n = +$("#eTenure").value;
    if (!P || !n) return;
    const r = annual / 1200;
    const emi = r === 0 ? P / n : (P * r * (1 + r) ** n) / ((1 + r) ** n - 1);
    const total = emi * n, interest = total - P;
    $("#rMonthly").textContent = inr(emi);
    $("#rWeekly").textContent = inr(emi * 12 / 52);
    $("#rBiweekly").textContent = inr(emi * 12 / 26);
    $("#rDaily").textContent = inr(emi * 12 / 365);
    $("#rPrincipal").textContent = inr(P);
    $("#rInterest").textContent = inr(interest);
    $("#rTotal").textContent = inr(total);
    const pct = (P / total) * 100;
    $("#emiPie").style.background = `conic-gradient(var(--primary) 0 ${pct}%, #ffc4ad ${pct}% 100%)`;
    $("#pieLabel").textContent = Math.round(pct) + "% Principal";
    // schedule (yearly)
    let bal = P, rows = "", yInt = 0, yPrin = 0;
    for (let m = 1; m <= n; m++) {
      const i = bal * r, p = emi - i;
      bal = Math.max(0, bal - p); yInt += i; yPrin += p;
      if (m % 12 === 0 || m === n) {
        rows += `<tr><td>Year ${Math.ceil(m / 12)}</td><td>${inr(yPrin)}</td><td>${inr(yInt)}</td><td>${inr(bal)}</td></tr>`;
        yInt = 0; yPrin = 0;
      }
    }
    $("#emiSchedule tbody").innerHTML = rows;
  };
  emiForm.addEventListener("submit", e => { e.preventDefault(); run(); });
  run();
}

/* ---------- Forms → success message + WhatsApp ---------- */
$$("form[data-wa]").forEach(form => {
  form.addEventListener("submit", e => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const lines = [`*${form.dataset.wa}* – ${SITE.name}`];
    $$("input, select, textarea", form).forEach(f => {
      if (f.type === "file" || f.type === "checkbox" || !f.value) return;
      const label = f.dataset.label || f.placeholder || f.name;
      lines.push(`${label}: ${f.value}`);
    });
    if ($("input[type=file]", form)) lines.push("(Documents will be shared in this chat)");
    if (form.dataset.rating) lines.push("Rating: " + form.dataset.rating + "/5");
    // keep a copy for the admin panel (never blocks WhatsApp)
    window.ZSS?.saveLead(form.dataset.wa, lines.slice(1));
    const msg = $(".form-msg", form);
    if (msg) msg.textContent = "Thank you! Your details are ready – please press Send in WhatsApp. Our team will contact you shortly.";
    window.open(`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank");
    form.reset();
    $$(".stars i", form).forEach(s => s.classList.replace("fas", "far"));
    delete form.dataset.rating;
  });
});

/* ---------- Star rating (feedback) ---------- */
$$(".stars").forEach(box => {
  const stars = $$("i", box);
  stars.forEach((s, idx) => s.addEventListener("click", () => {
    stars.forEach((x, j) => { x.classList.toggle("fas", j <= idx); x.classList.toggle("far", j > idx); });
    box.closest("form").dataset.rating = idx + 1;
  }));
});

/* ---------- File input labels ---------- */
$$(".file-field input").forEach(inp => inp.addEventListener("change", () => {
  $(".file-name", inp.parentElement).textContent = inp.files[0]?.name || "No file chosen";
}));

/* ---------- Gallery lightbox ---------- */
const lb = $("#lightbox");
if (lb) {
  const items = $$(".gallery-grid .g-photo");
  const visible = () => items.filter(it => it.isConnected && it.style.display !== "none");
  let cur = 0;
  let opener;
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-modal", "true");
  lb.setAttribute("aria-label", "Photo gallery");
  const close = () => {
    lb.classList.remove("open");
    $("#lbContent").replaceChildren();
    document.body.style.overflow = "";
    opener?.focus({ preventScroll: true });
  };
  const open = i => {
    const list = visible();
    cur = (i + list.length) % list.length;
    const it = list[cur], cap = it.querySelector("figcaption").textContent;
    const vid = it.querySelector("video"), img = it.querySelector("img");
    const media = document.createElement(vid ? "video" : "img");
    media.src = vid ? vid.getAttribute("src") : (img.dataset.full || img.getAttribute("src"));
    if (vid) { media.poster = vid.getAttribute("poster"); media.controls = media.autoplay = media.playsInline = true; }
    else media.alt = img.alt;
    const fc = document.createElement("figcaption"), no = document.createElement("span");
    no.textContent = `${cur + 1} / ${list.length}`;
    fc.append(cap + " ", no);
    $("#lbContent").replaceChildren(media, fc);
    lb.classList.add("open"); document.body.style.overflow = "hidden";
  };
  const setup = it => {
    it.tabIndex = 0;
    it.setAttribute("role", "button");
    it.setAttribute("aria-label", it.querySelector("img")?.alt || it.querySelector("figcaption").textContent);
    it.addEventListener("click", () => {
      opener = it;
      open(visible().indexOf(it));
      $("#lbClose").focus();
    });
    it.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        it.click();
      }
    });
  };
  items.forEach(setup);
  // photos added from the admin panel (see cloud.js)
  window.addGalleryPhotos = figs => {
    figs.forEach(setup);
    items.unshift(...figs);
    $(".gallery-grid").prepend(...figs);
    $(".filter-btn.active")?.click();
  };
  $("#lbClose").addEventListener("click", close);
  $("#lbPrev").addEventListener("click", () => open(cur - 1));
  $("#lbNext").addEventListener("click", () => open(cur + 1));
  lb.addEventListener("click", e => { if (e.target === lb) close(); });
  document.addEventListener("keydown", e => {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Tab") {
      const first = $("#lbClose"), last = $("#lbNext");
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") open(cur - 1);
    if (e.key === "ArrowRight") open(cur + 1);
  });
  $$(".filter-btn").forEach(b => b.addEventListener("click", () => {
    $$(".filter-btn").forEach(x => x.classList.remove("active"));
    b.classList.add("active");
    items.forEach(it => it.style.display = (b.dataset.filter === "all" || it.dataset.cat.split(" ").includes(b.dataset.filter)) ? "" : "none");
  }));
}

/* ---------- FAQ accordion ---------- */
$$(".faq-q").forEach(q => q.addEventListener("click", () => q.parentElement.classList.toggle("open")));

/* ---------- Apply strip toggle ---------- */
const strip = $("#applyStrip");
$("#stripClose")?.addEventListener("click", () => {
  strip.classList.toggle("hidden");
  $("#stripClose i").className = strip.classList.contains("hidden") ? "fas fa-plus" : "fas fa-minus";
});

/* ---------- Admin panel data (Firebase) ---------- */
import("./cloud.js").catch(() => {}); // the site works normally without it
