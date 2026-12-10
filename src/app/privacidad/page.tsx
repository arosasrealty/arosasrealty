// src/app/privacidad/page.tsx
// MODELO de Aviso de Privacidad (LFPDPPP vigente desde el 21 de marzo de 2025).
// ANTES DE PUBLICAR: completa los datos marcados con [COMPLETAR], revisa cada sección contra
// lo que realmente hace tu negocio y pide a un abogado que lo valide.
// Para encontrar lo pendiente, busca el texto "COMPLETAR" (Ctrl+Shift+F en VSCode).
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Aviso de privacidad',
  description:
    'Aviso de privacidad de Arosas Realty: qué datos personales recabamos, para qué los usamos y cómo ejercer tus derechos ARCO.',
  alternates: { canonical: '/privacidad' },
};

// ───────── DATOS DEL RESPONSABLE (completa estos valores) ─────────
const RESPONSABLE = 'Arosas Realty — [COMPLETAR: nombre completo de la persona física o razón social]';
const DOMICILIO = '[COMPLETAR: calle, número, colonia, alcaldía/municipio, C.P., entidad federativa]';
const CORREO_PRIVACIDAD = 'contacto@arosasrealty.com'; // cambia si tendrás un correo exclusivo de privacidad
const TELEFONO = '+52 55 4485 7098';
const SITIO = 'https://www.arosasrealty.com';
const ULTIMA_ACTUALIZACION = '[COMPLETAR: fecha, p. ej. 15 de diciembre de 2026]';
// ──────────────────────────────────────────────────────────────────

function Section({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-black text-[#0F2238]">
        <span className="text-[#C5A059] mr-2">{n}.</span>
        {title}
      </h2>
      <div className="space-y-3 text-sm leading-relaxed text-slate-700">{children}</div>
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="list-disc pl-5 space-y-1.5">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

export default function PrivacidadPage() {
  return (
    <main className="flex-1 bg-slate-50 px-6 py-12 md:py-16">
      <article className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-8">
        <header className="space-y-2 border-b border-slate-100 pb-6">
          <h1 className="text-2xl md:text-3xl font-black text-[#0F2238]">Aviso de privacidad</h1>
          <p className="text-xs font-semibold text-slate-500">Última actualización: {ULTIMA_ACTUALIZACION}</p>
          <p className="text-sm text-slate-700 leading-relaxed pt-2">
            En cumplimiento de la Ley Federal de Protección de Datos Personales en Posesión de los Particulares,
            te informamos cómo tratamos tus datos personales cuando visitas {SITIO.replace('https://', '')}, nos
            contactas o utilizas nuestros servicios de intermediación inmobiliaria.
          </p>
        </header>

        <Section n={1} title="Identidad y domicilio del responsable">
          <p>
            El responsable del tratamiento de tus datos personales es <strong>{RESPONSABLE}</strong> (en adelante,
            «Arosas Realty»), con domicilio en {DOMICILIO}.
          </p>
          <p>
            Contacto en materia de privacidad: <a className="text-blue-700 underline" href={`mailto:${CORREO_PRIVACIDAD}`}>{CORREO_PRIVACIDAD}</a>
            {' '}· Tel. {TELEFONO}.
          </p>
        </Section>

        <Section n={2} title="Datos personales que recabamos">
          <p>Según la relación que tengas con nosotros, podemos tratar los siguientes datos:</p>
          <Bullets
            items={[
              'Identificación y contacto: nombre, teléfono (incluido WhatsApp), correo electrónico y, en su caso, domicilio.',
              'Si eres propietario: datos del inmueble que deseas vender o rentar (ubicación, características, situación legal y documentos de propiedad).',
              'Si eres comprador o arrendatario: datos para el perfilamiento técnico y financiero previo, como ocupación, ingresos aproximados, capacidad de pago, presupuesto, forma de pago o crédito de interés.',
              'Datos de navegación en este sitio: dirección IP, tipo de navegador y dispositivo, páginas consultadas y cookies técnicas.',
            ]}
          />
          <p>
            No solicitamos datos personales sensibles (por ejemplo, origen racial o étnico, estado de salud, creencias
            religiosas, orientación sexual o afiliación política). Si en algún caso fueran necesarios, te lo haremos
            saber y te pediremos tu consentimiento expreso antes de tratarlos.
          </p>
        </Section>

        <Section n={3} title="Finalidades del tratamiento">
          <p className="font-bold text-slate-800">Finalidades necesarias (sin ellas no podemos prestarte el servicio):</p>
          <Bullets
            items={[
              'Atender tus consultas y darte seguimiento por teléfono, WhatsApp o correo.',
              'Mostrar, promover y gestionar la venta o renta de inmuebles.',
              'Realizar el análisis técnico y financiero previo y vincular a propietarios con compradores o arrendatarios.',
              'Elaborar cotizaciones, ofertas, contratos y documentos relacionados con la operación.',
              'Cumplir obligaciones legales aplicables, incluidas las de identificación de clientes y prevención de operaciones con recursos de procedencia ilícita cuando resulten exigibles.',
              'Mantener la seguridad y el correcto funcionamiento de este sitio web.',
            ]}
          />
          <p className="font-bold text-slate-800 pt-2">Finalidades opcionales (no son necesarias para el servicio):</p>
          <Bullets
            items={[
              'Enviarte información sobre nuevas propiedades, promociones o novedades.',
              'Realizar encuestas de satisfacción y análisis estadísticos para mejorar nuestro servicio.',
            ]}
          />
          <p>
            Si no deseas que tus datos se traten para las finalidades opcionales, escríbenos a{' '}
            <a className="text-blue-700 underline" href={`mailto:${CORREO_PRIVACIDAD}`}>{CORREO_PRIVACIDAD}</a>.
            Tu negativa no afectará la prestación del servicio.
          </p>
        </Section>

        <Section n={4} title="Con quién compartimos tus datos">
          <p>Solo compartimos tus datos cuando es necesario para la operación que solicitaste o cuando la ley lo exige:</p>
          <Bullets
            items={[
              'Notarios, instituciones de crédito, desarrolladores, administradores de inmuebles y otros corredores que participen en la operación.',
              'Autoridades competentes, cuando exista un requerimiento legal.',
              'Proveedores de servicios que tratan datos por nuestra cuenta (alojamiento web, base de datos, almacenamiento de imágenes y mapas). Algunos pueden ubicarse fuera de México.',
            ]}
          />
          <p>No vendemos tus datos personales.</p>
        </Section>

        <Section n={5} title="Derechos ARCO y revocación del consentimiento">
          <p>
            Tienes derecho a <strong>acceder</strong> a tus datos, <strong>rectificarlos</strong> si son inexactos,
            solicitar su <strong>cancelación</strong> y <strong>oponerte</strong> a su tratamiento. También puedes
            revocar el consentimiento que nos hayas dado y limitar el uso o la divulgación de tus datos.
          </p>
          <p>Para ejercer estos derechos, envía una solicitud a <a className="text-blue-700 underline" href={`mailto:${CORREO_PRIVACIDAD}`}>{CORREO_PRIVACIDAD}</a> que incluya:</p>
          <Bullets
            items={[
              'Tu nombre y un medio para comunicarte la respuesta (correo o domicilio).',
              'Copia de una identificación oficial; si actúas por representación, el documento que acredite tu personalidad.',
              'La descripción clara de los datos sobre los que quieres ejercer el derecho y de lo que solicitas.',
              'Cualquier elemento que facilite localizar tus datos.',
            ]}
          />
          <p>Te responderemos dentro de los plazos que establece la ley.</p>
        </Section>

        <Section n={6} title="Cookies y tecnologías similares">
          <p>
            Este sitio utiliza cookies y almacenamiento local técnicos necesarios para su funcionamiento. [COMPLETAR: si
            instalas herramientas de analítica o publicidad, por ejemplo Google Analytics o Meta Pixel, menciónalas aquí
            y explica para qué se usan.] Puedes desactivar las cookies desde la configuración de tu navegador; algunas
            funciones del sitio podrían dejar de operar.
          </p>
          <p>
            Al hacer clic en los botones de WhatsApp, abrirás una conversación en una plataforma de terceros que se rige
            por sus propias políticas de privacidad. Lo mismo aplica a los mapas incorporados en las fichas de propiedades.
          </p>
        </Section>

        <Section n={7} title="Seguridad y conservación">
          <p>
            Aplicamos medidas de seguridad administrativas, técnicas y físicas razonables para proteger tus datos contra
            daño, pérdida, alteración, destrucción o acceso no autorizado. Conservamos tus datos durante el tiempo
            necesario para cumplir las finalidades de este aviso y las obligaciones legales aplicables; después los
            eliminamos de forma segura.
          </p>
        </Section>

        <Section n={8} title="Menores de edad">
          <p>
            Nuestros servicios están dirigidos a personas mayores de edad. No recabamos de manera intencional datos de
            menores; si detectamos que los tenemos, los eliminaremos.
          </p>
        </Section>

        <Section n={9} title="Cambios a este aviso">
          <p>
            Podemos actualizar este aviso por cambios legales o en nuestras prácticas. La versión vigente estará siempre
            disponible en esta página, con su fecha de última actualización.
          </p>
        </Section>

        <Section n={10} title="Autoridad">
          <p>
            Si consideras que tu derecho a la protección de datos personales ha sido vulnerado, puedes acudir a la
            Secretaría Anticorrupción y Buen Gobierno, autoridad en la materia para los particulares.
          </p>
        </Section>
      </article>
    </main>
  );
}
