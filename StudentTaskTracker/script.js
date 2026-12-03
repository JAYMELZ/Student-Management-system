// Get HTML elements
const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskSubject = document.getElementById("taskSubject");
const taskDate = document.getElementById("taskDate");
const taskContainer = document.getElementById("taskContainer");

const searchInput = document.getElementById("searchInput");
const filterStatus = document.getElementById("filterStatus");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");

const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");

const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
const formTitle = document.getElementById("formTitle");
const emptyMessage = document.getElementById("emptyMessage");

// Load saved tasks
let tasks = JSON.parse(
    localStorage.getItem("studentTasks") || "[]"
);

let editId = null;

// Save tasks to Local Storage
function saveTasks() {
    localStorage.setItem(
        "studentTasks",
        JSON.stringify(tasks)
    );
}

// Add or update task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskTitle.value.trim();
    const subject = taskSubject.value.trim();
    const date = taskDate.value;

    if (!title || !subject || !date) {
        alert("Please complete all fields!");
        return;
    }

    if (editId !== null) {

        const task = tasks.find(t => t.id === editId);

        if (task) {
            task.title = title;
            task.subject = subject;
            task.date = date;
        }

        alert("Task updated successfully!");

    } else {

        const newTask = {
            id: Date.now(),
            title: title,
            subject: subject,
            date: date,
            completed: false
        };

        tasks.push(newTask);

        alert("Task added successfully!");
    }

    saveTasks();
    taskForm.reset();
    resetEdit();
    displayTasks();
});

// Display tasks
function displayTasks() {

    taskContainer.replaceChildren();

    const search = searchInput.value.toLowerCase();
    const filter = filterStatus.value;

    const filteredTasks = tasks.filter(task => {

        const matchesSearch =
            task.title.toLowerCase().includes(search) ||
            task.subject.toLowerCase().includes(search);

        const matchesFilter =
            filter === "all" ||
            (filter === "completed" && task.completed) ||
            (filter === "pending" && !task.completed);

        return matchesSearch && matchesFilter;
    });

    emptyMessage.style.display =
        filteredTasks.length === 0 ? "block" : "none";

    filteredTasks.forEach(task => {

        const card = document.createElement("div");
        card.className = "task-item";

        if (task.completed) {
            card.classList.add("completed");
        }

        const title = document.createElement("h3");
        title.textContent = task.title;

        const subject = document.createElement("p");
        subject.textContent = "Subject: " + task.subject;

        const deadline = document.createElement("p");
        deadline.textContent = "Deadline: " + task.date;

        const status = document.createElement("p");
        status.className = "task-status";
        status.textContent = task.completed
            ? "Status: Completed"
            : "Status: Pending";

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const completeButton = document.createElement("button");
        completeButton.className = "complete-btn";
        completeButton.textContent = task.completed
            ? "Undo"
            : "Complete";

        completeButton.addEventListener("click", () => {
            toggleTask(task.id);
        });

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            editTask(task.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

        actions.append(
            completeButton,
            editButton,
            deleteButton
        );

        card.append(
            title,
            subject,
            deadline,
            status,
            actions
        );

        taskContainer.appendChild(card);
    });

    updateDashboard();
}

// Mark task as completed or pending
function toggleTask(id) {

    const task = tasks.find(t => t.id === id);

    if (task) {
        task.completed = !task.completed;
    }

    saveTasks();
    displayTasks();
}

// Edit task
function editTask(id) {

    const task = tasks.find(t => t.id === id);

    if (!task) return;

    taskTitle.value = task.title;
    taskSubject.value = task.subject;
    taskDate.value = task.date;

    editId = id;

    formTitle.textContent = "Edit Task";
    submitBtn.textContent = "Update Task";
    cancelBtn.hidden = false;

    document.querySelector(".task-form").scrollIntoView({
        behavior: "smooth"
    });
}

// Delete task
function deleteTask(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (confirmDelete) {

        tasks = tasks.filter(t => t.id !== id);

        if (editId === id) {
            taskForm.reset();
            resetEdit();
        }

        saveTasks();
        displayTasks();

        alert("Task deleted successfully!");
    }
}

// Cancel editing
function resetEdit() {

    editId = null;

    formTitle.textContent = "Add New Task";
    submitBtn.textContent = "Add Task";
    cancelBtn.hidden = true;
}

cancelBtn.addEventListener("click", function() {
    taskForm.reset();
    resetEdit();
});

// Update dashboard and progress
function updateDashboard() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    totalTasks.textContent = total;
    pendingTasks.textContent = pending;
    completedTasks.textContent = completed;

    progressFill.style.width = percentage + "%";
    progressText.textContent =
        percentage + "% Completed";
}

// Search tasks
searchInput.addEventListener("input", displayTasks);

// Filter tasks
filterStatus.addEventListener("change", displayTasks);

// Show saved tasks when page loads
displayTasks();
