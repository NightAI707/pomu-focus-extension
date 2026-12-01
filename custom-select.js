(() => {
  const CHEVRON_SVG = `<svg class="fp-select-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 4 4-4"/></svg>`;
  const CHECK_SVG = `<svg class="fp-select-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5l3 3 6-6.5"/></svg>`;

  function closeAll(except = null) {
    document.querySelectorAll('.fp-select.open').forEach((el) => {
      if (el !== except) el.classList.remove('open');
    });
  }

  function syncUI(selectEl, wrapper, labelEl, menuEl) {
    const selectedOpt = selectEl.options[selectEl.selectedIndex];
    labelEl.textContent = selectedOpt ? selectedOpt.textContent : '';

    if (selectEl.classList.contains('cat-select')) {
      wrapper.classList.remove('productive', 'casual', 'timepass');
      if (['productive', 'casual', 'timepass'].includes(selectEl.value)) {
        wrapper.classList.add(selectEl.value);
      }
    }

    menuEl.querySelectorAll('.fp-select-option').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.value === selectEl.value);
    });
  }

  function enhanceSelect(selectEl) {
    if (!selectEl || selectEl.dataset.fpEnhanced === '1') return;
    selectEl.dataset.fpEnhanced = '1';

    const wrapper = document.createElement('div');
    wrapper.className = 'fp-select';
    if (selectEl.classList.contains('cat-select')) {
      wrapper.classList.add('fp-select-pill');
    }

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'fp-select-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');

    const labelEl = document.createElement('span');
    labelEl.className = 'fp-select-label';
    trigger.appendChild(labelEl);
    trigger.insertAdjacentHTML('beforeend', CHEVRON_SVG);

    const menuEl = document.createElement('div');
    menuEl.className = 'fp-select-menu';
    menuEl.setAttribute('role', 'listbox');

    Array.from(selectEl.options).forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fp-select-option';
      btn.dataset.value = opt.value;
      btn.setAttribute('role', 'option');
      btn.innerHTML = `<span>${opt.textContent}</span>${CHECK_SVG}`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (selectEl.value !== opt.value) {
          selectEl.value = opt.value;
          selectEl.dispatchEvent(new Event('change', { bubbles: true }));
        }
        syncUI(selectEl, wrapper, labelEl, menuEl);
        wrapper.classList.remove('open');
        trigger.setAttribute('aria-expanded', 'false');
      });
      menuEl.appendChild(btn);
    });

    selectEl.parentNode.insertBefore(wrapper, selectEl);
    selectEl.classList.add('fp-select-native');
    wrapper.appendChild(selectEl);
    wrapper.appendChild(trigger);
    wrapper.appendChild(menuEl);

    syncUI(selectEl, wrapper, labelEl, menuEl);

    const desc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
    if (desc && desc.set && desc.get) {
      Object.defineProperty(selectEl, 'value', {
        get() {
          return desc.get.call(this);
        },
        set(v) {
          desc.set.call(this, v);
          syncUI(selectEl, wrapper, labelEl, menuEl);
        }
      });
    }

    selectEl.addEventListener('change', () => {
      syncUI(selectEl, wrapper, labelEl, menuEl);
    });

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !wrapper.classList.contains('open');
      closeAll(wrapper);
      if (willOpen) {

        const rect = trigger.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        menuEl.classList.toggle('open-up', spaceBelow < 170 && rect.top > 170);
        wrapper.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
      } else {
        wrapper.classList.remove('open');
        trigger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function enhanceAll(root = document) {
    root.querySelectorAll('select').forEach(enhanceSelect);
  }

  document.addEventListener('click', () => closeAll());
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAll();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => enhanceAll());
  } else {
    enhanceAll();
  }

  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      for (const node of m.addedNodes) {
        if (node.nodeType === 1) {
          if (node.tagName === 'SELECT') enhanceSelect(node);
          else if (node.querySelectorAll) node.querySelectorAll('select').forEach(enhanceSelect);
        }
      }
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
})();
