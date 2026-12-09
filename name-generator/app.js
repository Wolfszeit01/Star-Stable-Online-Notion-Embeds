
const DATA_URL =
  "https://wolfszeit01.github.io/Star-Stable-Online-Notion-Embeds/name-generator/names.json";

const firstSelect = document.getElementById("first-part");
const secondSelect = document.getElementById("second-part");
const allowSingle = document.getElementById("allow-single");
const nameDisplay = document.getElementById("horse-name");
const message = document.getElementById("message");

let firstNames = [];
let secondNames = [];

async function loadNames() {
  try {
    const response = await fetch(DATA_URL + "?t=" + Date.now());

    if (!response.ok) {
      throw new Error("Namensliste konnte nicht geladen werden.");
    }

    const data = await response.json();

    firstNames = data.first || [];
    secondNames = data.second || [];

    firstNames.forEach(name => {
      firstSelect.add(new Option(name, name));
    });

    secondNames.forEach(name => {
      if (name !== "") {
        secondSelect.add(new Option(name, name));
      }
    });

    generateName();
  } catch (error) {
    message.textContent = "Die Namensliste konnte nicht geladen werden.";
    console.error(error);
  }
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function generateName() {
  if (!firstNames.length || !secondNames.length) {
    return;
  }

  const first =
    firstSelect.value === "random"
      ? randomItem(firstNames)
      : firstSelect.value;

  let second;

  if (secondSelect.value === "random") {
    const available = allowSingle.checked
      ? secondNames
      : secondNames.filter(name => name !== "");

    second = randomItem(available);
  } else {
    second = secondSelect.value;
  }

  if (!allowSingle.checked && second === "") {
    second = randomItem(secondNames.filter(name => name !== ""));
  }

  nameDisplay.textContent = first + second;
  message.textContent = "";
}

document.getElementById("generate").addEventListener("click", generateName);

document.getElementById("copy").addEventListener("click", async () => {
  const name = nameDisplay.textContent;

  if (!name || name === "Noch kein Name generiert") {
    return;
  }

  try {
    await navigator.clipboard.writeText(name);
    message.textContent = "Name kopiert!";
  } catch {
    message.textContent = "Kopieren ist nicht möglich.";
  }
});

allowSingle.addEventListener("change", () => {
  if (!allowSingle.checked && secondSelect.value === "") {
    secondSelect.value = "random";
  }
  generateName();
});

firstSelect.addEventListener("change", generateName);
secondSelect.addEventListener("change", generateName);

loadNames();
