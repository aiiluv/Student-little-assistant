const STORAGE_KEY = 'lsa_todo_task_v1';

const defaultTasks = [
  { id: 1, text: 'Sleep', done: true },
  { id: 2, text: 'Sleep again', done: true },
];

function loadTasks() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    return [...defaultTasks];
  }
  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [...defaultTasks];
  } catch (err) {
    return [...defaultTasks];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

let tasks = loadTasks();

// --- 1. GAMBAR LUCU INTERAKTIF ---
const mascotTrigger = document.getElementById('mascotTrigger');
const mascotSpeech = document.getElementById('mascotSpeech');

const cutePhrases = [
  "One task done, good job! ✨",
  "C'mon, let's done it~ 🌸",
  "You can DEFINITELY do it 💪",
  "Don't forget to take a break 💤",
  "Let’s get back to work!! 💖"
];

if (mascotTrigger && mascotSpeech) {
  mascotTrigger.addEventListener('click', () => {
    mascotTrigger.classList.remove('squish');
    void mascotTrigger.offsetWidth;
    mascotTrigger.classList.add('squish');

    const randomMsg = cutePhrases[Math.floor(Math.random() * cutePhrases.length)];
    mascotSpeech.textContent = randomMsg;
  });
}

// --- 2. LOGIKA TODO-LIST & PROGRESS ---
const todoList = document.getElementById('todoList');
const addTaskForm = document.getElementById('addTaskForm');
const newTaskInput = document.getElementById('newTaskInput');
const progressCount = document.getElementById('progressCount');
const progressMotivation = document.getElementById('progressMotivation');

function renderTasks() {
  saveTasks();
  todoList.innerHTML = '';

  tasks.forEach((item) => {
    const li = document.createElement('li');
    li.className = `todo-item ${item.done ? 'completed' : ''}`;

    li.innerHTML = `
      <label class="task-check-wrap">
        <input type="checkbox" ${item.done ? 'checked' : ''} />
        <span class="custom-checkbox"></span>
        <span class="task-text">${item.text}</span>
      </label>
      <div class="task-actions">
        <button type="button" class="btn-edit">edit</button>
        <button type="button" class="btn-delete">delete</button>
      </div>
    `;

    li.querySelector('input[type="checkbox"]').addEventListener('change', () => {
      item.done = !item.done;
      renderTasks();
    });

    li.querySelector('.btn-edit').addEventListener('click', () => {
      const updated = prompt('Edit tugas:', item.text);
      if (updated !== null && updated.trim() !== '') {
        item.text = updated.trim();
        renderTasks();
      }
    });

    li.querySelector('.btn-delete').addEventListener('click', () => {
      tasks = tasks.filter((t) => t.id !== item.id);
      renderTasks();
    });

    todoList.appendChild(li);
  });

  const doneCount = tasks.filter((item) => item.done).length;
  progressCount.textContent = `${doneCount} / ${tasks.length}`;

  if (tasks.length > 0 && doneCount === tasks.length) {
    progressMotivation.textContent = 'all done, Good job ^^';
  } else if (doneCount > 0) {
    progressMotivation.textContent = 'keep it up!';
  } else {
    progressMotivation.textContent = 'let’s start!';
  }
}

addTaskForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = newTaskInput.value.trim();
  if (!text) return;
  tasks.push({ id: Date.now(), text, done: false });
  newTaskInput.value = '';
  renderTasks();
});

renderTasks();