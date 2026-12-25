// Errores de formulario junto a cada campo, recién después de usarlo, y borrador mientras dura la
// pestaña. Usa la validación del navegador: sin JavaScript, el formulario valida igual.
//
//   <form data-validar data-borrador="cotizacion"> … <label for="correo">Correo</label>
//     <input id="correo" name="correo" type="email" required data-falta="Falta el correo."> </form>
//
// Textos propios por campo: data-falta (vacío) y data-formato (mal escrito).

type Campo = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
type Validez = Partial<Record<keyof ValidityState, boolean>>;
export type Reglas = { tipo?: string; min?: string; max?: string; minimo?: number; falta?: string; formato?: string; nativo?: string };

/** Mensaje impersonal: sirve igual en un sitio con voseo o con usted. */
export function mensajeDeError(v: Validez, r: Reglas = {}): string {
  if (v.customError) return r.nativo ?? '';
  if (v.valueMissing) return r.falta ?? (r.tipo === 'checkbox' ? 'Falta marcar esta casilla.' : r.tipo === 'radio' || r.tipo === 'select-one' ? 'Falta elegir una opción.' : r.tipo === 'file' ? 'Falta elegir un archivo.' : 'Falta completar este campo.');
  if (r.formato) return r.formato;
  if (v.typeMismatch) return r.tipo === 'url' ? 'La dirección no es válida. Ejemplo: https://ejemplo.com' : 'El correo no es válido. Ejemplo: nombre@ejemplo.com';
  if (v.tooShort) return `Hacen falta al menos ${r.minimo} caracteres.`;
  // En las fechas, min y max vienen como 2026-12-25.
  const dato = (t = '') => t.replace(/^(\d{4})-(\d\d)-(\d\d)$/, '$3/$2/$1');
  if (v.rangeUnderflow) return `El mínimo es ${dato(r.min)}.`;
  if (v.rangeOverflow) return `El máximo es ${dato(r.max)}.`;
  return r.nativo || 'El dato no tiene el formato esperado.';
}

const esCampo = (x: unknown): x is Campo => x instanceof HTMLInputElement || x instanceof HTMLSelectElement || x instanceof HTMLTextAreaElement;
const reglasDe = (c: Campo): Reglas => ({
  tipo: c.type, falta: c.dataset.falta, formato: c.dataset.formato, nativo: c.validationMessage,
  ...(c instanceof HTMLInputElement ? { min: c.min, max: c.max } : {}), ...(c instanceof HTMLSelectElement ? {} : { minimo: c.minLength }),
});

let cuenta = 0;
let anunciador: HTMLElement | undefined;
let espera = 0;
function anunciar(texto: string) {
  if (!anunciador) {
    anunciador = document.createElement('div');
    anunciador.setAttribute('aria-live', 'polite');
    anunciador.className = 'solo-lectores';
    document.body.append(anunciador);
  }
  clearTimeout(espera);
  anunciador.textContent = '';
  // Después de que el lector de pantalla dijo el campo siguiente.
  if (texto) espera = window.setTimeout(() => { anunciador!.textContent = texto; }, 500);
}

function validar(form: HTMLFormElement) {
  const errores = new Map<string | Campo, HTMLElement>();
  const avisados = new WeakSet<Campo>();
  let enviando = false;
  // Las opciones de un mismo grupo comparten el mensaje.
  const clave = (c: Campo) => (c.type === 'radio' && c.name ? `radio:${c.name}` : c);
  const grupo = (c: Campo): Campo[] => (c.type === 'radio' && c.name ? [...form.elements].filter((x): x is Campo => esCampo(x) && x.type === 'radio' && x.name === c.name) : [c]);

  const enlazar = (c: Campo, id: string, si: boolean) => {
    const ids = (c.getAttribute('aria-describedby') ?? '').split(/\s+/).filter((x) => x && x !== id);
    if (si) ids.push(id);
    if (ids.length) c.setAttribute('aria-describedby', ids.join(' ')); else c.removeAttribute('aria-describedby');
  };
  const revisar = (c: Campo, avisar: boolean) => {
    const k = clave(c), todos = grupo(c);
    const previo = errores.get(k);
    if (!c.matches(':user-invalid')) {
      // Un error que puso el servidor (enviar-formulario.js) no es nuestro: no se toca.
      if (!previo) { if (c.getAttribute('aria-invalid') !== 'true') c.setAttribute('aria-invalid', 'false'); return; }
      if (todos.some((x) => x.matches(':user-invalid'))) return;
      previo.remove(); errores.delete(k);
      todos.forEach((x) => { x.setAttribute('aria-invalid', 'false'); enlazar(x, previo.id, false); avisados.delete(x); });
      anunciar('');
      return;
    }
    const p = previo ?? document.createElement('p');
    const texto = mensajeDeError(c.validity, reglasDe(c));
    if (p.textContent !== texto) p.textContent = texto;
    if (!previo) {
      p.id = `error-campo-${++cuenta}`;
      p.className = 'error-campo';
      const ultimo = todos.at(-1)!;
      // En casillas y opciones va después de la etiqueta que las envuelve, no en medio.
      (ultimo.closest('label') ?? (/^(radio|checkbox)$/.test(ultimo.type) ? ultimo.labels?.[0] : null) ?? ultimo).after(p);
      errores.set(k, p);
    }
    todos.forEach((x) => { x.setAttribute('aria-invalid', 'true'); enlazar(x, p.id, true); });
    if (avisar && !avisados.has(c)) { avisados.add(c); anunciar(`${c.labels?.[0]?.textContent?.replace(/\s+/g, ' ').trim() ?? ''}: ${texto}`); }
  };

  [...form.elements].forEach((c) => { if (esCampo(c) && c.willValidate) revisar(c, false); });
  form.addEventListener('focusout', (e) => { if (esCampo(e.target) && e.target.willValidate) revisar(e.target, !enviando); });
  form.addEventListener('change', (e) => { if (esCampo(e.target) && e.target.willValidate) revisar(e.target, true); });
  form.addEventListener('input', (e) => { if (esCampo(e.target) && errores.has(clave(e.target))) revisar(e.target, false); });
  form.addEventListener('reset', () => setTimeout(() => [...form.elements].forEach((c) => { if (esCampo(c) && c.willValidate) revisar(c, false); })));

  // Al enviar con errores: se muestran todos y el foco va al primero, en lugar del globo del navegador.
  form.addEventListener('invalid', (e) => {
    const c = e.target;
    if (!esCampo(c)) return;
    e.preventDefault();
    avisados.add(c);
    revisar(c, false);
    // El navegador avisa campo por campo, en orden: solo el primero recibe el foco.
    if (!enviando) { enviando = true; setTimeout(() => { enviando = false; }); c.focus(); }
  }, true);
}

/** Campos que nunca se guardan: claves, archivos, tarjetas, los ocultos y la trampa contra robots. */
const guardable = (c: Element): c is Campo => esCampo(c) && Boolean(c.name) && !/^(password|file|hidden|submit|button|reset|image)$/.test(c.type)
  && !/(^|\s)(cc-|one-time-code|(new|current)-password)/.test(c.autocomplete) && !c.closest('[data-sin-guardar], [aria-hidden="true"]');

function borrador(form: HTMLFormElement) {
  const clave = `borrador:${form.dataset.borrador}`;
  const campos = () => [...form.elements].filter(guardable);
  const marcable = (c: Campo): c is HTMLInputElement => c.type === 'checkbox' || c.type === 'radio';
  try {
    const guardado = new Map<string, string[]>(JSON.parse(sessionStorage.getItem(clave) ?? '[]'));
    for (const c of campos()) {
      const v = guardado.get(c.name);
      if (!v) continue;
      if (marcable(c)) c.checked = v.includes(c.value);
      else if (c instanceof HTMLSelectElement && c.multiple) [...c.options].forEach((o) => { o.selected = v.includes(o.value); });
      else if (!c.value || c instanceof HTMLSelectElement) c.value = v[0] ?? '';
    }
  } catch { /* sin almacenamiento o dañado: se empieza de cero */ }
  const guardar = () => {
    const datos = new Map<string, string[]>();
    for (const c of campos()) {
      const v = datos.get(c.name) ?? [];
      if (marcable(c)) { if (c.checked) v.push(c.value); }
      else if (c instanceof HTMLSelectElement) v.push(...[...c.selectedOptions].map((o) => o.value));
      else v.push(c.value);
      datos.set(c.name, v);
    }
    try { sessionStorage.setItem(clave, JSON.stringify([...datos])); } catch { /* modo privado o lleno */ }
  };
  const borrar = () => { try { sessionStorage.removeItem(clave); } catch { /* nada que borrar */ } };
  form.addEventListener('input', guardar);
  form.addEventListener('change', guardar);
  form.addEventListener('reset', borrar);
  form.addEventListener('formulario:enviado', borrar); // lo dispara enviar-formulario.js
}

export function iniciarFormularios(raiz: ParentNode = document) {
  raiz.querySelectorAll<HTMLFormElement>('form[data-borrador]').forEach(borrador);
  if (CSS.supports('selector(:user-invalid)')) raiz.querySelectorAll<HTMLFormElement>('form[data-validar]').forEach(validar);
}
