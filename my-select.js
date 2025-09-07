class MySelect extends HTMLElement {
  #shadow;
  #selectButton;
  #selectPopup;
  #optionsBox;

  constructor() {
    super();
    console.log('Hello World');
  }

  connectedCallback() {
    this.#shadow = this.attachShadow({ mode: 'open' });
    this.#createTemplate();
    this.#renderOptions();

    this.#selectButton.addEventListener('click', () => this.#openPopup());
  }

  disconnectedCallback() {}
  adoptedCallback() {}

  #openPopup() {
    this.#selectPopup.classList.toggle('open');
  }

  #createTemplate() {
    const template = document.createElement('template');
    template.innerHTML = `
      <style>
        :host{
          position: relative;
          display: inline-block;
        }

        .select-button{
          display: block;
          width: 200px;
          height: 30px;
          border: 1px solid #ccc;
          border-radius: 6px;
          background: white;
          cursor: pointer;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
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
          width: 200px;
          border: 1px solid #ccc;
          border-radius: 6px;
          background: var(--select-popup-background, white);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .select-popup.open{
          display: block;
        }

        .select-popup-options{
          padding: 4px;
        }

        .option{
          display: block;
          padding: 4px 8px;
          cursor: pointer;
        }

        .option:hover{
          background: #f0f0f0;
        }
      </style>

      <button class="select-button">Выбрать...</button>
      <div class="select-popup">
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
    for (const opt of options) {
      const node = optionTemplate.content.cloneNode(true);
      const labelEl = node.querySelector('label.option');
      const spanEl = node.querySelector('span.label');
      labelEl.dataset.value = String(opt.value);
      spanEl.textContent = opt.label;
      fragment.appendChild(node);
    }

    this.#optionsBox.appendChild(fragment);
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
