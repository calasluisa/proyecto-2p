import { LitElement, html, css } from 'lit';
const API_BASE = 'http://localhost:3000';

export class UniversidadDetail extends LitElement {
  static properties = {
    item: { type: Object },
    open: { type: Boolean, reflect: true },
    favorite: { type: Boolean },
    rating: { type: Number },
    idx: { type: Number },
  };
  static styles = css`
    :host { position: fixed; inset: 0; display: none; place-items: center; z-index: 1000; }
    :host([open]) { display: grid; }
    .backdrop { position: absolute; inset: 0; background: rgba(0,0,0,0.4); }
    .card { position: relative; background: #fff; width: 760px; max-width: calc(100vw - 40px); border-radius: 16px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.25); border: 1px solid #eee; }
    .photo { width:100%; aspect-ratio: 16 / 9; background-size: cover; background-position: center; }
    .content { padding: 16px; }
    .title { font-size: 22px; font-weight: 800; text-align: center; }
    .meta { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 12px 0; color: #6b7280; }
    .actions { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; border-top: 1px solid #eee; }
    .btn { padding: 8px 12px; border: 1px solid #ddd; border-radius: 8px; background: #fff; cursor: pointer; }
    .heart { font-size: 18px; cursor: pointer; }
    .stars { display: inline-flex; gap: 6px; align-items: center; }
    .star { font-size: 18px; cursor: pointer; color: #d1d5db; }
    .star.on { color: #f59e0b; }
    .nav { position:absolute; top:50%; transform: translateY(-50%); display:flex; gap:8px; }
    .nav.left { left:8px; }
    .nav.right { right:8px; }
    .nav button { width:40px; height:40px; border-radius:50%; border:none; background: rgba(0,0,0,0.5); color:#fff; cursor:pointer; backdrop-filter: blur(2px); }
    .nav button:hover { background: rgba(0,0,0,0.65); }
  `;

  constructor(){ super(); this.idx = 0; }
  photos(u){
    const base = `${u.nombre} ${u.ciudad||''} campus`;
    const tags = [base, `${base} library`, `${base} building`, `${base} students`];
    const fromData = Array.isArray(u.fotos) && u.fotos.length ? u.fotos.map(p => (p.startsWith('http') ? p : (p.startsWith('/') ? `${API_BASE}${p}` : p))) : null;
    return fromData || tags.map(t => `https://source.unsplash.com/featured/1000x700/?${encodeURIComponent(t)}`);
  }
  mapSrc(u){
    const lat = typeof u.lat === 'number' ? u.lat : parseFloat(u.lat);
    const lng = typeof u.lng === 'number' ? u.lng : parseFloat(u.lng);
    const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);
    if (hasCoords) return `https://www.google.com/maps?q=${lat},${lng}&z=14&output=embed`;
    const q = encodeURIComponent(`${u.nombre} ${u.ciudad||''} ${u.pais||''}`);
    return `https://www.google.com/maps?q=${q}&output=embed`;
  }

  _close(){ this.dispatchEvent(new CustomEvent('close-detail', { bubbles:true, composed:true })); }
  _toggleFav(){ this.dispatchEvent(new CustomEvent('toggle-favorite', { detail: this.item, bubbles:true, composed:true })); }
  _rate(n){ this.dispatchEvent(new CustomEvent('set-rating', { detail: { id: this.item.id, rating: n }, bubbles:true, composed:true })); }
  _download(){
    const blob = new Blob([JSON.stringify(this.item, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `universidad-${this.item.id}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  render(){
    if(!this.item) return html``;
    const u = this.item;
    return html`
      <div class="backdrop" @click=${this._close.bind(this)}></div>
      <div class="card" role="dialog" aria-modal="true">
        <div class="photo" style="background-image:url('${this.photos(u)[this.idx]}'); position:relative;">
          <button class="btn" style="position:absolute; left:12px; top:12px;" @click=${() => { this.idx = (this.idx + this.photos(u).length - 1) % this.photos(u).length; }}>◀</button>
          <button class="btn" style="position:absolute; right:12px; top:12px;" @click=${() => { this.idx = (this.idx + 1) % this.photos(u).length; }}>▶</button>
          <div style="position:absolute; bottom:12px; left:0; right:0; display:flex; justify-content:center; gap:8px;">
            ${this.photos(u).map((_,i) => html`<span style="width:8px; height:8px; border-radius:50%; background:${this.idx===i?'#111827':'#d1d5db'}; display:inline-block;"></span>`)}
          </div>
          <div class="nav left"><button title="Universidad anterior" @click=${() => this.dispatchEvent(new CustomEvent('detail-prev', { bubbles:true, composed:true }))}>⟵</button></div>
          <div class="nav right"><button title="Siguiente universidad" @click=${() => this.dispatchEvent(new CustomEvent('detail-next', { bubbles:true, composed:true }))}>⟶</button></div>
        </div>
        <div class="content">
          <div class="title">${u.nombre}</div>
          <div style="text-align:center; margin: 6px 0;">
            <span>📍 ${u.ciudad}, ${u.pais}</span>
            <span style="margin-left:12px;">🏷️ ${u.tipo || '—'}</span>
            <span style="margin-left:12px;">🔖 ${u.estado}</span>
          </div>
          <details style="margin-top:12px;">
            <summary>Historia y descripción</summary>
            <p style="color:#374151; line-height:1.5;">${u.nombre} es una institución ${u.tipo || 'académica'} ubicada en ${u.ciudad}, ${u.pais}. Reconocida por su excelencia y su compromiso con la innovación, ofrece programas de grado y posgrado con enfoque internacional.</p>
          </details>
          <details style="margin-top:8px;">
            <summary>Programas destacados</summary>
            <ul style="color:#374151;">
              <li>Ingeniería y Tecnología</li>
              <li>Ciencias de la Salud</li>
              <li>Economía y Negocios</li>
            </ul>
          </details>
          <div style="margin-top:12px;">
            <iframe width="100%" height="260" style="border:0; border-radius:12px;" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${this.mapSrc(u)}"></iframe>
          </div>
        </div>
        <div class="actions">
          <div>
            <span class="heart" title="Favorito" @click=${this._toggleFav.bind(this)}>${this.favorite ? '❤️' : '🤍'}</span>
            <span class="stars" title="Calificación">
              ${[1,2,3,4,5].map(i => html`<span class="star ${this.rating>=i ? 'on' : ''}" @click=${() => this._rate(i)}>★</span>`)}
            </span>
          </div>
          <div>
            <button class="btn" @click=${this._download.bind(this)}>Descargar JSON</button>
            <button class="btn" @click=${this._close.bind(this)}>Cerrar</button>
          </div>
        </div>
      </div>
    `;
  }
}

customElements.define('universidad-detail', UniversidadDetail);
