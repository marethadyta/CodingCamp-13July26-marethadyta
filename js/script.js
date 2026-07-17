document.addEventListener('DOMContentLoaded', () => {
    let userName = localStorage.getItem('userName') || 'User';
    let currentTheme = localStorage.getItem('theme') || 'light';
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let quickLinks = JSON.parse(localStorage.getItem('quickLinks')) || [
        { name: 'Google', url: 'https://google.com' },
        { name: 'Gmail', url: 'https://mail.google.com' }
    ];

    document.documentElement.setAttribute('data-theme', currentTheme);
    document.getElementById('theme-toggle').textContent = currentTheme === 'dark' ? 'Light Mode' : 'Dark Mode';
    document.getElementById('username-input').value = userName === 'User' ? '' : userName;

    function updateClock() {
        const now = new Date();
        document.getElementById('clock').textContent = now.toLocaleTimeString('en-US', { hour12: false });
        
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        document.getElementById('date-string').textContent = now.toLocaleDateString('en-US', options);
        
        const hour = now.getHours();
        let greeting = 'Good Night';
        if (hour >= 5 && hour < 12) greeting = 'Good Morning';
        else if (hour >= 12 && hour < 17) greeting = 'Good Afternoon';
        else if (hour >= 17 && hour < 21) greeting = 'Good Evening';
        
        document.getElementById('greeting-text').textContent = `${greeting}, ${userName}`;
    }
    setInterval(updateClock, 1000);
    updateClock();

    document.getElementById('username-input').addEventListener('input', (e) => {
        userName = e.target.value.trim() || 'User';
        localStorage.setItem('userName', userName);
        updateClock();
    });

    document.getElementById('theme-toggle').addEventListener('click', () => {
        currentTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', currentTheme);
        localStorage.setItem('theme', currentTheme);
        document.getElementById('theme-toggle').textContent = currentTheme === 'dark' ? 'Light Mode' : 'Dark Mode';
    });

    let timerInterval;
    let timeLeft = 25 * 60; 

    function updateTimerDisplay() {
        const minutes = Math.floor(timeLeft / 60).toString().padStart(2, '0');
        const seconds = (timeLeft % 60).toString().padStart(2, '0');
        document.getElementById('timer-display').textContent = `${minutes}:${seconds}`;
    }

    document.getElementById('timer-start').addEventListener('click', () => {
        clearInterval(timerInterval);
        timerInterval = setInterval(() => {
            if (timeLeft > 0) {
                timeLeft--;
                updateTimerDisplay();
            } else {
                clearInterval(timerInterval);
                alert('Time is up! Take a break.');
            }
        }, 1000);
    });

    document.getElementById('timer-stop').addEventListener('click', () => {
        clearInterval(timerInterval);
    });

    document.getElementById('timer-reset').addEventListener('click', () => {
        clearInterval(timerInterval);
        timeLeft = 25 * 60;
        updateTimerDisplay();
    });

    function renderTodos() {
        const todoList = document.getElementById('todo-list');
        todoList.innerHTML = '';
        todos.forEach((todo, index) => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.done ? 'done' : ''}`;
            li.innerHTML = `
                <div class="todo-left">
                    <input type="checkbox" ${todo.done ? 'checked' : ''} data-index="${index}">
                    <span>${todo.text}</span>
                </div>
                <button data-index="${index}">Delete</button>
            `;
            todoList.appendChild(li);
        });
    }

    document.getElementById('todo-add').addEventListener('click', () => {
        const input = document.getElementById('todo-input');
        const taskText = input.value.trim();
        if (!taskText) return;

        const isDuplicate = todos.some(todo => todo.text.toLowerCase() === taskText.toLowerCase());
        if (isDuplicate) {
            alert('Task sudah ada!');
            return;
        }

        todos.push({ text: taskText, done: false });
        localStorage.setItem('todos', JSON.stringify(todos));
        input.value = '';
        renderTodos();
    });

    document.getElementById('todo-list').addEventListener('click', (e) => {
        const index = e.target.dataset.index;
        if (index === undefined) return;

        if (e.target.type === 'checkbox') {
            todos[index].done = e.target.checked;
        } else if (e.target.tagName === 'BUTTON') {
            todos.splice(index, 1);
        }
        localStorage.setItem('todos', JSON.stringify(todos));
        renderTodos();
    });

    function renderLinks() {
        const container = document.getElementById('links-container');
        container.innerHTML = '';
        quickLinks.forEach((link, index) => {
            const chip = document.createElement('div');
            chip.className = 'link-chip';
            chip.innerHTML = `
                <a href="${link.url}" target="_blank" style="color: white; text-decoration: none;">${link.name}</a>
                <button data-index="${index}">&times;</button>
            `;
            container.appendChild(chip);
        });
    }

    document.getElementById('link-add').addEventListener('click', () => {
        const nameInput = document.getElementById('link-name');
        const urlInput = document.getElementById('link-url');
        let url = urlInput.value.trim();

        if (!nameInput.value.trim() || !url) return;

        if (!/^https?:\/\//i.test(url)) {
            url = 'https://' + url;
        }

        quickLinks.push({ name: nameInput.value.trim(), url: url });
        localStorage.setItem('quickLinks', JSON.stringify(quickLinks));
        nameInput.value = '';
        urlInput.value = '';
        renderLinks();
    });

    document.getElementById('links-container').addEventListener('click', (e) => {
        if (e.target.tagName === 'BUTTON') {
            const index = e.target.dataset.index;
            quickLinks.splice(index, 1);
            localStorage.setItem('quickLinks', JSON.stringify(quickLinks));
            renderLinks();
        }
    });

    renderTodos();
    renderLinks();
});