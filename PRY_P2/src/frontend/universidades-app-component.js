import { LitElement, html, css } from 'lit';
import { authHeaders, getAuth } from './auth-store.js';

const API_BASE = 'http://localhost:3000';

export class UniversidadesAppComponent extends LitElement {
  static properties = { items: { type: Array }, selected: { type: Object }, loading: { type: Boolean }, error: { type: String }, query: { type: String },
    filters: { type: Object }, favorites: { type: Object }, ratings: { type: Object }, detailItem: { type: Object }, sortBy: { type: String }, sortDir: { type: String }, favOnly: { type: Boolean } };
  static styles = css`
    :host { display:block; min-height: 100vh; }
    .hero { position: relative; overflow: hidden; border-radius: 16px; margin-bottom: 20px; }
    .hero::before { content:''; position:absolute; inset:0; background: radial-gradient(1200px 400px at 10% -20%, #a7f3d0 0%, rgba(167,243,208,0) 60%), radial-gradient(800px 500px at 90% 20%, #93c5fd 0%, rgba(147,197,253,0) 60%), linear-gradient(90deg, #f8fafc, #f1f5f9); }
    .hero-content { position:relative; padding: 40px 24px; text-align:center; }
    .hero h2 { margin:0; font-size: 28px; }
    .subtitle { color:#6b7280; }
    .grid { display:grid; grid-template-columns: 1fr 2fr; gap:24px; align-items:start; }
  `;
  constructor(){ super(); this.items=[]; this.selected=null; this.loading=false; this.error=''; this.query='';
    this.filters = { estado: 'all', tipo: 'all' };
    this.favorites = this._loadLS('univ:favorites') || {};
    this.ratings = this._loadLS('univ:ratings') || {};
    this.detailItem = null;
    this.sortBy = 'relevance'; // relevance: favorites + rating first
    this.sortDir = 'desc';
    this.favOnly = false;
  }

  _loadLS(key){ try{ return JSON.parse(localStorage.getItem(key)||'null'); }catch{ return null; } }
  _saveLS(key, val){ localStorage.setItem(key, JSON.stringify(val)); }
  connectedCallback(){ super.connectedCallback(); this._load(); }

  get role(){ return getAuth()?.user?.rol; }
  get perms(){
    const r = this.role;
    return {
      canCreate: r === 'admin',
      canUpdate: r === 'admin' || r === 'editor',
      canDelete: r === 'admin',
    };
  }

  async _load(){
    this.loading=true; this.error='';
    try {
      const res = await fetch(`${API_BASE}/universidades`, { headers: { 'Content-Type':'application/json', ...authHeaders() } });
      if(!res.ok) throw new Error('Error al cargar universidades');
      this.items = await res.json();
    } catch(e){ this.error = e.message; }
    finally { this.loading=false; }
  }

  async _create(e){
    const payload = e.detail;
    try {
      const res = await fetch(`${API_BASE}/universidades`, { method:'POST', headers:{ 'Content-Type':'application/json', ...authHeaders() }, body: JSON.stringify(payload) });
      if(!res.ok) throw new Error('No autorizado o error al crear');
      const created = await res.json();
      this.items = [created, ...this.items];
    } catch(err){ this.error = err.message; }
  }
  async _update(e){
    const { id, ...payload } = e.detail;
    try {
      const res = await fetch(`${API_BASE}/universidades/${id}`, { method:'PUT', headers:{ 'Content-Type':'application/json', ...authHeaders() }, body: JSON.stringify(payload) });
      if(!res.ok) throw new Error('No autorizado o error al actualizar');
      const updated = await res.json();
      this.items = this.items.map(x => x.id === updated.id ? updated : x);
      this.selected = null;
    } catch(err){ this.error = err.message; }
  }
  async _delete(e){
    const { id } = e.detail;
    try {
      const res = await fetch(`${API_BASE}/universidades/${id}`, { method:'DELETE', headers:{ ...authHeaders() } });
      if(!res.ok) throw new Error('No autorizado o error al eliminar');
      this.items = this.items.filter(x => x.id !== id);
    } catch(err){ this.error = err.message; }
  }
  _select(e){ this.selected = e.detail; }
  _toggleFavorite(e){ const u = e.detail; const fav = !!this.favorites[u.id]; this.favorites = { ...this.favorites, [u.id]: !fav }; this._saveLS('univ:favorites', this.favorites); this.requestUpdate(); }
  _setRating(e){ const { id, rating } = e.detail; this.ratings = { ...this.ratings, [id]: rating }; this._saveLS('univ:ratings', this.ratings); this.requestUpdate(); }
  _onSearch(e){ this.query = e.currentTarget.value.toLowerCase(); }
  _setEstado(f){ this.filters = { ...this.filters, estado: f }; }
  _setTipo(f){ this.filters = { ...this.filters, tipo: f }; }
  get filtered(){
    const q = this.query;
    return (this.items||[])
      .filter(u => (u.nombre||'').toLowerCase().includes(q) || (u.pais||'').toLowerCase().includes(q) || (u.ciudad||'').toLowerCase().includes(q))
      .filter(u => this.filters.estado==='all' ? true : u.estado===this.filters.estado)
      .filter(u => this.filters.tipo==='all' ? true : (u.tipo||'').toLowerCase()===this.filters.tipo.toLowerCase())
      .filter(u => this.favOnly ? !!this.favorites[u.id] : true);
  }
  get sorted(){
    const arr = [...this.filtered];
    const dir = this.sortDir === 'asc' ? 1 : -1;
    const ratingOf = id => (this.ratings[id] || 0);
    const favOf = id => (this.favorites[id] ? 1 : 0);
    const val = (u) => ({
      relevance: favOf(u.id) * 2 + ratingOf(u.id),
      name: (u.nombre||'').toLowerCase(),
      pais: (u.pais||'').toLowerCase(),
      rating: ratingOf(u.id),
      favorite: favOf(u.id),
      estado: (u.estado||'').toLowerCase(),
    })[this.sortBy];
    return arr.sort((a,b) => {
      const av = val(a); const bv = val(b);
      if (av < bv) return -1 * dir;
      if (av > bv) return 1 * dir;
      return 0;
    });
  }
  _setSort(s){ this.sortBy = s; }
  _toggleFavOnly(){ this.favOnly = !this.favOnly; }
  _openDetail(e){ this.detailItem = e.detail; }
  _closeDetail(){ this.detailItem = null; }
  _detailPrev(){
    if (!this.detailItem) return;
    const list = this.sorted;
    const idx = list.findIndex(x => x.id === this.detailItem.id);
    if (idx === -1) return;
    const prev = list[(idx + list.length - 1) % list.length];
    this.detailItem = prev;
  }
  _detailNext(){
    if (!this.detailItem) return;
    const list = this.sorted;
    const idx = list.findIndex(x => x.id === this.detailItem.id);
    if (idx === -1) return;
    const next = list[(idx + 1) % list.length];
    this.detailItem = next;
  }

  render(){
    return html`
      <div class="hero">
        <div class="hero-content">
          <h2>Universidades</h2>
          <div class="subtitle">Explora, edita y gestiona instituciones académicas</div>
        </div>
      </div>
      <div class="grid">
        <universidad-form
          .item=${this.selected}
          .perms=${this.perms}
          @create-item=${this._create.bind(this)}
          @update-item=${this._update.bind(this)}
        ></universidad-form>
        <universidad-list
          .items=${this.sorted}
          .perms=${this.perms}
          .favorites=${this.favorites}
          .ratings=${this.ratings}
          @select-item=${this._select.bind(this)}
          @delete-item=${this._delete.bind(this)}
          @toggle-favorite=${this._toggleFavorite.bind(this)}
          @set-rating=${this._setRating.bind(this)}
          @open-detail=${this._openDetail.bind(this)}
        >
          <div style="margin-bottom:12px; display:flex; gap:12px; justify-content:space-between; align-items:center;">
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <span>Estado:</span>
              ${['all','activa','inactiva'].map(s => html`<button style="padding:6px 10px; border:1px solid #ddd; border-radius:20px; background:${this.filters.estado===s?'#111827':'#fff'}; color:${this.filters.estado===s?'#fff':'#111827'};" @click=${() => this._setEstado(s)}>${s}</button>`)}
              <span style="margin-left:12px;">Tipo:</span>
              ${['all','pública','privada'].map(s => html`<button style="padding:6px 10px; border:1px solid #ddd; border-radius:20px; background:${this.filters.tipo===s?'#111827':'#fff'}; color:${this.filters.tipo===s?'#fff':'#111827'};" @click=${() => this._setTipo(s)}>${s}</button>`)}
              <span style="margin-left:12px;">Orden:</span>
              ${['relevance','favorite','rating','name','pais'].map(s => html`<button style="padding:6px 10px; border:1px solid #ddd; border-radius:20px; background:${this.sortBy===s?'#111827':'#fff'}; color:${this.sortBy===s?'#fff':'#111827'};" @click=${() => this._setSort(s)}>${s}</button>`)}
              <button style="padding:6px 10px; border:1px solid #ddd; border-radius:20px; background:${this.favOnly?'#111827':'#fff'}; color:${this.favOnly?'#fff':'#111827'};" @click=${this._toggleFavOnly.bind(this)}>Solo favoritos</button>
            </div>
            <div>
              <input placeholder="Buscar universidad, país o ciudad" @input=${this._onSearch.bind(this)} style="padding:8px; border:1px solid #ddd; border-radius:8px; width:260px;" />
              <button style="margin-left:8px; padding:8px 12px; border:1px solid #ddd; border-radius:8px;" @click=${() => {
                const blob = new Blob([JSON.stringify(this.filtered, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='universidades.json'; a.click(); setTimeout(()=>URL.revokeObjectURL(url), 1000);
              }}>Exportar JSON</button>
            </div>
          </div>
        </universidad-list>
      </div>
      ${this.detailItem ? html`
        <universidad-detail
          .item=${this.detailItem}
          .open=${true}
          .favorite=${!!this.favorites[this.detailItem.id]}
          .rating=${this.ratings[this.detailItem.id] || 0}
          @close-detail=${this._closeDetail.bind(this)}
          @detail-prev=${this._detailPrev.bind(this)}
          @detail-next=${this._detailNext.bind(this)}
          @toggle-favorite=${this._toggleFavorite.bind(this)}
          @set-rating=${this._setRating.bind(this)}
        ></universidad-detail>
      `:''}
    `;
  }
}
customElements.define('universidades-app-component', UniversidadesAppComponent);
