import { LitElement, html, css } from 'lit';

export class ToastNotification extends LitElement {
  static properties = {
    message: { type: String },
    type: { type: String }, // info | success | error
    visible: { type: Boolean },
  };

  static styles = css`
    :host { position: fixed; left: 50%; transform: translateX(-50%); bottom: 24px; z-index: 1000; }
    .toast { display: none; min-width: 280px; max-width: 420px; padding: 12px 16px; border-radius: 10px; color: #111827; box-shadow: 0 2px 8px rgba(0,0,0,0.12); border: 1px solid #e5e7eb; background: #fff; }
    .toast.visible { display: block; }
    .success { border-color: #22c55e; background: #f0fdf4; color: #166534; }
    .error { border-color: #ef4444; background: #fef2f2; color: #b91c1c; }
    .info { border-color: #93c5fd; background: #eff6ff; color: #1d4ed8; }
  `;

  constructor() {
    super();
    this.message = '';
    this.type = 'info';
    this.visible = false;
  }

  render() {
    const cls = `toast ${this.type} ${this.visible ? 'visible' : ''}`;
    return html`<div class="${cls}">${this.message}</div>`;
  }
}

customElements.define('toast-notification', ToastNotification);
