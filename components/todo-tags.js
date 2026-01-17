import { debounce } from "../utils/debounce.js";

class TodoTags extends HTMLElement {


  _tags = [
    { tag: 'all', count: 0, selected: true },
    { tag: 'completed', count: 0, selected: false },
    { tag: 'notCompleted', count: 0, selected: false }
  ]
  _currentTag = 'all'

  _lang = {
    all: 'Все',
    completed: 'Выполнены',
    notCompleted: 'В процессе',
  }

  _tagsItemsMap = new Map()

  constructor() {
    super();

    this.attachShadow({ mode: 'open' });

    this.initTagsData()

    this.render()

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
      .tags {
        list-style: none;
        padding: 0;
        margin: 0;
        display: flex;
        gap: 10px;
      }
      .tag-button {
        height: 28px;
        text-align: center;
        background-color: #F8F8F8;
        border-radius: 3px;
        border: 2px solid #E8E8E8;
        cursor: pointer;
      }
      .tag-button--selected {
        border: 2px solid #e3f307;
      }
    </style>
    <ul class="tags"></ul>
    `
    const tagsEl = this.shadowRoot.querySelector('.tags')

    for (const { tag, count, selected } of this.tags) {
      const item = document.createElement('button');
      item.textContent = `${this._lang[tag]} ${count}`
      item.classList.add('tag-button')
      item.id = tag

      if (selected) {
        item.classList.add('tag-button--selected')
      }

      this._tagsItemsMap.set(tag, item)

      tagsEl.append(item)
    }

    for (const [tag, item] of this._tagsItemsMap) {
      item.addEventListener('click', debounce(() => {
        const isSelected = item.classList.contains('tag-button--selected')

        if (isSelected) {
          return
        }

        const selectedItem = this.shadowRoot.getElementById(this.currentTag ?? 'all')

        selectedItem?.classList?.remove('tag-button--selected')
        item?.classList?.add('tag-button--selected')

        this.currentTag = tag
        this.dispatchEvent(new CustomEvent('update-tag'));

      }, 300))
    }

  }

  initTagsData() {
    let data = localStorage.getItem('tasks') ? JSON.parse(localStorage.getItem('tasks')) : [];

    const url = new URL(window.location.href);

    this.currentTag = url.searchParams.get('tag')

    const search = url.searchParams.get('search')

    if (search) {
      data = data.filter((it) => it.text.includes(search))
    }

    const all = data.length
    const completed = data.filter((it) => it.completed).length
    this.tags = [
      { tag: 'all', count: all, selected: !this.currentTag },
      { tag: 'completed', count: completed, selected: this.currentTag === 'completed' },
      { tag: 'notCompleted', count: all - completed, selected: this.currentTag === 'notCompleted' },
    ]
  }

  updateTags() {
    this.initTagsData()

    for (const { tag, count} of this.tags) {
      this._tagsItemsMap.get(tag).textContent = `${this._lang[tag]} ${count}`
    }

  }


  set tags(value) {
    this._tags = value
  }

  get tags() {
    return this._tags
  }

  set currentTag(value) {
    this._currentTag = value
    const url = new URL(window.location.href);

    if (value === 'all' || !value) {
      url.searchParams.delete('tag')
    } else {
      url.searchParams.set('tag', value)
    }

    window.history.pushState({}, '', url);
  }

  get currentTag() {
    return this._currentTag
  }

}

customElements.define('todo-tags', TodoTags);
