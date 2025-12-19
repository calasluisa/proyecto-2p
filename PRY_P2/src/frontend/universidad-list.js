import { LitElement, html, css } from 'lit';
const API_BASE = 'http://localhost:3000';

export class UniversidadList extends LitElement {
  static properties = { items: { type: Array }, perms: { type: Object }, favorites: { type: Object }, ratings: { type: Object } };
  static styles = css`
    :host { display:block; }
    .grid { display:grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap:16px; }
    .card { background:#fff; border:1px solid #eee; border-radius:16px; overflow:hidden; box-shadow:0 2px 10px rgba(0,0,0,0.06); }
    .photo { width:100%; aspect-ratio: 4 / 3; background-size:cover; background-position:center; }
    .content { padding:12px; }
    .title { font-weight:700; font-size:16px; margin-bottom:6px; text-align:center; }
    .meta { display:grid; grid-template-columns: 1fr 1fr; gap:6px; font-size:13px; color:#6b7280; }
    .badge { display:inline-block; padding:4px 8px; border-radius:12px; font-size:12px; }
    .estado-activa { background:#dcfce7; color:#166534; }
    .estado-inactiva { background:#e5e7eb; color:#374151; }
    .actions { display:flex; justify-content:space-between; padding:12px; }
    .btn { padding:8px 12px; border:1px solid #ddd; border-radius:8px; background:#fff; cursor:pointer; }
  `;
  constructor(){ super(); this.items=[]; this.perms={}; }
  photoUrl(u){
    const fromData = Array.isArray(u.fotos) && u.fotos.length ? u.fotos[0] : null;
    if (fromData) {
      if (fromData.startsWith('http')) return fromData;
      if (fromData.startsWith('/')) return `${API_BASE}${fromData}`;
      return fromData;
    }
    const q = encodeURIComponent(`${u.nombre} ${u.ciudad||''} campus`);
    return `https://source.unsplash.com/featured/400x300/?${q}`;
  }
  _select(item){ this.dispatchEvent(new CustomEvent('select-item', { detail:item, bubbles:true, composed:true })); }
  _delete(item){ this.dispatchEvent(new CustomEvent('delete-item', { detail:{ id:item.id }, bubbles:true, composed:true })); }
  _toggleFav(item){ this.dispatchEvent(new CustomEvent('toggle-favorite', { detail:item, bubbles:true, composed:true })); }
  _rate(item, n){ this.dispatchEvent(new CustomEvent('set-rating', { detail:{ id:item.id, rating:n }, bubbles:true, composed:true })); }
  _openDetail(item){ this.dispatchEvent(new CustomEvent('open-detail', { detail:item, bubbles:true, composed:true })); }
  render(){
    return html`
      <h3 style="text-align:center;">Explora Universidades</h3>
      <div class="grid">
        ${this.items.map(u => html`
          <div class="card">
            <div class="photo" style="background-image:url('${this.photoUrl(u)}');"></div>
            <div class="content">
              <div class="title">${u.nombre}</div>
              <div style="text-align:center; margin-bottom:8px;">
                <span class="badge estado-${u.estado}">${u.estado}</span>
              </div>
              <div class="meta">
                <div>📍 ${u.ciudad}, ${u.pais}</div>
                <div>🏷️ ${u.tipo || '—'}</div>
              </div>
              <div style="display:flex; justify-content:center; gap:10px; margin-top:8px;">
                <button class="btn" title="Detalles" @click=${() => this._openDetail(u)}>🔎 Ver detalles</button>
                <button class="btn" title="Favorito" @click=${() => this._toggleFav(u)}>${this.favorites?.[u.id] ? '❤️' : '🤍'} Favorito</button>
              </div>
              <div style="text-align:center; margin-top:8px;">
                ${(this.ratings?.[u.id] || 0) > 0 ? html`<span style="color:#f59e0b;">${'★'.repeat(this.ratings[u.id])}${'☆'.repeat(5 - this.ratings[u.id])}</span>` : html`<span style="color:#d1d5db;">☆☆☆☆☆</span>`}
              </div>
            </div>
            <div class="actions">
              <button class="btn" @click=${() => this._select(u)} ?disabled=${!this.perms.canUpdate}>Editar</button>
              <button class="btn" @click=${() => this._delete(u)} ?disabled=${!this.perms.canDelete}>Eliminar</button>
              <div style="margin-left:auto;">
                ${[1,2,3,4,5].map(i => html`<button class="btn" style="padding:4px 8px; border-color:${(this.ratings?.[u.id]||0)>=i ? '#f59e0b' : '#ddd'};" @click=${() => this._rate(u, i)}>★</button>`)}
              </div>
            </div>
          </div>
        `)}
      </div>`;
  }
}
customElements.define('universidad-list', UniversidadList);
