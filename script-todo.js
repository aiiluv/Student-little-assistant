const pomodoroBtn = document.getElementById("pomodoro-btn");
const breakBtn = document.getElementById("break-btn");
const timeDisplay = document.getElementById("time-display");
const startBtn = document.getElementById("start-btn");
const resetBtn = document.getElementById("reset-btn");

const todoInput = document.getElementById("todo-input");
const addTodoBtn = document.getElementById("add-todo-btn");
const todoList = document.getElementById("todo-list");

let timer;
let isRunning = false;
let currentMode = "pomodoro";

let timeLeft = 25 * 60;

// Update tampilan waktu
function updateDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    timeDisplay.textContent =
        `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

// Ganti mode
function setMode(mode) {
    clearInterval(timer);
    isRunning = false;
    startBtn.textContent = "Start";

    currentMode = mode;

    if (mode === "pomodoro") {
        timeLeft = 25 * 60;
        pomodoroBtn.classList.add("active");
        breakBtn.classList.remove("active");
    } else {
        timeLeft = 5 * 60;
        breakBtn.classList.add("active");
        pomodoroBtn.classList.remove("active");
    }

    updateDisplay();
}

// Start / Pause timer
startBtn.addEventListener("click", () => {
    if (!isRunning) {
        timer = setInterval(() => {
            if (timeLeft > 0) {
                timeLeft--;
                updateDisplay();
            } else {
                clearInterval(timer);
                isRunning = false;
                startBtn.textContent = "Start";
                alert(currentMode === "pomodoro"
                    ? "Pomodoro selesai! Saatnya istirahat 🎉"
                    : "Waktu istirahat selesai! Yuk lanjut belajar 📚");
            }
        }, 1000);

        isRunning = true;
        startBtn.textContent = "Pause";
    } else {
        clearInterval(timer);
        isRunning = false;
        startBtn.textContent = "Start";
    }
});

// Reset timer
resetBtn.addEventListener("click", () => {
    setMode(currentMode);
});

// Event tombol mode
pomodoroBtn.addEventListener("click", () => {
    setMode("pomodoro");
});

breakBtn.addEventListener("click", () => {
    setMode("break");
});

// Tambah todo
addTodoBtn.addEventListener("click", () => {
    const text = todoInput.value.trim();

    if (text === "") return;

    const li = document.createElement("li");
    li.textContent = text;

    // Tandai selesai
    li.addEventListener("click", () => {
        li.classList.toggle("done");
    });

    // Tombol hapus
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "❌";

    deleteBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        li.remove();
    });

    li.appendChild(deleteBtn);
    todoList.appendChild(li);

    todoInput.value = "";
});

// Tampilkan waktu awal
updateDisplay();