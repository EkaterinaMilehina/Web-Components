class MyPanel extends HTMLElement {
  #shadow;
  #headerSlot;
  #titleEl;
  #subTitleEl;

  static get observedAttributes() {
    return ['header', 'subheader'];
  }

  constructor() {
    super();
  }

  connectedCallback() {
    this.#shadow = this.attachShadow({ mode: 'open' });
    this.#render();
    this.#cacheRefs();
    this.#attachSlotListener();
    this.#applyHeaderFromAttributes();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue) {
      this.#applyHeaderFromAttributes();
    }
  }

  #cacheRefs() {
    this.#headerSlot = this.#shadow.querySelector('slot[name="header"]');
    this.#titleEl = this.#headerSlot.querySelector('.panel-header-title');
    this.#subTitleEl = this.#headerSlot.querySelector('.panel-subheader');
  }

  #attachSlotListener() {
    if (this.#headerSlot) {
      this.#headerSlot.addEventListener('slotchange', () => this.#applyHeaderFromAttributes());
    }
  }

  #applyHeaderFromAttributes() {
    if (!this.#headerSlot) return;
    const hasCustomHeader = (this.#headerSlot.assignedNodes().length > 0);
    if (hasCustomHeader) {
      return;
    }

    const headerText = this.getAttribute('header') ?? 'Panel header';
    const subHeaderText = this.getAttribute('subheader') ?? '';

    if (this.#titleEl) {
      this.#titleEl.textContent = headerText;
    }
    if (this.#subTitleEl) {
      this.#subTitleEl.textContent = subHeaderText;
      this.#subTitleEl.style.display = subHeaderText ? 'block' : 'none';
    }
  }

  #render() {
    const template = document.createElement('template');
    template.innerHTML = `
      <style>
        :host {
          display: block;
          width: 100%;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          background: #ffffff;
          box-shadow: 0 1px 2px rgba(0,0,0,0.04);
          overflow: visible;
        }

        .panel-header {
          background: #f8fafc;
          border-bottom: 1px solid #e2e8f0;
          padding: 12px 16px;
          color: #1e293b;
        }

        .panel-header-title {
          margin: 0;
          font-weight: 600;
          font-size: 18px;
        }

        .panel-subheader {
          margin: 4px 0 0;
          color: #64748b;
          font-size: 14px;
        }

        .panel-content {
          padding: 16px;
          min-height: 200px;
        }

        .panel-footer {
          background: #f8fafc;
          border-top: 1px solid #e2e8f0;
          padding: 12px 16px;
        }
      </style>

      <div class="panel-header">
        <slot name="header">
          <h3 class="panel-header-title">Panel header</h3>
          <div class="panel-subheader" style="display:none"></div>
        </slot>
      </div>
      <div class="panel-content">
        <slot><!-- default content --></slot>
      </div>
      <div class="panel-footer">
        <slot name="footer"></slot>
      </div>
    `;

    this.#shadow.appendChild(template.content.cloneNode(true));
  }
}

(() => {
  const current = document.currentScript;
  const name = current && current.dataset ? current.dataset.name : null;
  if (name && /^[a-z][a-z0-9\-]*\-[a-z0-9\-]+$/.test(name)) {
    if (!customElements.get(name)) {
      customElements.define(name, MyPanel);
    }
  } else {
    console.warn('Custom element name is missing or invalid.');
  }
})();
