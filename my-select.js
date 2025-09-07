class MySelect extends HTMLElement {
  #shadow;
  #selectButton;
  #selectPopup;
  #optionsBox;
  #searchInput;
  #selectedValues = [];
  #allOptions = [];
  #handleOutsideClick;
  #onSearchInput;

  static get observedAttributes() {
    return ['value'];
  }

  constructor() {
    super();
  }

  connectedCallback() {
    this.#shadow = this.attachShadow({ mode: 'open' });
    this.#createTemplate();
    this.#renderOptions();
    this.#setupEventListeners();

    if (this.hasAttribute('value')) {
      this.value = this.getAttribute('value') || '';
    }
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === 'value' && oldValue !== newValue) {
      this.value = newValue || '';
    }
  }

  disconnectedCallback() {
    document.removeEventListener('click', this.#handleOutsideClick);
    if (this.#searchInput && this.#onSearchInput) {
      this.#searchInput.removeEventListener('input', this.#onSearchInput);
    }
  }

  adoptedCallback() {}

  #setupEventListeners() {
    this.#selectButton.addEventListener('click', (e) => {
      e.stopPropagation();
      this.#togglePopup();
    });

    this.#handleOutsideClick = (e) => {
      const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
      const isInside = path.includes(this) || (this.#shadow && path.includes(this.#shadow)) || (this.#selectPopup && path.includes(this.#selectPopup));
      if (!isInside) {
        this.#closePopup();
      }
    };
    document.addEventListener('click', this.#handleOutsideClick);

    this.#setupSearchHandler();
    const searchSlot = this.#shadow.querySelector('slot[name="search"]');
    if (searchSlot) {
      searchSlot.addEventListener('slotchange', () => this.#setupSearchHandler());
    }
  }

  #setupSearchHandler() {
    const searchSlot = this.#shadow.querySelector('slot[name="search"]');
    let inputEl = null;

    if (searchSlot) {
      const assigned = searchSlot.assignedElements({ flatten: true });
      if (assigned && assigned.length > 0) {
        inputEl = assigned[0];
      }
    }

    if (!inputEl) {
      inputEl = this.#shadow.querySelector('.search-input');
    }

    if (this.#searchInput !== inputEl) {
      if (this.#searchInput && this.#onSearchInput) {
        this.#searchInput.removeEventListener('input', this.#onSearchInput);
      }
      this.#searchInput = inputEl;
      this.#onSearchInput = (e) => this.#filterOptions(e.target.value || '');
      if (this.#searchInput) {
        this.#searchInput.addEventListener('input', this.#onSearchInput);
      }
    }
  }

  #togglePopup() {
    this.#selectPopup.classList.toggle('open');
    if (this.#selectPopup.classList.contains('open') && this.#searchInput) {
      this.#searchInput.focus();
    }
  }

  #closePopup() {
    this.#selectPopup.classList.remove('open');
  }

  #filterOptions(searchTerm) {
    const term = String(searchTerm).toLowerCase();
    this.#allOptions.forEach(option => {
      const label = option.label.toLowerCase();
      const isVisible = label.includes(term);
      option.element.style.display = isVisible ? 'block' : 'none';
    });
  }

  #createTemplate() {
    const template = document.createElement('template');
    template.innerHTML = `
      <style>
        :host{
          position: relative;
          display: inline-block;
          width: var(--select-width, 240px);
        }

        .select-button{
          display: block;
          width: 100%;
          height: 30px;
          border: 1px solid #ccc;
          border-radius: 6px;
          background: white;
          cursor: pointer;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
          text-align: left;
          padding: 0 8px;
          box-sizing: border-box;
        }

        .select-button:hover{
          border-color: #999;
        }

        .select-button:focus{
          outline: none;
          border-color: #007bff;
          box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
        }

        .select-popup{
          display: none;
          position: absolute;
          top: calc(100% + 4px);
          left: 0;
          width: 100%;
          border: 1px solid #ccc;
          border-radius: 6px;
          background: var(--select-popup-background, white);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          z-index: 1000;
          box-sizing: border-box;
        }

        .select-popup.open{
          display: block;
        }

        .search-container {
          padding: 8px;
          border-bottom: 1px solid #e2e8f0;
        }

        .search-input {
          width: 100%;
          padding: 6px 8px;
          border: 1px solid #ccc;
          border-radius: 4px;
          font-size: 14px;
          box-sizing: border-box;
        }

        .search-input:focus {
          outline: none;
          border-color: #007bff;
          box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
        }

        .select-popup-options{
          padding: 4px;
          max-height: 220px;
          overflow-y: auto;
        }

        .option{
          display: block;
          padding: 8px;
          cursor: pointer;
          border-radius: 4px;
          margin: 2px 0;
        }

        .option:hover{
          background: #f0f0f0;
        }

        .option input[type="checkbox"] {
          margin-right: 8px;
        }

        .option.selected {
          background: #e3f2fd;
        }

        .option.selected:hover {
          background: #bbdefb;
        }

        /* Стили для слота поиска */
        ::slotted([slot="search"]) {
          width: 100%;
        }
      </style>

      <button class="select-button">Выбрать...</button>
      <div class="select-popup">
        <div class="search-container">
          <slot name="search">
            <input class="search-input" placeholder="Поиск..." />
          </slot>
        </div>
        <div class="select-popup-options"></div>
      </div>
    `;

    this.#shadow.appendChild(template.content.cloneNode(true));

    this.#selectButton = this.#shadow.querySelector('.select-button');
    this.#selectPopup = this.#shadow.querySelector('.select-popup');
    this.#optionsBox = this.#shadow.querySelector('.select-popup-options');
  }

  #renderOptions() {
    const optionNodes = Array.from(this.querySelectorAll('option'));
    const options = optionNodes.map(node => ({
      value: node.getAttribute('value') ?? node.textContent.trim(),
      label: node.textContent.trim(),
    }));
    optionNodes.forEach(node => node.remove());

    const optionTemplate = document.createElement('template');
    optionTemplate.innerHTML = `
      <label class="option" data-value="">
        <input type="checkbox" />
        <span class="label"></span>
      </label>
    `;

    const fragment = document.createDocumentFragment();
    this.#allOptions = [];

    for (const opt of options) {
      const node = optionTemplate.content.cloneNode(true);
      const labelEl = node.querySelector('label.option');
      const checkboxEl = node.querySelector('input[type="checkbox"]');
      const spanEl = node.querySelector('span.label');

      labelEl.dataset.value = String(opt.value);
      spanEl.textContent = opt.label;

      this.#allOptions.push({ value: opt.value, label: opt.label, element: labelEl });

      labelEl.addEventListener('click', (e) => {
        e.stopPropagation();
        this.#toggleOption(opt.value, labelEl, checkboxEl);
      });

      fragment.appendChild(node);
    }

    this.#optionsBox.appendChild(fragment);
    this.#updateButtonText();
    return this.#optionsBox;
  }

  #toggleOption(value, labelEl, checkboxEl) {
    const isSelected = this.#selectedValues.includes(value);

    if (isSelected) {
      this.#selectedValues = this.#selectedValues.filter(v => v !== value);
      labelEl.classList.remove('selected');
      checkboxEl.checked = false;
    } else {
      this.#selectedValues.push(value);
      labelEl.classList.add('selected');
      checkboxEl.checked = true;
    }

    this.#updateButtonText();
    this.#updateValue();
  }

  #updateButtonText() {
    const count = this.#selectedValues.length;
    if (count === 0) {
      this.#selectButton.textContent = 'Выбрать...';
      return;
    }

    if (count > 3) {
      this.#selectButton.textContent = `Выбрано: ${count}`;
      return;
    }

    const labels = this.#selectedValues.map(v => {
      const opt = this.#allOptions.find(o => o.value === v);
      return opt ? opt.label : v;
    });
    this.#selectButton.textContent = labels.join(', ');
  }

  #updateValue() {
    this.setAttribute('value', this.#selectedValues.join(','));
    this.dispatchEvent(new CustomEvent('change', {
      detail: {
        value: this.#selectedValues,
        selectedValues: this.#selectedValues
      }
    }));
  }

  get value() {
    return this.#selectedValues.join(',');
  }

  set value(newValue) {
    const values = newValue ? newValue.split(',').map(v => v.trim()) : [];
    this.#selectedValues = values;

    this.#allOptions.forEach(option => {
      const isSelected = values.includes(option.value);
      const checkbox = option.element.querySelector('input[type="checkbox"]');
      option.element.classList.toggle('selected', isSelected);
      checkbox.checked = isSelected;
    });

    this.#updateButtonText();
  }
}

(() => {
  const current = document.currentScript;
  const name = current && current.dataset ? current.dataset.name : null;
  if (name && /^[a-z][a-z0-9\-]*\-[a-z0-9\-]+$/.test(name)) {
    if (!customElements.get(name)) {
      customElements.define(name, MySelect);
    }
  } else {
    console.warn('Custom element name is missing or invalid.');
  }
})();
