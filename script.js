class TodoApp {
    constructor() {
        this.todos = JSON.parse(localStorage.getItem('todos')) || [];
        this.currentEditId = null;
        this.init();
    }

    init() {
        this.bindEvents();
        this.render();
        this.updateStats();
    }

    bindEvents() {
        // Add task
        document.getElementById('addBtn').addEventListener('click', () => this.addTodo());
        document.getElementById('todoInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });

        // Clear buttons
        document.getElementById('clearCompleted').addEventListener('click', () => this.clearCompleted());
        document.getElementById('clearAll').addEventListener('click', () => this.clearAll());

        // Focus input
        document.getElementById('todoInput').focus();
    }

    addTodo() {
        const input = document.getElementById('todoInput');
        const text = input.value.trim();

        if (text === '') {
            alert('Please write a task!'); // Changed to English
            return;
        }

        if (text.length > 50) {
            alert('Task cannot be more than 50 characters!'); // Changed to English
            return;
        }

        const todo = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toLocaleString('en-IN')
        };

        this.todos.unshift(todo);
        input.value = '';
        this.saveTodos();
        this.render();
        this.updateStats();
    }

    toggleTodo(id) {
        this.todos = this.todos.map(todo => 
            todo.id === id ? { ...todo, completed: !todo.completed } : todo
        );
        this.saveTodos();
        this.render();
        this.updateStats();
    }

    editTodo(id) {
        if (this.currentEditId) {
            this.saveEdit();
        }

        this.currentEditId = id;
        const todoItem = document.querySelector(`[data-id="${id}"]`);
        const todoText = todoItem.querySelector('.todo-text');
        const originalText = todoText.textContent;

        todoText.innerHTML = `
            <input type="text" class="edit-input" value="${originalText}" maxlength="50">
        `;

        const editInput = todoText.querySelector('.edit-input');
        editInput.focus();
        editInput.setSelectionRange(originalText.length, originalText.length);

        editInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.saveEdit();
        });

        editInput.addEventListener('blur', () => {
            setTimeout(() => this.saveEdit(), 150);
        });

        todoItem.classList.add('editing');
    }

    saveEdit() {
        if (!this.currentEditId) return;

        const todoItem = document.querySelector(`[data-id="${this.currentEditId}"]`);
        const editInput = todoItem.querySelector('.edit-input');
        const newText = editInput.value.trim();

        if (newText === '') {
            this.deleteTodo(this.currentEditId);
            return;
        }

        if (newText.length > 50) {
            alert('Task cannot be more than 50 characters!'); // Changed to English
            editInput.focus();
            return;
        }

        this.todos = this.todos.map(todo => 
            todo.id === this.currentEditId ? { ...todo, text: newText } : todo
        );

        this.currentEditId = null;
        this.saveTodos();
        this.render();
    }

    deleteTodo(id) {
        if (confirm('Are you sure you want to delete this task?')) { // Changed to English
            this.todos = this.todos.filter(todo => todo.id !== id);
            this.saveTodos();
            this.render();
            this.updateStats();
        }
    }

    clearCompleted() {
        const completedCount = this.todos.filter(todo => todo.completed).length;
        if (completedCount === 0) {
            alert('There are no completed tasks!'); // Changed to English
            return;
        }

        if (confirm(`Delete ${completedCount} completed tasks?`)) { // Changed to English
            this.todos = this.todos.filter(todo => !todo.completed);
            this.saveTodos();
            this.render();
            this.updateStats();
        }
    }

    clearAll() {
        if (this.todos.length === 0) {
            alert('There are no tasks!'); // Changed to English
            return;
        }

        if (confirm('Delete all tasks? This action cannot be undone!')) { // Changed to English
            this.todos = [];
            this.saveTodos();
            this.render();
            this.updateStats();
        }
    }

    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    updateStats() {
        const total = this.todos.length;
        const completed = this.todos.filter(todo => todo.completed).length;

        document.getElementById('totalTasks').textContent = `Total: ${total}`;
        document.getElementById('completedTasks').textContent = `Completed: ${completed}`;
    }

    render() {
        const todoList = document.getElementById('todoList');
        
        if (this.todos.length === 0) {
            todoList.innerHTML = `
                <div class="empty-state">
                    <div style="font-size: 3em; margin-bottom: 10px;">📝</div>
                    <p>Add your first task!</p> <!-- Changed to English -->
                </div>
            `;
            return;
        }

        todoList.innerHTML = this.todos.map(todo => `
            <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
                <input type="checkbox" class="todo-checkbox" 
                       ${todo.completed ? 'checked' : ''} 
                       onchange="todoApp.toggleTodo(${todo.id})">
                
                <span class="todo-text">${this.escapeHtml(todo.text)}</span>
                
                <div class="todo-actions">
                    <button class="edit-btn" onclick="todoApp.editTodo(${todo.id})" title="Edit">
                        ✏️
                    </button>
                    <button class="delete-btn" onclick="todoApp.deleteTodo(${todo.id})" title="Delete">
                        🗑️
                    </button>
                </div>
            </li>
        `).join('');
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.todoApp = new TodoApp();
});

// Service Worker for offline functionality (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(err => {
            console.log('Service Worker registration failed:', err);
        });
    });
}