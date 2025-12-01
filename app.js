// app.js

// Config: fishing-themed surprises for each day
const SURPRISES = [
  { title: "Premium Fishing Line", emoji: "🧵", desc: "A strong spool for casting far and reeling steady." },
  { title: "Triple-Treble Lure", emoji: "🎣", desc: "Flashy swimmer with irresistible wobble." },
  { title: "Worm Rig", emoji: "🪱", desc: "Classic finesse setup for finicky bites." },
  { title: "Soft Plastics Pack", emoji: "🫙", desc: "Versatile baits for varied water conditions." },
  { title: "Feathered Fly", emoji: "🪶", desc: "Light and precise for fly anglers." },
  { title: "Tackle Box", emoji: "🧰", desc: "Compact organizer for essentials." },
  { title: "Steel Leader", emoji: "🧷", desc: "Protects against toothy predators." },
  { title: "Landing Net", emoji: "🕸️", desc: "Gentle catch-and-release tool." },
  { title: "Float Set", emoji: "⚪", desc: "Keep your bait in the strike zone." },
  { title: "Spoon Lure", emoji: "🥄", desc: "Classic flash for deep jigging." },
  { title: "Bobber", emoji: "🔴", desc: "Simple and effective indicator." },
  { title: "Hook Assortment", emoji: "🪝", desc: "Sizes for every scenario." },
  { title: "Gold Spoon", emoji: "🥇", desc: "Shimmer that screams 'bite me'." },
  { title: "Helgramite", emoji: "🪰", desc: "A natural-looking river killer." },
  { title: "Hook Remover", emoji: "🛠️", desc: "Quick and safe release." },
  { title: "Gear Case", emoji: "🧳", desc: "Carry it all, keep it dry." },
  { title: "Treble Hook", emoji: "⚓", desc: "Secure hookups on aggressive strikes." },
  { title: "Jar Bait", emoji: "🫙", desc: "Stinky, sticky, oh-so-fishy." },
  { title: "Mini Lure Box", emoji: "📦", desc: "Pocket-sized and practical." },
  { title: "Squid Soft Bait", emoji: "🦑", desc: "Wiggly tentacles for curious fish." },
  { title: "Camp Mug", emoji: "☕", desc: "Warm hands, warmer heart." },
  { title: "Tackle Glue", emoji: "🧪", desc: "Fix, seal, and fish." },
  { title: "Minnow Soft Bait", emoji: "🐟", desc: "Natural profile, smooth swim." },
  { title: "Fishing Reel", emoji: "🌀", desc: "Silky drag and solid build." },
];

// Doors logic: Dec 1..24 (month is 0-indexed in JS)
const START_MONTH = 11; // December
const START_DAY = 1;
const END_DAY = 24;

const els = {
  calendar: document.getElementById("calendar"),
  modal: document.getElementById("doorModal"),
  modalTitle: document.getElementById("modalTitle"),
  modalContent: document.getElementById("modalContent"),
  modalClose: document.getElementById("modalClose"),
  modalOk: document.getElementById("modalOk"),
  testingMode: document.getElementById("testingMode"),
  resetBtn: document.getElementById("resetCalendar"),
  dateRule: document.getElementById("dateRule"),
};

// Persist open state
const storageKey = "fishing-advent-opened";
function getOpened() {
  try { return JSON.parse(localStorage.getItem(storageKey)) || []; }
  catch { return []; }
}
function setOpened(arr) {
  localStorage.setItem(storageKey, JSON.stringify(arr));
}

function isDoorUnlocked(day, testing) {
  if (testing) return true;
  const now = new Date();
  const inDecember = now.getMonth() === START_MONTH;
  const currentDay = now.getDate();
  return inDecember && day <= Math.min(currentDay, END_DAY);
}

function createDoor(dayIndex) {
  const day = dayIndex + 1;
  const s = SURPRISES[dayIndex];
  const door = document.createElement("button");
  door.className = "door";
  door.type = "button";
  door.setAttribute("aria-label", `Open door ${day}: ${s.title}`);
  door.dataset.day = String(day);

  door.innerHTML = `
    <div class="door-number">${day}</div>
    <div class="door-art" aria-hidden="true">${s.emoji}</div>
    <div class="door-title">${s.title}</div>
  `;

  return door;
}

function renderCalendar() {
  els.calendar.innerHTML = "";
  const opened = new Set(getOpened());
  const testing = els.testingMode.checked;

  SURPRISES.forEach((_, i) => {
    const door = createDoor(i);
    const day = i + 1;
    const unlocked = isDoorUnlocked(day, testing);
    if (!unlocked) door.classList.add("locked");
    if (opened.has(day)) door.classList.add("opened");

    door.addEventListener("click", () => {
      if (!unlocked) {
        pulse(door);
        return;
      }
      if (!opened.has(day)) {
        opened.add(day);
        setOpened([...opened]);
        door.classList.add("opened");
      }
      openModal(day);
    });

    els.calendar.appendChild(door);
  });
}

function pulse(el) {
  el.animate([{ transform: 'scale(1)' }, { transform: 'scale(0.97)' }, { transform: 'scale(1)' }], {
    duration: 250,
    easing: 'ease-out'
  });
}

function openModal(day) {
  const s = SURPRISES[day - 1];
  els.modalTitle.textContent = `Day ${day}: ${s.title}`;
  els.modalContent.innerHTML = `
    <div class="surprise">
      <div class="icon">${s.emoji}</div>
      <div>
        <h3>${s.title}</h3>
        <p>${s.desc}</p>
      </div>
    </div>
  `;
  els.modal.showModal();
}

function closeModal() {
  if (els.modal.open) els.modal.close();
}

// Events
els.modalClose.addEventListener("click", closeModal);
els.modalOk.addEventListener("click", closeModal);
els.testingMode.addEventListener("change", () => {
  els.dateRule.textContent = els.testingMode.checked
    ? "Testing mode: doors can be opened anytime."
    : "Doors unlock daily from Dec 1–24.";
  renderCalendar();
});
els.resetBtn.addEventListener("click", () => {
  localStorage.removeItem(storageKey);
  renderCalendar();
});

// Close modal on backdrop click or Escape
els.modal.addEventListener("click", (e) => {
  const rect = els.modal.getBoundingClientRect();
  const isBackdropClick = e.clientX < rect.left || e.clientX > rect.right ||
                          e.clientY < rect.top || e.clientY > rect.bottom;
  if (isBackdropClick) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

// Init
renderCalendar();
