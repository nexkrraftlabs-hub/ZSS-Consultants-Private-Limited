import { initializeApp, deleteApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth, connectAuthEmulator, onAuthStateChanged, signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, updatePassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore, connectFirestoreEmulator, collection, doc, getDoc, getDocs, addDoc, setDoc, updateDoc, deleteDoc, onSnapshot, query, orderBy, limit, serverTimestamp, arrayUnion, arrayRemove } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const CONFIG = {
  apiKey: "AIzaSyC54FS0xYAuKVr8WCUdgU_Ozz-d4wRKp18",
  authDomain: "zss-c-25b30.firebaseapp.com",
  projectId: "zss-c-25b30",
  appId: "1:18224882037:web:d30ae8e00cae7ccac6b33c"
};
const fb = initializeApp(CONFIG);
const auth = getAuth(fb), db = getFirestore(fb);
const isLocal = ["localhost", "127.0.0.1"].includes(location.hostname);
const emu = isLocal && new URLSearchParams(location.search).has("emu");
if (emu) { // local testing only
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
}
const SITE_URL = isLocal ? new URL("../", location.href).href : "https://zss-c-25b30.web.app/";

// What the website shows until something is saved here (same values as js/layout.js)
const DEFAULTS = {
  phone: "9919073622", whatsapp: "9119919420", email: "mohdzakir@zssconsultants.com",
  address: "RWW4+3H4, Moti Jheel Colony, Aishbagh, Lucknow, Uttar Pradesh 226004",
  mapQuery: "RWW4+3H4 Moti Jheel Colony Aishbagh Lucknow 226004", offer: "",
  stats: { banks: 250, customers: 30000, products: 20, years: 15 }, social: {}
};
const STATUS = { new: "New", contacted: "Contacted", approved: "Approved", rejected: "Rejected" };
const CATS = { office: "Office", team: "Our Team", events: "Events & Awards", promotions: "Offers" };

const $ = s => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const icon = n => el("i", { className: "ph-light ph-" + n });
let toastTimer;
function toast(msg, bad) {
  const t = $("#toast");
  t.textContent = msg; t.className = "show" + (bad ? " bad" : "");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.className = ""; }, bad ? 7000 : 3000);
}
const explain = e => e.code === "permission-denied" ? "Not allowed. Please sign in again." :
  e.code === "unavailable" ? "No internet connection. Please try again." : "Something went wrong: " + (e.message || e);
/* Runs an action with its button disabled, and reports the result */
async function run(btn, job, done) {
  btn.disabled = true;
  try { await job(); if (done) toast(done); return true; }
  catch (e) { console.error(e); toast(explain(e), true); return false; }
  finally { btn.disabled = false; }
}

/* ---------- Sign in ---------- */
const screen = id => ["loading", "login", "noAccess", "app"].forEach(x => { $("#" + x).hidden = x !== id; });
let stops = [];
async function enter(user) {
  stops.forEach(f => f()); stops = [];
  document.querySelectorAll("dialog[open]").forEach(d => d.close());
  if (!user) { leads = []; $("#leadRows").replaceChildren(); return screen("login"); }
  try {
    await getDoc(doc(db, "private", "cloudinary")); // only admins may read this
    start(); screen("app"); route();
  } catch (e) {
    if (e.code === "permission-denied") { $("#myUid").textContent = user.uid; screen("noAccess"); }
    else { screen("login"); $("#loginError").textContent = explain(e); }
  }
}
$("#loginForm").addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target, b = f.querySelector(".primary"), err = $("#loginError");
  err.textContent = ""; b.disabled = true;
  try { await signInWithEmailAndPassword(auth, f.email.value.trim(), f.password.value); f.password.value = ""; }
  catch (x) {
    err.textContent = x.code === "auth/too-many-requests" ? "Too many attempts. Please wait a few minutes." :
      x.code === "auth/network-request-failed" ? "No internet connection." :
      ["auth/configuration-not-found", "auth/operation-not-allowed"].includes(x.code) ? "Email sign-in is not switched on in Firebase yet." :
      "Email or password is wrong.";
  }
  b.disabled = false;
});
$("#google").addEventListener("click", async e => {
  const b = e.currentTarget, err = $("#loginError"), provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  err.textContent = ""; b.disabled = true;
  try { await signInWithPopup(auth, provider); }
  catch (x) {
    if (!["auth/popup-closed-by-user", "auth/cancelled-popup-request"].includes(x.code)) err.textContent =
      x.code === "auth/popup-blocked" ? "The browser blocked the Google window. Please allow pop-ups and try again." :
      x.code === "auth/unauthorized-domain" ? `Add ${location.hostname} in Firebase → Authentication → Settings → Authorized domains.` :
      x.code === "auth/network-request-failed" ? "No internet connection." : "Google sign-in did not work. Please try again.";
  }
  b.disabled = false;
});
$("#openPass").addEventListener("click", () => {
  $("#passForm").reset(); $("#passError").textContent = "";
  $("#pEmail").textContent = auth.currentUser.email;
  $("#passDialog").showModal();
});
$("#passForm").addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target, b = f.querySelector("button"), err = $("#passError");
  if (f.p1.value !== f.p2.value) { err.textContent = "The two passwords do not match."; return; }
  err.textContent = ""; b.disabled = true;
  try { await updatePassword(auth.currentUser, f.p1.value); f.reset(); $("#passDialog").close(); toast("Password saved"); }
  catch (x) {
    err.textContent = x.code === "auth/requires-recent-login" ? "For safety, please sign out, sign in again, and then set the password." :
      x.code === "auth/weak-password" || x.code === "auth/password-does-not-meet-requirements" ? "Please choose a stronger password." : explain(x);
  }
  b.disabled = false;
});
$("#forgot").addEventListener("click", e => {
  const mail = $("#loginForm").email;
  if (!mail.value || !mail.reportValidity()) { $("#loginError").textContent = "Enter your email first, then press Forgot password."; return; }
  run(e.target, () => sendPasswordResetEmail(auth, mail.value.trim()), "If this email has an account, a reset link has been sent.");
});
document.querySelectorAll("[data-signout]").forEach(b => b.addEventListener("click", () => signOut(auth)));
$("#recheck").addEventListener("click", () => enter(auth.currentUser));
$("#copyUid").addEventListener("click", () => navigator.clipboard.writeText($("#myUid").textContent).then(() => toast("Copied")));

/* ---------- Pages ---------- */
const PAGES = ["dashboard", "enquiries", "feedback", "gallery", "faqs", "details", "admins"];
function route() {
  const p = PAGES.includes(location.hash.slice(1)) ? location.hash.slice(1) : "dashboard";
  PAGES.forEach(x => { $("#" + x).hidden = x !== p; });
  document.querySelectorAll(".side nav a").forEach(a => {
    const on = a.hash === "#" + p;
    a.classList.toggle("on", on);
    if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  drawBadge();
  scrollTo(0, 0);
}
addEventListener("hashchange", route);
$("#viewSite").href = SITE_URL;

/* ---------- Enquiries ---------- */
const FEEDBACK = "Customer Feedback";
let everything = [], leads = [], filter = "all", max = 500, openLead = null, stopLeads;
const when = t => t ? t.toDate().toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }) : "Just now";
const digits = m => { const d = (m || "").replace(/\D/g, "").slice(-10); return d.length === 10 ? d : ""; };
/* "Label: value" lines; any other line continues the value above it */
const rowsOf = l => l.details.split("\n").reduce((out, line) => {
  const m = line.match(/^([A-Z][^:]{0,40}): (.*)$/);
  if (m) out.push([m[1], m[2]]);
  else if (line && out.length) out.at(-1)[1] += "\n" + line;
  else if (line) out.push(["Details", line]);
  return out;
}, []);

function watchLeads() {
  stopLeads?.();
  stopLeads = onSnapshot(query(collection(db, "leads"), orderBy("createdAt", "desc"), limit(max)), s => {
    everything = s.docs.map(d => ({ id: d.id, ...d.data() }));
    leads = everything.filter(l => l.form !== FEEDBACK);
    $("#more").hidden = everything.length < max;
    drawLeads(); drawDashboard(); drawFeedback();
  }, e => toast(explain(e), true));
}
// The sidebar number counts enquiries not looked at yet on this device.
let seen = new Set();
try { seen = new Set(JSON.parse(localStorage.getItem("zssSeenLeads")) || []); } catch {}
function markSeen(list) {
  const add = list.filter(l => !seen.has(l.id));
  if (!add.length) return;
  add.forEach(l => seen.add(l.id));
  try { localStorage.setItem("zssSeenLeads", JSON.stringify([...seen].slice(-3000))); } catch {}
}
function drawBadge() {
  if (!$("#app").hidden && !$("#enquiries").hidden && !document.hidden) markSeen(leads);
  const n = leads.filter(l => l.status === "new" && !seen.has(l.id)).length;
  $("#newBadge").textContent = n; $("#newBadge").hidden = !n;
}
document.addEventListener("visibilitychange", drawBadge);
function drawLeads() {
  const count = k => leads.filter(l => l.status === k).length;
  drawBadge();
  $("#statusTabs").replaceChildren(...[["all", "All"], ...Object.entries(STATUS)].map(([k, t]) => {
    const b = el("button", { type: "button", textContent: `${t} (${k === "all" ? leads.length : count(k)})`, onclick: () => { filter = k; drawLeads(); } });
    b.setAttribute("aria-pressed", filter === k);
    return b;
  }));
  const q = $("#search").value.trim().toLowerCase();
  const list = leads.filter(l => (filter === "all" || l.status === filter) && (!q || `${l.form} ${l.details} ${l.note || ""}`.toLowerCase().includes(q)));
  $("#leadRows").replaceChildren(...list.map(l => {
    const m = digits(l.mobile), acts = el("div", { className: "acts" });
    if (m) {
      const c = el("a", { className: "icon-btn", href: "tel:+91" + m }, icon("phone"));
      const w = el("a", { className: "icon-btn", href: "https://wa.me/91" + m, target: "_blank", rel: "noopener" }, icon("whatsapp-logo"));
      c.setAttribute("aria-label", "Call " + (l.name || m));
      w.setAttribute("aria-label", "WhatsApp " + (l.name || m));
      acts.append(c, w);
    }
    const tr = el("tr", {},
      el("td", { textContent: when(l.createdAt) }),
      el("td", {}, el("button", { type: "button", className: "name", textContent: l.name || "No name given" }), el("small", { textContent: l.mobile || "" })),
      el("td", {}, l.loan || l.form, el("small", { textContent: l.loan ? l.form : "" })),
      el("td", {}, el("span", { className: "st " + l.status, textContent: STATUS[l.status] || l.status })),
      el("td", {}, acts));
    tr.addEventListener("click", e => { if (!e.target.closest("a")) showLead(l); });
    return tr;
  }));
  $("#leadEmpty").hidden = !!list.length;
  $("#leadEmpty").textContent = leads.length ? "No enquiry matches this filter." : "No enquiries yet. They will appear here as soon as someone fills a form on the website.";
}
$("#search").addEventListener("input", drawLeads);
$("#more").addEventListener("click", () => { max += 500; watchLeads(); });

$("#dStatus").append(...Object.entries(STATUS).map(([k, t]) => new Option(t, k)));
function showLead(l) {
  openLead = l;
  markSeen([l]); drawBadge();
  $("#dName").textContent = l.name || "No name given";
  $("#dMeta").textContent = `${l.form}, ${when(l.createdAt)}`;
  $("#dDetails").replaceChildren(...rowsOf(l).flatMap(([k, v]) => [el("dt", { textContent: k }), el("dd", { textContent: v })]));
  $("#dStatus").value = l.status;
  $("#dNote").value = l.note || "";
  $("#dFollow").value = l.followUp || "";
  const m = digits(l.mobile);
  $("#dCall").hidden = $("#dWa").hidden = !m;
  $("#dCall").href = "tel:+91" + m;
  $("#dWa").href = "https://wa.me/91" + m;
  $("#leadDialog").showModal();
}
const leadRef = () => doc(db, "leads", openLead.id);
$("#dSave").addEventListener("click", async e => {
  const change = { status: $("#dStatus").value, note: $("#dNote").value.trim(), followUp: $("#dFollow").value, updatedAt: serverTimestamp() };
  if (await run(e.currentTarget, () => updateDoc(leadRef(), change), "Saved")) $("#leadDialog").close();
});
$("#dDelete").addEventListener("click", async e => {
  if (!confirm(`Delete the enquiry from ${openLead.name || "this person"}? This cannot be undone.`)) return;
  if (await run(e.currentTarget, () => deleteDoc(leadRef()), "Enquiry deleted")) $("#leadDialog").close();
});
$("#csv").addEventListener("click", e => run(e.currentTarget, async () => {
  const all = (await getDocs(query(collection(db, "leads"), orderBy("createdAt", "desc")))).docs.map(d => d.data());
  // a leading ' stops Excel from running text typed by a visitor as a formula
  const cell = v => `"${String(v ?? "").replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;
  const lines = [["Received", "Name", "Mobile", "Loan", "Form", "Status", "Follow up", "Note", "All details"],
    ...all.map(l => [when(l.createdAt), l.name, l.mobile, l.loan, l.form, STATUS[l.status], l.followUp, l.note, l.details])];
  const url = URL.createObjectURL(new Blob(["\ufeff" + lines.map(r => r.map(cell).join(",")).join("\r\n")], { type: "text/csv" }));
  el("a", { href: url, download: `zss-enquiries-${new Date().toLocaleDateString("en-CA")}.csv` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}, "File downloaded"));

document.querySelectorAll("[data-add-lead]").forEach(b => b.addEventListener("click", () => { $("#addForm").reset(); $("#addDialog").showModal(); }));
$("#addForm").addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target.elements, v = n => f[n].value.trim();
  const details = [["Name", v("name")], ["Mobile", v("mobile")], ["Loan type", v("loan")], ["City", v("city")], ["Details", v("msg")]].filter(x => x[1]).map(x => x.join(": ")).join("\n");
  if (await run(e.target.querySelector("button"), () => addDoc(collection(db, "leads"), { form: "Added by admin", name: v("name"), mobile: v("mobile"), loan: v("loan"), details, status: "new", createdAt: serverTimestamp() }), "Enquiry added")) $("#addDialog").close();
});

/* ---------- Dashboard ---------- */
const ymd = d => d.toLocaleDateString("en-CA");
const nice = s => new Date(s + "T00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const none = t => el("p", { textContent: t });
function leadRow(l, right) {
  const b = el("button", { type: "button" }, el("span", {}, el("b", { textContent: l.name || "No name given" }), el("small", { textContent: l.loan || l.form })), right);
  b.addEventListener("click", () => showLead(l));
  return b;
}
function drawDashboard() {
  const now = new Date(), today = ymd(now), ms = l => l.createdAt ? l.createdAt.toMillis() : Date.now();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const open = l => l.status === "new" || l.status === "contacted";
  const due = leads.filter(l => l.followUp && l.followUp <= today && open(l)).sort((a, b) => a.followUp.localeCompare(b.followUp));
  $("#today").textContent = now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const fig = (n, label, to, hot) => {
    const a = el("a", { href: "#enquiries", className: hot && n ? "hot" : "" }, el("b", { textContent: n.toLocaleString("en-IN") }), label);
    a.addEventListener("click", () => { filter = to; $("#search").value = ""; drawLeads(); });
    return a;
  };
  const st = k => leads.filter(l => l.status === k).length;
  $("#figures").replaceChildren(fig(st("new"), "New, not contacted yet", "new", true), fig(st("contacted"), "Contacted", "contacted"),
    fig(st("approved"), "Approved", "approved"), fig(leads.filter(l => ms(l) >= monthStart).length, "Received this month", "all"));
  $("#dueList").replaceChildren(...(due.length ? due.slice(0, 8).map(l => leadRow(l, el("span", { className: l.followUp < today ? "late" : "", textContent: l.followUp < today ? "Late, " + nice(l.followUp) : "Today" }))) :
    [none("Nothing due. Set a follow-up date inside any enquiry.")]));
  $("#lastList").replaceChildren(...(leads.length ? leads.slice(0, 6).map(l => leadRow(l, el("span", { className: "st " + l.status, textContent: STATUS[l.status] || l.status }))) : [none("No enquiries yet.")]));
  const count = {};
  leads.filter(l => ms(l) > Date.now() - 30 * 864e5).forEach(l => { const k = l.loan || "Not mentioned"; count[k] = (count[k] || 0) + 1; });
  const top = Object.entries(count).sort((a, b) => b[1] - a[1]);
  $("#loanList").replaceChildren(...(top.length ? top.map(([k, n]) => el("div", {}, el("span", { textContent: k }), el("b", { textContent: n }))) : [none("No enquiries in the last 30 days.")]));
}

/* ---------- Feedback ---------- */
function drawFeedback() {
  const list = everything.filter(l => l.form === FEEDBACK).map(l => {
    const r = Object.fromEntries(rowsOf(l));
    return { l, stars: parseInt(r.Rating) || 0, text: r.Comment || "" };
  });
  const rated = list.filter(x => x.stars);
  $("#fbSummary").textContent = !list.length ? "Feedback from the website form comes here." :
    `${list.length} received` + (rated.length ? `, average ${(rated.reduce((s, x) => s + x.stars, 0) / rated.length).toFixed(1)} out of 5` : "");
  $("#fbList").replaceChildren(...(list.length ? list.map(({ l, stars, text }) => {
    const b = el("button", { type: "button", className: "btn danger", textContent: "Delete" });
    b.onclick = () => { if (confirm("Delete this feedback? This cannot be undone.")) run(b, () => deleteDoc(doc(db, "leads", l.id)), "Feedback deleted"); };
    return el("article", { className: "card" },
      el("header", {}, el("span", {}, el("b", { textContent: l.name || "No name given" }), ` ${l.mobile || ""}`), el("span", { className: "rate", textContent: stars ? `${stars} out of 5` : "No rating" })),
      el("p", { textContent: text }), el("header", { style: "margin:12px 0 0;align-items:center" }, el("small", { textContent: when(l.createdAt) }), b));
  }) : [el("p", { className: "card empty", textContent: "No feedback yet." })]));
}

/* ---------- FAQ ---------- */
let siteFaqs = [], savedFaqs = null, faqDirty = false;
function faqRow(f = { q: "", a: "" }) {
  const row = el("div", { className: "card faq-row" });
  const btn = (name, label, fn) => { const b = el("button", { type: "button", className: "icon-btn", onclick: fn }, icon(name)); b.setAttribute("aria-label", label); return b; };
  row.append(
    el("label", {}, "Question ", el("input", { value: f.q, maxLength: 200, required: true })),
    el("label", {}, "Answer ", el("textarea", { value: f.a, rows: 3, maxLength: 1000, required: true })),
    el("div", { className: "acts" },
      btn("arrow-up", "Move up", () => { row.previousElementSibling?.before(row); faqDirty = true; }),
      btn("arrow-down", "Move down", () => { row.nextElementSibling?.after(row); faqDirty = true; }),
      btn("trash", "Delete question", () => { row.remove(); faqDirty = true; })));
  return row;
}
function drawFaqs() { if (!faqDirty) $("#faqRows").replaceChildren(...(savedFaqs || siteFaqs).map(faqRow)); }
$("#faqForm").addEventListener("input", () => { faqDirty = true; });
$("#faqAdd").addEventListener("click", () => { const r = faqRow(); $("#faqRows").append(r); faqDirty = true; r.querySelector("input").focus(); });
$("#faqForm").addEventListener("submit", e => {
  e.preventDefault();
  const list = [...$("#faqRows").children].map(r => ({ q: r.querySelector("input").value.trim(), a: r.querySelector("textarea").value.trim() })).filter(f => f.q && f.a);
  if (!list.length) return toast("Keep at least one question.", true);
  run(e.target.querySelector(".save-bar button"), () => setDoc(publicDoc, { faqs: list }, { merge: true }).then(() => { faqDirty = false; }), "FAQ saved. The website is updated.");
});

/* ---------- Admins ---------- */
function watchAdmins() {
  return onSnapshot(collection(db, "admins"), s => {
    const me = auth.currentUser;
    const rows = s.docs.map(d => ({ id: d.id, ...d.data() }));
    if (!rows.some(r => r.id === me?.uid)) rows.unshift({ id: me?.uid, name: me?.displayName || "Owner", email: me?.email });
    $("#adminList").replaceChildren(...rows.map(r => {
      const info = el("span", {}, el("b", { textContent: r.name || "Admin" }), el("small", { textContent: r.email || "Google account" }));
      if (r.id === me?.uid) return el("div", {}, info, el("span", { textContent: "You" }));
      const b = el("button", { type: "button", className: "btn danger", textContent: "Remove" });
      b.onclick = () => { if (confirm(`Remove ${r.name || "this admin"}? They will not be able to open the panel.`)) run(b, () => deleteDoc(doc(db, "admins", r.id)), "Admin removed"); };
      return el("div", {}, info, b);
    }));
  }, e => toast(explain(e), true));
}
const addAdmin = (uid, name, email) => setDoc(doc(db, "admins", uid), { name, email, addedAt: serverTimestamp() });
$("#adminForm").addEventListener("submit", e => {
  e.preventDefault();
  const f = e.target, v = f.elements;
  if (v.pass.value !== v.pass2.value) return toast("The two passwords do not match.", true);
  run(f.querySelector("button"), async () => {
    // a second app instance, so the current admin stays signed in
    const tmp = initializeApp(CONFIG, "new-admin"), tmpAuth = getAuth(tmp);
    try {
      if (emu) connectAuthEmulator(tmpAuth, "http://127.0.0.1:9099", { disableWarnings: true });
      const email = v.email.value.trim();
      const { user } = await createUserWithEmailAndPassword(tmpAuth, email, v.pass.value);
      await addAdmin(user.uid, v.name.value.trim(), email);
      f.reset();
    } catch (x) {
      if (x.code === "auth/email-already-in-use") throw new Error("this email already has an account. Ask them to open the panel, sign in, and send you the ID on their screen.");
      if (x.code === "auth/weak-password" || x.code === "auth/password-does-not-meet-requirements") throw new Error("please choose a stronger password.");
      throw x;
    } finally { await signOut(tmpAuth).catch(() => {}); await deleteApp(tmp); }
  }, "Admin created. They can sign in now.");
});
$("#adminIdForm").addEventListener("submit", e => {
  e.preventDefault();
  const f = e.target, v = f.elements;
  run(f.querySelector("button"), () => addAdmin(v.uid.value.trim(), v.name.value.trim(), "").then(() => f.reset()), "Admin added");
});

/* ---------- Gallery ---------- */
let cloud = { cloud: "dqh2jlqza", preset: "zss_gallery" }, hidden = [], sitePhotos = [];
const publicDoc = doc(db, "site", "public");
function photoCard(src, caption, cat, button, off) {
  return el("article", { className: "ph-card" + (off ? " off" : "") },
    el("img", { src, alt: caption, loading: "lazy" }),
    el("div", {}, el("span", {}, el("b", { textContent: caption }), el("small", { textContent: cat })), button));
}
function drawSitePhotos() {
  $("#sitePhotos").replaceChildren(...sitePhotos.map(p => {
    const off = hidden.includes(p.src);
    const b = el("button", { className: "btn", textContent: off ? "Show again" : "Hide" });
    b.onclick = () => run(b, () => setDoc(publicDoc, { hiddenPhotos: off ? arrayRemove(p.src) : arrayUnion(p.src) }, { merge: true }),
      off ? "Photo is back on the website" : "Photo hidden from the website");
    return photoCard(SITE_URL + p.thumb, p.caption, p.cat.split(" ").map(c => CATS[c] || c).join(", "), b, off);
  }));
}
function watchGallery() {
  return onSnapshot(query(collection(db, "gallery"), orderBy("createdAt", "desc")), s => {
    if (s.empty) return $("#myPhotos").replaceChildren(el("p", { className: "hint", textContent: "No photos added yet." }));
    $("#myPhotos").replaceChildren(...s.docs.map(d => {
      const p = d.data(), b = el("button", { className: "btn danger", textContent: "Delete" });
      b.onclick = () => { if (confirm(`Remove "${p.caption}" from the website?`)) run(b, () => deleteDoc(d.ref), "Photo removed from the website"); };
      return photoCard(p.url.replace("/upload/", "/upload/f_auto,q_auto,c_limit,w_500/"), p.caption, CATS[p.cat], b);
    }));
  }, e => toast(explain(e), true));
}
$("#uploadForm").addEventListener("submit", e => {
  e.preventDefault();
  const f = e.target, files = [...f.photos.files], state = $("#uploadState");
  const big = files.find(x => x.size > 10 * 1024 * 1024);
  if (big) return toast(`${big.name} is larger than 10 MB. Please choose a smaller photo.`, true);
  const caption = f.caption.value.trim(), cat = f.cat.value;
  run(f.querySelector(".primary"), async () => {
    try {
      for (const [i, file] of files.entries()) {
        state.textContent = `Uploading ${i + 1} of ${files.length}…`;
        const body = new FormData();
        body.append("file", file);
        body.append("upload_preset", cloud.preset);
        const r = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud.cloud)}/image/upload`, { method: "POST", body });
        const d = await r.json();
        if (!r.ok) throw new Error(`Cloudinary: ${d.error?.message || r.status}. Check "Photo upload setup" below.`);
        await addDoc(collection(db, "gallery"), { url: d.secure_url, w: d.width, h: d.height, caption, cat, createdAt: serverTimestamp() });
      }
      f.reset();
    } finally { state.textContent = ""; }
  }, files.length > 1 ? `${files.length} photos added` : "Photo added");
});
$("#cloudForm").addEventListener("submit", e => {
  e.preventDefault();
  const f = e.target, v = { cloud: f.cloud.value.trim(), preset: f.preset.value.trim() };
  run(f.querySelector("button"), async () => { await setDoc(doc(db, "private", "cloudinary"), v); cloud = v; }, "Setup saved");
});

/* ---------- Website details ---------- */
const df = $("#detailsForm");
let dirty = false;
function fillDetails(saved) {
  const d = { ...DEFAULTS, ...saved, stats: { ...DEFAULTS.stats, ...saved.stats }, social: { ...saved.social } };
  for (const i of df.querySelectorAll("[name]")) {
    const [a, b] = i.name.split(".");
    i.value = (b ? d[a][b] : d[a]) ?? "";
  }
}
df.addEventListener("input", () => { dirty = true; });
df.addEventListener("submit", e => {
  e.preventDefault();
  const out = { stats: {}, social: {} };
  for (const i of df.querySelectorAll("[name]")) {
    const [a, b] = i.name.split("."), v = i.type === "number" ? +i.value : i.value.trim();
    if (b) out[a][b] = v; else out[a] = v;
  }
  run(df.querySelector(".primary"), () => setDoc(publicDoc, out, { merge: true }).then(() => { dirty = false; }), "Saved. The website is updated.");
});
addEventListener("beforeunload", e => { if (dirty || faqDirty) e.preventDefault(); });

/* ---------- Start after sign-in ---------- */
function start() {
  max = 500; dirty = false; faqDirty = false;
  watchLeads();
  stops.push(() => stopLeads?.(), watchGallery(), watchAdmins(), onSnapshot(publicDoc, s => {
    const d = s.data() || {};
    hidden = d.hiddenPhotos || [];
    savedFaqs = d.faqs || null;
    drawSitePhotos(); drawFaqs();
    if (!dirty) fillDetails(d);
  }, e => toast(explain(e), true)));
  const cf = $("#cloudForm");
  getDoc(doc(db, "private", "cloudinary")).then(s => { if (s.exists()) cloud = s.data(); }).catch(() => {})
    .finally(() => { cf.cloud.value = cloud.cloud; cf.preset.value = cloud.preset; });
  fetch("site-faqs.json").then(r => r.json()).then(l => { siteFaqs = l; drawFaqs(); }).catch(() => {});
  fetch("site-photos.json").then(r => r.json()).then(l => { sitePhotos = l; drawSitePhotos(); })
    .catch(() => toast("Could not load the original photos.", true));
}
onAuthStateChanged(auth, enter); // last, so everything above is ready
