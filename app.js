const storageKey = "idea-kiln-state-v1";

const fields = {
  ideaTitle: document.querySelector("#ideaTitle"),
  audience: document.querySelector("#audience"),
  hook: document.querySelector("#hook"),
  promise: document.querySelector("#promise"),
  useful: document.querySelector("#useful"),
  fun: document.querySelector("#fun"),
  novel: document.querySelector("#novel"),
  ship: document.querySelector("#ship")
};

const scoreEl = document.querySelector("#score");
const meterFill = document.querySelector("#meterFill");
const scoreLabel = document.querySelector("#scoreLabel");
const slugEl = document.querySelector("#slug");
const chipsEl = document.querySelector("#chips");
const briefOutput = document.querySelector("#briefOutput");
const saveState = document.querySelector("#saveState");
const copyBrief = document.querySelector("#copyBrief");
const resetBrief = document.querySelector("#resetBrief");

const defaults = {
  ideaTitle: "Idea Kiln",
  audience: "Daily App Junky builder",
  hook: "Score rough ideas by usefulness, fun, novelty, and shippability before picking the next prototype.",
  promise: "A browser-only workspace that creates a copyable prototype brief and repo slug.",
  useful: 8,
  fun: 6,
  novel: 6,
  ship: 9
};

let state = loadState();

function loadState() {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(storageKey)) };
  } catch {
    return { ...defaults };
  }
}

function save() {
  localStorage.setItem(storageKey, JSON.stringify(state));
  saveState.textContent = "Saved locally";
}

function slugify(value) {
  const clean = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 42);
  return `app-junky-${clean || "daily-spark"}`;
}

function readiness() {
  const useful = Number(state.useful);
  const fun = Number(state.fun);
  const novel = Number(state.novel);
  const ship = Number(state.ship);
  return Math.round(useful * 2.6 + fun * 2.2 + novel * 2 + ship * 3.2);
}

function labelFor(score) {
  if (score >= 82) return "Hot enough to ship today.";
  if (score >= 66) return "Strong prototype candidate.";
  if (score >= 50) return "Promising, but needs a sharper hook.";
  return "Still raw. Add focus before building.";
}

function chips() {
  const result = [];
  if (state.ship >= 8) result.push("fast ship");
  if (state.useful >= 8) result.push("useful");
  if (state.fun >= 8) result.push("playful");
  if (state.novel >= 8) result.push("fresh angle");
  if (readiness() >= 82) result.push("daily pick");
  return result.length ? result : ["needs shaping"];
}

function brief() {
  const slug = slugify(state.ideaTitle);
  return [
    `${state.ideaTitle || "Untitled idea"} prototype brief`,
    "",
    `Repo slug: ${slug}`,
    `Type: ${Number(state.fun) >= Number(state.useful) ? "game or playful app" : "useful tool"}`,
    `Readiness: ${readiness()}/100`,
    "",
    "Audience:",
    state.audience || "Not defined yet.",
    "",
    "Core hook:",
    state.hook || "Not defined yet.",
    "",
    "Prototype promise:",
    state.promise || "Not defined yet.",
    "",
    "Scores:",
    `- Useful: ${state.useful}/10`,
    `- Fun: ${state.fun}/10`,
    `- Novel: ${state.novel}/10`,
    `- Shippable today: ${state.ship}/10`,
    "",
    "GitHub Pages notes:",
    "- Static files only",
    "- Relative paths",
    "- Deploy from branch: main",
    "- Folder: /(root)"
  ].join("\n");
}

function render() {
  Object.entries(fields).forEach(([key, field]) => {
    field.value = state[key];
  });

  const score = readiness();
  const slug = slugify(state.ideaTitle);
  scoreEl.textContent = score;
  meterFill.style.width = `${score}%`;
  scoreLabel.textContent = labelFor(score);
  slugEl.textContent = slug;
  briefOutput.textContent = brief();
  chipsEl.innerHTML = "";
  chips().forEach((chip) => {
    const span = document.createElement("span");
    span.className = "chip";
    span.textContent = chip;
    chipsEl.append(span);
  });
}

Object.entries(fields).forEach(([key, field]) => {
  field.addEventListener("input", () => {
    state[key] = field.type === "range" ? Number(field.value) : field.value.trim();
    save();
    render();
  });
});

copyBrief.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(brief());
    copyBrief.textContent = "Copied";
    setTimeout(() => {
      copyBrief.textContent = "Copy Brief";
    }, 1200);
  } catch {
    briefOutput.focus();
  }
});

resetBrief.addEventListener("click", () => {
  state = { ...defaults };
  save();
  render();
});

render();
