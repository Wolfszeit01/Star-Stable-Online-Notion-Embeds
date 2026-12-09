
async function loadSeason() {
  const container = document.getElementById("season-content");

  try {
   const response = await fetch("../season.json?t=" + Date.now());

    if (!response.ok) {
      throw new Error("Season-Daten konnten nicht geladen werden.");
    }

    const data = await response.json();

    if (!data.active) {
      container.innerHTML = `
        <p class="inactive">${data.message}</p>
      `;
      return;
    }

    const progress = Math.min(
      100,
      Math.max(0, data.progress * 100)
    );

    container.innerHTML = `
      <header class="season-header">
        <h2 class="season-title">${data.season}</h2>
        <p class="season-subtitle">Aktuelle Season</p>
      </header>

      <section class="stat">
        <div class="stat-header">
          <span>Verbleibende Tage</span>
          <strong class="stat-value">${data.remaining_days}</strong>
        </div>
      </section>

      <section class="stat">
        <div class="stat-header">
          <span>Fortschritt</span>
          <strong>${progress.toLocaleString("de-DE", {
            maximumFractionDigits: 1
          })} %</strong>
        </div>
        <div
          class="progress-track"
          role="progressbar"
          aria-valuenow="${progress}"
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div
            class="progress-fill"
            style="width: ${progress}%"
          ></div>
        </div>
      </section>

      <section class="stat">
        <div class="stat-header">
          <span>Champis pro Tag</span>
          <strong class="stat-value">${data.championships_per_day}</strong>
        </div>
      </section>
    `;
  } catch (error) {
    container.innerHTML = `
      <p class="error">Season-Daten konnten nicht geladen werden.</p>
    `;
    console.error(error);
  }
}

loadSeason();

// Widget alle 15 Minuten aktualisieren
setInterval(loadSeason, 15 * 60 * 1000);
