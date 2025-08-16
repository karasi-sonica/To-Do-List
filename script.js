// PastelFlow To-Do List Functionality
// --- MOTIVATIONAL QUOTES ---
const quotes = [
    "Every day is a fresh start!",
    "You are capable of amazing things.",
    "Small steps every day!",
    "Stay positive, work hard, make it happen.",
    "Dream big, start small.",
    "Progress, not perfection.",
    "You got this!",
    "Make today count!",
    "Success is a series of small wins.",
    "Keep going, you're getting there!"
];
const quoteBox = document.getElementById('quote-box');
function showRandomQuote() {
    const idx = Math.floor(Math.random() * quotes.length);
    quoteBox.textContent = quotes[idx];
}
showRandomQuote();
// --- ANIMATED PASTEL BACKGROUND ---
const bg = document.getElementById('animated-bg');
function createFloatingShapes() {
    for (let i = 0; i < 18; i++) {
        const shape = document.createElement('div');
        shape.style.position = 'absolute';
        shape.style.borderRadius = `${Math.random() > 0.5 ? '50%' : '30% 70% 70% 30% / 30% 30% 70% 70%'}`;
        shape.style.background = `rgba(${200+Math.random()*55},${180+Math.random()*55},${220+Math.random()*35},${0.18+Math.random()*0.12})`;
        shape.style.width = `${30+Math.random()*60}px`;
        shape.style.height = shape.style.width;
        shape.style.left = `${Math.random()*100}%`;
        shape.style.top = `${Math.random()*100}%`;
        shape.style.animation = `float${i} 12s linear infinite alternate`;
        bg.appendChild(shape);
        const keyframes = document.createElement('style');
        keyframes.innerHTML = `@keyframes float${i} { 0%{transform:translateY(0);} 100%{transform:translateY(-${30+Math.random()*60}px);} }`;
        document.head.appendChild(keyframes);
    }
}
createFloatingShapes();
// --- PROGRESS BAR ---
const progressBar = document.getElementById('progress-bar');
const progressText = document.getElementById('progress-text');
function updateProgress() {
    const total = todoList.children.length;
    const completed = Array.from(todoList.children).filter(li => li.classList.contains('completed')).length;
    const percent = total ? Math.round((completed/total)*100) : 0;
    progressBar.style.setProperty('--progress', percent + '%');
    progressBar.style.position = 'relative';
    progressBar.style.overflow = 'hidden';
    progressBar.innerHTML = `<div style="position:absolute;left:0;top:0;height:100%;width:${percent}%;background:#a3c9f7;border-radius:8px;transition:width 0.4s;"></div>`;
    progressText.textContent = `${completed} / ${total} completed`;
}
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');

// Load tasks from localStorage
function loadTasks() {
    const tasks = JSON.parse(localStorage.getItem('pastelflow-tasks') || '[]');
    tasks.forEach(task => addTaskToDOM(task.text, task.completed, task.priority));
}

// Save tasks to localStorage
function saveTasks() {
    const tasks = Array.from(todoList.children).map(item => ({
        text: item.querySelector('.task-text').textContent,
        completed: item.classList.contains('completed'),
        priority: item.getAttribute('data-priority') || 'Medium'
    }));
    localStorage.setItem('pastelflow-tasks', JSON.stringify(tasks));
    updateProgress();
}

// Add task to DOM
function addTaskToDOM(text, completed = false, priority = 'Medium') {
    const li = document.createElement('li');
    li.className = 'todo-item' + (completed ? ' completed' : '');
    li.setAttribute('data-priority', priority);

    // Priority badge
    const priorityBadge = document.createElement('span');
    priorityBadge.className = 'priority-badge priority-' + priority.toLowerCase();
    priorityBadge.textContent = priority;

    const span = document.createElement('span');
    span.className = 'task-text';
    span.textContent = text;

    const actions = document.createElement('div');
    actions.className = 'todo-actions';

    // Complete button
    const completeBtn = document.createElement('button');
    completeBtn.className = 'action-btn';
    completeBtn.innerHTML = '&#10003;';
    completeBtn.title = 'Mark as completed';
    completeBtn.onclick = () => {
        li.classList.toggle('completed');
        saveTasks();
    };

    // Edit button
    const editBtn = document.createElement('button');
    editBtn.className = 'action-btn';
    editBtn.innerHTML = '&#9998;';
    editBtn.title = 'Edit task';
    editBtn.onclick = () => {
        if (li.classList.contains('editing')) return;
        li.classList.add('editing');
        const currentText = span.textContent;
        const currentPriority = li.getAttribute('data-priority') || 'Medium';
        const input = document.createElement('input');
        input.type = 'text';
        input.value = currentText;
        input.className = 'edit-input';
        input.style.flex = '1';
        const select = document.createElement('select');
        select.className = 'edit-priority';
        ['High','Medium','Low'].forEach(opt => {
            const o = document.createElement('option');
            o.value = opt;
            o.textContent = opt;
            if (opt === currentPriority) o.selected = true;
            select.appendChild(o);
        });
        span.replaceWith(input);
        priorityBadge.replaceWith(select);
        input.focus();

        input.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                finishEdit();
            } else if (e.key === 'Escape') {
                cancelEdit();
            }
        });
        select.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') finishEdit();
            else if (e.key === 'Escape') cancelEdit();
        });

        function finishEdit() {
            const newText = input.value.trim();
            const newPriority = select.value;
            if (newText) {
                span.textContent = newText;
                li.setAttribute('data-priority', newPriority);
                priorityBadge.textContent = newPriority;
                priorityBadge.className = 'priority-badge priority-' + newPriority.toLowerCase();
            }
            input.replaceWith(span);
            select.replaceWith(priorityBadge);
            li.classList.remove('editing');
            saveTasks();
        }

        function cancelEdit() {
            input.replaceWith(span);
            select.replaceWith(priorityBadge);
            li.classList.remove('editing');
        }
    };

    // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'action-btn';
    deleteBtn.innerHTML = '&#10005;';
    deleteBtn.title = 'Delete task';
    deleteBtn.onclick = () => {
        li.remove();
        saveTasks();
    };

    actions.appendChild(completeBtn);
    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    li.appendChild(priorityBadge);
    li.appendChild(span);
    li.appendChild(actions);
    todoList.appendChild(li);
    updateProgress();
}

// Handle form submit
todoForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const text = todoInput.value.trim();
    const priority = document.getElementById('priority-input').value;
    if (text) {
        addTaskToDOM(text, false, priority);
        saveTasks();
        todoInput.value = '';
        todoInput.focus();
        showRandomQuote();
    }
});

// Initial load
loadTasks();
updateProgress();

// --- CLEAR COMPLETED BUTTON ---
document.getElementById('clear-completed').onclick = function() {
    Array.from(todoList.children).forEach(li => {
        if (li.classList.contains('completed')) li.remove();
    });
    saveTasks();
};

// --- CONFETTI ANIMATION ---
const confettiCanvas = document.getElementById('confetti-canvas');
function showConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
    confettiCanvas.style.display = 'block';
    const ctx = confettiCanvas.getContext('2d');
    const pieces = [];
    for (let i = 0; i < 120; i++) {
        pieces.push({
            x: Math.random()*confettiCanvas.width,
            y: Math.random()*confettiCanvas.height/2,
            r: 6+Math.random()*8,
            c: `hsl(${Math.random()*360},70%,85%)`,
            vx: (Math.random()-0.5)*2,
            vy: 2+Math.random()*2
        });
    }
    let frame = 0;
    function animate() {
        ctx.clearRect(0,0,confettiCanvas.width,confettiCanvas.height);
        pieces.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, 2*Math.PI);
            ctx.fillStyle = p.c;
            ctx.fill();
            p.x += p.vx;
            p.y += p.vy;
        });
        frame++;
        if (frame < 60) requestAnimationFrame(animate);
        else confettiCanvas.style.display = 'none';
    }
    animate();
}

function checkAllCompleted() {
    const total = todoList.children.length;
    const completed = Array.from(todoList.children).filter(li => li.classList.contains('completed')).length;
    if (total > 0 && completed === total) {
        showConfetti();
    }
}
todoList.addEventListener('click', checkAllCompleted);

// --- LIGHT/DARK PASTEL MODE TOGGLE ---
const themeToggle = document.getElementById('theme-toggle');
themeToggle.onclick = function() {
    document.body.classList.toggle('dark-mode');
    themeToggle.textContent = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
};
