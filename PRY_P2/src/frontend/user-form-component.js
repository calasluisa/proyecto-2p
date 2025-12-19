import { LitElement, html, css } from 'lit';

export class UserFormComponent extends LitElement {
	static properties = {
		user: { type: Object },
		valid: { type: Boolean },
	};

	static styles = css`
		:host { display: block; }
		.card { background: #fff; border: 1px solid #eee; border-radius: 12px; padding: 16px; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
		form { display: grid; gap: 12px; max-width: 520px; }
		.row { display: grid; gap: 8px; }
		label { font-weight: 600; }
		input, select { padding: 10px; font-size: 14px; border: 1px solid #ddd; border-radius: 8px; }
		input:invalid, select:invalid { border-color: #f59e0b; }
		.hint { font-size: 12px; color: #6b7280; }
		.actions { display: flex; gap: 8px; }
		.btn { padding: 8px 12px; cursor: pointer; border: 1px solid #ddd; border-radius: 8px; background: #fff; }
		.btn.primary { background: #111827; color: #fff; border-color: #111827; }
		.btn.primary:disabled { opacity: 0.6; cursor: not-allowed; }
	`;

	constructor() {
		super();
		this.user = null;
		this.valid = false;
	}

	updated(changed) {
		if (changed.has('user')) {
			const form = this.renderRoot?.querySelector('form');
			this.valid = !!form?.checkValidity();
		}
	}

	_onInput() {
		const form = this.renderRoot?.querySelector('form');
		this.valid = !!form?.checkValidity();
	}

	_onSubmit(e) {
		e.preventDefault();
		const form = e.currentTarget;
		const data = {
			nombre: form.nombre.value.trim(),
			correo: form.correo.value.trim(),
			rol: form.rol.value.trim(),
			estado: form.estado.value.trim(),
		};
		if (!data.nombre || !data.correo || !data.rol || !data.estado) return;

		if (this.user && this.user.id) {
			this.dispatchEvent(new CustomEvent('update-user', {
				detail: { id: this.user.id, ...data }, bubbles: true, composed: true
			}));
		} else {
			this.dispatchEvent(new CustomEvent('create-user', {
				detail: data, bubbles: true, composed: true
			}));
		}
		this._reset();
	}

	_reset() { this.user = null; this.valid = false; }

	render() {
		const u = this.user || { nombre: '', correo: '', rol: 'usuario', estado: 'activo' };
		const isEdit = !!(this.user && this.user.id);
		return html`
			<div class="card">
				<h2>${isEdit ? 'Editar Usuario' : 'Registrar Usuario'}</h2>
				<form @submit=${this._onSubmit.bind(this)} @input=${this._onInput.bind(this)}>
					<div class="row">
						<label>Nombre</label>
						<input name="nombre" .value=${u.nombre} placeholder="Nombre" required minlength="2" />
						<div class="hint">Debe tener al menos 2 caracteres</div>
					</div>
					<div class="row">
						<label>Correo</label>
						<input name="correo" .value=${u.correo} type="email" placeholder="correo@dominio.com" required />
					</div>
					<div class="row">
						<label>Rol</label>
						<select name="rol" .value=${u.rol} required>
							<option value="admin">admin</option>
							<option value="usuario">usuario</option>
							<option value="editor">editor</option>
						</select>
					</div>
					<div class="row">
						<label>Estado</label>
						<select name="estado" .value=${u.estado} required>
							<option value="activo">activo</option>
							<option value="inactivo">inactivo</option>
						</select>
					</div>
					<div class="actions">
						<button class="btn primary" type="submit" ?disabled=${!this.valid}>${isEdit ? 'Actualizar' : 'Registrar'}</button>
						${isEdit ? html`<button class="btn" type="button" @click=${this._reset.bind(this)}>Cancelar</button>` : ''}
					</div>
				</form>
			</div>
		`;
	}
}

customElements.define('user-form-component', UserFormComponent);

