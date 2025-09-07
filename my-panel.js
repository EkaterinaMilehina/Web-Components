class MyPanel extends HTMLElement {
  #shadow;

  constructor() {
    super();
  }

  connectedCallback() {
    this.#shadow = this.attachShadow({ mode: 'open' });
    this.#render();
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
          font-weight: 600;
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
        <slot name="header">Panel header</slot>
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
