/* =========================================================
   Connects the website to the admin panel (Firestore REST API).
   Reads: contact details, stats, offer line, gallery photos.
   Writes: a copy of every form enquiry.
   If Firebase is unreachable the website keeps its built-in content.
   ========================================================= */
const KEY = "AIzaSyC54FS0xYAuKVr8WCUdgU_Ozz-d4wRKp18"; // public web key – data is protected by firestore.rules
const DB = "projects/zss-c-25b30/databases/(default)/documents";
const local = ["localhost", "127.0.0.1"].includes(location.hostname) && new URLSearchParams(location.search).has("emu");
const API = (local ? "http://127.0.0.1:8080" : "https://firestore.googleapis.com") + "/v1/";
const all = s => [...document.querySelectorAll(s)];

const decode = v => "mapValue" in v ? fieldsOf(v.mapValue) :
  "arrayValue" in v ? (v.arrayValue.values || []).map(decode) :
  "integerValue" in v ? +v.integerValue : Object.values(v)[0];
const fieldsOf = d => Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, decode(v)]));
async function read(path, query = "") {
  const r = await fetch(`${API}${DB}/${path}?key=${KEY}${query}`);
  if (!r.ok) throw new Error(r.status);
  return r.json();
}

/* ---------- Enquiries ---------- */
window.ZSS = {
  saveLead(form, lines) {
    const pick = re => (lines.find(l => re.test(l)) || "").replace(/^[^:]*:\s*/, "");
    const lead = {
      form: form.slice(0, 60),
      name: pick(/^(full |customer )?name:/i).slice(0, 120),
      mobile: pick(/^mobile/i).slice(0, 20),
      loan: pick(/^(loan type|loan \/ service|product):/i).slice(0, 80),
      details: lines.join("\n").slice(0, 4000),
      status: "new"
    };
    const id = Array.from(crypto.getRandomValues(new Uint8Array(10)), b => b.toString(16).padStart(2, "0")).join("");
    return fetch(`${API}${DB}:commit?key=${KEY}`, {
      method: "POST", keepalive: true, // finishes even if the visitor jumps to WhatsApp
      body: JSON.stringify({ writes: [{
        update: { name: `${DB}/leads/${id}`, fields: Object.fromEntries(Object.entries(lead).map(([k, v]) => [k, { stringValue: v }])) },
        updateTransforms: [{ fieldPath: "createdAt", setToServerValue: "REQUEST_TIME" }],
        currentDocument: { exists: false }
      }] })
    }).then(r => r.ok, () => false);
  }
};

/* ---------- Website details ---------- */
function applySite(d) {
  const tel = n => /^\d{10}$/.test(n || "") ? n : "";
  if (tel(d.phone)) { SITE.phone = `+91 ${d.phone.slice(0, 5)} ${d.phone.slice(5)}`; SITE.phoneLink = "+91" + d.phone; }
  if (tel(d.whatsapp)) SITE.whatsapp = "91" + d.whatsapp;
  if (d.email) SITE.email = d.email;
  if (d.address) SITE.address = d.address;
  const mapChanged = d.mapQuery && d.mapQuery !== SITE.mapQuery;
  if (mapChanged) SITE.mapQuery = d.mapQuery;
  fillSiteData(mapChanged);

  if (d.offer) all("#topbarText").forEach(el => { el.textContent = d.offer; });
  all("[data-social]").forEach(a => {
    const url = d.social?.[a.dataset.social];
    if (/^https:\/\//.test(url || "")) { a.href = url; a.target = "_blank"; a.rel = "noopener"; }
  });
  all("[data-stat]").forEach(el => {
    const n = d.stats?.[el.dataset.stat];
    if (!(n > 0) || n === +el.dataset.count) return;
    el.dataset.count = n;
    el.textContent = n.toLocaleString("en-IN");
    if (el.hasAttribute("aria-label")) el.setAttribute("aria-label", "Approximately " + el.textContent);
  });
  const faqBox = document.querySelector("#faq .faq-item")?.parentElement;
  if (faqBox && d.faqs?.length) faqBox.replaceChildren(...d.faqs.map((f, i) => {
    const item = document.createElement("div"), q = document.createElement("button"), a = document.createElement("div");
    item.className = "faq-item" + (i ? "" : " open"); q.className = "faq-q"; a.className = "faq-a";
    q.textContent = f.q; a.textContent = f.a;
    q.addEventListener("click", () => item.classList.toggle("open"));
    item.append(q, a);
    return item;
  }));
  const hidden = new Set(d.hiddenPhotos || []);
  all(".gallery-grid .g-photo").forEach(f => {
    if (hidden.has(f.querySelector("img, video")?.getAttribute("src"))) f.remove();
  });
}

/* ---------- Photos added from the panel ---------- */
function photo(p) {
  const size = t => p.url.replace("/upload/", `/upload/${t}/`);
  const f = document.createElement("figure"), img = new Image(), c = document.createElement("figcaption");
  f.className = "g-photo"; f.dataset.cat = p.cat; f.style.aspectRatio = `${p.w}/${p.h}`;
  img.loading = "lazy"; img.decoding = "async"; img.width = p.w; img.height = p.h;
  img.alt = p.caption || "ZSS Consultants photo";
  img.dataset.full = size("f_auto,q_auto,c_limit,w_1600");
  img.src = size("f_auto,q_auto,c_limit,w_800");
  c.textContent = p.caption;
  f.append(img, c);
  return f;
}

read("site/public").then(d => applySite(fieldsOf(d))).catch(() => {});
if (document.querySelector(".filters") && window.addGalleryPhotos) {
  read("gallery", "&pageSize=200&orderBy=createdAt%20desc").then(d => {
    const list = (d.documents || []).map(fieldsOf).filter(p => p.url?.startsWith("https://res.cloudinary.com/"));
    if (list.length) window.addGalleryPhotos(list.map(photo));
  }).catch(() => {});
}
