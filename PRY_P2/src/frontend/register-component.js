import { LitElement, html, css } from 'lit';
import { setAuth } from './auth-store.js';

const API_BASE = 'http://localhost:3000';

export class RegisterComponent extends LitElement {
  static properties = { loading: { type: Boolean }, error: { type: String } };
  static styles = css`
    :host { display:block; min-height: 100vh; background: radial-gradient(800px 400px at 20% -10%, #dbeafe 0%, rgba(219,234,254,0) 60%), radial-gradient(800px 400px at 80% 110%, #a7f3d0 0%, rgba(167,243,208,0) 60%), linear-gradient(180deg,#f8fafc,#f1f5f9); }
    .wrap { display:grid; place-items:center; min-height: 100vh; padding: 24px; }
    .card { width: 420px; background: rgba(255,255,255,0.85); backdrop-filter: blur(6px); border:1px solid rgba(0,0,0,0.05); border-radius:16px; padding:20px; box-shadow:0 10px 30px rgba(0,0,0,0.08); animation: pop 220ms ease-out; }
    @keyframes pop { from { transform: translateY(8px); opacity:0 } to { transform: translateY(0); opacity:1 } }
    h2 { margin:0 0 4px; text-align:center; }
    .subtitle { text-align:center; color:#6b7280; margin-bottom:14px; }
    .row { position:relative; margin:14px 0; }
    .input { width:100%; padding:14px 44px 14px 40px; border:1px solid #e5e7eb; border-radius:12px; outline:none; background:#fff; transition: box-shadow 120ms, border-color 120ms; }
    .input:focus { border-color:#6366f1; box-shadow: 0 0 0 4px rgba(99,102,241,0.12); }
    .icon { position:absolute; left:12px; top:50%; transform: translateY(-50%); color:#9ca3af; }
    .eye { position:absolute; right:10px; top:50%; transform: translateY(-50%); cursor:pointer; color:#6b7280; }
    button { width:100%; padding:12px; border:0; background:linear-gradient(90deg,#111827,#1f2937); color:#fff; border-radius:12px; cursor:pointer; font-weight:600; transition: transform 80ms, filter 120ms; }
    button:hover { filter: brightness(1.05); }
    button:active { transform: translateY(1px); }
    .error { color:#b91c1c; margin-top:8px; }
    a { color:#1d4ed8; cursor:pointer; text-decoration:underline; }
  `;
  constructor(){ super(); this.loading=false; this.error=''; }
  _onPassInput(e){
    const el = e.currentTarget;
    el.value = (el.value || '').replace(/[^0-9]/g, '').slice(0, 3);
    if (el.value.length !== 3) {
      el.setCustomValidity('La contraseña debe ser exactamente 3 dígitos');
    } else {
      el.setCustomValidity('');
    }
    el.reportValidity();
  }

  async _register(e){
    e.preventDefault(); this.error=''; this.loading=true;
    const f = e.currentTarget;
    try {
      const payload = { nombre: f.nombre.value, correo: f.correo.value, password: f.password.value, rol: 'usuario' };
      const res = await fetch(`${API_BASE}/auth/register`, { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json();
      if(!res.ok) throw new Error(data.error || 'Error de registro');
      setAuth(data);
      this.dispatchEvent(new CustomEvent('registered', { bubbles:true, composed:true }));
    } catch(err){ this.error = err.message; }
    finally { this.loading=false; }
  }
  _goLogin(){ this.dispatchEvent(new CustomEvent('go-login', { bubbles:true, composed:true })); }

  render(){
    return html`
      <div class="wrap">
        <div class="card">
          <h2>Registro</h2>
          <div class="subtitle">Crea tu cuenta</div>
          <form @submit=${this._register.bind(this)}>
            <div class="row">
              <span class="icon">👤</span>
              <input class="input" name="nombre" placeholder="Nombre" required minlength="2" />
            </div>
            <div class="row">
              <span class="icon">📧</span>
              <input class="input" name="correo" type="email" placeholder="Correo" required />
            </div>
            <div class="row">
              <span class="icon">🔒</span>
              <input id="pin" class="input" name="password" type="password" placeholder="PIN de 3 dígitos" required pattern="^[0-9]{3}$" maxlength="3" inputmode="numeric" @input=${this._onPassInput.bind(this)} />
              <span class="eye" @click=${() => {
                const el = this.renderRoot?.querySelector('#pin');
                if (!el) return; el.type = el.type === 'password' ? 'text' : 'password';
              }} title="Mostrar/ocultar">👁️</span>
              <div class="error" style="color:#6b7280; margin-top:6px;">Solo números, exactamente 3 dígitos.</div>
            </div>
            <button type="submit" ?disabled=${this.loading}>Crear cuenta</button>
            ${this.error ? html`<div class="error">${this.error}</div>`:''}
          </form>
          <div style="margin-top:10px; text-align:center;">
            ¿Ya tienes cuenta? <a @click=${this._goLogin}>Inicia sesión</a>
          </div>
        </div>
      </div>`;
  }
}
customElements.define('register-component', RegisterComponent);
