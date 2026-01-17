import { debounce } from "../utils/debounce.js";

class TodoItem extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });

    this._id = null;
    this._text = '';
    this._completed = false;
    this._editMode = true

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          padding: 8px;
          border-bottom: 1px solid #eee;
        }
        .task {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .task.task--view, .task.task--edit {
          display: none;
        }
        .task.task--view.show, .task.task--edit.show {
          display: flex;
        }
        .task.completed span {
          text-decoration: line-through;
          color: #888;
        }
      </style>
      <div class="task task--view">
        <input type="checkbox" class="task__checkbox" aria-checked="mixed" aria-label="Mark as Completed" />
        <span></span>
        <button class="task__edit" aria-label="Edit todo">🖊️</button>
        <button class="task__remove" aria-label="Remove todo">❌</button>
      </div>
      <div class="task task--edit show">
        <button class="task__submit" aria-label="Save todo">✔️</button>
        <input type="text" class="task__text" aria-label="Input todo" aria-required="true" required>
      </div>
    `;

    this.checkbox = this.shadowRoot.querySelector('.task__checkbox');
    this.textSpan = this.shadowRoot.querySelector('span');
    this.removeBtn = this.shadowRoot.querySelector('.task__remove');
    this.saveBtn = this.shadowRoot.querySelector('.task__submit');
    this.editBtn = this.shadowRoot.querySelector('.task__edit');
    this.inputText = this.shadowRoot.querySelector('.task__text');

    this.taskViewBlock = this.shadowRoot.querySelector('.task--view')
    this.taskEditBlock = this.shadowRoot.querySelector('.task--edit')

    this.checkbox.addEventListener('change', debounce(() => {
      this.completed = this.checkbox.checked;
    }));

    this.removeBtn.addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent('todo-remove', {
        detail: { id: this.id },
        bubbles: true,
        composed: true
      }));
    });

    this.saveBtn.addEventListener('click', (e) => {
      const isValid = this.inputText.checkValidity()
      if (!isValid) {
        this.inputText.reportValidity()
        return
      }
      this.dispatchEvent(new CustomEvent('todo-save', {
        detail: { id: this.id, text: this.text, completed: this.completed },
        bubbles: true,
        composed: true
      }))

      this.editMode = false
    })

    this.editBtn.addEventListener('click', () => {
      this.editMode = true
    })

    this.inputText.addEventListener('input', (e) => {
      this.text = e.target.value
    })
  }

  set id(value) {
    this._id = value;
  }

  get id() {
    return this._id;
  }

  set text(value) {
    this._text = value;
    this.textSpan.textContent = value;
    this.inputText.value = value;
  }

  get text() {
    return this._text;
  }

  set completed(value) {
    const wasCompleted = this._completed;
    this._completed = Boolean(value);
    this.checkbox.checked = this._completed;
    this.shadowRoot.querySelector('.task').classList.toggle('completed', this._completed);

    if (wasCompleted !== this._completed) {
      this.dispatchEvent(new CustomEvent('todo-toggle', {
        detail: { id: this._id, completed: this._completed },
        bubbles: true,
        composed: true
      }));
    }
  }

  get completed() {
    return this._completed;
  }

  set editMode(value) {
    this._editMode = value;

    if (value) {
      this.taskViewBlock.classList.remove('show')
      this.taskEditBlock.classList.add('show')
      this.inputText.focus()
    } else {
      this.taskViewBlock.classList.add('show')
      this.taskEditBlock.classList.remove('show')
    }
  }

  get editMode() {
    return this._editMode;
  }

  update(task) {
    this.id = task.id;
    this.text = task.text;
    this.completed = task.completed;
    if (task.text) {
      this.editMode = false;
    }
  }
}

customElements.define('todo-item', TodoItem);
