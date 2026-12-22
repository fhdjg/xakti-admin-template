/**
 * Toast Module (PRD §6.3, R-BS-01, R-JS-04, B11)
 * Helper to show modern toasts using Bootstrap Toast API.
 */

let container = null;
let clickHandler = null;

function getAssetPrefix() {
  const path = window.location.pathname || '';
  const idx = path.lastIndexOf('/pages/');
  if (idx === -1) return '';
  const rest = path.slice(idx + '/pages/'.length);
  const depth = rest.split('/').length;
  return '../'.repeat(depth);
}

function getContainer() {
  if (!container || !document.body.contains(container)) {
    container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
      container.style.zIndex = '1090';
      document.body.appendChild(container);
    }
  }
  return container;
}

export function show({ title = '', message = '', variant = 'default', delay = 4000 } = {}) {
  const cont = getContainer();

  const toastEl = document.createElement('div');
  toastEl.className = 'toast align-items-center shadow-sm';
  toastEl.setAttribute('role', 'alert');
  toastEl.setAttribute('aria-live', 'assertive');
  toastEl.setAttribute('aria-atomic', 'true');

  let iconName = 'info';
  let iconClass = 'text-primary';
  if (variant === 'success') {
    iconName = 'check-circle-2';
    iconClass = 'text-success';
  } else if (variant === 'danger') {
    iconName = 'alert-triangle';
    iconClass = 'text-danger';
  } else if (variant === 'warning') {
    iconName = 'alert-triangle';
    iconClass = 'text-warning';
  }

  const headerEl = document.createElement('div');
  headerEl.className = 'toast-header';

  const svgNS = 'http://www.w3.org/2000/svg';
  const svgEl = document.createElementNS(svgNS, 'svg');
  svgEl.setAttribute('class', `xa-icon me-2 ${iconClass}`);
  svgEl.setAttribute('aria-hidden', 'true');
  const useEl = document.createElementNS(svgNS, 'use');
  useEl.setAttribute('href', `${getAssetPrefix()}assets/icons/sprite.svg#${iconName}`);
  svgEl.appendChild(useEl);

  const titleEl = document.createElement('strong');
  titleEl.className = 'me-auto';
  titleEl.textContent = title || 'Notifications';

  const timeEl = document.createElement('small');
  timeEl.className = 'text-body-secondary';
  timeEl.textContent = 'Just now';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'btn-close';
  closeBtn.setAttribute('data-bs-dismiss', 'toast');
  closeBtn.setAttribute('aria-label', 'Close');

  headerEl.append(svgEl, titleEl, timeEl, closeBtn);

  const bodyEl = document.createElement('div');
  bodyEl.className = 'toast-body';
  bodyEl.textContent = message;

  toastEl.append(headerEl, bodyEl);
  cont.appendChild(toastEl);

  if (window.bootstrap && window.bootstrap.Toast) {
    const bsToast = new window.bootstrap.Toast(toastEl, { delay });
    bsToast.show();
    toastEl.addEventListener('hidden.bs.toast', () => {
      toastEl.remove();
    });
  } else {
    // Fallback if bootstrap JS is not loaded yet
    setTimeout(() => toastEl.remove(), delay);
  }

  return toastEl;
}

export function init() {
  if (clickHandler) return;
  clickHandler = (e) => {
    const trigger = e.target.closest('[data-xa-toast]');
    if (trigger) {
      const title = trigger.getAttribute('data-xa-toast-title') || 'Info';
      const message = trigger.getAttribute('data-xa-toast-message') || 'Action completed successfully.';
      const variant = trigger.getAttribute('data-xa-toast-variant') || 'default';
      show({ title, message, variant });
    }
  };
  document.addEventListener('click', clickHandler);
}

export function destroy() {
  if (clickHandler) {
    document.removeEventListener('click', clickHandler);
    clickHandler = null;
  }
  if (container && container.parentNode) {
    container.parentNode.removeChild(container);
    container = null;
  }
}
