class TodoList extends HTMLElement {

  _tasks = []
  _preparedTasks = []

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._itemMap = new Map();
    this.fetchTasks()

    this.render();
  }

  fetchTasks() {
    this.tasks = (localStorage.getItem('tasks') ? JSON.parse(localStorage.getItem('tasks')) : []);
    this._syncList();
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          max-width: 500px;
          margin: 20px auto;
          font-family: sans-serif;
        }
        ul {
          list-style: none;
          padding: 0;
          margin: 0;
        }
        button.add {
          margin-top: 12px;
          padding: 6px 12px;
          font-size: 14px;
        }
      </style>
      <todo-filter class="todo-filter"></todo-filter>
      <todo-tags class="todo-tags"></todo-tags>
      <ul id="list"></ul>
      <button class="add">➕ Добавить задачу</button>
    `;

    const list = this.shadowRoot.getElementById('list');
    const addButton = this.shadowRoot.querySelector('.add');
    const todoTags = this.shadowRoot.querySelector('.todo-tags');
    const filter = this.shadowRoot.querySelector('.todo-filter');

    filter.addEventListener('search-todo', () => {
      this.fetchTasks()
      this.updateTags()
    })

    todoTags.addEventListener('update-tag', () => {
      this.fetchTasks()
    })

    // Устанавливаем обработчик один раз
    addButton.addEventListener('click', () => {
      const newTask = {
        id: Date.now(), // простой уникальный ID
        text: '',
        completed: false,
      };
      this.tasks.push(newTask);
      this._syncList(); // обновляем только нужное
    });

    // Настраиваем слушатели на весь контейнер (делегирование)
    list.addEventListener('todo-toggle', (e) => {
      const { id, completed } = e.detail;
      const task = this.tasks.find(t => t.id === id);
      if (task) task.completed = completed;
      this.updateStorage()
      this.fetchTasks();
      this.updateTags()
    });

    // Настраиваем слушатели на весь контейнер (делегирование)
    list.addEventListener('todo-save', (e) => {
      const { id, completed, text } = e.detail;
      const task = this.tasks.find(t => t.id === id);

      if (task) {
        task.completed = completed
        task.text = text
      }
      this.updateStorage()
      this.fetchTasks();
      this.updateTags()
    });

    list.addEventListener('todo-remove', (e) => {
      const { id } = e.detail;
      this.tasks = this.tasks.filter(t => t.id !== id);
      this._syncList();
      this.updateStorage()
      this.updateTags()
    });

    // Синхронизируем список при первом рендере
    this._syncList();
  }

  updateTags() {
    const tagsEl = this.shadowRoot.querySelector('.todo-tags')

    tagsEl?.updateTags()
  }

  _syncList() {
    const list = this.shadowRoot.getElementById('list');
    const currentIds = new Set();

    // Обновляем или создаём элементы
    for (const task of this.preparedTasks) {
      let item = this._itemMap.get(task.id);
      if (!item) {
        item = document.createElement('todo-item');
        this._itemMap.set(task.id, item);
      }
      item.update(task); // обновляем данные через свойства
      currentIds.add(task.id);
    }

    // Удаляем лишние элементы
    for (const [id, item] of this._itemMap) {
      if (!currentIds.has(id)) {
        item.remove();
        this._itemMap.delete(id);
      }
    }

    // Добавляем новые элементы в DOM (если их ещё нет)
    for (const task of this.preparedTasks) {
      const item = this._itemMap.get(task.id);
      if (list && !list.contains(item)) {
        list.appendChild(item);
      }
    }
  }

  set tasks(value) {
    this._tasks = value

    const url = new URL(window.location.href)
    const tag = url.searchParams.get('tag')

    this.preparedTasks = this.tasks

    if (tag) {
      const isCompleted = tag === 'completed'
      this.preparedTasks = this.preparedTasks.filter((it) => it.completed === isCompleted)
    }

    const search = url.searchParams.get('search')

    if (search) {
      this.preparedTasks = this.preparedTasks.filter((it) => it.text.includes(search))
    }

  }
  get tasks() {
    return this._tasks
  }

  set preparedTasks(value) {
    this._preparedTasks = value
  }
  get preparedTasks() {
    return this._preparedTasks
  }

  updateStorage() {
    localStorage.setItem('tasks', JSON.stringify(this.tasks))
  }
}

customElements.define('todo-list', TodoList);
