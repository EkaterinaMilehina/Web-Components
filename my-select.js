class MySelect extends HTMLElement {
  #shadow;
  #selectButton;
  #selectPopup;
  #selectPopupSearch;
  #optionsBox;
  #selectButtonLabel;
  #options = [];
  #selectedValues = [];

  constructor() {
    super();
    this.#shadow = this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.#createTemplate();
    this.#renderOptions();
    this.#setupEventHandlers();
  }

  disconnectedCallback() {
    // Очистка обработчиков при удалении компонента из DOM
  }

  adoptedCallback() {}

  #setupEventHandlers() {
    this.#selectButton.addEventListener('click', (e) => {
      e.stopPropagation();
      this.#openPopup();
    });

    this.#selectPopup.addEventListener('click', (e) => {
      e.stopPropagation();
    });

    document.addEventListener('click', (e) => this.#handleOutsideClick(e));
  }

  #openPopup() {
    this.#selectPopup.classList.toggle('open');
    this.#selectButton.classList.toggle('open');
  }

  #closePopup() {
    this.#selectPopup.classList.remove('open');
    this.#selectButton.classList.remove('open');
    if (this.#selectPopupSearch) {
      this.#selectPopupSearch.value = '';
      const options = this.#optionsBox.querySelectorAll('.option');
      options.forEach((option) => {
        option.style.display = 'flex';
      });
    }
  }

  #handleOutsideClick(e) {
    if (!this.contains(e.target) && this.#selectPopup.classList.contains('open')) {
      this.#closePopup();
    }
  }

  #createTemplate() {
    const template = document.createElement('template');
    template.innerHTML = `
      <style>
        :host{
          position: relative;
          display: inline-block;
          font-family: Roboto, 'Helvetica Neue', Arial, sans-serif;
          font-size: 15px;
          width: 100%;
          max-width: 400px;
        }

        .select-button{
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          width: 100%;
          padding: 14px 16px;
          border: 2px solid #d1d5db;
          border-radius: 8px;
          background: #ffffff;
          cursor: pointer;
          color: #374151;
          font-size: 15px;
          font-weight: 400;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 1px 3px rgba(0,0,0,0.08);
        }

        .select-button:hover{
          border-color: #9ca3af;
          background-color: #f9fafb;
          box-shadow: 0 4px 6px rgba(0,0,0,0.1);
          transform: translateY(-1px);
        }

        .select-button:focus{
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59,130,246,0.15), 0 4px 6px rgba(0,0,0,0.1);
        }

        .select-button-label{
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .select-button-icon{
          width: 18px;
          height: 18px;
          flex-shrink: 0;
          color: #6b7280;
          transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .select-button.open .select-button-icon{
          transform: rotate(180deg);
        }

        .select-popup{
          position: absolute;
          top: calc(100% + 8px);
          left: 0;
          width: 100%;
          border: 2px solid #d1d5db;
          border-radius: 8px;
          background: var(--select-popup-background, #ffffff);
          box-shadow: 0 10px 25px -5px rgba(0,0,0,0.2), 0 8px 10px -6px rgba(0,0,0,0.1);
          overflow: hidden;
          transform-origin: top center;
          transform: translateY(-10px) scale(0.95);
          opacity: 0;
          visibility: hidden;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          z-index: 1000;
          max-height: 0;
        }

        .select-popup.open{
          opacity: 1;
          visibility: visible;
          transform: translateY(0) scale(1);
          max-height: 400px;
        }

        .select-popup-search-wrapper{
          position: relative;
          display: flex;
          align-items: center;
          padding: 12px;
          border-bottom: 1px solid #e5e7eb;
          background: #f9fafb;
        }

        .select-popup-search-icon{
          position: absolute;
          left: 20px;
          width: 16px;
          height: 16px;
          color: #9ca3af;
          pointer-events: none;
          z-index: 1;
        }

        .select-popup-search{
          box-sizing: border-box;
          width: 100%;
          padding: 12px 16px 12px 44px;
          border: 2px solid #e5e7eb;
          border-radius: 6px;
          outline: none;
          font-size: 15px;
          color: #374151;
          background: #ffffff;
          transition: all 0.2s ease;
        }

        .select-popup-search::placeholder{
          color: #9ca3af;
        }

        .select-popup-search:focus{
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59,130,246,0.1);
        }

        .select-popup-options{
          max-height: 300px;
          padding: 8px;
          overflow-y: auto;
          overflow-x: hidden;
        }

        .select-popup-options::-webkit-scrollbar {
          width: 8px;
        }

        .select-popup-options::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 4px;
        }

        .select-popup-options::-webkit-scrollbar-thumb {
          background: #c1c1c1;
          border-radius: 4px;
        }

        .select-popup-options::-webkit-scrollbar-thumb:hover {
          background: #a8a8a8;
        }

        .option{
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          cursor: pointer;
          font-size: 15px;
          color: #374151;
          border-radius: 6px;
          transition: all 0.15s ease;
          margin-bottom: 4px;
        }

        .option:hover{
          background: #f3f4f6;
          transform: translateX(2px);
        }

        .option input[type="checkbox"]{
          width: 18px;
          height: 18px;
          margin: 0;
          cursor: pointer;
          accent-color: #3b82f6;
          flex-shrink: 0;
        }
      </style>

      <button class="select-button">
        <span class="select-button-label">Выбрать...</span>
        <svg class="select-button-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </button>
      <div class="select-popup">
        <div class="select-popup-search-wrapper">
          <svg class="select-popup-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.35-4.35"></path>
          </svg>
          <input class="select-popup-search" placeholder="Поиск..." />
        </div>
        <div class="select-popup-options"></div>
      </div>
    `;

    this.#shadow.appendChild(template.content.cloneNode(true));

    this.#selectButton = this.#shadow.querySelector('.select-button');
    this.#selectButtonLabel = this.#shadow.querySelector('.select-button-label');
    this.#selectPopup = this.#shadow.querySelector('.select-popup');
    this.#selectPopupSearch = this.#shadow.querySelector('.select-popup-search');
    this.#optionsBox = this.#shadow.querySelector('.select-popup-options');
  }

  #renderOptions() {
    const optionNodes = Array.from(this.querySelectorAll('option'));
    this.#options = optionNodes.map(node => ({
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
    for (const opt of this.#options) {
      const node = optionTemplate.content.cloneNode(true);
      const labelEl = node.querySelector('label.option');
      const spanEl = node.querySelector('span.label');
      labelEl.dataset.value = String(opt.value);
      spanEl.textContent = opt.label;
      fragment.appendChild(node);
    }

    this.#optionsBox.innerHTML = '';
    this.#optionsBox.appendChild(fragment);

    this.#setupOptionHandlers();
    this.#setupSearch();

    return this.#optionsBox;
  }

  #setupOptionHandlers() {
    const options = this.#optionsBox.querySelectorAll('.option');

    options.forEach((optionElement) => {
      const checkbox = optionElement.querySelector('input[type="checkbox"]');
      const value = optionElement.dataset.value;

      checkbox.addEventListener('change', (e) => {
        e.stopPropagation();

        if (e.target.checked) {
          if (!this.#selectedValues.includes(value)) {
            this.#selectedValues.push(value);
          }
        } else {
          this.#selectedValues = this.#selectedValues.filter((v) => v !== value);
        }

        this.#updateSelectedOptions();
      });

      optionElement.addEventListener('click', (e) => {
        e.stopPropagation();
      });
    });
  }

  #setupSearch() {
    if (this.#selectPopupSearch) {
      this.#selectPopupSearch.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const options = this.#optionsBox.querySelectorAll('.option');

        options.forEach((option) => {
          const text = option.textContent.toLowerCase();
          if (text.includes(searchTerm)) {
            option.style.display = 'flex';
          } else {
            option.style.display = 'none';
          }
        });
      });
    }
  }

  #updateSelectedOptions() {
    const selectedTexts = this.#selectedValues.map((value) => {
      const option = this.#options.find((opt) => opt.value === value);
      return option ? option.label : value;
    });

    if (this.#selectButtonLabel) {
      if (selectedTexts.length === 0) {
        this.#selectButtonLabel.textContent = 'Выбрать...';
      } else {
        this.#selectButtonLabel.textContent = selectedTexts.join(', ');
      }
    }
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
