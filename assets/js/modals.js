export class Modals {
  static _Modals = {};
  static _ActiveModal = null;
  static _Initialized = false;
  static _BodyPaddingRight = '';
  static _BodyScrollLocked = false;

  static init() {
    if (this._Initialized) return;

    document.querySelectorAll('[data-modal]').forEach(($modal) => {
      new Modal($modal);
    });

    document.addEventListener('click', (event) => {
      const trigger = event.target.closest('[data-modal-id]');

      if (trigger) {
        const modal = this.getModal(trigger.dataset.modalId);
        if (modal) {
          event.preventDefault();
          modal.open(trigger);
        }
        return;
      }

      const closeButton = event.target.closest('[data-modal-close]');
      if (closeButton) {
        const modalId = closeButton.dataset.modalClose;
        const modal = modalId ? this.getModal(modalId) : this.getActiveModal();
        modal?.close();
      }
    });

    document.addEventListener('keydown', (event) => {
      this.getActiveModal()?.handleKeydown(event);
    });

    this._Initialized = true;
  }

  static addModal(modal) {
    this._Modals[modal.id] = modal;
  }

  static getModal(id) {
    return this._Modals[id] ?? false;
  }

  static getActiveModal() {
    return this._ActiveModal;
  }

  static setActiveModal(modal) {
    this._ActiveModal = modal;
  }

  static refreshAllButtons() {
    Object.values(this._Modals).forEach((modal) => modal.refreshButtons());
  }

  static closeAll() {
    Object.values(this._Modals).forEach((modal) => modal.close());
  }

  static getScrollbarWidth() {
    return Math.max(0, window.innerWidth - document.documentElement.clientWidth);
  }

  static lockScroll() {
    if (this._BodyScrollLocked) return;

    const body = document.body;
    const scrollbarWidth = this.getScrollbarWidth();
    this._BodyPaddingRight = body.style.paddingRight;

    if (scrollbarWidth > 0) {
      const currentPadding = Number.parseFloat(window.getComputedStyle(body).paddingRight) || 0;
      body.style.paddingRight = `${currentPadding + scrollbarWidth}px`;
    }

    body.classList.add('modal-opened');
    this._BodyScrollLocked = true;
  }

  static unlockScroll() {
    if (!this._BodyScrollLocked) return;

    document.body.style.paddingRight = this._BodyPaddingRight;
    document.body.classList.remove('modal-opened');
    this._BodyScrollLocked = false;
  }

  static syncScrollLock() {
    const mobileMenuIsOpen = document.querySelector('.header.is-menu-open');
    if (this._ActiveModal || mobileMenuIsOpen) {
      this.lockScroll();
    } else {
      this.unlockScroll();
    }
  }
}

export class Modal {
  constructor($modal) {
    this.$modal = $modal;
    this.id = $modal.dataset.modal;
    this.$buttons = [];
    this.previousActiveElement = null;
    this.onOpenCallback = null;
    this.onCloseCallback = null;
    this._hideTimer = null;
    this._focusTimer = null;

    if (!this.id) return;

    if (!$modal.hasAttribute('role')) $modal.setAttribute('role', 'dialog');
    if (!$modal.hasAttribute('aria-modal')) $modal.setAttribute('aria-modal', 'true');
    if (!$modal.hasAttribute('aria-hidden')) $modal.setAttribute('aria-hidden', 'true');

    this.refreshButtons();
    this.$modal.querySelector('form')?.addEventListener('submit', (event) => {
      event.preventDefault();
      const notice = this.$modal.querySelector('[data-modal-notice]');
      if (notice) notice.textContent = 'Отправка заявок пока не подключена.';
    });

    Modals.addModal(this);
  }

  onOpen(callback) {
    if (typeof callback === 'function') this.onOpenCallback = callback;
    return this;
  }

  onClose(callback) {
    if (typeof callback === 'function') this.onCloseCallback = callback;
    return this;
  }

  refreshButtons() {
    this.$buttons = [...document.querySelectorAll(`[data-modal-id="${this.id}"]`)];
  }

  getFocusableElements() {
    return [...this.$modal.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )];
  }

  handleKeydown(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.close();
      return;
    }

    if (event.key !== 'Tab') return;

    const focusableElements = this.getFocusableElements();
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (!firstElement) {
      event.preventDefault();
      this.$modal.focus();
    } else if (!this.$modal.contains(document.activeElement)) {
      event.preventDefault();
      firstElement.focus();
    } else if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
    } else if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  }

  open(trigger = document.activeElement) {
    window.clearTimeout(this._hideTimer);
    window.clearTimeout(this._focusTimer);

    const activeModal = Modals.getActiveModal();
    if (activeModal && activeModal !== this) activeModal.close({ switching: true });

    this.previousActiveElement = trigger;
    this.$modal.hidden = false;
    this.$modal.inert = false;
    this.$modal.setAttribute('aria-hidden', 'false');
    Modals.setActiveModal(this);
    Modals.syncScrollLock();

    window.requestAnimationFrame(() => this.$modal.classList.add('is-open'));
    this._focusTimer = window.setTimeout(() => {
      if (Modals.getActiveModal() !== this) return;
      const firstInput = this.$modal.querySelector('input, button');
      firstInput?.focus({ preventScroll: true });
    }, 60);

    this.onOpenCallback?.(this);
  }

  close({ switching = false } = {}) {
    if (!this.$modal || this.$modal.hidden) return;
    window.clearTimeout(this._focusTimer);

    this.$modal.classList.remove('is-open');
    this.$modal.setAttribute('aria-hidden', 'true');
    this.$modal.inert = true;

    if (Modals.getActiveModal() === this) Modals.setActiveModal(null);
    Modals.syncScrollLock();

    if (!switching) this.onCloseCallback?.(this);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this._hideTimer = window.setTimeout(() => {
      this.$modal.hidden = true;

      if (!switching) {
        if (this.previousActiveElement?.getClientRects().length) {
          this.previousActiveElement.focus();
        } else {
          document.querySelector('.header__toggle')?.focus();
        }
        this.previousActiveElement = null;
      }
    }, reduceMotion ? 1 : 380);
  }
}

Modals.init();
