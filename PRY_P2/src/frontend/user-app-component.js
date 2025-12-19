import { LitElement, html, css } from 'lit';
import { authHeaders } from './auth-store.js';

const API_BASE = 'http://localhost:3000';

export class UserAppComponent extends LitElement {
	static properties = {
		users: { type: Array },
		selectedUser: { type: Object },
		pendingDelete: { type: Object },
		loading: { type: Boolean },
		error: { type: String },
		toast: { type: Object },
	};

	static styles = css`
		:host { display: block; font-family: system-ui, sans-serif; padding: 16px; background: #f6f7fb; min-height: 100vh; }
		.grid { display: grid; grid-template-columns: 1fr 2fr; gap: 24px; align-items: start; }
		.status { margin-bottom: 12px; color: #666; }
		.header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
		.title { font-size: 22px; font-weight: 700; }
		.reload { padding: 8px 12px; border: 1px solid #ddd; border-radius: 8px; background: #fff; cursor: pointer; }
	`;

	constructor() {
		super();
		this.users = [];
		this.selectedUser = null;
		this.pendingDelete = null;
		this.loading = false;
		this.error = '';
		this.toast = { message: '', type: 'info', visible: false };
	}

	_normalizeId(v) {
		const n = Number(v);
		return Number.isNaN(n) ? String(v) : n;
	}

	connectedCallback() {
		super.connectedCallback();
		this._loadUsers();
	}

	async _loadUsers() {
		this.loading = true; this.error = '';
		try {
			const res = await fetch(`${API_BASE}/users`, { headers: { ...authHeaders() } });
			if (!res.ok) throw new Error('Error al cargar usuarios');
			this.users = await res.json();
		} catch (e) {
			this.error = e.message || 'Error desconocido';
		} finally {
			this.loading = false;
		}
	}

	async _createUser(e) {
		const payload = e.detail;
		try {
			const res = await fetch(`${API_BASE}/users`, {
				method: 'POST', headers: { 'Content-Type': 'application/json', ...authHeaders() }, body: JSON.stringify(payload)
			});
			if (!res.ok) {
				const err = await res.json().catch(() => ({}));
				throw new Error(err.error || 'Error al crear usuario');
			}
			const created = await res.json();
			if (!created || created.id == null || created.nombre == null) {
				await this._loadUsers();
			} else {
				this.users = [created, ...this.users];
			}
			this._showToast('Usuario creado exitosamente', 'success');
		} catch (err) { this.error = err.message; this._showToast(this.error, 'error'); }
	}

	async _updateUser(e) {
		const { id, ...payload } = e.detail;
		try {
			const res = await fetch(`${API_BASE}/users/${id}`, {
				method: 'PUT', headers: { 'Content-Type': 'application/json', ...authHeaders() }, body: JSON.stringify(payload)
			});
			if (!res.ok) {
				const err = await res.json().catch(() => ({}));
				throw new Error(err.error || 'Error al actualizar usuario');
			}
			const updated = await res.json();
			if (!updated || updated.id == null || updated.nombre == null) {
				await this._loadUsers();
			} else {
				const targetId = this._normalizeId(id);
				this.users = this.users.map(u => (this._normalizeId(u.id) === targetId ? updated : u));
			}
			this.selectedUser = null;
			this._showToast('Usuario actualizado', 'success');
		} catch (err) { this.error = err.message; this._showToast(this.error, 'error'); }
	}

	async _deleteUser(e) {
		const { id } = e.detail;
		try {
			const res = await fetch(`${API_BASE}/users/${id}`, { method: 'DELETE', headers: { ...authHeaders() } });
			if (!res.ok) throw new Error('Error al eliminar usuario');
			const targetId = this._normalizeId(id);
			this.users = this.users.filter(u => this._normalizeId(u.id) !== targetId);
			if (this.selectedUser && this._normalizeId(this.selectedUser.id) === targetId) this.selectedUser = null;
			this._showToast('Usuario eliminado', 'success');
		} catch (err) { this.error = err.message; }
	}

	_selectUser(e) {
		this.selectedUser = e.detail;
	}

	_confirmDelete(e) { this.pendingDelete = e.detail; }
	_closeConfirm() { this.pendingDelete = null; }
	_confirmAndDelete() {
		if (!this.pendingDelete?.id) return;
		const id = this.pendingDelete.id;
		this.pendingDelete = null;
		this._deleteUser({ detail: { id } });
	}

	_showToast(message, type='info') {
		this.toast = { message, type, visible: true };
		// Auto-hide after 3s
		setTimeout(() => { this.toast = { ...this.toast, visible: false }; }, 3000);
	}

	render() {
		return html`
			<div class="header">
				<div class="title">Módulo de Gestión de Usuarios</div>
				<button class="reload" @click=${this._loadUsers.bind(this)}>Recargar</button>
			</div>
			<div class="status">
				${this.loading ? html`Cargando usuarios...` : ''}
				${this.error ? html`Error: ${this.error}` : ''}
			</div>
			<div class="grid">
				<user-form-component
					.user=${this.selectedUser}
					@create-user=${this._createUser.bind(this)}
					@update-user=${this._updateUser.bind(this)}
				></user-form-component>

				<user-list-component
					.users=${this.users}
					.loading=${this.loading}
					@select-user=${this._selectUser.bind(this)}
					@request-delete-user=${this._confirmDelete.bind(this)}
				></user-list-component>
			</div>
			${this.pendingDelete ? html`
				<confirm-dialog .open=${true} message="Eliminar usuario ${this.pendingDelete.nombre}?"
					@confirm=${this._confirmAndDelete.bind(this)}
					@cancel=${this._closeConfirm.bind(this)}>
				</confirm-dialog>
			` : ''}
			<toast-notification
				.message=${this.toast.message}
				.type=${this.toast.type}
				.visible=${this.toast.visible}
			></toast-notification>
		`;
	}
}

customElements.define('user-app-component', UserAppComponent);

