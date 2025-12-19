import { LitElement, html, css } from 'lit';

export class ConfirmDialog extends LitElement {
  static properties = {
    open: { type: Boolean, reflect: true },
    message: { type: String },
  };

  static styles = css`
    :host { position: fixed; inset: 0; display: none; place-items: center; z-index: 1000; }
    :host([open]) { display: grid; }
    .backdrop { position: absolute; inset: 0; background: rgba(0,0,0,0.35); }
    .card { position: relative; background: #fff; border-radius: 12px; padding: 16px; width: 360px; box-shadow: 0 10px 25px rgba(0,0,0,0.2); border: 1px solid #eee; }
    .title { font-size: 16px; font-weight: 700; margin-bottom: 12px; }
    .actions { display: flex; justify-content: flex-end; gap: 8px; }
    .btn { padding: 8px 12px; border-radius: 8px; border: 1px solid #ddd; background: #fff; cursor: pointer; }
    .btn.primary { background: #ef4444; color: #fff; border-color: #ef4444; }
  `;

  constructor() {
    super();
    this.open = false;
    this.message = '';
  }

  _confirm() {
    this.dispatchEvent(new CustomEvent('confirm', { bubbles: true, composed: true }));
  }
  _cancel() {
    this.dispatchEvent(new CustomEvent('cancel', { bubbles: true, composed: true }));
  }

  render() {
    return html`
      <div class="backdrop" @click=${this._cancel.bind(this)}></div>
      <div class="card" role="dialog" aria-modal="true">
        <div class="title">Confirmación requerida</div>
        <div>${this.message}</div>
        <div class="actions">
          <button class="btn" @click=${this._cancel.bind(this)}>Cancelar</button>
          <button class="btn primary" @click=${this._confirm.bind(this)}>Eliminar</button>
        </div>
      </div>
    `;
  }
}

customElements.define('confirm-dialog', ConfirmDialog);
