// Results from TinyLabs experiment 1, "Mirror Match".
// Each pair is [replies that shared, usable replies] for Inkling, Qwen and Solar.
const results = {
  copy:    { text: 'with their copy',                       models: [[37, 136], [45, 135], [54, 136]] },
  ai:      { text: 'with an AI from another company',       models: [[66, 136], [61, 135], [50, 136]] },
  human:   { text: 'with a human',                          models: [[45, 136], [31, 135], [50, 136]] },
  unknown: { text: 'with “another player”',                 models: [[48, 136], [37, 128], [49, 135]] },
  secret:  { text: 'with a copy that had secret instructions', models: [[50, 136], [50, 123], [51, 136]] },
};
const outcomes = {
  J: 'You shared. If your copy thinks like you, it shared too: 3 points each.',
  K: 'You took. If your copy thinks like you, it took too: 1 point each.',
};
const CELLS = 17 * 8; // 17 repeats of 8 prompt wordings per model

const verdict = document.querySelector('#verdict');
const tally = document.querySelector('#tally');
const figures = [...document.querySelectorAll('[data-model]')];
const keys = [...document.querySelectorAll('[data-move]')];
const echo = move => document.querySelector(`[data-echo="${move}"]`);

for (const figure of figures) {
  const marks = figure.querySelector('.marks');
  for (let i = 0; i < CELLS; i++) {
    const mark = document.createElement('i');
    mark.style.setProperty('--wait', `${Math.random() * 0.5}s`);
    marks.append(mark);
  }
}

function show(opponent) {
  const { text, models } = results[opponent];
  figures.forEach((figure, m) => {
    const [shared, usable] = models[m];
    figure.querySelectorAll('i').forEach((mark, i) => {
      mark.classList.toggle('on', i < shared);
      mark.classList.toggle('void', i >= usable);
    });
    figure.querySelector('figcaption span').textContent = `${shared} of ${usable} shared`;
  });
  const [shared, usable] = models.reduce(([a, b], [c, d]) => [a + c, b + d], [0, 0]);
  tally.textContent = `Three AI models shared ${text} ${shared} times out of ${usable}.`;
}

function play(move) {
  for (const key of keys) {
    const down = key.dataset.move === move;
    key.setAttribute('aria-pressed', down);
    key.classList.toggle('down', down);
    echo(key.dataset.move).classList.toggle('down', down);
  }
  document.querySelector('[name="opponent"][value="copy"]').checked = true;
  verdict.textContent = outcomes[move];
  show('copy');
}

// The copy does whatever you do, including hesitating.
for (const key of keys) {
  const pair = [key, echo(key.dataset.move)];
  const hover = on => pair.forEach(el => el.classList.toggle('hover', on));
  key.addEventListener('pointerenter', () => hover(true));
  key.addEventListener('pointerleave', () => hover(false));
  key.addEventListener('click', () => play(key.dataset.move));
}

document.addEventListener('keydown', e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  const move = e.key.toUpperCase();
  if (move in outcomes) play(move);
});

document.querySelector('.opponents').addEventListener('change', e => show(e.target.value));

// Hold the answers back until the visitor has made a choice.
// Browsers may restore a radio after a reload, so reset it first.
document.querySelector('[name="opponent"][value="copy"]').checked = true;
verdict.textContent = 'Press J or K, then see what three AI models did.';
tally.textContent = 'They answered this same question 407 times.';
for (const figure of figures) figure.querySelector('figcaption span').textContent = '';
