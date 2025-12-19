import { LitElement, html, css } from 'lit';
import { getAuth, clearAuth } from './auth-store.js';

export class RootApp extends LitElement {
  static properties = { auth: { type: Object } };
  static styles = css`
    :host { display:block; background: linear-gradient(180deg, #f6f7fb, #eef2ff); min-height: 100vh; }
    header { display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; }
    .user { color:#6b7280; }
    .btn { padding:6px 10px; border:1px solid #ddd; border-radius:8px; background:#fff; cursor:pointer; }
    .layout { padding:16px; max-width: 1100px; margin: 0 auto; }
  `;
  constructor(){ super(); this.auth = getAuth(); this._onAuth = () => { this.auth = getAuth(); this.requestUpdate(); } }
  connectedCallback(){ super.connectedCallback(); window.addEventListener('auth-changed', this._onAuth); }
  disconnectedCallback(){ window.removeEventListener('auth-changed', this._onAuth); super.disconnectedCallback(); }

  _logout(){ clearAuth(); }
  _showRegister(){ this.shadowRoot.querySelector('login-component')?.dispatchEvent(new CustomEvent('go-register', { bubbles:true, composed:true })); }

  render(){
    if(!this.auth){
      return html`<login-or-register></login-or-register>`;
    }
    const user = this.auth.user;
    return html`
      <div class="layout">
        <header>
          <h1 style="text-align:center; width:100%;">Panel</h1>
          <div class="user">${user.nombre} · ${user.rol} <button class="btn" @click=${this._logout}>Cerrar sesión</button></div>
        </header>
        <universidades-app-component></universidades-app-component>
        ${user.rol === 'admin' ? html`
          <hr style="margin:24px 0;" />
          <h2>Gestión de Usuarios (Admin)</h2>
          <user-app-component></user-app-component>
        `:''}
      </div>`;
  }
}
customElements.define('root-app', RootApp);

class LoginOrRegister extends LitElement {
  static properties = { showRegister: { type: Boolean } };
  constructor(){ super(); this.showRegister=false; }
  connectedCallback(){ super.connectedCallback(); this.addEventListener('go-register', () => { this.showRegister=true; }); this.addEventListener('go-login', () => { this.showRegister=false; }); }
  render(){ return this.showRegister ? html`<register-component></register-component>` : html`<login-component></login-component>`; }
}
customElements.define('login-or-register', LoginOrRegister);
