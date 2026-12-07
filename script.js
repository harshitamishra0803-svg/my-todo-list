

// ==============================
// 1. SELECT HTML ELEMENTS
// ==============================

const themeToggle = document.getElementById("theme-toggle");
const taskInput = document.querySelector(".input-area input");
const addButton = document.querySelector(".add-btn");
const taskList = document.querySelector(".task-list");
const filterButtons = document.querySelectorAll(".filters button");

const totalTasks = document.querySelector(".stat-card.total h2");
const completedTasks = document.querySelector(".stat-card.completed h2");
const pendingTasks = document.querySelector(".stat-card.pending h2");

let currentFilter = "all";


// ==============================
// 2. LOAD SAVED TASKS
// ==============================

let tasks = [];

try {
    tasks = JSON.parse(localStorage.getItem("tasks")) || [];
} catch (error) {
    tasks = [];
}


// ==============================
// 3. SAVE TASKS
// ==============================

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}


// ==============================
// 4. DARK AND LIGHT MODE
// ==============================

// Load saved theme
if (localStorage.getItem("theme") === "dark") {
    themeToggle.checked = true;
}

// Save theme when checkbox changes
themeToggle.addEventListener("change", function () {
    if (themeToggle.checked) {
        localStorage.setItem("theme", "dark");
    } else {
        localStorage.setItem("theme", "light");
    }
});


// ==============================
// 5. UPDATE STATISTICS
// ==============================

function updateStats() {
    const total = tasks.length;

    const completed = tasks.filter(function (task) {
        return task.completed;
    }).length;

    const pending = total - completed;

    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;
}


// ==============================
// 6. DISPLAY TASKS
// ==============================

function displayTasks() {
    taskList.innerHTML = "";

    const filteredTasks = tasks.map(function (task, index) {
        return { ...task, originalIndex: index };
    }).filter(function (task) {
        if (currentFilter === "completed") {
            return task.completed;
        }

        if (currentFilter === "pending") {
            return !task.completed;
        }

        return true;
    });

    if (filteredTasks.length === 0) {
        const message = document.createElement("p");
        message.textContent = tasks.length === 0
            ? "No tasks yet. Add your first task! ✨"
            : "No tasks in this category.";

        message.style.textAlign = "center";
        message.style.padding = "20px";
        message.style.color = "var(--muted)";

        taskList.appendChild(message);
    }

    filteredTasks.forEach(function (task) {
        const index = task.originalIndex;

        // Task container
        const taskDiv = document.createElement("div");
        taskDiv.className = "task";

        // Check circle
        const check = document.createElement("span");

        if (task.completed) {
            check.className = "check";
            check.textContent = "✓";
        } else {
            check.className = "unchecked";
        }

        // Task text
        const taskText = document.createElement("p");
        taskText.textContent = task.text;

        if (task.completed) {
            taskText.className = "done";
        }

        // Action buttons container
        const actions = document.createElement("div");
        actions.className = "actions";

        // Complete / Undo button
        const completeButton = document.createElement("button");
        completeButton.textContent = task.completed ? "Undo" : "Complete";

        completeButton.addEventListener("click", function () {
            tasks[index].completed = !tasks[index].completed;
            saveTasks();
            displayTasks();
        });

        // Edit button
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";

        editButton.addEventListener("click", function () {
            const updatedTask = prompt("Edit your task:", task.text);

            if (updatedTask !== null && updatedTask.trim() !== "") {
                tasks[index].text = updatedTask.trim();
                saveTasks();
                displayTasks();
            } else if (updatedTask !== null) {
                alert("Task cannot be empty!");
            }
        });

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete";

        deleteButton.addEventListener("click", function () {
            const confirmDelete = confirm("Are you sure you want to delete this task?");

            if (confirmDelete) {
                tasks.splice(index, 1);
                saveTasks();
                displayTasks();
            }
        });

        // Add elements together
        actions.appendChild(completeButton);
        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        taskDiv.appendChild(check);
        taskDiv.appendChild(taskText);
        taskDiv.appendChild(actions);

        taskList.appendChild(taskDiv);
    });

    updateStats();
}


// ==============================
// 7. ADD NEW TASK
// ==============================

function addTask() {
    const task = taskInput.value.trim();

    if (task === "") {
        alert("Please enter a task!");
        return;
    }

    tasks.push({
        text: task,
        completed: false
    });

    saveTasks();

    taskInput.value = "";
    currentFilter = "all";
    updateActiveFilter();
    displayTasks();
}

addButton.addEventListener("click", addTask);


// Add task by pressing Enter
taskInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        addTask();
    }
});


// ==============================
// 8. FILTER TASKS
// ==============================

function updateActiveFilter() {
    filterButtons.forEach(function (button) {
        button.classList.remove("active");

        if (button.textContent.trim().toLowerCase() === currentFilter) {
            button.classList.add("active");
        }
    });
}

filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        currentFilter = button.textContent.trim().toLowerCase();

        updateActiveFilter();
        displayTasks();
    });
});


// ==============================
// 9. SHOW SAVED TASKS
// ==============================

displayTasks();
