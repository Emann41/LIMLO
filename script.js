// The characters Limlo can use
const SETS = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?"
};

// Find the parts of the page we need
const get = (id) => document.getElementById(id);
let currentPassword = "";

// A secure random number from 0 up to (but not including) max
function randomNumber(max) {
  const limit = Math.floor(4294967296 / max) * max;
  const box = new Uint32Array(1);
  do {
    crypto.getRandomValues(box);
  } while (box[0] >= limit); // try again so every choice is equally likely
  return box[0] % max;
}

function pick(text) {
  return text[randomNumber(text.length)];
}

function generate() {
  const length = Number(get("length").value);
  const chosen = Object.keys(SETS).filter((name) => get(name).checked);
  get("message").textContent = "";

  if (chosen.length === 0) {
    currentPassword = "";
    get("password").textContent = "Tick at least one box";
    showStrength(0);
    return;
  }

  const allCharacters = chosen.map((name) => SETS[name]).join("");

  // Start with one character from each ticked type, then fill the rest
  const characters = chosen.map((name) => pick(SETS[name])).slice(0, length);
  while (characters.length < length) {
    characters.push(pick(allCharacters));
  }

  // Shuffle so the first characters are not predictable
  for (let i = characters.length - 1; i > 0; i--) {
    const j = randomNumber(i + 1);
    [characters[i], characters[j]] = [characters[j], characters[i]];
  }

  currentPassword = characters.join("");
  get("password").textContent = currentPassword;
  showStrength(length * Math.log2(allCharacters.length));
}

function showStrength(bits) {
  let label = "-", color = "transparent", width = 0;
  if (bits > 0) { label = "Weak"; color = "#dc2626"; width = 25; }
  if (bits >= 50) { label = "Fair"; color = "#d97706"; width = 50; }
  if (bits >= 70) { label = "Strong"; color = "#65a30d"; width = 75; }
  if (bits >= 90) { label = "Very strong"; color = "#15803d"; width = 100; }
  get("bar").style.width = width + "%";
  get("bar").style.background = color;
  get("strength").textContent = "Strength: " + label;
}

async function copyPassword() {
  if (!currentPassword) return;
  try {
    await navigator.clipboard.writeText(currentPassword);
    get("message").textContent = "Copied!";
  } catch (error) {
    get("message").textContent = "Could not copy. Select the password and copy it yourself.";
  }
}

// Connect the buttons and slider to the code above
get("generate").addEventListener("click", generate);
get("copy").addEventListener("click", copyPassword);
get("length").addEventListener("input", () => {
  get("lengthValue").textContent = get("length").value;
  generate();
});
Object.keys(SETS).forEach((name) => get(name).addEventListener("change", generate));

generate();
// Light and dark mode
function setTheme(dark) {
  document.body.classList.toggle("dark", dark);
  get("theme").textContent = dark ? "☀️ Light" : "🌙 Dark";
}

get("theme").addEventListener("click", () => {
  const dark = !document.body.classList.contains("dark");
  setTheme(dark);
  localStorage.setItem("limlo-theme", dark ? "dark" : "light");
});

setTheme(localStorage.getItem("limlo-theme") === "dark");