import { LitElement, html, css } from 'lit';
import { authHeaders } from './auth-store.js';

export class UniversidadForm extends LitElement {
  static properties = { item: { type: Object }, perms: { type: Object }, valid: { type: Boolean } };
  static styles = css`
    :host { display:block; }
    .card { background:#fff; border:1px solid #eee; border-radius:12px; padding:16px; box-shadow:0 1px 4px rgba(0,0,0,0.06); }
    form { display:grid; gap:12px; max-width:520px; }
    .row { display:grid; gap:8px; }
    input, select { padding:10px; border:1px solid #ddd; border-radius:8px; }
    .actions { display:flex; gap:8px; }
    .btn { padding:8px 12px; border:1px solid #ddd; border-radius:8px; background:#fff; cursor:pointer; }
    .btn.primary { background:#111827; color:#fff; border-color:#111827; }
  `;
  constructor(){ super(); this.item=null; this.perms={}; this.valid=false; this.uploading=false; this.uploadedUrls=[]; }
  _onInput(){ const f = this.renderRoot?.querySelector('form'); this.valid = !!f?.checkValidity(); }
  async _onFilesChange(e){
    const files = Array.from(e.currentTarget.files || []);
    if (!files.length) return;
    this.uploading = true; this.requestUpdate();
    const fd = new FormData();
    files.forEach(f => fd.append('files', f));
    try {
      const res = await fetch('http://localhost:3000/media/upload', { method:'POST', headers: { ...authHeaders() }, body: fd });
      if (!res.ok) throw new Error('Fallo al subir imágenes');
      const data = await res.json();
      const urls = (data.absolute && data.absolute.length) ? data.absolute : (data.urls||[]);
      this.uploadedUrls = [...(this.uploadedUrls||[]), ...urls];
    } catch (err) {
      alert(err.message || 'No se pudieron subir las imágenes');
    } finally {
      this.uploading = false; this.requestUpdate();
    }
  }
  _onSubmit(e){
    e.preventDefault();
    const f = e.currentTarget;
    const fotos = Array.from(new Set([...(this.uploadedUrls||[])]));
    const data = { nombre: f.nombre.value.trim(), pais: f.pais.value.trim(), ciudad: f.ciudad.value.trim(), tipo: f.tipo.value.trim(), estado: f.estado.value, fotos };
    if(this.item?.id){ this.dispatchEvent(new CustomEvent('update-item', { detail:{ id: this.item.id, ...data }, bubbles:true, composed:true })); }
    else { this.dispatchEvent(new CustomEvent('create-item', { detail:data, bubbles:true, composed:true })); }
    this.item = null; this.valid=false; this.uploadedUrls=[];
  }
  _reset(){ this.item = null; this.valid=false; }
  render(){
    const u = this.item || { nombre:'', pais:'', ciudad:'', tipo:'', estado:'activa', fotos:[], lat:'', lng:'' };
    const isEdit = !!this.item?.id;
    return html`
      <div class="card">
        <h3>${isEdit?'Editar':'Nueva'} Universidad</h3>
        <form @submit=${this._onSubmit.bind(this)} @input=${this._onInput.bind(this)}>
          <div class="row"><label>Nombre</label><input name="nombre" .value=${u.nombre} required minlength="2" /></div>
          <div class="row"><label>País</label><input name="pais" .value=${u.pais} required /></div>
          <div class="row"><label>Ciudad</label><input name="ciudad" .value=${u.ciudad} required /></div>
          <div class="row"><label>Tipo</label><input name="tipo" .value=${u.tipo||''} placeholder="pública/privada" /></div>
          <div class="row"><label>Seleccionar imágenes</label>
            <input name="files" type="file" multiple accept="image/*" @change=${this._onFilesChange.bind(this)} />
            ${this.uploading ? html`<div style="color:#6b7280;">Subiendo imágenes...</div>`:''}
            ${this.uploadedUrls?.length ? html`<div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">
              ${this.uploadedUrls.map(u => html`<img src="${u}" style="width:160px; height:120px; object-fit:cover; border-radius:8px; border:1px solid #eee;" />`)}
            </div>`:''}
          </div>
          <div class="row"><label>Estado</label>
            <select name="estado" .value=${u.estado} required>
              <option value="activa">activa</option>
              <option value="inactiva">inactiva</option>
            </select>
          </div>
          <div class="actions">
            <button class="btn primary" type="submit" ?disabled=${!this.valid || (isEdit ? !this.perms.canUpdate : !this.perms.canCreate)}>${isEdit?'Actualizar':'Crear'}</button>
            ${isEdit? html`<button class="btn" type="button" @click=${this._reset.bind(this)}>Cancelar</button>`:''}
          </div>
        </form>
      </div>`;
  }
}
customElements.define('universidad-form', UniversidadForm);
