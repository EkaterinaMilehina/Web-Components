class MySelect extends HTMLElement {
  constructor() {
    super();
    console.log('Hello World');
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