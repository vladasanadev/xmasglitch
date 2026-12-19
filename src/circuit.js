// Three quarter-turn switches. A corner has four orientations. A straight
// conductor has two, since a half-turn preserves the same two ports.
export function createCircuit(sound, onSolve, onLeave) {
  const $ = id => document.getElementById(id);
  const core = $('core');
  const rotors = Array.from(core.querySelectorAll('.rotor'));
  const ports = [['left and top', 'top and right', 'right and bottom', 'bottom and left'],
                 ['top and bottom', 'left and right'],
                 ['right and bottom', 'bottom and left', 'left and top', 'top and right']];
  let turns, linked;
  function paint() {
    let live = true;
    let count = 0;
    rotors.forEach((el, i) => {
      const orientation = turns[i] % ports[i].length;
      const aligned = orientation === 0;
      live = live && aligned;
      if (live) count++;
      el.style.setProperty('--angle', (turns[i] * 90) + 'deg');
      el.setAttribute('aria-label', 'Turn dial ' + (i + 1) + ', ' + ports[i][orientation] + (live ? ', powered' : ''));
      el.classList.toggle('live', live);
      $('bridge-' + (i + 1)).classList.toggle('live', live);
    });
    linked = live;
    core.classList.toggle('solved', live);
    $('leave-core').hidden = live;
    $('rotate-hint').hidden = live;
    $('connected').hidden = !live;
    $('circuit-status').textContent = count + ' of 3 dials powered.';
    return count;
  }
  function rotate(i) {
    if (!core.open || linked) return;
    turns[i]++;
    const n = paint();
    sound.turn(n, rotors[i].classList.contains('live'));
    if (linked) {
      setTimeout(() => {
        core.close();
        onSolve();
      }, 880);
    }
  }
  function leave() {
    if (linked) return;
    core.close();
    onLeave();
  }
  rotors.forEach((el, i) => el.addEventListener('click', () => rotate(i)));
  $('leave-core').addEventListener('click', leave);
  core.addEventListener('cancel', event => { event.preventDefault(); leave(); });
  core.addEventListener('keydown', event => {
    const match = /^(?:Digit|Numpad)([123])$/.exec(event.code);
    if (!match || event.altKey || event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    if (!event.repeat) rotate(Number(match[1]) - 1);
  });
  return {
    reset() { turns = [2, 1, 3]; paint(); },
    open() {
      core.showModal();
      rotors[0].focus({ preventScroll: true });
      sound.touch();
    }
  };
}
