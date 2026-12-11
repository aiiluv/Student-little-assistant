const NOTES_STORAGE_KEY = 'lsa_notes_v1';

const defaultNotes = [
  {
    id: 1,
    title: 'Why learning is so fun?',
    body: 'who said it is fun?',
    pinned: true,
  },
  {
    id: 2,
    title: 'we student do not need any homework',
    body: 'absolute agree',
    pinned: false,
  },
];

function loadNotes() {
  const saved = localStorage.getItem(NOTES_STORAGE_KEY);
  if (!saved) return [...defaultNotes];
  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [...defaultNotes];
  } catch (err) {
    return [...defaultNotes];
  }
}

function saveNotes() {
  localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
}

let notes = loadNotes();
let editingNoteId = null;

// Elemen DOM
const pinnedList = document.getElementById('pinnedList');
const notesList = document.getElementById('notesList');
const openNewNoteBtn = document.getElementById('openNewNoteBtn');
const noteModal = document.getElementById('noteModal');
const noteTitleInput = document.getElementById('noteTitleInput');
const noteBodyInput = document.getElementById('noteBodyInput');
const cancelNoteBtn = document.getElementById('cancelNoteBtn');
const saveNoteBtn = document.getElementById('saveNoteBtn');

function openModal(note = null) {
  if (note) {
    editingNoteId = note.id;
    noteTitleInput.value = note.title;
    noteBodyInput.value = note.body;
  } else {
    editingNoteId = null;
    noteTitleInput.value = '';
    noteBodyInput.value = '';
  }

  noteModal.removeAttribute('inert');
  noteModal.removeAttribute('aria-hidden');
  noteModal.classList.add('is-open');
  noteTitleInput.focus();
}

function closeModal() {
  if (noteModal.contains(document.activeElement)) {
    document.activeElement.blur();
  }

  noteModal.classList.remove('is-open');
  noteModal.setAttribute('aria-hidden', 'true');
  noteModal.setAttribute('inert', '');
  editingNoteId = null;

  if (openNewNoteBtn) {
    openNewNoteBtn.focus();
  }
}

function createNoteCard(note) {
  const card = document.createElement('div');
  card.className = 'note-card';

  const titleSpan = document.createElement('span');
  titleSpan.className = 'note-card-title';
  titleSpan.textContent = note.title || 'Untitled Note';

  const actions = document.createElement('div');
  actions.className = 'note-card-actions';

  const pinBtn = document.createElement('button');
  pinBtn.type = 'button';
  pinBtn.className = `icon-action-btn ${note.pinned ? 'is-pinned' : ''}`;
  pinBtn.title = note.pinned ? 'Lepas pin' : 'Pin catatan';
  pinBtn.textContent = '📌';
  pinBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    note.pinned = !note.pinned;
    renderNotes();
  });

  const delBtn = document.createElement('button');
  delBtn.type = 'button';
  delBtn.className = 'icon-action-btn';
  delBtn.title = 'Hapus catatan';
  delBtn.textContent = '🗑️';
  delBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    notes = notes.filter((n) => n.id !== note.id);
    renderNotes();
  });

  actions.appendChild(pinBtn);
  actions.appendChild(delBtn);

  card.appendChild(titleSpan);
  card.appendChild(actions);

  card.addEventListener('click', () => openModal(note));
  return card;
}

function renderNotes() {
  saveNotes();
  pinnedList.innerHTML = '';
  notesList.innerHTML = '';

  const pinnedNotes = notes.filter((n) => n.pinned);
  const regularNotes = notes.filter((n) => !n.pinned);

  if (pinnedNotes.length === 0) {
    pinnedList.innerHTML = '<p class="pinned-empty">Klik 📌 pada catatan untuk pin di sini</p>';
  } else {
    pinnedNotes.forEach((note) => pinnedList.appendChild(createNoteCard(note)));
  }

  regularNotes.forEach((note) => notesList.appendChild(createNoteCard(note)));
}

// Event Listeners Modal
openNewNoteBtn.addEventListener('click', () => openModal());
cancelNoteBtn.addEventListener('click', closeModal);

noteModal.addEventListener('click', (e) => {
  if (e.target === noteModal) closeModal();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && noteModal.classList.contains('is-open')) {
    closeModal();
  }
});

saveNoteBtn.addEventListener('click', () => {
  const title = noteTitleInput.value.trim() || 'Untitled Note';
  const body = noteBodyInput.value.trim();

  if (editingNoteId !== null) {
    const target = notes.find((n) => n.id === editingNoteId);
    if (target) {
      target.title = title;
      target.body = body;
    }
  } else {
    notes.unshift({
      id: Date.now(),
      title,
      body,
      pinned: false,
    });
  }

  closeModal();
  renderNotes();
});

renderNotes();