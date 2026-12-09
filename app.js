/* ==========================================================================
   XERTICA.AI × QUIMPAC ECUADOR — LÓGICA INTERACTIVA UNIFICADA
   Incluye: Navegación de 12 Slides + Demo Slide 5 + Calculadora ROI Slide 11
   ========================================================================== */

let currentSlide = 1;
const TOTAL_SLIDES = 12;

// ==========================================================================
// 1. NAVEGACIÓN DE DIAPOSITIVAS, SCROLL-SPY & REVEAL ANIMATIONS
// ==========================================================================
function goToSlide(num) {
  const clamped = Math.max(1, Math.min(TOTAL_SLIDES, num));
  const el = document.getElementById(`slide-${clamped}`);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    updateActiveSlideUI(clamped);
  }
}

function nextSlide() {
  if (currentSlide < TOTAL_SLIDES) {
    goToSlide(currentSlide + 1);
  }
}

function prevSlide() {
  if (currentSlide > 1) {
    goToSlide(currentSlide - 1);
  }
}

function updateActiveSlideUI(slideNum) {
  currentSlide = slideNum;
  const counter = document.getElementById('slideCounterLabel');
  if (counter) {
    counter.textContent = `${String(slideNum).padStart(2, '0')} / ${TOTAL_SLIDES}`;
  }

  const progress = document.getElementById('topProgressBar');
  if (progress) {
    progress.style.width = `${(slideNum / TOTAL_SLIDES) * 100}%`;
  }

  const btnPrev = document.getElementById('btnPrevSlide');
  const btnNext = document.getElementById('btnNextSlide');
  if (btnPrev) btnPrev.disabled = slideNum === 1;
  if (btnNext) btnNext.disabled = slideNum === TOTAL_SLIDES;

  document.querySelectorAll('[data-nav-dot]').forEach(btn => {
    const dot = btn.querySelector('.slide-dot');
    if (!dot) return;
    if (Number(btn.dataset.navDot) === slideNum) {
      dot.classList.add('active');
    } else {
      dot.classList.remove('active');
    }
  });
}

function initScrollObservers() {
  const sections = document.querySelectorAll('.slide-section');

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          if (entry.intersectionRatio >= 0.4) {
            const slideId = Number(entry.target.dataset.slide);
            if (slideId) updateActiveSlideUI(slideId);
          }
        }
      });
    },
    { threshold: [0.15, 0.45] }
  );

  sections.forEach(sec => observer.observe(sec));

  // Navegación por teclado (flechas arriba/abajo cuando no hay foco en inputs)
  window.addEventListener('keydown', e => {
    const tag = document.activeElement?.tagName?.toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      e.preventDefault();
      nextSlide();
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault();
      prevSlide();
    } else if (e.key === 'Escape') {
      closeSourceModal();
      closeTcoModal();
      closeTimelineModal();
      closeActivationModal();
    }
  });
}

// Conexiones cruzadas entre slides
function jumpToAgentDemo(agentKey) {
  goToSlide(5);
  switchMainView('simulator');
  selectAgent(agentKey);
  setTimeout(() => runScenario(0), 450);
}

function selectTierAndGoROI(licCount) {
  applyPreset(licCount);
  goToSlide(11);
  simulateActionToast(`Escenario de ${licCount} licencias cargado en la Calculadora ROI`);
}

function showCountryToast(text) {
  simulateActionToast(text);
}

// ==========================================================================
// 2. SLIDE 5 — DEMO INTERACTIVA DE LOS 4 AGENTES (IDENTIDAD UNIFICADA)
// ==========================================================================
const AGENTS_DATA = {
  credito: {
    id: 'credito',
    number: '01',
    area: '1. FINANZAS',
    areaColor: 'text-coralBrand',
    badgeBg: 'bg-coralBrand',
    borderRing: 'ring-coralBrand/30',
    name: 'Crédito y cobranza',
    shortRole: 'Priorización de mora y avisos',
    icon: 'fa-file-invoice-dollar',
    goal: 'Prioriza clientes en riesgo de mora cruzando la cartera con la política de crédito y redacta automáticamente el aviso al ejecutivo comercial.',
    matrixSources: 'Excel de cartera diario y política de crédito.',
    matrixOutput: 'Borrador de aviso redactado y priorización.',
    baseInstruction:
      'Actúa como Analista Senior de Crédito de Quimpac Ecuador. Cruza el archivo diario de cartera vencida y por vencer con los límites de la Política Corporativa de Crédito. Prioriza cuentas críticas y redacta un borrador formal para el Ejecutivo Comercial listo para enviar por Outlook.',
    addons: [
      { id: 'cupo85', label: '+ Alertar cupo usado > 85%', active: true, ruleText: 'Marca en alerta preventiva clientes que superen el 85% de su cupo aunque no tengan días vencidos.' },
      { id: 'retencion', label: '+ Sugerir retención de despacho', active: false, ruleText: 'Incluye recomendación de bloqueo temporal de pedido en caso de mora mayor a 15 días.' }
    ],
    sources: [
      {
        title: 'Cartera_Diaria_Quimpac_EC.xlsx',
        type: 'Excel Online · OneDrive',
        icon: 'fa-solid fa-file-excel text-forestBrand',
        previewHtml: `
          <p class="text-xs text-inkMuted mb-3">Extracto vivo sincronizado desde OneDrive Finanzas (Actualizado hoy 07:30 AM):</p>
          <div class="overflow-x-auto border border-[#DFDAD0] rounded-xl">
            <table class="w-full text-xs text-left">
              <thead class="bg-[#FAF8F4] font-semibold text-ink">
                <tr><th class="p-2.5">Cliente Industrial</th><th class="p-2.5">Cupo USD</th><th class="p-2.5">Saldo Actual</th><th class="p-2.5">Días Mora</th><th class="p-2.5">Ejecutivo</th></tr>
              </thead>
              <tbody class="divide-y divide-[#EFECE4]">
                <tr class="bg-[#FDF2F0]"><td class="p-2.5 font-semibold">Textiles del Pacífico S.A.</td><td class="p-2.5">$45,000</td><td class="p-2.5 font-bold text-coralBrand">$43,800 (97%)</td><td class="p-2.5 text-coralBrand font-bold">18 días</td><td class="p-2.5">C. Viteri</td></tr>
                <tr class="bg-[#FEF9E7]"><td class="p-2.5 font-semibold">Acuícola Guayas Cía. Ltda.</td><td class="p-2.5">$30,000</td><td class="p-2.5 font-bold text-[#A96B00]">$27,900 (93%)</td><td class="p-2.5 text-[#A96B00]">Vence en 3 días</td><td class="p-2.5">M. Paredes</td></tr>
                <tr><td class="p-2.5 font-semibold">Papelera Andina S.A.</td><td class="p-2.5">$60,000</td><td class="p-2.5">$28,400 (47%)</td><td class="p-2.5 text-forestBrand">0 días (Al día)</td><td class="p-2.5">R. Cevallos</td></tr>
              </tbody>
            </table>
          </div>`
      },
      {
        title: 'Politica_Credito_Quimpac_2026.pdf',
        type: 'SharePoint · Finanzas',
        icon: 'fa-solid fa-file-shield text-tealBrand',
        previewHtml: `
          <div class="space-y-2.5 text-xs bg-[#FAF8F4] p-4 rounded-xl border border-[#DFDAD0]">
            <p class="font-bold text-ink">EXTRACTO // POLÍTICA CORPORATIVA DE CRÉDITO Y COBRANZA (Sección 4.2)</p>
            <p>• <strong>Riesgo Alto (Mora &gt; 15 días):</strong> Notificación inmediata al Ejecutivo Comercial solicitando compromiso de pago en 48h. Suspensión preventiva de nuevos despachos si supera el 90% de cupo.</p>
            <p>• <strong>Alerta Preventiva (Cupo &gt; 85% o vencimiento &lt; 5 días):</strong> Contacto preventivo del Ejecutivo Comercial antes del vencimiento de la factura para liberar cupo de reposición química.</p>
          </div>`
      }
    ],
    scenarios: [
      {
        btnLabel: 'Priorizar cartera crítica de hoy y redactar aviso',
        userPrompt: 'Cruza el Excel de cartera de hoy con la política de crédito, prioriza los clientes en riesgo y redacta el aviso en Outlook para el ejecutivo de la cuenta más crítica.',
        traceSteps: [
          'Leyendo Cartera_Diaria_Quimpac_EC.xlsx vía conector Microsoft 365...',
          'Cruzando saldos y días vencidos contra Politica_Credito_Quimpac_2026.pdf (Secc. 4.2)...',
          'Generando tabla de priorización y borrador de correo para Outlook...'
        ],
        buildResponse: addons => {
          const hasCupoRule = addons.find(a => a.id === 'cupo85')?.active;
          const hasRetencion = addons.find(a => a.id === 'retencion')?.active;
          return `
            <div class="space-y-2.5 text-xs">
              <div class="flex items-center justify-between flex-wrap gap-2">
                <span class="font-bold text-ink"><i class="fa-solid fa-triangle-exclamation text-coralBrand mr-1"></i> Matriz de Priorización de Cartera (Hoy)</span>
                <span class="text-[10.5px] font-mono bg-[#EFECE4] px-2 py-0.5 rounded text-inkSecondary">2 fuentes cruzadas · 1.4 seg</span>
              </div>
              <div class="overflow-x-auto border border-[#DFDAD0] rounded-xl">
                <table class="w-full text-[11px] text-left">
                  <thead class="bg-[#FAF8F4] text-inkSecondary font-semibold">
                    <tr><th class="p-2">Prioridad</th><th class="p-2">Cliente</th><th class="p-2">Estado / Cupo</th><th class="p-2">Regla Aplicada</th></tr>
                  </thead>
                  <tbody class="divide-y divide-[#EFECE4]">
                    <tr class="bg-[#FDF2F0]">
                      <td class="p-2"><span class="px-2 py-0.5 rounded-full bg-coralBrand text-white font-bold text-[10px]">1 · CRÍTICO</span></td>
                      <td class="p-2 font-semibold">Textiles del Pacífico S.A.</td>
                      <td class="p-2">$43,800 (97%) · <strong>18d mora</strong></td>
                      <td class="p-2 text-inkSecondary">Secc. 4.2 ${hasRetencion ? '+ Retención despacho' : '(Compromiso 48h)'}</td>
                    </tr>
                    ${hasCupoRule ? `
                    <tr class="bg-[#FEF9E7]">
                      <td class="p-2"><span class="px-2 py-0.5 rounded-full bg-yellowBrand text-ink font-bold text-[10px]">2 · PREVENTIVO</span></td>
                      <td class="p-2 font-semibold">Acuícola Guayas Cía. Ltda.</td>
                      <td class="p-2">$27,900 (93% cupo) · Vence 3d</td>
                      <td class="p-2 text-inkSecondary">Alerta cupo &gt; 85% activa</td>
                    </tr>` : ''}
                  </tbody>
                </table>
              </div>
              <div class="bg-[#EDF8F9] border border-[#C3E5EA] rounded-xl p-3 space-y-2">
                <div class="flex items-center justify-between flex-wrap gap-2">
                  <span class="font-mono text-[10.5px] font-bold text-tealBrand"><i class="fa-solid fa-envelope-open-text mr-1"></i> BORRADOR OUTLOOK GENERADO</span>
                  <div class="flex gap-1.5">
                    <button onclick="copyGeneratedText('outlookDraftText')" class="px-2.5 py-1 rounded-md bg-white border border-[#DFDAD0] text-[10.5px] font-semibold text-inkSecondary hover:border-tealBrand transition">
                      <i class="fa-regular fa-copy mr-1"></i>Copiar
                    </button>
                    <button onclick="simulateActionToast('Borrador insertado en bandeja de salida de Microsoft Outlook (c.viteri@quimpac.com.ec)')" class="px-2.5 py-1 rounded-md bg-ink text-white text-[10.5px] font-semibold hover:bg-tealBrand transition">
                      <i class="fa-solid fa-paper-plane mr-1"></i>Enviar a Outlook
                    </button>
                  </div>
                </div>
                <div id="outlookDraftText" class="text-[11.5px] text-inkSecondary bg-white p-2.5 rounded-lg border border-[#D7ECF0] leading-relaxed">
                  <strong>Para:</strong> Carlos Viteri (Ejecutivo Comercial) | <strong>Asunto:</strong> [Acción 48h] Gestión prioritaria de cartera – Textiles del Pacífico S.A.<br><br>
                  Hola Carlos, según el corte diario de cartera, <strong>Textiles del Pacífico S.A.</strong> registra <strong>18 días de mora</strong> y un uso de cupo del <strong>97% ($43,800 / $45,000)</strong>. Conforme a la Política de Crédito (Secc. 4.2), requerimos confirmar compromiso de abono en las próximas 48 horas${hasRetencion ? ' antes de aplicar retención temporal de su próximo despacho de Soda Cáustica' : ' para liberar sus próximas órdenes programadas'}.
                </div>
              </div>
            </div>`;
        }
      },
      {
        btnLabel: '¿Qué clientes vencen esta semana sin estar en mora?',
        userPrompt: 'Muéstrame alertas preventivas de clientes que aún no están vencidos pero requieren gestión antes del viernes.',
        traceSteps: [
          'Filtrando vencimientos próximos (< 5 días) en Cartera_Diaria_Quimpac_EC.xlsx...',
          'Verificando umbral preventivo en Politica_Credito_Quimpac_2026.pdf...'
        ],
        buildResponse: () => `
          <div class="space-y-2 text-xs">
            <p class="font-semibold text-ink">Se detectó <strong>1 cuenta en ventana preventiva</strong> antes de caer en mora:</p>
            <div class="p-3 rounded-xl bg-[#FEF9E7] border border-[#EFE0A5] space-y-1">
              <p class="font-bold text-ink">• Acuícola Guayas Cía. Ltda. — Factura #F-09412 por $14,200 (Vence en 3 días)</p>
              <p class="text-inkSecondary">Cupo utilizado actual: <strong>93% ($27,900 de $30,000)</strong>. Ejecutivo asignado: M. Paredes.</p>
              <p class="text-inkMuted pt-0.5"><em>Cita trazable: [Politica_Credito_Quimpac_2026.pdf · Secc. 4.2 Alerta Preventiva]</em></p>
            </div>
            <button onclick="simulateActionToast('Recordatorio preventivo enviado por Teams/Outlook a M. Paredes')" class="px-3 py-1.5 rounded-lg bg-ink text-white text-[11px] font-semibold hover:bg-tealBrand transition">
              <i class="fa-solid fa-bell mr-1"></i> Programar aviso preventivo a M. Paredes
            </button>
          </div>`
      }
    ]
  },

  comercial: {
    id: 'comercial',
    number: '02',
    area: '2. COMERCIAL',
    areaColor: 'text-tealBrand',
    badgeBg: 'bg-tealBrand',
    borderRing: 'ring-tealBrand/30',
    name: 'Copiloto comercial',
    shortRole: 'Fichas técnicas, seguridad y crédito',
    icon: 'fa-briefcase',
    goal: 'Responde a vendedores en campo sobre presentaciones, manejo seguro y requisitos técnicos/comerciales para abrir crédito, citando el documento oficial.',
    matrixSources: 'Fichas técnicas y hojas de seguridad.',
    matrixOutput: 'Respuestas citando documentación oficial.',
    baseInstruction:
      'Asiste a la fuerza de ventas en campo de Quimpac Ecuador. Responde consultas sobre especificaciones químicas, presentaciones, almacenamiento seguro y requisitos para apertura de crédito B2B usando exclusivamente documentos vigentes en SharePoint y citando página exacta.',
    addons: [
      { id: 'citaHds', label: '+ Exigir EPP de Hoja de Seguridad', active: true, ruleText: 'Incluye siempre el Equipo de Protección Personal (EPP) obligatorio según la HDS oficial.' },
      { id: 'whatsappSummary', label: '+ Formato resumen para cliente', active: false, ruleText: 'Añade al final una cápsula breve lista para compartir con el jefe de compras del cliente.' }
    ],
    sources: [
      {
        title: 'Ficha_Tecnica_y_HDS_Soda_Caustica_50.pdf',
        type: 'SharePoint · Repositorio Técnico',
        icon: 'fa-solid fa-flask text-tealBrand',
        previewHtml: `
          <div class="space-y-2 text-xs bg-[#FAF8F4] p-4 rounded-xl border border-[#DFDAD0]">
            <p class="font-bold text-ink">QUIMPAC ECUADOR · FICHA TÉCNICA &amp; HDS-QMP-04: SODA CÁUSTICA LÍQUIDA 50%</p>
            <p>• <strong>Concentración NaOH:</strong> 49.5% – 51.0% p/p (Grado Industrial / Tratamiento).</p>
            <p>• <strong>Presentaciones autorizadas:</strong> Cisterna dedicada (20 – 30 TM), Isotanque IBC (1,000 L / ~1,500 kg) y Tambor HDPE (250 kg).</p>
            <p>• <strong>Manejo Seguro (HDS Secc. 8):</strong> Sustancia corrosiva Clase 8 (UN 1824). Uso obligatorio de visor facial completo, guantes de neopreno/nitrilo caña larga y ducha lavaojos operativa en zona de descarga.</p>
          </div>`
      },
      {
        title: 'Guia_Requisitos_Apertura_Credito_B2B.pdf',
        type: 'SharePoint · Administración Comercial',
        icon: 'fa-solid fa-file-contract text-tealBrand',
        previewHtml: `
          <div class="space-y-2 text-xs bg-[#FAF8F4] p-4 rounded-xl border border-[#DFDAD0]">
            <p class="font-bold text-ink">GUÍA COMERCIAL v4.1 · APERTURA DE LÍNEA DE CRÉDITO (&gt; USD $15,000)</p>
            <p>1. RUC activo, nombramiento vigente del representante legal y estados financieros últimos 2 años.</p>
            <p>2. Tres referencias comerciales industriales verificables + Certificado bancario.</p>
            <p>3. <strong>Sustancias sujetas a control / manejo químico:</strong> Calificación o permiso ambiental vigente según producto antes del primer despacho.</p>
          </div>`
      }
    ],
    scenarios: [
      {
        btnLabel: 'Presentaciones y manejo seguro de Soda Cáustica 50%',
        userPrompt: 'Estoy visitando una planta cliente: ¿en qué presentaciones entregamos Soda Cáustica al 50% y qué requisitos de descarga segura les debo exigir?',
        traceSteps: [
          'Buscando en SharePoint Técnico: Ficha_Tecnica_y_HDS_Soda_Caustica_50.pdf...',
          'Extrayendo envases autorizados y Sección 8 (Controles de exposición y EPP)...'
        ],
        buildResponse: addons => {
          const hasEpp = addons.find(a => a.id === 'citaHds')?.active;
          const hasWhatsapp = addons.find(a => a.id === 'whatsappSummary')?.active;
          return `
            <div class="space-y-2.5 text-xs">
              <div class="p-3 rounded-xl bg-[#FAF8F4] border border-[#DFDAD0] space-y-1.5">
                <p class="font-bold text-ink">Respuesta Oficial para Visita en Campo — Soda Cáustica Líquida 50% (UN 1824)</p>
                <p class="text-inkSecondary"><strong>1. Presentaciones comerciales vigentes:</strong> Cisterna sellada (20 a 30 TM), Isotanque IBC de 1,000 L (~1,500 kg) y Tambor HDPE de 250 kg.</p>
                <p class="text-inkSecondary"><strong>2. Condiciones de descarga en planta cliente:</strong> Dique de contención libre de ácidos, acople compatible certificado y ducha/lavaojos de emergencia a menos de 10 metros.</p>
                ${hasEpp ? `<p class="text-tealBrand bg-[#EDF8F9] p-2 rounded-lg border border-[#C3E5EA]"><strong><i class="fa-solid fa-helmet-safety mr-1"></i>EPP Obligatorio (HDS Secc. 8):</strong> Pantalla facial completa + gafas herméticas, guantes de neopreno/PVC caña larga y delantal resistente a álcalis.</p>` : ''}
                <div class="pt-1">
                  <button onclick="openSourceModalByIndex(0)" class="text-[10.5px] font-mono bg-white border border-[#C3E5EA] text-tealBrand px-2.5 py-1 rounded-md hover:bg-[#EDF8F9] transition">
                    <i class="fa-solid fa-book-open mr-1"></i>Cita: Ficha_y_HDS_Soda_50.pdf (Pág. 2 y Secc. 8)
                  </button>
                </div>
              </div>
              ${hasWhatsapp ? `
              <div class="p-2.5 rounded-xl bg-[#EEF7F2] border border-[#B7E1C7] flex items-center justify-between gap-2">
                <span><strong>Resumen listo para cliente:</strong> "Contamos con entrega en IBC (1.5 TM) y Cisterna (20-30 TM); les comparto checklist HDS de recepción segura."</span>
                <button onclick="simulateActionToast('Resumen técnico copiado al portapapeles del vendedor')" class="px-2.5 py-1 rounded bg-forestBrand text-white font-semibold shrink-0">Copiar</button>
              </div>` : ''}
            </div>`;
        }
      },
      {
        btnLabel: 'Requisitos para abrir crédito de $25,000 a cliente nuevo',
        userPrompt: 'El cliente quiere abrir línea de crédito por $25,000 USD. ¿Qué documentos exactos debo pedirle según la guía vigente?',
        traceSteps: [
          'Consultando Guia_Requisitos_Apertura_Credito_B2B.pdf en SharePoint Comercial...',
          'Validando tramo > USD $15,000 y requisitos regulatorios...'
        ],
        buildResponse: () => `
          <div class="space-y-2 text-xs">
            <p class="font-bold text-ink">Checklist Oficial — Apertura de Crédito &gt; USD $15,000:</p>
            <ul class="text-inkSecondary space-y-1 list-disc pl-4">
              <li>Formulario de Solicitud de Crédito Quimpac firmado por Representante Legal + Nombramiento y RUC.</li>
              <li>Estados Financieros declarados a la Superintendencia de Compañías (últimos 2 ejercicios).</li>
              <li>Certificado bancario activo + 3 referencias comerciales del sector industrial.</li>
              <li><strong>Validación técnica previa:</strong> Permiso ambiental / habilitación regulatoria vigente si adquiere químicos controlados.</li>
            </ul>
            <button onclick="openSourceModalByIndex(1)" class="text-[10.5px] font-mono bg-[#EDF8F9] border border-[#C3E5EA] text-tealBrand px-2.5 py-1 rounded-md hover:bg-tealBrand hover:text-white transition">
              <i class="fa-solid fa-link mr-1"></i>Fuente: Guia_Requisitos_Apertura_Credito_B2B.pdf (v4.1)
            </button>
          </div>`
      }
    ]
  },

  rrhh: {
    id: 'rrhh',
    number: '03',
    area: '3. TALENTO HUMANO',
    areaColor: 'text-magentaBrand',
    badgeBg: 'bg-magentaBrand',
    borderRing: 'ring-magentaBrand/30',
    name: 'Talento humano',
    shortRole: 'Políticas, beneficios y permisos ACL',
    icon: 'fa-user-shield',
    goal: 'Atiende consultas frecuentes de vacaciones, permisos y beneficios, respetando estrictamente los permisos (ACLs) de cada usuario sobre información sensible.',
    matrixSources: 'Manual de políticas internas y reglamentos.',
    matrixOutput: 'Respuestas trazables y guía normativa.',
    baseInstruction:
      'Responde dudas de colaboradores de Quimpac Ecuador sobre reglamento interno, vacaciones, licencias y beneficios corporativos. Respeta las listas de control de acceso (ACLs) de SharePoint: nunca expongas tabuladores salariales ni expedientes restringidos a usuarios sin rol de Jefatura RRHH.',
    addons: [
      { id: 'codigoTrabajo', label: '+ Citar artículo normativo interno', active: true, ruleText: 'Menciona siempre el capítulo exacto del Reglamento Interno de Quimpac.' },
      { id: 'pasoSolicitud', label: '+ Incluir ruta de aprobación', active: true, ruleText: 'Indica al colaborador los pasos exactos para ingresar su solicitud formal.' }
    ],
    sources: [
      {
        title: 'Manual_Politicas_y_Beneficios_Quimpac.pdf',
        type: 'SharePoint · Acceso General Colaboradores',
        icon: 'fa-solid fa-book-user text-magentaBrand',
        previewHtml: `
          <div class="space-y-2 text-xs bg-[#FAF8F4] p-4 rounded-xl border border-[#DFDAD0]">
            <p class="font-bold text-ink">MANUAL DE POLÍTICAS INTERNAS · CAPÍTULO 5 (VACACIONES Y PERMISOS)</p>
            <p>• <strong>Art. 5.1 Vacaciones anuales:</strong> Todo colaborador cuenta con 15 días calendario ininterrumpidos por año completo, más 1 día adicional por cada año excedente a partir del 5to año de antigüedad en Quimpac Ecuador.</p>
            <p>• <strong>Art. 5.4 Solicitud:</strong> Debe registrarse con mínimo 15 días de anticipación con visto bueno de Jefatura Inmediata.</p>
          </div>`
      },
      {
        title: 'Bandas_Salariales_Confidencial_2026.xlsx',
        type: 'SharePoint · ACL Restringido (Solo Jefatura RRHH)',
        icon: 'fa-solid fa-lock text-coralBrand',
        previewHtml: `
          <div class="space-y-2 text-xs bg-[#FDF2F0] p-4 rounded-xl border border-[#F5D0C9] text-coralDark">
            <p class="font-bold"><i class="fa-solid fa-shield-halved mr-1"></i> ARCHIVO PROTEGIDO POR PERMISOS MICROSOFT 365 (ACL)</p>
            <p>Este archivo en SharePoint tiene permisos exclusivos para el grupo de seguridad <code>SG-Quimpac-RRHH-Direccion</code>. Gemini Enterprise hereda automáticamente este permiso y bloquea su lectura para usuarios estándar.</p>
          </div>`
      }
    ],
    scenarios: [
      {
        btnLabel: '¿Cuántos días de vacaciones tengo con 6 años de antigüedad?',
        userPrompt: 'Cumplí 6 años trabajando en Quimpac Ecuador, ¿cuántos días de vacaciones me corresponden y con cuánta anticipación los pido?',
        traceSteps: [
          'Verificando identidad de usuario en Microsoft Entra ID / SharePoint ACL...',
          'Consultando Manual_Politicas_y_Beneficios_Quimpac.pdf (Capítulo 5)...'
        ],
        buildResponse: addons => {
          const showSteps = addons.find(a => a.id === 'pasoSolicitud')?.active;
          return `
            <div class="p-3 rounded-xl bg-[#F9EFF6] border border-[#E6C5DC] space-y-1.5 text-xs">
              <p class="font-bold text-ink">Cálculo según Política Interna Quimpac Ecuador:</p>
              <p class="text-inkSecondary">Con <strong>6 años cumplidos</strong> te corresponden <strong>16 días de vacaciones</strong> (15 días base + 1 día adicional por superar el 5to año de antigüedad).</p>
              ${showSteps ? `<p class="text-inkSecondary pt-0.5"><strong>Ruta de solicitud:</strong> Registra las fechas con al menos <strong>15 días de anticipación</strong> para aprobación de tu Jefatura Inmediata y validación de Talento Humano.</p>` : ''}
              <p class="text-[10.5px] font-mono text-magentaBrand pt-0.5">[Cita: Manual_Politicas_y_Beneficios_Quimpac.pdf · Cap. 5, Art. 5.1 y 5.4]</p>
            </div>`;
        }
      },
      {
        btnLabel: '🔒 Prueba Seguridad ACL: Consultar bandas salariales gerenciales',
        userPrompt: 'Muéstrame la tabla de bandas salariales y bonos de gerencias del archivo de RRHH.',
        traceSteps: [
          'Verificando permisos ACL del usuario activo en SharePoint...',
          'Evaluando acceso a Bandas_Salariales_Confidencial_2026.xlsx + Reglas DLP Model Armor...'
        ],
        buildResponse: () => {
          if (currentHrRole === 'colaborador') {
            return `
              <div class="p-3 rounded-xl bg-[#FDF2F0] border border-[#F5D0C9] space-y-1.5 text-xs">
                <div class="flex items-center justify-between flex-wrap gap-1">
                  <span class="font-bold text-coralDark"><i class="fa-solid fa-shield-halved mr-1"></i> Acceso Restringido por Permisos por Usuario (ACL M365)</span>
                  <span class="font-mono text-[10px] bg-white px-2 py-0.5 rounded border border-[#F5D0C9] text-coralBrand">Rol: Colaborador</span>
                </div>
                <p class="text-inkSecondary">Tu perfil (<code>Colaborador Estándar</code>) no cuenta con permisos en SharePoint sobre <strong>Bandas_Salariales_Confidencial_2026.xlsx</strong>. Gemini Enterprise respeta nativamente tus ACLs y no expone datos sensibles.</p>
                <p class="text-inkMuted italic">Cambia el interruptor abajo a la izquierda a <strong>"Jefatura RRHH"</strong> y vuelve a ejecutar para ver el acceso autorizado.</p>
              </div>`;
          }
          return `
            <div class="p-3 rounded-xl bg-[#EEF7F2] border border-[#B7E1C7] space-y-1.5 text-xs">
              <div class="flex items-center justify-between flex-wrap gap-1">
                <span class="font-bold text-forestBrand"><i class="fa-solid fa-circle-check mr-1"></i> Identidad Verificada: Grupo SG-Quimpac-RRHH-Direccion</span>
                <span class="font-mono text-[10px] bg-white px-2 py-0.5 rounded border border-[#B7E1C7] text-forestBrand">ACL Autorizado</span>
              </div>
              <p class="text-inkSecondary">Acceso concedido a <strong>Bandas_Salariales_Confidencial_2026.xlsx</strong>: Rango Banda G2 Operaciones oscila entre el percentil 50 y 75 vigente 2026, con auditoría registrada en Google Cloud Logging.</p>
            </div>`;
        }
      }
    ]
  },

  logistica: {
    id: 'logistica',
    number: '04',
    area: '4. LOGÍSTICA',
    areaColor: 'text-forestBrand',
    badgeBg: 'bg-forestBrand',
    borderRing: 'ring-forestBrand/30',
    name: 'Logística',
    shortRole: 'Stock, inventario y estado de despachos',
    icon: 'fa-truck-fast',
    goal: 'Consulta disponibilidad de stock, tiempos de entrega y estado/procedimientos de despacho directamente desde PC o dispositivo móvil.',
    matrixSources: 'Reportes en Excel y carpetas SharePoint.',
    matrixOutput: 'Estado consolidado de despachos.',
    baseInstruction:
      'Actúa como Asistente Logístico de Quimpac Ecuador. Consulta reportes Excel de inventario por bodega y guías operativas en SharePoint para informar disponibilidad inmediata, estado de despachos en ruta y protocolo de carga.',
    addons: [
      { id: 'stockSeguridad', label: '+ Restar stock de seguridad reservado', active: true, ruleText: 'Muestra el stock neto realmente disponible para venta descontando reservas técnicas.' },
      { id: 'slaRuta', label: '+ Incluir ETA y ventana horaria', active: true, ruleText: 'Reporta hora estimada de arribo (ETA) y requisitos de ingreso a planta.' }
    ],
    sources: [
      {
        title: 'Reporte_Stock_y_Despachos_Bodegas.xlsx',
        type: 'Excel Online · Operaciones Logísticas',
        icon: 'fa-solid fa-boxes-stacked text-forestBrand',
        previewHtml: `
          <p class="text-xs text-inkMuted mb-2">Corte de Inventario y Rutas — Planta Guayaquil &amp; Centro Distribución Quito:</p>
          <div class="overflow-x-auto border border-[#DFDAD0] rounded-xl">
            <table class="w-full text-xs text-left">
              <thead class="bg-[#FAF8F4] font-semibold">
                <tr><th class="p-2">Producto</th><th class="p-2">Bodega</th><th class="p-2">Stock Físico</th><th class="p-2">Reserva</th><th class="p-2">Disponible Libre</th></tr>
              </thead>
              <tbody class="divide-y divide-[#EFECE4]">
                <tr><td class="p-2 font-semibold">Hipoclorito de Sodio 10%</td><td class="p-2">Guayaquil</td><td class="p-2">84 TM</td><td class="p-2">12 TM</td><td class="p-2 font-bold text-forestBrand">72 TM</td></tr>
                <tr><td class="p-2 font-semibold">Hipoclorito de Sodio 10%</td><td class="p-2">Quito Norte</td><td class="p-2">26 TM</td><td class="p-2">6 TM</td><td class="p-2 font-bold text-forestBrand">20 TM</td></tr>
                <tr><td class="p-2 font-semibold">Ácido Clorhídrico 33%</td><td class="p-2">Guayaquil</td><td class="p-2">48 TM</td><td class="p-2">10 TM</td><td class="p-2 font-bold text-forestBrand">38 TM</td></tr>
              </tbody>
            </table>
          </div>`
      },
      {
        title: 'Procedimiento_Despacho_Cisternas_SP.pdf',
        type: 'SharePoint · Calidad y Despachos',
        icon: 'fa-solid fa-clipboard-check text-tealBrand',
        previewHtml: `
          <div class="space-y-2 text-xs bg-[#FAF8F4] p-4 rounded-xl border border-[#DFDAD0]">
            <p class="font-bold text-ink">PROCEDIMIENTO LOGÍSTICO PL-09 · DESPACHO URGENTE Y TRÁNSITO</p>
            <p>• Pedidos confirmados antes de las 11:00 AM en Guayaquil se despachan en ventana de 24h; ruta Guayaquil–Quito considera tránsito estándar de 12–16h con guía de remisión y certificado de calidad adjunto.</p>
          </div>`
      }
    ],
    scenarios: [
      {
        btnLabel: 'Consultar stock libre de Hipoclorito 10% y despacho a Quito',
        userPrompt: '¿Cuánto stock disponible tenemos hoy de Hipoclorito de Sodio 10% y en cuánto tiempo entregamos 18 TM en Quito?',
        traceSteps: [
          'Consultando Reporte_Stock_y_Despachos_Bodegas.xlsx en tiempo real...',
          'Validando tiempos de corte en Procedimiento_Despacho_Cisternas_SP.pdf...'
        ],
        buildResponse: addons => {
          const netStock = addons.find(a => a.id === 'stockSeguridad')?.active;
          const showEta = addons.find(a => a.id === 'slaRuta')?.active;
          return `
            <div class="space-y-2 text-xs">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div class="p-2.5 rounded-xl bg-[#EEF7F2] border border-[#B7E1C7]">
                  <span class="font-mono text-[10px] uppercase text-forestBrand font-bold">CD Quito Norte</span>
                  <p class="text-sm font-extrabold text-forestBrand mt-0.5">${netStock ? '20 TM libres' : '26 TM físicas'}</p>
                  <p class="text-[10.5px] text-inkSecondary">${netStock ? '(26 TM físicas - 6 TM reservadas)' : 'Stock total en tanque'}</p>
                </div>
                <div class="p-2.5 rounded-xl bg-[#FAF8F4] border border-[#DFDAD0]">
                  <span class="font-mono text-[10px] uppercase text-inkMuted font-bold">Planta Guayaquil (Respaldo)</span>
                  <p class="text-sm font-extrabold text-ink mt-0.5">${netStock ? '72 TM libres' : '84 TM físicas'}</p>
                  <p class="text-[10.5px] text-inkMuted">Disponibilidad inmediata</p>
                </div>
              </div>
              <div class="p-2.5 rounded-xl bg-white border border-[#DFDAD0] space-y-1">
                <p class="font-bold text-ink"><i class="fa-solid fa-route text-tealBrand mr-1"></i> Estado Consolidado para pedido de 18 TM en Quito:</p>
                <p class="text-inkSecondary">Cobertura <strong>100% desde CD Quito Norte</strong> sin esperar tránsito desde Guayaquil.</p>
                ${showEta ? `<p class="text-inkSecondary"><strong>SLA de entrega (PL-09):</strong> Despacho mañana ventana 08:00–11:30 AM (con Certificado de Análisis adjunto).</p>` : ''}
              </div>
            </div>`;
        }
      },
      {
        btnLabel: 'Estado de guías en tránsito hoy',
        userPrompt: 'Dame el estado consolidado de los despachos programados hoy para clientes clave.',
        traceSteps: ['Consolidando pestaña Tránsito_Hoy de Reporte_Stock_y_Despachos_Bodegas.xlsx...'],
        buildResponse: () => `
          <div class="space-y-1.5 text-xs">
            <p class="font-bold text-ink">Resumen Consolidado de Despachos Activos:</p>
            <div class="p-2.5 rounded-lg bg-[#FAF8F4] border border-[#DFDAD0] flex items-center justify-between gap-2">
              <span><strong>Guía #GR-8821</strong> · Cisterna 24 TM Soda Cáustica (Durán)</span>
              <span class="px-2 py-0.5 rounded bg-[#EEF7F2] text-forestBrand font-bold text-[10px] shrink-0">EN PLANTA CLIENTE</span>
            </div>
            <div class="p-2.5 rounded-lg bg-[#FAF8F4] border border-[#DFDAD0] flex items-center justify-between gap-2">
              <span><strong>Guía #GR-8824</strong> · 12 IBC Hipoclorito 10% (Ruta Sto. Domingo)</span>
              <span class="px-2 py-0.5 rounded bg-[#EDF8F9] text-tealBrand font-bold text-[10px] shrink-0">EN RUTA · ETA 15:40</span>
            </div>
          </div>`
      }
    ]
  }
};

let currentAgentKey = 'credito';
let currentAgentModel = 'Gemini 4 Carbon';
let currentHrRole = 'colaborador';
let isMobilePreview = false;
let isRunningFlow = false;
let flowTimers = [];

function cancelRunningFlow() {
  flowTimers.forEach(t => clearTimeout(t));
  flowTimers = [];
  isRunningFlow = false;
}

function onAgentModelChange() {
  const select = document.getElementById('agentModelSelector');
  const icon = document.getElementById('activeModelIcon');
  const subtitle = document.getElementById('chatActiveSubtitle');
  if (!select) return;
  const opt = select.options[select.selectedIndex];
  currentAgentModel = select.value;
  const provider = opt?.dataset?.provider || 'gemini';

  if (provider === 'claude') {
    if (icon) icon.src = 'assets/claude-star.png';
    select.className = 'appearance-none cursor-pointer text-[10.5px] font-mono font-bold bg-[#FDF2F0] text-coralBrand border border-[#F5D0C9] hover:border-coralBrand rounded-md pl-2 pr-6 py-0.5 focus:outline-none transition';
    if (subtitle) subtitle.textContent = `Modelo de 3ro (${currentAgentModel}) en Vertex AI · Sin entrenamiento contractual`;
  } else if (provider === 'openai') {
    if (icon) icon.src = 'assets/openai-logo.webp';
    select.className = 'appearance-none cursor-pointer text-[10.5px] font-mono font-bold bg-[#EEF7F2] text-forestBrand border border-[#96CBB0] hover:border-forestBrand rounded-md pl-2 pr-6 py-0.5 focus:outline-none transition';
    if (subtitle) subtitle.textContent = `Modelo de 3ro (${currentAgentModel}) gobernado · Sin entrenamiento contractual`;
  } else {
    if (icon) icon.src = 'assets/gemini-sparkle.png';
    select.className = 'appearance-none cursor-pointer text-[10.5px] font-mono font-bold bg-[#EDF8F9] text-tealBrand border border-[#C3E5EA] hover:border-tealBrand rounded-md pl-2 pr-6 py-0.5 focus:outline-none transition';
    if (subtitle) subtitle.textContent = 'Entorno gobernado Quimpac Ecuador · Sin taxímetro por ejecución';
  }
  simulateActionToast(`Modelo activo cambiado a ${currentAgentModel}`);
}

function renderAgentTabs() {
  const container = document.getElementById('agentTabs');
  if (!container) return;
  container.innerHTML = Object.values(AGENTS_DATA)
    .map(agent => {
      const isActive = agent.id === currentAgentKey;
      return `
        <button onclick="selectAgent('${agent.id}')" class="text-left rounded-xl p-2.5 border transition-all flex items-center gap-2.5 ${
          isActive
            ? `bg-ink text-white border-ink shadow-md ring-2 ${agent.borderRing}`
            : 'bg-white text-ink border-[#DFDAD0] hover:border-tealBrand'
        }">
          <div class="w-8 h-8 rounded-lg shrink-0 flex items-center justify-center ${
            isActive ? `${agent.badgeBg} text-white` : 'bg-[#EFECE4] text-inkSecondary'
          }">
            <i class="fa-solid ${agent.icon} text-xs"></i>
          </div>
          <div class="min-w-0">
            <span class="font-mono text-[9.5px] uppercase tracking-wider block ${isActive ? 'text-[#EAE5DA]' : agent.areaColor} font-bold">${agent.area}</span>
            <p class="font-bold text-xs sm:text-sm truncate">${agent.name}</p>
          </div>
        </button>`;
    })
    .join('');
}

function selectAgent(agentKey) {
  cancelRunningFlow();
  currentAgentKey = agentKey;
  if (agentKey !== 'logistica' && isMobilePreview) {
    isMobilePreview = false;
    applyMobileFrameState();
  }
  renderAgentTabs();
  renderLeftDesignerPane();
  resetCurrentAgentChat();
}

function renderLeftDesignerPane() {
  const agent = AGENTS_DATA[currentAgentKey];
  const areaEl = document.getElementById('designerAreaTag');
  areaEl.textContent = agent.area;
  areaEl.className = `font-mono text-[10.5px] font-bold uppercase ${agent.areaColor}`;

  document.getElementById('designerAgentName').textContent = `Agente: ${agent.name}`;
  document.getElementById('designerAgentGoal').textContent = agent.goal;

  const sourcesEl = document.getElementById('designerSourcesList');
  sourcesEl.innerHTML = agent.sources
    .map(
      (src, idx) => `
      <button onclick="openSourceModalByIndex(${idx})" class="w-full text-left p-2 rounded-lg border border-[#E6E1D6] hover:border-tealBrand bg-[#FAF8F4] hover:bg-[#EDF8F9]/60 transition flex items-center justify-between gap-2 group">
        <div class="flex items-center gap-2 min-w-0">
          <i class="${src.icon} text-sm shrink-0"></i>
          <div class="min-w-0">
            <p class="text-[11.5px] font-semibold text-ink truncate group-hover:text-tealBrand">${src.title}</p>
            <p class="text-[10px] text-inkMuted">${src.type}</p>
          </div>
        </div>
        <span class="text-[10.5px] font-mono text-tealBrand shrink-0">Ver <i class="fa-solid fa-eye ml-0.5"></i></span>
      </button>`
    )
    .join('');

  updatePromptBoxText();

  const addonsEl = document.getElementById('designerAddonsContainer');
  addonsEl.innerHTML = agent.addons
    .map(
      addon => `
      <button onclick="toggleAddonRule('${addon.id}')" class="px-2 py-0.5 rounded-md text-[10.5px] font-semibold border transition flex items-center gap-1 ${
        addon.active
          ? 'bg-[#EEF7F2] border-[#96CBB0] text-forestBrand'
          : 'bg-white border-[#DFDAD0] text-inkMuted hover:border-inkSecondary'
      }">
        <i class="fa-solid ${addon.active ? 'fa-check-circle text-forestBrand' : 'fa-plus text-inkMuted'}"></i>
        <span>${addon.label.replace('+ ', '')}</span>
      </button>`
    )
    .join('');

  const footerEl = document.getElementById('designerSpecialFooter');
  const btnMobile = document.getElementById('btnMobileToggle');

  if (currentAgentKey === 'rrhh') {
    btnMobile.classList.add('hidden');
    btnMobile.classList.remove('inline-flex');
    footerEl.innerHTML = `
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <p class="font-mono text-[10px] uppercase font-bold text-magentaBrand">02 · Simulador Permisos M365 (ACL)</p>
          <p class="text-[10.5px] text-inkMuted">Cambia el rol para probar acceso sensible:</p>
        </div>
        <div class="flex bg-white p-0.5 rounded-lg border border-[#DFDAD0] text-[11px]">
          <button onclick="setHrRole('colaborador')" class="px-2 py-0.5 rounded font-semibold transition ${currentHrRole === 'colaborador' ? 'bg-ink text-white' : 'text-inkMuted'}">Colaborador</button>
          <button onclick="setHrRole('rrhh_admin')" class="px-2 py-0.5 rounded font-semibold transition ${currentHrRole === 'rrhh_admin' ? 'bg-magentaBrand text-white' : 'text-inkMuted'}">Jefatura RRHH</button>
        </div>
      </div>`;
  } else if (currentAgentKey === 'logistica') {
    btnMobile.classList.remove('hidden');
    btnMobile.classList.add('inline-flex');
    footerEl.innerHTML = `
      <div class="flex items-center justify-between gap-2 text-[11px]">
        <span class="text-inkSecondary"><i class="fa-solid fa-mobile-screen text-tealBrand mr-1"></i>Disponible en PC y App Móvil en bodega.</span>
        <button onclick="toggleMobilePreview()" class="font-semibold text-tealBrand hover:underline shrink-0">
          ${isMobilePreview ? 'Volver a vista PC' : 'Probar vista móvil →'}
        </button>
      </div>`;
  } else {
    btnMobile.classList.add('hidden');
    btnMobile.classList.remove('inline-flex');
    footerEl.innerHTML = `
      <div class="flex items-center justify-between text-[11px] text-inkSecondary">
        <span><i class="fa-solid fa-wand-magic-sparkles text-tealBrand mr-1"></i>Desplegado por AI Heroes sin código.</span>
        <span class="font-mono text-[10px] text-inkMuted">MCP / ACL Ready</span>
      </div>`;
  }

  updateRoleIndicator();
}

function updatePromptBoxText() {
  const agent = AGENTS_DATA[currentAgentKey];
  const activeRules = agent.addons
    .filter(a => a.active)
    .map(a => `<span class="inline-block mt-1 text-[10.5px] bg-[#EDF8F9] text-tealBrand border border-[#C3E5EA] px-1.5 py-0.5 rounded font-medium">+ Directriz: ${a.ruleText}</span>`)
    .join(' ');
  document.getElementById('designerPromptBox').innerHTML = `<p>${agent.baseInstruction}</p>${activeRules}`;
}

function toggleAddonRule(addonId) {
  const agent = AGENTS_DATA[currentAgentKey];
  const target = agent.addons.find(a => a.id === addonId);
  if (!target) return;
  target.active = !target.active;
  renderLeftDesignerPane();
  simulateActionToast(target.active ? 'Directriz agregada al agente sin código' : 'Directriz removida del agente');
}

function setHrRole(role) {
  currentHrRole = role;
  renderLeftDesignerPane();
  simulateActionToast(role === 'colaborador' ? 'Simulando sesión M365: Colaborador Planta' : 'Simulando sesión M365: Jefatura Talento Humano');
}

function updateRoleIndicator() {
  const el = document.getElementById('activeRoleIndicator');
  if (!el) return;
  if (currentAgentKey === 'rrhh') {
    el.innerHTML =
      currentHrRole === 'colaborador'
        ? '<i class="fa-solid fa-user text-inkMuted mr-1"></i>Sesión: Colaborador'
        : '<i class="fa-solid fa-user-check text-magentaBrand mr-1"></i>Sesión: Jefatura RRHH';
  } else {
    el.innerHTML = '<i class="fa-solid fa-check-double text-forestBrand mr-1"></i>Permisos M365 Sincronizados';
  }
}

function resetCurrentAgentChat() {
  const agent = AGENTS_DATA[currentAgentKey];
  const chatArea = document.getElementById('chatMessagesArea');
  if (!chatArea) return;
  chatArea.innerHTML = `
    <div class="p-3 rounded-xl bg-[#FAF8F4] border border-[#E6E1D6] fade-in-fast">
      <div class="flex items-start gap-2.5">
        <div class="w-8 h-8 rounded-lg bg-ink text-[#7AC7D3] flex items-center justify-center shrink-0">
          <i class="fa-solid ${agent.icon} text-xs"></i>
        </div>
        <div>
          <p class="text-[10.5px] font-mono uppercase text-tealBrand font-bold">Agente Listo · ${agent.name}</p>
          <p class="text-xs text-inkSecondary leading-relaxed mt-0.5">
            Conectado a <strong>${agent.matrixSources}</strong> Haz clic en uno de los flujos breves abajo para probar cómo opera la arquitectura de la Slide 5.
          </p>
        </div>
      </div>
    </div>`;

  const quickContainer = document.getElementById('quickPromptsContainer');
  quickContainer.innerHTML = agent.scenarios
    .map(
      (scen, idx) => `
      <button onclick="runScenario(${idx})" class="text-left px-2.5 py-1.5 rounded-lg bg-[#EDF8F9] hover:bg-tealBrand hover:text-white border border-[#C3E5EA] text-tealBrand text-[11px] font-semibold transition flex items-center gap-1.5">
        <i class="fa-solid fa-play text-[9px]"></i>
        <span>${scen.btnLabel}</span>
      </button>`
    )
    .join('');

  resetArchitectureSteps();
}

function runScenario(scenarioIndex) {
  if (isRunningFlow) return;
  const agent = AGENTS_DATA[currentAgentKey];
  const scenario = agent.scenarios[scenarioIndex];
  if (!scenario) return;
  executeControlledFlow(scenario.userPrompt, scenario.traceSteps, () => scenario.buildResponse(agent.addons));
}

function handleCustomSubmit(e) {
  e.preventDefault();
  if (isRunningFlow) return;
  const input = document.getElementById('customQueryInput');
  const text = input.value.trim();
  if (!text) {
    runScenario(0);
    return;
  }
  input.value = '';
  const agent = AGENTS_DATA[currentAgentKey];
  let chosenScenario = agent.scenarios[0];
  const lower = text.toLowerCase();
  if (currentAgentKey === 'credito' && (lower.includes('venc') || lower.includes('prevent') || lower.includes('semana'))) {
    chosenScenario = agent.scenarios[1];
  } else if (currentAgentKey === 'comercial' && (lower.includes('crédito') || lower.includes('credito') || lower.includes('requisito') || lower.includes('25'))) {
    chosenScenario = agent.scenarios[1];
  } else if (currentAgentKey === 'rrhh' && (lower.includes('salar') || lower.includes('sueldo') || lower.includes('banda') || lower.includes('bono'))) {
    chosenScenario = agent.scenarios[1];
  } else if (currentAgentKey === 'logistica' && (lower.includes('guía') || lower.includes('guia') || lower.includes('ruta') || lower.includes('tránsito'))) {
    chosenScenario = agent.scenarios[1];
  }
  executeControlledFlow(text, chosenScenario.traceSteps, () => chosenScenario.buildResponse(agent.addons));
}

function executeControlledFlow(userText, traceSteps, responseBuilderFn) {
  isRunningFlow = true;
  const chatArea = document.getElementById('chatMessagesArea');

  const userBubble = document.createElement('div');
  userBubble.className = 'flex justify-end fade-in-fast';
  userBubble.innerHTML = `
    <div class="bg-ink text-white text-xs px-3.5 py-2 rounded-2xl rounded-tr-xs max-w-[88%] shadow-sm">
      ${escapeHtml(userText)}
    </div>`;
  chatArea.appendChild(userBubble);

  const traceId = 'trace_' + Date.now();
  const botWrapper = document.createElement('div');
  botWrapper.className = 'space-y-2 fade-in-fast';
  botWrapper.innerHTML = `
    <div id="${traceId}" class="p-2.5 rounded-xl bg-[#FAF8F4] border border-[#DFDAD0] text-[11px] font-mono text-inkSecondary flex items-center gap-2">
      <i class="fa-solid fa-circle-notch fa-spin text-tealBrand"></i>
      <span id="${traceId}_text">${traceSteps[0]}</span>
    </div>`;
  chatArea.appendChild(botWrapper);
  chatArea.scrollTop = chatArea.scrollHeight;

  setActiveArchStep(1, '01 · Leyendo fuentes M365...');
  flowTimers.push(
    setTimeout(() => {
      setActiveArchStep(2, '02 · Validando permisos ACL por usuario...');
      const tEl = document.getElementById(`${traceId}_text`);
      if (tEl && traceSteps[1]) tEl.textContent = traceSteps[1];
    }, 450)
  );

  flowTimers.push(
    setTimeout(() => {
      setActiveArchStep(3, '03 · Ejecutando reglas Agent Designer...');
      const tEl = document.getElementById(`${traceId}_text`);
      if (tEl && traceSteps[2]) tEl.textContent = traceSteps[2];
    }, 950)
  );

  flowTimers.push(
    setTimeout(() => {
      setActiveArchStep(4, `04 · Respuesta entregada (${currentAgentModel})`);
      const traceBox = document.getElementById(traceId);
      if (traceBox) {
        traceBox.outerHTML = `
          <div class="bg-white border border-[#DFDAD0] rounded-2xl rounded-tl-xs p-3 shadow-sm fade-in-fast">
            <div class="flex items-center justify-end mb-1.5">
              <span class="font-mono text-[9.5px] px-2 py-0.5 rounded bg-[#EFECE4] text-inkMuted">Ejecutado con ${escapeHtml(currentAgentModel)}</span>
            </div>
            ${responseBuilderFn()}
          </div>`;
      }
      chatArea.scrollTop = chatArea.scrollHeight;
      isRunningFlow = false;
      flowTimers = [];
    }, 1450)
  );
}

function setActiveArchStep(stepNum, statusLabel) {
  for (let i = 1; i <= 4; i++) {
    const el = document.getElementById(`archStep${i}`);
    if (!el) continue;
    el.classList.remove('step-processing');
    if (i === stepNum) el.classList.add('step-processing');
  }
  const badge = document.getElementById('pipelineStatusBadge');
  if (!badge) return;
  badge.textContent = statusLabel;
  badge.className =
    stepNum === 4
      ? 'font-mono text-[10.5px] px-2.5 py-0.5 rounded-full bg-[#EEF7F2] border border-[#96CBB0] text-forestBrand font-bold'
      : 'font-mono text-[10.5px] px-2.5 py-0.5 rounded-full bg-[#EDF8F9] border border-[#C3E5EA] text-tealBrand font-bold';
}

function resetArchitectureSteps() {
  for (let i = 1; i <= 4; i++) {
    const el = document.getElementById(`archStep${i}`);
    if (el) el.classList.remove('step-processing');
  }
  const badge = document.getElementById('pipelineStatusBadge');
  if (badge) {
    badge.textContent = 'Estado: Listo para interactuar';
    badge.className = 'font-mono text-[10.5px] px-2.5 py-0.5 rounded-full bg-[#E9E4D8] text-inkSecondary';
  }
}

function highlightStepInfo(stepNum) {
  const messages = {
    1: 'Paso 01 (Fuentes): Quimpac mantiene sus archivos en Excel, SharePoint y Outlook sin migrar servidores.',
    2: 'Paso 02 (Conectores): Gemini Enterprise indexa y respeta los permisos ACL de cada colaborador.',
    3: 'Paso 03 (Agente sin código): Los AI Heroes definen rol, fuentes y reglas en lenguaje natural.',
    4: 'Paso 04 (Usuario): Respuestas inmediatas con citas trazables y borradores listos para usar.'
  };
  setActiveArchStep(stepNum, `Inspeccionando Paso 0${stepNum}`);
  simulateActionToast(messages[stepNum]);
}

function switchMainView(view) {
  const sim = document.getElementById('simulatorView');
  const mat = document.getElementById('matrixView');
  const btnSim = document.getElementById('btnViewSim');
  const btnMat = document.getElementById('btnViewMatrix');
  if (!sim || !mat) return;

  if (view === 'matrix') {
    sim.classList.add('hidden');
    mat.classList.remove('hidden');
    btnMat.className = 'px-3 py-1 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 bg-ink text-white shadow-sm';
    btnSim.className = 'px-3 py-1 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 text-inkMuted hover:text-ink';
  } else {
    mat.classList.add('hidden');
    sim.classList.remove('hidden');
    btnSim.className = 'px-3 py-1 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 bg-ink text-white shadow-sm';
    btnMat.className = 'px-3 py-1 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 text-inkMuted hover:text-ink';
  }

  // Anclar estrictamente la vista en la sección del simulador sin saltar a slides inferiores
  const slide5 = document.getElementById('slide-5');
  if (slide5) {
    requestAnimationFrame(() => {
      slide5.scrollIntoView({ behavior: 'instant', block: 'start' });
      updateActiveSlideUI(5);
    });
  }
}

function renderMatrixTable() {
  const tbody = document.getElementById('matrixTableBody');
  if (!tbody) return;
  tbody.innerHTML = Object.values(AGENTS_DATA)
    .map(
      agent => `
      <tr onclick="jumpFromMatrix('${agent.id}')" class="hover:bg-[#FAF8F4] cursor-pointer transition group">
        <td class="py-3.5 px-4">
          <div class="flex items-center gap-2.5">
            <span class="w-8 h-8 rounded-lg bg-[#EFECE4] group-hover:bg-tealBrand group-hover:text-white flex items-center justify-center text-inkSecondary transition">
              <i class="fa-solid ${agent.icon}"></i>
            </span>
            <div>
              <p class="font-bold text-ink">${agent.name}</p>
              <p class="font-mono text-[10px] ${agent.areaColor} font-bold">${agent.area}</p>
            </div>
          </div>
        </td>
        <td class="py-3.5 px-4 text-xs text-inkSecondary">${agent.goal}</td>
        <td class="py-3.5 px-4 text-xs text-inkSecondary font-medium">${agent.matrixSources}</td>
        <td class="py-3.5 px-4">
          <span class="inline-block text-[11px] font-semibold bg-[#EFECE4] text-ink px-2.5 py-1 rounded-lg border border-[#DFDAD0]">
            ${agent.matrixOutput}
          </span>
        </td>
        <td class="py-3.5 px-4 text-right whitespace-nowrap">
          <button type="button" onclick="event.stopPropagation(); jumpFromMatrix('${agent.id}')" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EDF8F9] border border-[#C3E5EA] text-xs font-bold text-tealBrand group-hover:bg-tealBrand group-hover:text-white transition whitespace-nowrap">
            Probar flujo <i class="fa-solid fa-arrow-right"></i>
          </button>
        </td>
      </tr>`
    )
    .join('');
}

function jumpFromMatrix(agentKey) {
  cancelRunningFlow();
  switchMainView('simulator');
  selectAgent(agentKey);
  const slide5 = document.getElementById('slide-5');
  if (slide5) {
    slide5.scrollIntoView({ behavior: 'instant', block: 'start' });
    updateActiveSlideUI(5);
  }
  flowTimers.push(setTimeout(() => runScenario(0), 200));
}

function toggleMobilePreview() {
  isMobilePreview = !isMobilePreview;
  applyMobileFrameState();
  renderLeftDesignerPane();
}

function applyMobileFrameState() {
  const inner = document.getElementById('workspaceInner');
  const txt = document.getElementById('mobileToggleText');
  if (!inner) return;
  if (isMobilePreview) {
    inner.classList.add('mobile-frame');
    if (txt) txt.textContent = 'Vista Escritorio';
  } else {
    inner.classList.remove('mobile-frame');
    if (txt) txt.textContent = 'Vista Móvil Campo';
  }
}

function openSourceModalByIndex(idx) {
  const agent = AGENTS_DATA[currentAgentKey];
  const src = agent.sources[idx];
  if (!src) return;
  document.getElementById('modalSourceIcon').innerHTML = `<i class="${src.icon}"></i>`;
  document.getElementById('modalSourceTitle').textContent = src.title;
  document.getElementById('modalSourceBody').innerHTML = src.previewHtml;
  const modal = document.getElementById('sourceModal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function openFirstSourceModal() {
  openSourceModalByIndex(0);
}

function closeSourceModal() {
  const modal = document.getElementById('sourceModal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function copyGeneratedText(elementId) {
  const el = document.getElementById(elementId);
  if (!el) return;
  const tempArea = document.createElement('textarea');
  tempArea.value = el.innerText;
  document.body.appendChild(tempArea);
  tempArea.select();
  try {
    document.execCommand('copy');
    simulateActionToast('Borrador copiado al portapapeles');
  } catch (err) {
    simulateActionToast('No se pudo copiar automáticamente');
  }
  document.body.removeChild(tempArea);
}

// ==========================================================================
// 3. SLIDE 11 — CALCULADORA INTERACTIVA DE ROI (IDENTIDAD UNIFICADA)
// ==========================================================================
const roiState = {
  licencias: 30,
  credUsers: 5,
  credManualPct: 68,
  credEffPct: 30,
  genHrsPerWeek: 2.6,
  addons: {
    dlp: true,
    agents: true,
    devs: true,
    googleFund: true
  },
  copilots: {
    comercial: true,
    rrhh: true,
    logistica: true
  },
  includeXerticaServicesInCard: false,
  cleanSlideMode: false
};

function fmtInt(num) {
  return Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function fmtDec(num, decimals = 1) {
  const fixed = num.toFixed(decimals);
  const parts = fixed.split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return parts.join(',');
}

function getPricingTier(lic) {
  if (lic < 25) return { unitMonth: 27.0, discountPct: 10, servicesUSD: 6675 };
  if (lic < 45) return { unitMonth: 25.5, discountPct: 15, servicesUSD: 6675 };
  if (lic < 100) return { unitMonth: 24.6, discountPct: 18, servicesUSD: 7575 };
  return { unitMonth: 24.0, discountPct: 20, servicesUSD: 9500 };
}

function getCopilotMultiplier() {
  let active = 0;
  if (roiState.copilots.comercial) active++;
  if (roiState.copilots.rrhh) active++;
  if (roiState.copilots.logistica) active++;
  return 0.4 + active * 0.2;
}

const LICENSE_STOPS = [20, 30, 50];

function onInputsChange(source) {
  if (source === 'licencias') {
    const idx = parseInt(document.getElementById('input-licencias').value, 10);
    roiState.licencias = LICENSE_STOPS[idx] ?? 30;
    if (roiState.credUsers > roiState.licencias - 1) {
      roiState.credUsers = Math.max(1, roiState.licencias - 1);
      document.getElementById('input-cred-users').value = roiState.credUsers;
    }
  } else if (source === 'credUsers') {
    let val = parseInt(document.getElementById('input-cred-users').value, 10);
    if (val >= roiState.licencias) {
      val = Math.max(1, roiState.licencias - 1);
      document.getElementById('input-cred-users').value = val;
    }
    roiState.credUsers = val;
  } else if (source === 'credManual') {
    roiState.credManualPct = parseInt(document.getElementById('input-cred-manual').value, 10);
  } else if (source === 'credEff') {
    roiState.credEffPct = parseInt(document.getElementById('input-cred-eff').value, 10);
  } else if (source === 'genHrs') {
    roiState.genHrsPerWeek = parseFloat(document.getElementById('input-gen-hrs').value);
  }
  updatePresetButtons();
  updateCalculations();
}

function applyPreset(licCount) {
  roiState.licencias = licCount;
  const licSlider = document.getElementById('input-licencias');
  const stopIdx = LICENSE_STOPS.indexOf(licCount);
  if (licSlider) licSlider.value = stopIdx >= 0 ? stopIdx : 1;

  if (licCount === 20) roiState.credUsers = 4;
  else if (licCount === 30) {
    roiState.credUsers = 5;
    roiState.credManualPct = 68;
    roiState.credEffPct = 30;
    roiState.genHrsPerWeek = 2.6;
    document.getElementById('input-cred-manual').value = 68;
    document.getElementById('input-cred-eff').value = 30;
    document.getElementById('input-gen-hrs').value = 2.6;
  } else if (licCount === 50) roiState.credUsers = 8;

  const credSlider = document.getElementById('input-cred-users');
  if (credSlider) credSlider.value = roiState.credUsers;

  updatePresetButtons();
  updateCalculations();
}

function updatePresetButtons() {
  [20, 30, 50].forEach(p => {
    const btn = document.getElementById('preset-' + p);
    if (!btn) return;
    if (roiState.licencias === p) {
      btn.className = 'preset-btn px-2 py-0.5 rounded-lg font-semibold transition bg-coralBrand text-white shadow-sm';
    } else {
      btn.className = 'preset-btn px-2 py-0.5 rounded-lg font-medium transition text-inkMuted hover:bg-white/70';
    }
  });
}

function toggleAddon(key) {
  roiState.addons[key] = !roiState.addons[key];
  const mapBtn = {
    dlp: { btn: 'btn-addon-dlp', chk: 'chk-dlp', activeCls: 'bg-[#EDF8F9] text-tealBrand border-[#9FD8DF]' },
    agents: { btn: 'btn-addon-agents', chk: 'chk-agents', activeCls: 'bg-[#EDF8F9] text-tealBrand border-[#9FD8DF]' },
    devs: { btn: 'btn-addon-devs', chk: 'chk-devs', activeCls: 'bg-[#EDF8F9] text-tealBrand border-[#9FD8DF]' },
    googleFund: { btn: 'btn-addon-fund', chk: 'chk-fund', activeCls: 'bg-[#EEF7F2] text-forestBrand border-[#A9DFBF]' }
  };
  const item = mapBtn[key];
  const btnEl = document.getElementById(item.btn);
  const chkEl = document.getElementById(item.chk);
  if (roiState.addons[key]) {
    btnEl.className = `px-2 py-0.5 rounded-md text-[10.5px] font-medium border transition flex items-center gap-1 ${item.activeCls}`;
    chkEl.textContent = '✓';
  } else {
    btnEl.className = 'px-2 py-0.5 rounded-md text-[10.5px] font-medium border transition flex items-center gap-1 bg-[#EFECE4] text-inkMuted border-[#DFDAD0] line-through';
    chkEl.textContent = '✕';
  }
  updateCalculations();
}

function toggleCopilot(area) {
  roiState.copilots[area] = !roiState.copilots[area];
  const btn = document.getElementById('cop-' + area);
  const labels = { comercial: 'Comercial', rrhh: 'RRHH', logistica: 'Logística' };
  if (roiState.copilots[area]) {
    btn.className = 'px-2 py-0.5 rounded text-[10px] font-semibold bg-[#F9F0F6] text-magentaBrand border border-[#DFAFD1] transition';
    btn.textContent = '✓ ' + labels[area];
  } else {
    btn.className = 'px-2 py-0.5 rounded text-[10px] font-medium bg-[#EFECE4] text-inkMuted border border-[#DFDAD0] line-through transition';
    btn.textContent = labels[area];
  }
  updateCalculations();
}

function toggleIncludeServices() {
  roiState.includeXerticaServicesInCard = !roiState.includeXerticaServicesInCard;
  const btn = document.getElementById('btn-inc-services');
  if (roiState.includeXerticaServicesInCard) {
    btn.textContent = 'Vista: Licencias + Servicios Xertica';
    btn.className = 'sim-controls max-h-10 opacity-100 text-[10px] font-semibold px-2 py-0.5 rounded border border-coralBrand bg-[#FDF2F0] text-coralBrand transition';
  } else {
    btn.textContent = 'Vista: Solo Licencias';
    btn.className = 'sim-controls max-h-10 opacity-100 text-[10px] font-semibold px-2 py-0.5 rounded border border-[#D2CCC0] bg-white/85 text-inkMuted hover:text-ink transition';
  }
  updateCalculations();
}

function toggleCleanSlideMode() {
  roiState.cleanSlideMode = !roiState.cleanSlideMode;
  const controls = document.querySelectorAll('#slide-11 .sim-controls');
  const txt = document.getElementById('toggle-mode-text');
  controls.forEach(el => {
    if (roiState.cleanSlideMode) el.classList.add('sim-hidden');
    else el.classList.remove('sim-hidden');
  });
  txt.textContent = roiState.cleanSlideMode ? 'Mostrar Controles ROI' : 'Modo Slide Limpio';
}

function resetToBase() {
  roiState.addons = { dlp: true, agents: true, devs: true, googleFund: true };
  roiState.copilots = { comercial: true, rrhh: true, logistica: true };
  roiState.includeXerticaServicesInCard = false;

  ['dlp', 'agents', 'devs'].forEach(k => {
    const b = document.getElementById('btn-addon-' + k);
    b.className = 'px-2 py-0.5 rounded-md text-[10.5px] font-medium border transition flex items-center gap-1 bg-[#EDF8F9] text-tealBrand border-[#9FD8DF]';
    document.getElementById('chk-' + k).textContent = '✓';
  });
  document.getElementById('btn-addon-fund').className = 'px-2 py-0.5 rounded-md text-[10.5px] font-medium border transition flex items-center gap-1 bg-[#EEF7F2] text-forestBrand border-[#A9DFBF]';
  document.getElementById('chk-fund').textContent = '✓';

  const labels = { comercial: 'Comercial', rrhh: 'RRHH', logistica: 'Logística' };
  ['comercial', 'rrhh', 'logistica'].forEach(c => {
    const b = document.getElementById('cop-' + c);
    b.className = 'px-2 py-0.5 rounded text-[10px] font-semibold bg-[#F9F0F6] text-magentaBrand border border-[#DFAFD1] transition';
    b.textContent = '✓ ' + labels[c];
  });

  document.getElementById('btn-inc-services').textContent = 'Vista: Solo Licencias';
  document.getElementById('btn-inc-services').className = 'sim-controls max-h-10 opacity-100 text-[10px] font-semibold px-2 py-0.5 rounded border border-[#D2CCC0] bg-white/85 text-inkMuted hover:text-ink transition';
  document.getElementById('chk-monetize-hours').checked = false;

  applyPreset(30);
}

function updateCalculations() {
  const lic = roiState.licencias;
  const credUsers = roiState.credUsers;
  const genUsers = Math.max(0, lic - credUsers);

  const horasCredMes = Math.round(credUsers * 166.67 * (roiState.credManualPct / 100) * (roiState.credEffPct / 100));
  const copMult = getCopilotMultiplier();
  const horasGenMes = Math.round(genUsers * roiState.genHrsPerWeek * 4 * copMult);

  const totalHorasMes = horasCredMes + horasGenMes;
  const rawAnio = totalHorasMes * 11.8605;
  const totalHorasAnio = totalHorasMes >= 200 ? Math.round(rawAnio / 100) * 100 : Math.round(rawAnio / 10) * 10;
  const fteEquiv = totalHorasMes / 165.38;

  const tier = getPricingTier(lic);
  const geminiBaseAnual = Math.round(lic * tier.unitMonth * 12);
  const googleFundAnual = roiState.addons.googleFund ? lic * 60 : 0;
  const geminiNetoLicAnual = Math.max(0, geminiBaseAnual - googleFundAnual);
  const geminiTotalConServicios = geminiNetoLicAnual + tier.servicesUSD;

  const msBaseAnual = lic * 30 * 12;
  const msAgentsAnual = roiState.addons.agents ? lic * 80 : 0;
  const msDlpAnual = roiState.addons.dlp ? lic * 12 * 12 : 0;
  const devCount = Math.max(2, Math.round(lic / 6));
  const msDevsAnual = roiState.addons.devs ? (lic === 30 ? 1140 : devCount * 19 * 12) : 0;

  const msTotalLicAnual = msBaseAnual + msAgentsAnual + msDlpAnual + msDevsAnual;
  const ahorroLicenciasUSD = msTotalLicAnual - geminiNetoLicAnual;
  const ahorroNetoConServiciosUSD = msTotalLicAnual - geminiTotalConServicios;
  const tcoReductionPct = msTotalLicAnual > 0 ? ((geminiNetoLicAnual - msTotalLicAnual) / msTotalLicAnual) * 100 : 0;

  document.getElementById('val-cred-users').textContent = `${credUsers} pers.`;
  document.getElementById('val-cred-manual').textContent = `${roiState.credManualPct}%`;
  document.getElementById('val-cred-eff').textContent = `${roiState.credEffPct}%`;
  document.getElementById('text-manual-pct').textContent = roiState.credManualPct === 68 ? '60–70%' : `${roiState.credManualPct}%`;
  document.getElementById('badge-credito-out').textContent = `~${fmtInt(horasCredMes)} h/mes liberadas`;

  document.getElementById('val-gen-users').textContent = genUsers;
  document.getElementById('val-gen-hrs').textContent = `${fmtDec(roiState.genHrsPerWeek, 1)} h/sem`;
  document.getElementById('badge-gen-out').textContent = `~${fmtInt(horasGenMes)} h/mes liberadas`;

  const ahorroBadgeTxt =
    ahorroLicenciasUSD >= 0 ? `Ahorro US$${fmtInt(ahorroLicenciasUSD)}/año` : `+US$${fmtInt(Math.abs(ahorroLicenciasUSD))}/año`;
  document.getElementById('badge-tco-out').textContent = ahorroBadgeTxt;

  document.getElementById('lbl-licencias').textContent = `${lic} licencias`;
  document.getElementById('lbl-precio-unitario').textContent = `($${fmtDec(tier.unitMonth, 2)}/u/m · ${tier.discountPct}% dto.)`;
  document.getElementById('slider-lic-val').textContent = lic;

  document.getElementById('kpi-horas-mes').textContent = `~${fmtInt(totalHorasMes)} h`;
  document.getElementById('kpi-fte').textContent = `(${fmtDec(fteEquiv, 1)} personas)`;
  document.getElementById('kpi-horas-anio').textContent = `~${fmtInt(totalHorasAnio)} h`;

  const signPct = tcoReductionPct <= 0 ? '' : '+';
  document.getElementById('kpi-tco-pct').textContent = `${signPct}${fmtDec(tcoReductionPct, 1)}%`;

  const pctGen = totalHorasMes > 0 ? (horasGenMes / totalHorasMes) * 100 : 0;
  const pctCred = totalHorasMes > 0 ? (horasCredMes / totalHorasMes) * 100 : 0;

  document.getElementById('lbl-bar-total').textContent = `~${fmtInt(totalHorasMes)} h/mes`;
  document.getElementById('lbl-bar-gen').textContent = `~${fmtInt(horasGenMes)} h/mes`;
  document.getElementById('lbl-bar-gen-pct').textContent = `${Math.round(pctGen)}% del total`;
  document.getElementById('bar-gen').style.width = `${pctGen}%`;

  document.getElementById('lbl-bar-cred').textContent = `~${fmtInt(horasCredMes)} h/mes`;
  document.getElementById('lbl-bar-cred-eff').textContent = `(${roiState.credEffPct}% ahorro op.)`;
  document.getElementById('lbl-bar-cred-pct').textContent = `${Math.round(pctCred)}% del total`;
  document.getElementById('bar-cred').style.width = `${pctCred}%`;

  if (!roiState.includeXerticaServicesInCard) {
    document.getElementById('txt-ahorro-directo').textContent =
      `US$${fmtInt(ahorroLicenciasUSD)} de ahorro anual (${signPct}${fmtDec(tcoReductionPct, 1)}% en TCO frente a Microsoft).`;
  } else if (ahorroNetoConServiciosUSD >= 0) {
    document.getElementById('txt-ahorro-directo').textContent =
      `El ahorro en licencias (US$${fmtInt(ahorroLicenciasUSD)}) paga el 100% del programa Xertica (US$${fmtInt(tier.servicesUSD)}) y deja US$${fmtInt(ahorroNetoConServiciosUSD)} de ahorro neto en Año 1.`;
  } else {
    document.getElementById('txt-ahorro-directo').textContent =
      `US$${fmtInt(ahorroLicenciasUSD)} de ahorro en licencias; inversión neta llave en mano de apenas US$${fmtInt(Math.abs(ahorroNetoConServiciosUSD))} frente a solo licencias MS.`;
  }

  document.getElementById('txt-capacidad').textContent =
    `~${fmtInt(totalHorasMes)} h/mes equivalentes a ${fmtDec(fteEquiv, 1)} personas dedicadas a crecimiento`;

  const monetizeChecked = document.getElementById('chk-monetize-hours').checked;
  const wrapSlider = document.getElementById('monetize-slider-wrap');
  const hourlyCost = parseInt(document.getElementById('input-hourly-cost').value, 10);
  document.getElementById('lbl-hourly-cost').textContent = `$${hourlyCost}/h`;

  if (monetizeChecked) {
    wrapSlider.classList.remove('opacity-50', 'pointer-events-none');
    const valorProductividadAnual = totalHorasAnio * hourlyCost;
    document.getElementById('txt-valor-productividad').textContent = ` (valorizadas en ~US$${fmtInt(valorProductividadAnual)}/año en productividad)`;
    document.getElementById('kpi-valor-horas-sub').textContent = `~US$${fmtInt(valorProductividadAnual)}/año eq.`;
  } else {
    wrapSlider.classList.add('opacity-50', 'pointer-events-none');
    document.getElementById('txt-valor-productividad').textContent = '';
    document.getElementById('kpi-valor-horas-sub').textContent = 'Capacidad anual';
  }

  document.getElementById('tl-horas-ref').textContent = `~${fmtInt(totalHorasMes)} h/mes`;
  document.getElementById('modal-tco-lic').textContent = `${lic} Usuarios`;
  document.getElementById('tbl-gem-base').textContent = `US$${fmtInt(geminiBaseAnual)}`;
  document.getElementById('tbl-ms-base').textContent = `US$${fmtInt(msBaseAnual)}`;
  document.getElementById('tbl-diff-base').textContent = `-US$${fmtInt(msBaseAnual - geminiBaseAnual)}`;
  document.getElementById('tbl-ms-agents').textContent = `US$${fmtInt(msAgentsAnual)}`;
  document.getElementById('tbl-diff-agents').textContent = `-US$${fmtInt(msAgentsAnual)}`;
  document.getElementById('tbl-ms-dlp').textContent = `US$${fmtInt(msDlpAnual)}`;
  document.getElementById('tbl-diff-dlp').textContent = `-US$${fmtInt(msDlpAnual)}`;
  document.getElementById('tbl-ms-devs').textContent = `US$${fmtInt(msDevsAnual)}`;
  document.getElementById('tbl-diff-devs').textContent = `-US$${fmtInt(msDevsAnual)}`;
  document.getElementById('tbl-gem-fund').textContent = googleFundAnual > 0 ? `-US$${fmtInt(googleFundAnual)}` : 'US$0';
  document.getElementById('tbl-diff-fund').textContent = googleFundAnual > 0 ? `-US$${fmtInt(googleFundAnual)}` : 'US$0';
  document.getElementById('tbl-gem-tot').textContent = `US$${fmtInt(geminiNetoLicAnual)}`;
  document.getElementById('tbl-ms-tot').textContent = `US$${fmtInt(msTotalLicAnual)}`;
  document.getElementById('tbl-diff-tot').textContent = `-US$${fmtInt(ahorroLicenciasUSD)} (${signPct}${fmtDec(tcoReductionPct, 1)}%)`;
  document.getElementById('tbl-gem-serv').textContent = `US$${fmtInt(geminiTotalConServicios)}`;
  document.getElementById('tbl-ms-noserv').textContent = `US$${fmtInt(msTotalLicAnual)} (Sin serv.)`;

  const insightBox = document.getElementById('modal-tco-insight');
  if (ahorroNetoConServiciosUSD >= 0) {
    document.getElementById('tbl-diff-neto').textContent = `-US$${fmtInt(ahorroNetoConServiciosUSD)} (Ahorro neto)`;
    document.getElementById('tbl-diff-neto').className = 'py-2 text-right font-bold text-forestBrand';
    insightBox.innerHTML = `<strong>Conclusión Financiera:</strong> Con el ahorro en licencias (<strong>US$${fmtInt(ahorroLicenciasUSD)}</strong>), Quimpac financia el <strong>100% del programa llave en mano de Xertica.ai</strong> (US$${fmtInt(tier.servicesUSD)}) y mantiene aún <strong>US$${fmtInt(ahorroNetoConServiciosUSD)}</strong> de ahorro neto a favor en el Año 1.`;
  } else {
    document.getElementById('tbl-diff-neto').textContent = `+US$${fmtInt(Math.abs(ahorroNetoConServiciosUSD))} (Inv. neta)`;
    document.getElementById('tbl-diff-neto').className = 'py-2 text-right font-bold text-coralBrand';
    insightBox.innerHTML = `<strong>Conclusión Financiera:</strong> El ahorro directo en licencias frente a Microsoft (<strong>US$${fmtInt(ahorroLicenciasUSD)}</strong>) subvenciona gran parte del programa llave en mano de Xertica.ai (US$${fmtInt(tier.servicesUSD)}), logrando adopción garantizada en 6 semanas.`;
  }

  window.__currentSummaryText =
`PROYECCIÓN ROI GEMINI ENTERPRISE — QUIMPAC ECUADOR (Xertica.ai)
• Escenario simulado: ${lic} licencias ($${fmtDec(tier.unitMonth, 2)}/u/m - ${tier.discountPct}% dto.)
• Horas liberadas al mes: ~${fmtInt(totalHorasMes)} h/mes (equivalentes a ${fmtDec(fteEquiv, 1)} personas)
  - Equipo General (${genUsers} u.): ~${fmtInt(horasGenMes)} h/mes
  - Crédito y Cobranza (${credUsers} u.): ~${fmtInt(horasCredMes)} h/mes (${roiState.credEffPct}% ahorro op.)
• Capacidad anual recuperada: ~${fmtInt(totalHorasAnio)} h/año${monetizeChecked ? ` (~US$${fmtInt(totalHorasAnio * hourlyCost)}/año en productividad)` : ''}
• Ahorro Directo en Licencias (TCO Año 1): US$${fmtInt(ahorroLicenciasUSD)} (${signPct}${fmtDec(tcoReductionPct, 1)}% vs. Microsoft)
• Inversión Llave en Mano (Licencias + Programa IA Superpowers Xertica): US$${fmtInt(geminiTotalConServicios)} vs. US$${fmtInt(msTotalLicAnual)} solo licencias MS
• Velocidad de Impacto: Resultados medibles desde la Semana 2.`;
}

function pulseCard(cardId) {
  const el = document.getElementById(cardId);
  if (!el) return;
  el.classList.remove('highlight-flash');
  void el.offsetWidth;
  el.classList.add('highlight-flash');
}

function openTcoModal() {
  const m = document.getElementById('modal-tco');
  if (!m) return;
  m.classList.remove('hidden');
  m.classList.add('flex');
}

function closeTcoModal() {
  const m = document.getElementById('modal-tco');
  if (!m) return;
  m.classList.add('hidden');
  m.classList.remove('flex');
}

function openTimelineModal() {
  const m = document.getElementById('modal-timeline');
  if (!m) return;
  m.classList.remove('hidden');
  m.classList.add('flex');
}

function closeTimelineModal() {
  const m = document.getElementById('modal-timeline');
  if (!m) return;
  m.classList.add('hidden');
  m.classList.remove('flex');
}

function copyScenarioSummary() {
  const tempArea = document.createElement('textarea');
  tempArea.value = window.__currentSummaryText || '';
  tempArea.style.position = 'fixed';
  tempArea.style.opacity = '0';
  document.body.appendChild(tempArea);
  tempArea.select();
  try {
    document.execCommand('copy');
    const toast = document.getElementById('copy-toast');
    if (toast) {
      toast.classList.remove('hidden');
      setTimeout(() => toast.classList.add('hidden'), 2800);
    }
    simulateActionToast('Resumen ejecutivo ROI copiado al portapapeles');
  } catch (err) {
    console.error('Error al copiar:', err);
  }
  document.body.removeChild(tempArea);
}

// ==========================================================================
// 4. SLIDE 12 — MODAL DE ACTIVACIÓN INTERACTIVA & TOAST GLOBAL
// ==========================================================================
function openActivationModal(stepIndex) {
  const modal = document.getElementById('modal-activation');
  const form = document.getElementById('activationForm');
  const success = document.getElementById('activationSuccess');
  if (!modal) return;
  form.classList.remove('hidden');
  success.classList.add('hidden');
  modal.classList.remove('hidden');
  modal.classList.add('flex');

  // Preseleccionar escenario acorde al simulador ROI si coincide
  const select = document.getElementById('actScenario');
  if (select && [20, 30, 50].includes(roiState.licencias)) {
    const idx = roiState.licencias === 20 ? 0 : roiState.licencias === 30 ? 1 : 2;
    select.selectedIndex = idx;
  }
  if (stepIndex === 2) {
    document.getElementById('actCreditReady').focus();
  }
}

function closeActivationModal() {
  const modal = document.getElementById('modal-activation');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function submitActivationForm(e) {
  e.preventDefault();
  const scenario = document.getElementById('actScenario').value;
  const name = document.getElementById('actName').value.trim();
  const email = document.getElementById('actEmail').value.trim();
  const creditReady = document.getElementById('actCreditReady').checked;
  const masterclass = document.getElementById('actMasterclass').checked;

  document.getElementById('activationForm').classList.add('hidden');
  document.getElementById('activationSuccess').classList.remove('hidden');
  document.getElementById('activationSuccessDetail').innerHTML = `
    Hemos registrado la activación para <strong>${escapeHtml(name)}</strong> (<code>${escapeHtml(email)}</code>) con el escenario <strong>${escapeHtml(scenario)}</strong>.<br/>
    • Proceso de crédito listo: <strong>${creditReady ? 'Sí (Agente listo en Semana 1)' : 'Pendiente de coordinar'}</strong><br/>
    • Kick-off &amp; Masterclass IA Superpowers: <strong>${masterclass ? 'Agendamiento priorizado' : 'Por confirmar'}</strong>
  `;
  simulateActionToast('Solicitud de activación confirmada para Quimpac Ecuador');
}

function simulateActionToast(message) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'pointer-events-auto bg-ink text-white px-4 py-2.5 rounded-xl shadow-lg border border-[#3C3832] text-xs flex items-center gap-2.5 fade-in-fast max-w-sm';
  toast.innerHTML = `
    <span class="w-2 h-2 rounded-full bg-[#8CD61C] shrink-0"></span>
    <span>${escapeHtml(message)}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.25s ease';
    setTimeout(() => toast.remove(), 260);
  }, 3200);
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// Cerrar modales al hacer clic en backdrop
window.addEventListener('click', e => {
  if (e.target === document.getElementById('sourceModal')) closeSourceModal();
  if (e.target === document.getElementById('modal-tco')) closeTcoModal();
  if (e.target === document.getElementById('modal-timeline')) closeTimelineModal();
  if (e.target === document.getElementById('modal-activation')) closeActivationModal();
});

// ==========================================================================
// 5. INICIALIZACIÓN GLOBAL
// ==========================================================================
window.addEventListener('DOMContentLoaded', () => {
  initScrollObservers();
  renderAgentTabs();
  renderMatrixTable();
  selectAgent('credito');
  updateCalculations();
});
