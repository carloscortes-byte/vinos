// Guarda los vinos y las fotos en el propio dispositivo.
{
const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const opened = new Promise((ok, no) => { const r = indexedDB.open('vinos', 1); r.onupgradeneeded = () => { r.result.createObjectStore('notas'); r.result.createObjectStore('fotos'); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const tx = async (names, fn) => { const d = await opened, t = d.transaction(names, 'readwrite'), end = new Promise((ok, no) => { t.oncomplete = ok; t.onabort = t.onerror = () => no({ code: t.error?.name === 'QuotaExceededError' ? 'quota_or_state' : 'unavailable' }); }); await fn(t); await end; };
const read = async s => { const d = await opened, o = d.transaction(s).objectStore(s), [k, v] = await Promise.all([req(o.getAllKeys()), req(o.getAll())]); return k.map((x, i) => [x, v[i]]); };
const urls = new Map(), show = (id, b) => { if (!urls.has(id)) urls.set(id, URL.createObjectURL(b)); };
window.photoUrl = id => urls.get(id) || 'data:,';
let tell = null; const chan = 'BroadcastChannel' in self ? new BroadcastChannel('vinos') : null;
async function emit(own) { for (const [id, b] of await read('fotos')) show(id, b); const n = await read('notas'); tell?.({ docs: n.map(([id, d]) => ({ id, data: () => d })) }); if (own) chan?.postMessage(1); }
if (chan) chan.onmessage = () => emit(false);
const db = { collection: () => ({ doc: id => ({ set: async v => { await tx(['notas'], t => t.objectStore('notas').put(v, id)); navigator.storage?.persist?.().catch(() => {}); await emit(true); }, delete: async () => { await tx(['notas'], t => t.objectStore('notas').delete(id)); await emit(true); } }), onSnapshot: (f, bad) => { tell = f; emit(false).catch(bad); } }) };
const assets = { upload: async b => { const id = crypto.randomUUID(); await tx(['fotos'], t => t.objectStore('fotos').put(b, id)); show(id, b); return { id }; }, delete: async id => { await tx(['fotos'], t => t.objectStore('fotos').delete(id)); if (urls.has(id)) { URL.revokeObjectURL(urls.get(id)); urls.delete(id); } } };
const local = opened.then(() => true, () => false);
window.claude = { use: async n => n === 'user' ? { id: async () => 'yo', can: async () => true } : (await local) ? (n === 'db' ? db : assets) : null };

// Copia de seguridad: un archivo con las notas y las fotos
const b64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(b); });
window.backup = {
  async make() { const notas = (await read('notas')).filter(([, d]) => !d.deleted), want = new Set(notas.map(([, d]) => d.photo)), fotos = []; for (const [id, b] of await read('fotos')) if (want.has(id)) fotos.push([id, await b64(b)]); return new File([JSON.stringify({ app: 'vinos', v: 1, notas, fotos })], 'mis-vinos.json', { type: 'application/json' }); },
  async load(file) {
    const d = JSON.parse(await file.text()), id = x => typeof x === 'string' && /^[\w-]{8,64}$/.test(x), s = (v, n) => String(v ?? '').slice(0, n);
    if (d?.app !== 'vinos' || !Array.isArray(d.notas) || !Array.isArray(d.fotos)) throw Error('formato');
    const fotos = d.fotos.filter(f => id(f?.[0])).map(([k, t]) => [k, new Blob([Uint8Array.from(atob(t), c => c.charCodeAt(0))], { type: 'image/jpeg' })]);
    const notas = d.notas.filter(n => id(n?.[0]) && n[1]?.name).map(([k, n]) => [k, { name: s(n.name, 160), year: s(n.year, 4), date: s(n.date, 10), rating: [1, 2, 3, 4, 5].includes(n.rating) ? n.rating : 0, place: s(n.place, 160), notes: s(n.notes, 5000), photo: id(n.photo) ? n.photo : '', at: Number(n.at) || 0 }]);
    const have = new Set((await read('notas')).filter(([, v]) => !v.deleted).map(([k]) => k)), add = notas.filter(([k]) => !have.has(k)), need = new Set(add.map(([, n]) => n.photo));
    await tx(['notas', 'fotos'], t => { for (const [k, b] of fotos) if (need.has(k)) t.objectStore('fotos').put(b, k); for (const [k, n] of add) t.objectStore('notas').put(n, k); });
    await emit(true); return add.length;
  }
};
}
