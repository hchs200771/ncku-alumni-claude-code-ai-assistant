export function initTabs() {
  const groups = [...document.querySelectorAll('.tabs')].map(group => {
    const buttons = [...group.querySelectorAll('[data-tab]')];
    group.querySelector('.tab-buttons')?.setAttribute('role', 'tablist');
    function select(button) {
      buttons.forEach(b => {
        const active = b === button;
        b.setAttribute('aria-selected', active);
        b.tabIndex = active ? 0 : -1;
        const panel = document.getElementById(b.dataset.tab);
        if (panel) panel.hidden = !active;
      });
    }
    return { buttons, select };
  });

  function selectOS(os) {
    groups.forEach(({ buttons, select }) => {
      const button = buttons.find(b => b.dataset.os === os);
      if (button) select(button);
    });
    try {
      localStorage.setItem('deck-os', os);
    } catch (_) {
      // Tabs still work when storage is unavailable.
    }
  }

  groups.forEach(({ buttons, select }) => {
    function activate(button) {
      if (button.dataset.os === 'win' || button.dataset.os === 'mac') {
        selectOS(button.dataset.os);
        // Keep an explicitly chosen alternative, such as Windows CMD, usable.
        select(button);
        return button;
      }
      select(button);
      return button;
    }
    buttons.forEach((button, index) => {
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', button.dataset.tab);
      document.getElementById(button.dataset.tab)?.setAttribute('role', 'tabpanel');
      button.addEventListener('click', () => activate(button));
      button.addEventListener('keydown', e => {
        if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
        e.stopPropagation();
        e.preventDefault();
        const next = buttons[(index + (e.key === 'ArrowRight' ? 1 : buttons.length - 1)) % buttons.length];
        activate(next).focus();
      });
    });
    if (buttons.length) select(buttons[0]);
  });

  let os = 'win';
  try {
    const stored = localStorage.getItem('deck-os');
    if (stored === 'win' || stored === 'mac') os = stored;
  } catch (_) {
    // Use the default when storage is unavailable.
  }
  selectOS(os);
}
