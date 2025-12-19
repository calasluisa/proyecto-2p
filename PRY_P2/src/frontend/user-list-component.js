import { LitElement, html, css } from 'lit';

export class UserListComponent extends LitElement {
	static properties = {
		users: { type: Array },
		loading: { type: Boolean },
		query: { type: String },
		sortBy: { type: String },
		sortDir: { type: String },
	};

	static styles = css`
		:host { display: block; }
		.header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
		.search { display: flex; gap: 8px; align-items: center; }
		.search input { padding: 8px; border: 1px solid #ddd; border-radius: 8px; }
		table { width: 100%; border-collapse: collapse; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 4px rgba(0,0,0,0.08); }
		th, td { border-bottom: 1px solid #f0f0f0; padding: 10px 12px; }
		th { background: #fafafa; text-align: left; cursor: pointer; user-select: none; }
		tr:last-child td { border-bottom: none; }
		.badge { display: inline-block; padding: 4px 8px; border-radius: 12px; font-size: 12px; }
		.role-admin { background: #fee2e2; color: #b91c1c; }
		.role-usuario { background: #dbeafe; color: #1d4ed8; }
		.role-editor { background: #fef3c7; color: #b45309; }
		.estado-activo { background: #dcfce7; color: #166534; }
		.estado-inactivo { background: #e5e7eb; color: #374151; }
		.actions { display: flex; gap: 8px; }
		.btn { padding: 6px 10px; border: 1px solid #ddd; border-radius: 8px; background: #fff; cursor: pointer; }
		.btn:hover { background: #f8fafc; }
		.empty { padding: 16px; color: #6b7280; text-align: center; }
		.skeleton { height: 14px; background: linear-gradient(90deg,#f3f4f6 25%,#e5e7eb 37%,#f3f4f6 63%); background-size: 400% 100%; animation: shimmer 1.4s ease infinite; border-radius: 6px; }
		@keyframes shimmer { 0% { background-position: 100% 0 } 100% { background-position: -100% 0 } }
	`;

	constructor() {
		super();
		this.users = [];
		this.loading = false;
		this.query = '';
		this.sortBy = 'id';
		this.sortDir = 'asc';
	}

	get filteredUsers() {
		const q = (this.query || '').toLowerCase();
		const sorted = [...(this.users || [])].sort((a, b) => {
			const dir = this.sortDir === 'asc' ? 1 : -1;
			const av = (a[this.sortBy] ?? '').toString().toLowerCase();
			const bv = (b[this.sortBy] ?? '').toString().toLowerCase();
			if (av < bv) return -1 * dir;
			if (av > bv) return 1 * dir;
			return 0;
		});
		return sorted.filter(u =>
			u.nombre?.toLowerCase().includes(q) ||
			u.correo?.toLowerCase().includes(q) ||
			u.rol?.toLowerCase().includes(q) ||
			String(u.id).includes(q)
		);
	}

	_select(user) {
		this.dispatchEvent(new CustomEvent('select-user', { detail: user, bubbles: true, composed: true }));
	}

	_requestDelete(user) {
		this.dispatchEvent(new CustomEvent('request-delete-user', { detail: user, bubbles: true, composed: true }));
	}

	_onSearch(e) { this.query = e.currentTarget.value; }

	_sort(col) {
		if (this.sortBy === col) {
			this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
		} else {
			this.sortBy = col; this.sortDir = 'asc';
		}
	}

	render() {
		const data = this.filteredUsers;
		return html`
			<div class="header">
				<h2>Lista de Usuarios</h2>
				<div class="search">
					<input placeholder="Buscar por nombre, correo, rol" @input=${this._onSearch.bind(this)} />
				</div>
			</div>
			<table>
				<thead>
					<tr>
						<th @click=${() => this._sort('id')}>ID ${this.sortBy==='id' ? (this.sortDir==='asc'?'▲':'▼') : ''}</th>
						<th @click=${() => this._sort('nombre')}>Nombre ${this.sortBy==='nombre' ? (this.sortDir==='asc'?'▲':'▼') : ''}</th>
						<th @click=${() => this._sort('correo')}>Correo ${this.sortBy==='correo' ? (this.sortDir==='asc'?'▲':'▼') : ''}</th>
						<th @click=${() => this._sort('rol')}>Rol ${this.sortBy==='rol' ? (this.sortDir==='asc'?'▲':'▼') : ''}</th>
						<th @click=${() => this._sort('estado')}>Estado ${this.sortBy==='estado' ? (this.sortDir==='asc'?'▲':'▼') : ''}</th>
						<th>Acciones</th>
					</tr>
				</thead>
				<tbody>
					${this.loading ? html`
						${[1,2,3,4,5].map(() => html`
							<tr>
								<td class="skeleton"></td>
								<td class="skeleton"></td>
								<td class="skeleton"></td>
								<td class="skeleton"></td>
								<td class="skeleton"></td>
								<td class="skeleton"></td>
							</tr>
						`)}
					` : (data.length === 0 ? html`
						<tr><td colspan="6" class="empty">Sin resultados</td></tr>
					` : data.map(u => html`
						<tr>
							<td>${u.id}</td>
							<td>${u.nombre}</td>
							<td>${u.correo}</td>
							<td><span class="badge role-${u.rol}">${u.rol}</span></td>
							<td><span class="badge estado-${u.estado}">${u.estado}</span></td>
							<td class="actions">
								<button class="btn" @click=${() => this._select(u)}>Editar</button>
								<button class="btn" @click=${() => this._requestDelete(u)}>Eliminar</button>
							</td>
						</tr>
					`))}
				</tbody>
			</table>
		`;
	}
}

customElements.define('user-list-component', UserListComponent);

