// Fuente única de datos del sitio: metadatos, JSON-LD, footer y textos.
// La URL pública sale de `site` + `base` en astro.config.mjs (no hardcodear dominios acá).

const ORIGIN = String(import.meta.env.SITE ?? 'https://osbgx.github.io').replace(/\/$/, '');
export const BASE = import.meta.env.BASE_URL.replace(/\/$/, ''); // '' o '/alfaomega'

/** Ruta interna con el prefijo de `base`: u('/favicon.svg') → '/alfaomega/favicon.svg' */
export const u = (path: string) => `${BASE}${path}`;

export const SITE = {
  url: `${ORIGIN}${BASE}`,
  name: 'ALFAOMEGA Consultoría Contable',
  shortName: 'ALFAOMEGA',
  title: 'ALFAOMEGA | Consultoría contable en Asunción, Paraguay',
  description:
    'Estudio contable en Asunción: liquidación de impuestos ante la DNIT, balances, apertura de empresas (EAS, unipersonales y sociedades), IPS y asesoramiento contable permanente.',
  tagline: 'Números claros, negocio exitoso',
  locale: 'es_PY',
  lang: 'es-PY',
  themeColor: '#004d40',
  ogImage: '/og-default.png',
  keywords: [
    'consultora contable paraguay',
    'estudio contable asunción',
    'contador asunción',
    'liquidación de impuestos DNIT',
    'constitución de EAS',
    'apertura de empresas paraguay',
    'balances y estados financieros',
    'apertura patronal IPS',
    'rúbrica de libros',
    'facturación electrónica SIFEN',
    'buscador RUC',
    'calculadora salarial IPS',
  ],
} as const;

export const CONTACT = {
  whatsapp: '595981681949',
  whatsappDisplay: '0981 681 949',
  phoneIntl: '+595 981 681 949',
  email: 'info@alfaomega.com.py',
  city: 'Asunción',
  region: 'Central',
  country: 'PY',
  countryName: 'Paraguay',
  geo: { lat: -25.2637, lng: -57.5759 },
  hours: 'Lunes a viernes: 8:00 a 17:00',
} as const;

// Completar con las URLs reales para que aparezcan en el footer y en el JSON-LD (sameAs).
export const SOCIAL: { label: string; icon: string; url: string }[] = [
  { label: 'Instagram', icon: 'brand-instagram', url: '' },
  { label: 'Facebook', icon: 'brand-facebook', url: '' },
].filter((s) => s.url);

export const AUTHOR = {
  name: 'osbgx.dev',
  url: 'https://osbgx.dev',
  credit: '© osbgx.dev — Desarrollo web',
  creditUrl: 'https://osbgx.dev?utm_source=alfaomega&utm_medium=referral&utm_campaign=footer',
} as const;

export const NAV = [
  { label: 'Servicios', href: '#servicios' },
  { label: 'Cómo trabajamos', href: '#proceso' },
  { label: 'Herramientas', href: '#herramientas' },
  { label: 'Preguntas frecuentes', href: '#faq', short: 'FAQ' },
  { label: 'Contacto', href: '#contacto' },
] as const;

export const wa = (msg = 'Hola, quiero más información sobre los servicios de ALFAOMEGA.') =>
  `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(msg)}`;

/** URL absoluta pública: abs('/og-default.png') → 'https://…/alfaomega/og-default.png' */
export const abs = (path: string) => `${SITE.url}${path}`;

export const SERVICES = [
  { icon: 'receipt', title: 'Liquidación de impuestos', text: 'Calculamos y presentamos tus obligaciones tributarias ante la DNIT. Sin vencimientos olvidados ni multas.' },
  { icon: 'building', title: 'Balances y estados financieros', text: 'Balances generales y estados de resultados claros, con respaldo documental y en los plazos que exige la ley.' },
  { icon: 'files', title: 'Apertura de negocios', text: 'Constituimos tu Unipersonal, Sociedad o EAS con todos los trámites resueltos. Arrancá en regla, sin demoras.' },
  { icon: 'user', title: 'Asesoramiento contable', text: 'Te acompañamos en cada decisión financiera con un equipo que conoce tu negocio de cerca.' },
  { icon: 'clipboard-list', title: 'Apertura patronal', text: 'Registro ante el IPS para que puedas tener empleados desde el primer día, con todo en orden.' },
  { icon: 'file-text', title: 'Carga de comprobantes', text: 'Organizamos tus comprobantes de compra y venta para que tu contabilidad sea sólida y auditable.' },
  { icon: 'book', title: 'Rúbrica de libros', text: 'Rubricamos tus libros contables y societarios a tiempo, como manda la normativa vigente.' },
  { icon: 'refresh', title: 'Actualizaciones SIARA', text: 'Mantenemos tus datos actualizados en el SIARA para evitar bloqueos e inconvenientes con la administración tributaria.' },
] as const;

export const ADDONS = [
  { icon: 'file-text', title: 'Manuales de procedimientos', text: 'Documentamos tus procesos administrativos y contables para que tu equipo sepa siempre qué hacer.' },
  { icon: 'link', title: 'Servicios a medida', text: 'Evaluamos tu necesidad puntual y te proponemos una solución concreta, sin compromiso.' },
] as const;

export const PROCESS = [
  { title: 'Diagnóstico inicial', text: 'Relevamos tu situación contable e impositiva actual y detectamos puntos de atención.' },
  { title: 'Propuesta clara', text: 'Definimos alcance, plazos y responsabilidades en una propuesta sin letra chica.' },
  { title: 'Ejecución', text: 'Gestionamos liquidaciones, libros y trámites dentro de los plazos establecidos.' },
  { title: 'Acompañamiento', text: 'Seguimiento continuo y disponibilidad para consultas mientras tu negocio crece.' },
] as const;

// `a` admite HTML simple (strong, a). Para el JSON-LD se quita el marcado.
export const FAQ = [
  { q: '¿Cuánto me cuesta constituir una EAS?', a: 'El costo depende del capital social y de los honorarios profesionales. En ALFAOMEGA te armamos un presupuesto claro, sin costos ocultos. La EAS es una de las formas más ágiles y económicas de constituir una empresa en Paraguay: menos trámites, menos costos iniciales y separación del patrimonio personal. <a href="#contacto">Pedí tu presupuesto</a>.' },
  { q: '¿Cada cuánto debo presentar balances?', a: 'Los balances generales se presentan anualmente ante la administración tributaria, pero conviene generar estados financieros de forma periódica (mensual o trimestral) para decidir mejor. Te preparamos balances y estados de resultados con criterios actualizados y en los plazos que la ley exige.' },
  { q: '¿Qué pasa si no presento declaraciones juradas a tiempo?', a: 'Se aplican multas, intereses y recargos que crecen con el tiempo; en casos graves pueden bloquear tu RUC o iniciar una fiscalización. Si ya tenés declaraciones pendientes, regularizamos tu situación para evitar costos mayores. <a href="#contacto">Consultanos sin compromiso</a>.' },
  { q: '¿Necesito facturación electrónica obligatoria?', a: 'La facturación electrónica se está extendiendo de forma progresiva a los contribuyentes que emiten comprobantes con IVA. Te ayudamos a implementar el sistema, te capacitamos e incluimos un mes de asesoría.' },
  { q: '¿Qué es el IPS y quién paga?', a: 'El Instituto de Previsión Social (IPS) administra los aportes de empleadores y trabajadores. El trabajador aporta el <strong>9%</strong> de su salario y el empleador un <strong>16,5%</strong> adicional, que no se descuenta del trabajador. El aguinaldo no aporta al IPS.' },
  { q: '¿Cuánto tiempo tengo para inscribirme en el RUC?', a: 'Al iniciar una actividad económica tenés <strong>30 días hábiles</strong> para inscribirte. Operar sin RUC te expone a multas. Te hacemos la apertura completa: RUC, registro patronal y todo lo necesario para arrancar en regla.' },
  { q: '¿Trabajan con negocios que recién arrancan?', a: 'Sí, y es donde más podemos ayudarte. Te acompañamos desde la constitución (Unipersonal, EAS o Sociedad) hasta la facturación electrónica, el registro patronal y las primeras declaraciones, todo en un solo lugar.' },
  { q: '¿Cómo sé si estoy obligado a tener contador?', a: 'Toda persona física o jurídica con actividad económica en Paraguay tiene obligaciones tributarias y debe presentar declaraciones juradas. Un contador profesional no es un gasto: es la forma de evitar multas, errores y dolores de cabeza. <a href="#contacto">Hablá con nosotros</a>.' },
] as const;

export const stripHtml = (s: string) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
