
const horseName = document.getElementById("horse-name");
console.log("Randomizer JavaScript wurde geladen");
const horseStatus = document.getElementById("horse-status");
const trainingFilter = document.getElementById("training-filter");
const drawButton = document.getElementById("draw-button");
const message = document.getElementById("message");

let horses = [];

async function loadHorses() {
  try {
    const response = await fetch("https://wolfszeit01.github.io/Star-Stable-Online-Notion-Embeds/horses.json?t=" + Date.now());

    if (!response.ok) {
      throw new Error("Pferdedaten konnten nicht geladen werden.");
    }

    const data = await response.json();
    horses = data.horses || [];

    if (horses.length === 0) {
      message.textContent = "Keine gekauften Pferde gefunden.";
      drawButton.disabled = true;
    }
  } catch (error) {
    console.error(error);
    message.textContent = "Pferdedaten konnten nicht geladen werden.";
    drawButton.disabled = true;
  }
}

function drawHorse() {
  let filteredHorses = [...horses];

  const filter = trainingFilter.value;

  if (filter === "maximized") {
    filteredHorses = filteredHorses.filter(
      horse => horse.maximized === true
    );
  }

  if (filter === "not-maximized") {
    filteredHorses = filteredHorses.filter(
      horse => horse.maximized === false
    );
  }

  if (filteredHorses.length === 0) {
    horseName.textContent = "Kein Pferd gefunden";
    horseStatus.textContent = "";
    message.textContent = "Für diesen Trainingsfilter gibt es keine Pferde.";
    return;
  }

  const randomIndex = Math.floor(
    Math.random() * filteredHorses.length
  );

  const horse = filteredHorses[randomIndex];

  horseName.textContent = horse.name;
  horseStatus.textContent = horse.training_status || "Kein Trainingsstatus";
  message.textContent = `${filteredHorses.length} Pferde standen zur Auswahl.`;
}

drawButton.addEventListener("click", drawHorse);

loadHorses();
