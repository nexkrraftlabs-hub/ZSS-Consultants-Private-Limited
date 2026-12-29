/* =========================================================
   ZSS Consultants – shared layout (header, footer, floating buttons)
   >>> Apni company details sirf yahan SITE object me badlein <<<
   ========================================================= */
const SITE = {
  name: "ZSS Consultants Private Limited",
  phone: "+91 99190 73622",       // display phone
  phoneLink: "+919919073622",     // tel: link (country code + number)
  phoneName: "Mohd Zakir",
  whatsapp: "919119919420",       // all forms go here: WhatsApp number (country code + number, no +)
  phone2: "+91 91199 19420",      // second number
  phone2Link: "tel:+919119919420",
  phone2Name: "Muhammad Suleiman",
  email: "mohdzakir@zssconsultants.com",
  email2: "sulemanzakir@zssconsultants.com",
  email2Link: "mailto:sulemanzakir@zssconsultants.com",
  supportEmail: "support@zssconsultants.com",
  address: "RWW4+3H4, Moti Jheel Colony, Aishbagh, Lucknow, Uttar Pradesh 226004",
  mapQuery: "RWW4+3H4 Moti Jheel Colony Aishbagh Lucknow 226004",
  officer: "Name of Grievance Officer",
  udyam: "UDYAM-UP-50-0204683",
  gst: "09AAACZ8433H1Z0",
  social: { facebook: "#", twitter: "#", instagram: "#", youtube: "#", linkedin: "#", telegram: "#" }
};

const LOGO_SVG = `
<svg viewBox="0 0 64 64" class="logo-mark" aria-hidden="true">
  <path d="M6 40 C 6 18, 30 6, 52 14" fill="none" stroke="#ff4f1f" stroke-width="5" stroke-linecap="round"/>
  <polygon points="50,6 60,16 46,20" fill="#ff4f1f"/>
  <rect x="16" y="32" width="8" height="18" fill="#2e7bd6"/>
  <rect x="27" y="26" width="8" height="24" fill="#ffb400"/>
  <rect x="38" y="20" width="8" height="30" fill="#2e7bd6"/>
  <path d="M6 50 Q 32 64 58 48" fill="none" stroke="#ff4f1f" stroke-width="5" stroke-linecap="round"/>
</svg>`;

const NAV = [
  { label: "Home", href: "index.html" },
  { label: "About", href: "about.html", children: [
    { label: "Our History", href: "about.html" },
    { label: "Board Of Directors", href: "board-of-directors.html" },
    { label: "Mission & Vision", href: "mission-vision.html" },
    { label: "Our Team", href: "team.html" }
  ]},
  { label: "Loans", href: "#", children: [
    { label: "Home Loan (All Types)", href: "home-loan.html" },
    { label: "Loan Against Property", href: "loan-against-property.html" },
    { label: "Personal Loan", href: "personal-loan.html" },
    { label: "Business Loan", href: "business-loan.html" },
    { label: "MSME | SME Finance", href: "msme-business-finance.html" },
    { label: "Insta Finance", href: "insta-finance.html" },
    { label: "Car Loan", href: "car-loan.html" },
    { label: "Education Loan", href: "education-loan.html" }
  ]},
  { label: "Services", href: "#", children: [
    { label: "Project Report & CMA", href: "project-report.html" },
    { label: "GST & Tax Advisory", href: "gst-tax-advisory.html" },
    { label: "Company Registration", href: "company-registration.html" },
    { label: "Fees & Charges", href: "fees-charges.html" },
    { label: "Our Process", href: "our-process.html" },
    { label: "E-Mandate Registration", href: "e-mandate-registration.html" }
  ]},
  { label: "Emi Calculator", href: "emi-calculator.html" },
  { label: "Photo Gallery", href: "gallery.html" },
  { label: "Contact", href: "contact.html" },
  { label: "Post Feedback", href: "post-feedback.html" },
  { label: "DSA Login", href: "dsa-login.html" }
];

const LOANS = NAV[2].children;
const SERVICES = [...NAV[2].children, ...NAV[3].children];

function currentPage() {
  const f = location.pathname.split("/").pop();
  return f === "" ? "index.html" : f.endsWith(".html") ? f : f + ".html";
}

function socialList(cls) {
  const s = SITE.social;
  const items = [
    ["facebook", "fab fa-facebook-f"], ["twitter", "fab fa-twitter"], ["instagram", "fab fa-instagram"],
    ["youtube", "fab fa-youtube"], ["linkedin", "fab fa-linkedin-in"]
  ];
  if (cls === "social round") items.push(["telegram", "fab fa-telegram"]);
  return `<ul class="${cls}">${items.map(([k, i]) => `<li><a href="${s[k]}" data-social="${k}" aria-label="${k}"><i class="${i}"></i></a></li>`).join("")}</ul>`;
}

/* Both contact numbers: in the header on desktop, inside the menu on mobile */
const headerPhones = () => ["phone", "phone2"].map(k =>
  `<a data-site-href="${k}Link" class="header-phone"><i class="ph-light ph-phone-call"></i><span><small data-site="${k}Name"></small><span data-site="${k}"></span></span></a>`).join("");

function renderHeader() {
  const page = currentPage();
  const isActive = item => item.href === page || (item.children || []).some(c => c.href === page);
  const navHtml = NAV.map(item => {
    if (!item.children) return `<li><a href="${item.href}" class="${isActive(item) ? "active" : ""}">${item.label}</a></li>`;
    return `<li class="dropdown">
      <a href="${item.href}" class="${isActive(item) ? "active" : ""}">${item.label} <i class="fas fa-chevron-down"></i></a>
      <ul class="dropdown-menu">${item.children.map(c => `<li><a href="${c.href}" class="${c.href === page ? "active" : ""}">${c.label}</a></li>`).join("")}</ul>
    </li>`;
  }).join("");

  return `
  <div class="topbar">
    <div class="container topbar-inner">
      <p class="topbar-msg"><span class="tick-badge"><i class="fas fa-check"></i></span><span id="topbarText">Home, Personal &amp; Business Loans from <strong>250+ Banks &amp; NBFCs</strong></span></p>
      ${socialList("social")}
    </div>
  </div>
  <header class="header" id="header">
    <div class="container header-row">
      <a href="index.html" class="logo" aria-label="${SITE.name}">
        ${LOGO_SVG}
        <span class="logo-text"><strong>ZSS CONSULTANTS</strong><small>PRIVATE LIMITED</small></span>
      </a>
      <div class="header-cta">
        ${headerPhones()}
        <a href="apply-now.html" class="btn">APPLY NOW <i class="ph-light ph-arrow-up-right"></i></a>
      </div>
      <button class="menu-toggle" id="menuToggle" aria-label="Open menu"><i class="fas fa-bars"></i></button>
    </div>
    <nav class="nav" id="nav">
      <div class="container"><ul>${navHtml}</ul><div class="nav-phones">${headerPhones()}</div></div>
    </nav>
  </header>`;
}

function renderFooter() {
  const year = new Date().getFullYear();
  return `
  <footer class="footer">
    <div class="container">
      <div class="footer-top">
        <a href="index.html" class="logo logo-light">${LOGO_SVG}
          <span class="logo-text"><strong>ZSS CONSULTANTS</strong><small>PRIVATE LIMITED</small></span></a>
        ${socialList("social round")}
      </div>
      <div class="footer-grid">
        <div>
          <h3>Address</h3>
          <ul class="f-contact">
            <li><i class="ph-light ph-phone"></i> <span><span data-site="phoneName"></span>: <a class="nowrap" data-site-href="phoneLink" data-site="phone"></a></span></li>
            <li><i class="ph-light ph-phone"></i> <span><span data-site="phone2Name"></span>: <a class="nowrap" data-site-href="phone2Link" data-site="phone2"></a></span></li>
            <li><i class="ph-light ph-envelope-simple"></i> <a data-site-href="email" data-site="email"></a></li>
            <li><i class="ph-light ph-envelope-simple"></i> <a data-site-href="email2Link" data-site="email2"></a></li>
            <li><i class="ph-light ph-map-pin"></i> <span>REGISTERED OFFICE: <span data-site="address"></span></span></li>
          </ul>
          <p class="reg">Udyam Reg. No.: <span class="nowrap">${SITE.udyam}</span><br/>GST No.: <span class="nowrap">${SITE.gst}</span></p>
        </div>
        <div>
          <h3>Quick Links</h3>
          <ul class="f-links">
            <li><a href="index.html">Home</a></li>
            <li><a href="about.html">About Us</a></li>
            <li><a href="emi-calculator.html">EMI Calculator</a></li>
            <li><a href="gallery.html">Photo Gallery</a></li>
            <li><a href="contact.html">Contact Us</a></li>
            <li><a href="post-feedback.html">Post Feedback</a></li>
            <li><a href="dsa-login.html">DSA Login</a></li>
          </ul>
        </div>
        <div>
          <h3>Our Loans</h3>
          <ul class="f-links">
            ${LOANS.map(s => `<li><a href="${s.href}">${s.label}</a></li>`).join("")}
          </ul>
        </div>
        <div>
          <h3>About ZSS Consultants</h3>
          <p>${SITE.name} helps you get Home Loans, Personal Loans, Business Loans and more from 250+ banks &amp; NBFCs across India – with zero upfront fees.</p>
          <a href="apply-now.html" class="btn btn-sm">APPLY NOW</a>
        </div>
      </div>
    </div>
    <div class="copyright">
      <div class="container">
        <p>Copyright © ${year} ${SITE.name}. All Rights Reserved.
          <a href="privacy-policy.html">Privacy Policy</a> | <a href="terms-conditions.html">Terms &amp; Conditions</a> | <a href="disclaimer.html">Disclaimer</a></p>
      </div>
    </div>
  </footer>
  <a href="apply-now.html" class="float-apply">APPLY<br/>NOW!</a>
  <a data-site-href="phoneLink" class="float-call" aria-label="Call now"><i class="fas fa-phone"></i></a>
  <a data-site-href="waLink" class="float-wa" aria-label="WhatsApp"><i class="fab fa-whatsapp"></i></a>
  <div class="apply-strip" id="applyStrip">
    <a href="apply-now.html">Apply Now!</a>
    <button id="stripClose" aria-label="Hide"><i class="fas fa-minus"></i></button>
  </div>`;
}

/* Sidebar used on service pages */
function renderSidebar() {
  const page = currentPage();
  return `
  <div class="side-box">
    <h3>All Loans &amp; Services</h3>
    <ul class="side-links">
      ${SERVICES.map(s => `<li><a href="${s.href}" class="${s.href === page ? "active" : ""}">${s.label} <i class="ph-light ph-caret-right"></i></a></li>`).join("")}
      <li><a href="emi-calculator.html">Emi Calculator <i class="ph-light ph-caret-right"></i></a></li>
    </ul>
  </div>
  <div class="side-box">
    <h3>Get in Touch</h3>
    <a href="apply-now.html" class="btn btn-block">APPLY NOW</a>
    <a href="emi-calculator.html" class="btn btn-block btn-blue">EMI CALCULATOR</a>
  </div>
  <div class="side-box side-dark">
    <i class="ph-light ph-headset"></i>
    <h3>Have any Questions?</h3>
    <p>Call us Today!</p>
    <p data-site="phoneName"></p>
    <a data-site-href="phoneLink" data-site="phone"></a>
    <p data-site="phone2Name"></p>
    <a data-site-href="phone2Link" data-site="phone2"></a>
    <a data-site-href="email" data-site="email"></a>
    <a data-site-href="email2Link" data-site="email2"></a>
  </div>`;
}

/* Fill [data-site="key"] placeholders anywhere on the page */
function fillSiteData(withMap = true) {
  document.querySelectorAll("[data-site]").forEach(el => { el.textContent = SITE[el.dataset.site]; });
  document.querySelectorAll("[data-site-href]").forEach(el => {
    const k = el.dataset.siteHref;
    if (k === "waLink") { el.href = "https://wa.me/" + SITE.whatsapp; el.target = "_blank"; el.rel = "noopener"; return; }
    el.href = k === "phoneLink" ? "tel:" + SITE.phoneLink : k === "email" ? "mailto:" + SITE.email : SITE[k];
  });
  if (withMap) document.querySelectorAll("[data-map]").forEach(el => {
    el.innerHTML = `<iframe title="Office location" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
      src="https://maps.google.com/maps?q=${encodeURIComponent(SITE.mapQuery)}&z=16&output=embed"></iframe>`;
  });
}

(function mountLayout() {
  const h = document.getElementById("site-header");
  const f = document.getElementById("site-footer");
  const s = document.getElementById("site-sidebar");
  if (h) h.outerHTML = renderHeader();
  if (f) f.outerHTML = renderFooter();
  if (s) s.innerHTML = renderSidebar();
  fillSiteData();
})();
