import "./style.css";
import { createGame } from "./game";
import { loadSave, persistSave, resetSave } from "./storage";
import type { ConceptId, SaveGame } from "./types";

let save: SaveGame = loadSave();
let game: Phaser.Game | null = null;

const app = document.querySelector<HTMLDivElement>("#app")!;

function render() {
  game?.destroy(true);
  game = null;
  app.innerHTML = save.tutorialComplete ? gameView() : onboardingView();
  bindActions();
  if (save.tutorialComplete) startGame();
}

function onboardingView() {
  return `
    <main class="onboarding">
      <section class="intro-copy">
        <p class="eyebrow">EVOLVING MINDS</p>
        <h1>A tiny mind.<br><em>A world of meaning.</em></h1>
        <p class="lead">Guide Milo through a living world. Every discovery becomes a memory—and every memory changes the mind.</p>
        <div class="actions">
          <button class="primary" id="begin">Begin the journey <span>→</span></button>
          <button class="quiet" id="skip">Skip Tutorial</button>
        </div>
        <p class="autosave">● Progress saves automatically on this Mac.</p>
      </section>
      <section class="creature-card" aria-label="Milo, your creature">
        <div class="orb"><div class="ears"></div><div class="face">•&nbsp;&nbsp;•<small>ᴗ</small></div></div>
        <div class="thought thought-one">?</div><div class="thought thought-two">✦</div>
        <p>MILO IS READY</p>
      </section>
    </main>`;
}

function gameView() {
  return `
    <main class="game-shell">
      <header>
        <div><p class="eyebrow">EVOLVING MINDS</p><h2>Milo’s first day</h2></div>
        <button class="quiet small" id="restart">Start over</button>
      </header>
      <section class="play-layout">
        <div class="world-card"><div id="game"></div></div>
        <aside>
          <section class="panel creature-state">
            <div class="panel-title"><span>CREATURE STATE</span><i>LIVE</i></div>
            ${meter("Energy", save.creature.energy)}
            ${meter("Curiosity", Math.min(100, save.creature.curiosity))}
          </section>
          <section class="panel brain">
            <div class="panel-title"><span>BRAIN GRAPH</span><i>${save.creature.discoveries.length} NODES</i></div>
            <div class="brain-map">${brainGraph()}</div>
            <p>Experiences form stronger connections.</p>
          </section>
          <section class="panel log">
            <div class="panel-title"><span>EXPERIENCE LOG</span></div>
            <div id="experience-list">${experienceList()}</div>
          </section>
        </aside>
      </section>
    </main>`;
}

function meter(label: string, value: number) {
  return `<div class="meter-label"><span>${label}</span><b>${Math.round(value)}%</b></div>
    <div class="meter"><i style="width:${value}%"></i></div>`;
}

function brainGraph() {
  const nodes = save.creature.discoveries;
  const positions: Record<ConceptId, [number, number]> = {
    curiosity: [50, 51], berry: [18, 24], energy: [81, 26], shelter: [77, 78],
  };
  const lines = nodes.filter(n => n !== "curiosity").map(n => {
    const [x, y] = positions[n];
    return `<line x1="50" y1="51" x2="${x}" y2="${y}" />`;
  }).join("");
  const circles = nodes.map(n => {
    const [x, y] = positions[n];
    return `<g><circle cx="${x}" cy="${y}" r="${n === "curiosity" ? 10 : 8}"></circle><text x="${x}" y="${y + 16}">${n}</text></g>`;
  }).join("");
  return `<svg viewBox="0 0 100 100" role="img" aria-label="Milo's discovered concepts">${lines}${circles}</svg>`;
}

function experienceList() {
  if (!save.experiences.length) return `<p class="empty">Move through the meadow to create memories.</p>`;
  return save.experiences.slice(0, 4).map(e =>
    `<article><span>✦</span><div><b>${e.message}</b><small>${new Date(e.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</small></div></article>`
  ).join("");
}

function bindActions() {
  document.querySelector("#begin")?.addEventListener("click", () => {
    save.tutorialComplete = true;
    persistSave(save);
    render();
  });
  document.querySelector("#skip")?.addEventListener("click", () => {
    save.tutorialComplete = true;
    persistSave(save);
    render();
  });
  document.querySelector("#restart")?.addEventListener("click", () => {
    save = resetSave();
    render();
  });
}

function startGame() {
  game = createGame("game", save, (concept, message, x, y) => {
    if (!save.creature.discoveries.includes(concept)) {
      save.creature.discoveries.push(concept);
      save.creature.curiosity = Math.min(100, save.creature.curiosity + 22);
      save.creature.position = { x, y };
      save.experiences.unshift({ id: crypto.randomUUID(), at: new Date().toISOString(), concept, message });
      persistSave(save);
      document.querySelector(".brain-map")!.innerHTML = brainGraph();
      document.querySelector("#experience-list")!.innerHTML = experienceList();
      document.querySelector(".brain .panel-title i")!.textContent = `${save.creature.discoveries.length} NODES`;
      const meters = document.querySelectorAll<HTMLElement>(".meter i");
      const values = document.querySelectorAll<HTMLElement>(".meter-label b");
      meters[1].style.width = `${save.creature.curiosity}%`;
      values[1].textContent = `${Math.round(save.creature.curiosity)}%`;
    }
  }, (x, y, energy) => {
    save.creature.position = { x, y };
    save.creature.energy = energy;
    persistSave(save);
    const meterEl = document.querySelector<HTMLElement>(".meter i");
    const valueEl = document.querySelector<HTMLElement>(".meter-label b");
    if (meterEl && valueEl) {
      meterEl.style.width = `${energy}%`;
      valueEl.textContent = `${Math.round(energy)}%`;
    }
  });
}

render();
