import { debounce } from "../utils/debounce.js";

class TodoFilter extends HTMLElement {

  _search = ''
  _input = null

  constructor() {
    super();

    this.attachShadow({ mode: 'open' });

    this.initValue()
    this.render()
  }

  initValue() {
    const url = new URL(window.location.href);
    if (url.searchParams.has('search')) {
      this.search = url.searchParams.get('search')
    }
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
      </style>
      <div class="filter">
        <input type="text" class="filter-input">
        <button class="filter-search">🔎</button>
        <button class="filter-reset">❌</button>
      </div>
    `

    this._input = this.shadowRoot.querySelector('.filter-input');
    const searchBtn = this.shadowRoot.querySelector('.filter-search');
    const resetBtn = this.shadowRoot.querySelector('.filter-reset');

    if (this.search && this._input) {
      this._input.value = this.search
    }

    this._input.addEventListener('input', debounce((e) => {
      this.search = e.target.value.trim();
      this.updateQuery();
      this.dispatchEvent(new CustomEvent('search-todo'));
    }))

    searchBtn.addEventListener('click', debounce(() => {
      this.updateQuery()
      this.dispatchEvent(new CustomEvent('search-todo'))
    }))

    resetBtn.addEventListener('click', debounce(() => {
      this.search = ''
      if (this._input) {
        this._input.value = ''
      }
      this.updateQuery()
      this.dispatchEvent(new CustomEvent('search-todo'))
    }))
  }

  updateQuery() {
    const url = new URL(window.location.href);
    if (this.search) {
      url.searchParams.set('search', this.search)
    } else {
      url.searchParams.delete('search')
    }
    window.history.pushState({}, '', url)
  }

  set search(value) {
    this._search = value
  }

  get search() {
    return this._search
  }
}

customElements.define('todo-filter', TodoFilter)
