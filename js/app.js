// All four scripts run after the HTML is ready. This file starts the page.
const get = id => document.getElementById(id);
let current = null;
const message = get("saveMessage");

// Each card is a link. Only percentages and target information appear on this page.
function dashboard() {
  let attended = 0, held = 0;
  get("cards").replaceChildren();
  for (const item of subjects) {
    attended += item.attended;
    held += item.held;
    const card = document.createElement("a");
    card.href = "#subject/" + item.id;
    card.className = "card";
    card.innerHTML = '<div class="row"><strong></strong><span class="arrow" aria-hidden="true">↗</span></div>' +
      '<div class="score"></div><div class="track"><div class="progress"></div></div><div class="row"><small></small><span class="badge"></span></div>';
    card.querySelector("strong").textContent = item.name;
    card.querySelector(".score").textContent = percent(item.attended,item.held);
    card.querySelector("small").textContent = item.goal + "% target";
    card.querySelector(".progress").style.width = (100*item.attended/item.held) + "%";
    const onTarget = 100 * item.attended >= item.goal * item.held;
    const badge = card.querySelector(".badge");
    badge.textContent = onTarget ? "On target" : "Below target";
    if (!onTarget) badge.classList.add("low");
    get("cards").append(card);
  }
  get("empty").hidden = subjects.length > 0 || blocked;
  get("overallRate").textContent = held ? percent(attended,held) : "—";
  get("overallBar").style.width = held ? 100 * attended / held + "%" : "0%";
  get("summary").textContent = held
    ? "Across " + subjects.length + (subjects.length === 1 ? " saved subject" : " saved subjects")
    : "Ready for your first class?";
}

function fill(record) {
  get("subject").value = record.name;
  for (const id of ["attended","held","goal"]) get(id).value = record[id];
  get("missed").value = 1;
  get("extra").max = 10;
  get("extra").value = get("thenCount").value = 3;
  message.textContent = "";
  update();
}

// The part of the address after # chooses the page. Browser Back works too.
function route() {
  clearTalk();
  loadSubjects();
  current = subjects.find(item => location.hash === "#subject/" + item.id);
  const isHome = !current && location.hash !== "#new";
  get("dashboard").hidden = !isHome;
  get("subjectPage").hidden = isHome;
  if (isHome) {
    dashboard();
    document.title = "ClassMeter | My subjects";
    get("homeTitle").focus();
  } else {
    get("notice").textContent = "";
    get("title").textContent = current ? current.name : "Add a subject";
    document.title = get("title").textContent + " | ClassMeter";
    get("sample").hidden = !!current;
    get("cancel").hidden = get("remove").hidden = !current;
    get("save").textContent = current ? "Save changes" : "Save subject";
    get("save").disabled = get("remove").disabled = blocked;
    fill(current || {name:"", attended:"", held:"", goal:75});
    if (blocked) message.textContent = "Storage unavailable. Saving is disabled to protect your data.";
    get("title").focus();
  }
  window.scrollTo(0,0);
}

get("talkPip").onclick = talkToPip;

// Wire up the attendance controls and keep the slider and number field in sync.
get("minus").onclick = () => stepMissed(-1);
get("plus").onclick = () => stepMissed(1);
get("subjectPage").addEventListener("input", event => {
  if (event.target.id === "extra") get("thenCount").value = get("extra").value;
  if (event.target.id === "thenCount") {
    const n = get("thenCount").valueAsNumber;
    if (Number.isInteger(n) && n >= 0 && n <= 100000) {
      get("extra").max = Math.max(10,n);
      get("extra").value = n;
    }
  }
  if (!blocked && !["missed","extra","thenCount"].includes(event.target.id)) message.textContent = "";
  update();
});
get("sample").onclick = () => fill({name:get("subject").value, attended:32, held:40, goal:75});
get("cancel").onclick = () => fill(current);

// Only saving or deleting writes a new subject list.
let toastTimer;
get("save").onclick = () => {
  const name = get("subject").value.trim();
  if (!name) {
    message.textContent = "Enter a subject name.";
    get("subject").focus();
    return;
  }
  if (!update()) {
    message.textContent = "Enter valid attendance numbers and a target.";
    return;
  }
  if (subjects.some(item => item !== current && item.name.toLowerCase() === name.toLowerCase())) {
    message.textContent = "That name is already saved. Choose another name.";
    return;
  }
  let id = current ? current.id : Date.now();
  while (!current && subjects.some(item => item.id === id)) id++;
  const record = {id, name, attended:get("attended").valueAsNumber,
    held:get("held").valueAsNumber, goal:get("goal").valueAsNumber};
  const next = current ? subjects.map(item => item === current ? record : item) : [...subjects, record];
  if (!saveList(next)) return;
  if (!current) location.replace("#subject/" + id);
  else {
    current = record;
    get("title").textContent = name;
    document.title = name + " | ClassMeter";
  }
  message.textContent = "Saved.";
  const toast = get("toast");
  toast.hidden = false;
  toast.className = "pop";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.hidden = true, 1700);
};

get("remove").onclick = () => {
  if (!confirm("Delete " + current.name + "?")) return;
  if (!saveList(subjects.filter(item => item !== current))) return;
  get("notice").textContent = current.name + " deleted.";
  location.replace("#home");
};

// Start with the device's motion preference. The button overrides it for this visit.
let moving = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function setMotion() {
  document.body.className = moving ? "moving" : "paused";
  get("motion").textContent = moving ? "Pause motion" : "Play motion";

  // SVG images have their own styles. The fragment selects the paused drawing.
  const state = moving ? "" : "#still";
  get("landscape").src = "assets/landscape.svg" + state;
  get("detailPip").src = "assets/pip.svg" + state;
  get("homePip").src = "assets/pip.svg" + state;
}

get("overview").onmouseenter = () => {
  if (moving) get("homePip").src = "assets/pip.svg#excited";
};
get("overview").onmouseleave = () => {
  if (moving) get("homePip").src = "assets/pip.svg";
};

get("motion").onclick = () => {
  moving = !moving;
  setMotion();
};

// Run once on page load and again when the user navigates.
setMotion();
window.addEventListener("hashchange", route);
route();
