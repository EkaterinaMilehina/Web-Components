class MySelect extends HTMLElement {
  #shadow;
  #selectButton;
  #selectPopup;
  #selectPopupSearch;
  #optionsBox;

  constructor() {
    super();
    this.#shadow = this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.#createTemplate();
    this.#renderOptions();
  }

  #createTemplate() {
    const template = document.createElement('template');
    template.innerHTML = `
      <button class="select-button"><!--Здесь будет выбранная опция--></button>
      <div class="select-popup">
        <input class="select-popup-search" placeholder="Search..." />
        <div class="select-popup-options"><!--Здесь будет список опций--></div>
      </div>
    `;

    this.#shadow.appendChild(template.content.cloneNode(true));

    // Ищем элементы ТОЛЬКО внутри Shadow DOM.
    this.#selectButton = this.#shadow.querySelector('.select-button');
    this.#selectPopup = this.#shadow.querySelector('.select-popup');
    this.#selectPopupSearch = this.#shadow.querySelector('.select-popup-search');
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
    for (const opt of options) {
      const node = optionTemplate.content.cloneNode(true);
      const labelEl = node.querySelector('label.option');
      const spanEl = node.querySelector('span.label');

      labelEl.dataset.value = String(opt.value);
      spanEl.textContent = opt.label;

      fragment.appendChild(node);
    }

    if (this.#optionsBox) {
      this.#optionsBox.innerHTML = '';
      this.#optionsBox.appendChild(fragment);
    }

    return this.#optionsBox;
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