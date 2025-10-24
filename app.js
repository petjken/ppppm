// Global state
let roster = [];

// Small DOM helpers
const $ = (id) => document.getElementById(id);
const setMsg = (text, type = 'ok') => {
  const el = $('msg');
  el.className = type === 'ok' ? 'ok' : 'err';
  el.textContent = text;
};

// Constants
const DAY_INDEX = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4 };
const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

// Format one roster line (arrow fn requirement)
const formatMember = (m, i) => `#${i + 1}: ${m.name} | ID:${m.id} | ${m.club} | ${m.day} @ ${m.time}`;

// Seed values from current inputs
function getSeed() {
  const name = $('studentName').value.trim();
  const idStr = $('studentId').value;
  const L = idStr.length === 8 ? Number(idStr) % 10 : 0;
  const F = name ? name.charAt(0).toUpperCase() : '';
  return { L, F };
}

// Day permit rule
function canAdd(day, L) {
  const permitted = L % 2 === 0 ? ['Mon', 'Wed', 'Fri'] : ['Tue', 'Thu'];
  return permitted.includes(day);
}

// Sort roster according to mode
function sortRoster(mode) {
  if (mode === 'Day-Time-Name') {
    roster.sort((a, b) =>
      (DAY_INDEX[a.day] - DAY_INDEX[b.day]) ||
      a.time.localeCompare(b.time) ||
      a.name.localeCompare(b.name)
    );
    setMsg('Roster sorted by: Day, Time, and Name.', 'ok');
  } else {
    roster.sort((a, b) => a.club.localeCompare(b.club) || (a.id - b.id));
    setMsg('Roster sorted by: Club and Student ID.', 'ok');
  }
}

// Render header + roster
function render() {
  const rosterP = $('roster');
  const N = roster.length;

  const { L, F } = getSeed();
  const MODE = VOWELS.has(F) ? 'Day-Time-Name' : 'Club-Id';
  const PERMITDAYS = L % 2 === 0 ? 'MWF' : 'TuTh';

  const header = `Count:${N} | SortMode: ${MODE} | Permit:${PERMITDAYS}`;
  const lines = roster.map(formatMember).join('<br>');
  rosterP.innerHTML = header + '<br>' + lines;

  if (N === 0) {
    $('msg').textContent = 'Roster is empty. Header still shown.';
  }
}

// Clear the form
function clearForm() {
  $('enrollForm').reset();
}

// Create a member if valid and permitted
function createMember() {
  const form = $('enrollForm');
  if (!form.checkValidity()) return null;

  const name = $('studentName').value.trim();
  const id = Number($('studentId').value);
  const club = $('club').value;
  const day = $('day').value;
  const time = $('time').value;

  const newMember = { name, id, club, day, time };

  const isDuplicate = roster.some(m => m.id === newMember.id && m.club === newMember.club);
  if (isDuplicate) {
    setMsg(`Already enrolled: ID:${newMember.id} in ${newMember.club}.`, 'err');
    return null;
  }

  const { L } = getSeed();
  if (!canAdd(day, L)) {
    const permitDays = L % 2 === 0 ? 'Mon, Wed, Fri (MWF)' : 'Tue, Thu (TuTh)';
    setMsg(`Day Permit Rule failed (L=${L}). Must be enrolled on ${permitDays}.`, 'err');
    return null;
  }

  return newMember;
}

// Add member to back or front
function handleAdd(where) {
  const newMember = createMember();
  if (!newMember) return;

  if (where === 'front') {
    roster.unshift(newMember);
    setMsg(`Member ${newMember.name} successfully added to the front!`, 'ok');
  } else {
    roster.push(newMember);
    setMsg(`Member ${newMember.name} successfully added to the back!`, 'ok');
  }

  clearForm();
}

// Event listeners
$('enrollForm').addEventListener('submit', (e) => {
  e.preventDefault();
  handleAdd('back');
});

$('undoBtn').addEventListener('click', () => {
  if (roster.length === 0) {
    setMsg('Roster is already empty (cannot undo).', 'err');
    return;
  }
  const removed = roster.pop();
  setMsg(`Removed last member: ${removed.name} (${removed.club}).`, 'ok');
});

$('frontBtn').addEventListener('click', () => handleAdd('front'));

$('removeFirstBtn').addEventListener('click', () => {
  if (roster.length === 0) {
    setMsg('Roster is already empty (cannot remove first).', 'err');
    return;
  }
  const removed = roster.shift();
  setMsg(`Removed first member: ${removed.name} (${removed.club}).`, 'ok');
});

$('sortBtn').addEventListener('click', () => {
  if (roster.length === 0) {
    setMsg('Cannot sort an empty roster.', 'err');
    return;
  }
  const { F } = getSeed();
  const mode = VOWELS.has(F) ? 'Day-Time-Name' : 'Club-Id';
  sortRoster(mode);
  render();
});

$('showBtn').addEventListener('click', render);

$('backBtn').addEventListener('click', () => {
  window.location.href = 'index.html';
});