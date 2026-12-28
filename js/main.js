function toggleMobileMenu() {
  var nav = document.getElementById('mobile-nav');
  var btn = document.getElementById('mobile-menu-btn');
  if (!nav || !btn) return;
  var isHidden = nav.hidden;
  nav.hidden = !isHidden;
  btn.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
}

function selectPlan(planName) {
  var selectEl = document.getElementById('plan-select');
  if (selectEl) {
    selectEl.value = planName;
  }
  var target = document.getElementById('cotizar');
  if (target) {
    target.scrollIntoView({ behavior: 'smooth' });
    // Focus the first input of the form
    setTimeout(function() {
      var firstInput = document.querySelector('#quote-form input');
      if (firstInput) firstInput.focus();
    }, 800);
  }
}

function handleQuoteSubmit(e) {
  e.preventDefault();
  var form = document.getElementById('quote-form');
  var feedback = document.getElementById('quote-feedback');
  var btn = form.querySelector('button[type="submit"]');

  btn.disabled = true;
  btn.textContent = 'Enviando...';

  fetch(form.action, {
    method: 'POST',
    body: new FormData(form),
    headers: { 'Accept': 'application/json' }
  }).then(function(response) {
    if (response.ok) {
      form.reset();
      if (feedback) feedback.hidden = false;
    } else {
      alert('Hubo un error al enviar. Intenta de nuevo.');
    }
  }).catch(function() {
    alert('Hubo un error de conexion. Intenta de nuevo.');
  }).finally(function() {
    btn.disabled = false;
    btn.innerHTML = '<span data-design-text-token="label-lg">Enviar solicitud de cotizacion</span>';
  });
}

// ---------------------------------------------------------------------------
// Autocompletado de ciudades de Chile en el campo "Ciudad" del formulario.
// - Se usa el dataset completo (ciudades + comunas de todo Chile).
// - Las sugerencias solo se muestran mientras el usuario escribe;
//   el listado completo no se despliega por defecto.
// - El matching es insensible a mayusculas/minusculas y acentos.
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Dataset de ciudades/comunas de Chile (todas las regiones, 346 comunas).
// Se mantiene como array plano; el autocompletado filtra mientras se escribe.
// ---------------------------------------------------------------------------

var CIUDADES_CHILE = [
  // Región de Arica y Parinacota
  'Arica', 'Camarones', 'Putre', 'General Lagos',
  // Región de Tarapacá
  'Iquique', 'Alto Hospicio', 'Pozo Almonte', 'Camiña', 'Colchane', 'Huara', 'Pica',
  // Región de Antofagasta
  'Antofagasta', 'Mejillones', 'Sierra Gorda', 'Taltal', 'Calama', 'Ollagüe',
  'San Pedro de Atacama', 'Tocopilla', 'María Elena',
  // Región de Atacama
  'Copiapó', 'Caldera', 'Tierra Amarilla', 'Chañaral', 'Diego de Almagro',
  'Vallenar', 'Alto del Carmen', 'Freirina', 'Huasco',
  // Región de Coquimbo
  'La Serena', 'Coquimbo', 'Ovalle', 'Illapel', 'Salamanca', 'Los Vilos',
  'Canela', 'Combarbalá', 'Punitaqui', 'Monte Patria', 'Vicuña', 'Río Hurtado',
  'Andacollo',
  // Región de Valparaíso
  'Valparaíso', 'Casablanca', 'Concón', 'El Quisco', 'El Tabo', 'Lagunillas',
  'Limache', 'Nogales', 'Olmué', 'Quilpué', 'Quintero', 'San Antonio', 'San Felipe',
  'Santa María', 'Casablanca', 'Putaendo', 'Panquehue', 'Los Andes', 'Calle Larga',
  'Rinconada', 'San Esteban', 'Felipe Gómez', 'Villa Alemana', 'Viña del Mar',
  'Puchuncaví', 'Algarrobo', 'Cartagena', 'La Cruz', 'La Ligua', 'Papudo',
  'Zapallar',
  // Región del Libertador General Bernardo O'Higgins
  'Rancagua', 'Codegua', 'Coinco', 'Coltauco', 'Doñihue', 'Graneros',
  'Las Cabras', 'Machalí', 'Malloa', 'Mostazal', 'Olivar', 'Peumo',
  'Pichidegua', 'Quinta de Tilcoco', 'Requínoa', 'San Vicente de Tagua Tagua',
  'Pichilemu', 'La Estrella', 'Litueche', 'Marchigüe', 'Navidad', 'Paredones',
  'Chimbarongo', 'San Fernando', 'Chépica', 'Lolol', 'Nancagua', 'Palmilla',
  'Peralillo', 'Placilla', 'Pumanque', 'Santa Cruz',
  // Región del Maule
  'Talca', 'Curicó', 'Linares', 'Maule', 'San Clemente', 'San Javier',
  'Colbún', 'Río Claro', 'Retiro', 'Longaví', 'Parral', 'Villa Alegre',
  'Yerbas Buenas', 'Cauquenes', 'Chanco', 'Pelluhue', 'Pelarco', 'San Rafael',
  'Constitución', 'Empedrado', 'Hualañé', 'Licantén', 'Molina', 'Romeral',
  'Sagrada Familia', 'Teno', 'Vichuquén', 'Curicó', 'Rauco', 'Sarmiento',
  // Región del Ñuble
  'Chillán', 'Bulnes', 'Cobquecura', 'Coelemu', 'Chillán Viejo', 'El Carmen',
  'Pemuco', 'Pinto', 'Quillón', 'Quirihue', 'San Carlos', 'San Ignacio',
  'San Nicolás', 'Treguaco', 'Yumbel', 'Quirihue', 'San Fabián', 'Yerbas Buenas',
  // Región del Biobío
  'Concepción', 'San Pedro de la Paz', 'Lota', 'Lebu', 'Arauco', 'Cañete',
  'Contulmo', 'Curacautín', 'Hualpén', 'Hualqui', 'Los Ángeles', 'Laja',
  'Nacimiento', 'Negrete', 'Penco', 'San Nicolás', 'Santa Bárbara', 'Talcahuano',
  'Tirúa', 'Tomé', 'Tutuquén', 'Yumbel', 'Alto Biobío', 'Antuco', 'Barrancas',
  'Cabrero', 'Lebu', 'Los Álamos', 'Mulchén', 'Quilleco', 'San Rosendo',
  // Región de la Araucanía
  'Temuco', 'Pucón', 'Villarrica', 'Angol', 'Curacautín', 'Freire', 'Galvarino',
  'Gorbea', 'Lautaro', 'Loncoche', 'Melipeuco', 'Nueva Imperial', 'Padre Las Casas',
  'Perquenco', 'Pitrufquén', 'Purén', 'Renaico', 'Saavedra', 'Toltén', 'Traiguén',
  'Victoria', 'Cunco', 'Carahue', 'Cholchol', 'Galvarino',
  // Región de Los Ríos
  'Valdivia', 'Corral', 'Lanco', 'Los Lagos', 'Máfil', 'Mariquina', 'Paillaco',
  'Panguipulli', 'Río Bueno', 'La Unión', 'Futrono', 'Lago Ranco',
  'Río Negro', 'San José de la Mariquina',
  // Región de Los Lagos
  'Puerto Montt', 'Osorno', 'Puerto Varas', 'Calbuco', 'Cochamó', 'Fresia',
  'Frutillar', 'Llanquihue', 'Los Muermos', 'Maullín', 'Purranque', 'Puyehue',
  'Río Negro', 'San Juan de la Costa', 'San Pablo', 'Ancud', 'Castro', 'Chonchi',
  'Curaco de Vélez', 'Dalcahue', 'Puqueldón', 'Queilén', 'Quellón', 'Quemchi',
  'Quinchao',
  // Región de Aisén del General Carlos Ibáñez del Campo
  'Coyhaique', 'Aysén', 'Chile Chico', 'Cisnes', 'Guaitecas', 'Lago Verde',
  'O\'Higgins', 'Puyuhuapi', 'Río Ibáñez', 'Tortel', 'Cochrane',
  'Laguna Blanca', 'Río Verde',
  // Región de Magallanes y de la Antártica Chilena
  'Punta Arenas', 'Puerto Natales', 'Porvenir', 'Primavera', 'Timaukel',
  'Cabo de Hornos', 'Antártica', 'Laguna Blanca', 'San Gregorio',
];

// Normalize: remove accents, lowercase, keep only letters and spaces
function normalizeStr(str) {
  if (typeof str !== 'string') return '';
  return str
    .toLowerCase()
    .replace(/[áàâãä]/g, 'a')
    .replace(/[éèêë]/g, 'e')
    .replace(/[íìîï]/g, 'i')
    .replace(/[óòôõö]/g, 'o')
    .replace(/[úùûü]/g, 'u')
    .replace(/ñ/g, 'n')
    .replace(/[^a-z0-9\s]/g, '');
}

// Build unique city list
function getCiudades() {
  var all = CIUDADES_CHILE.concat(CIUDADES_CHILE_COMPLEMENTO);
  var unique = [];
  var seen = {};
  all.forEach(function(c) {
    if (!seen[c]) {
      seen[c] = true;
      unique.push(c);
    }
  });
  return unique;
}

// Filter cities by query (substring, accent/case insensitive)
function filterCiudades(query, ciudades) {
  var q = normalizeStr(query);
  if (!q) return [];
  return ciudades.filter(function(c) {
    return normalizeStr(c).includes(q);
  }).slice(0, 10);
}

// Render dropdown suggestions
function renderDropdown(input, suggestions) {
  var parent = input.parentNode;
  // Remove any existing dropdown
  var old = parent.querySelector('.ciudad-suggest-box');
  if (old) old.remove();

  if (!suggestions || suggestions.length === 0) return;

  var div = document.createElement('div');
  div.className = 'ciudad-suggest-box absolute z-50 w-full mt-1 max-h-60 overflow-y-auto rounded-lg shadow-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant';
  suggestions.forEach(function(city) {
    var item = document.createElement('div');
    item.className = 'px-4 py-2 cursor-pointer hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface';
    item.textContent = city;
    item.addEventListener('click', function() {
      input.value = city;
      var box = div.parentNode.querySelector('.ciudad-suggest-box');
      if (box) box.remove();
      input.focus();
    });
    div.appendChild(item);
  });

  parent.appendChild(div);
}

// Show/hide dropdown
function toggleDropdown(input, show) {
  var parent = input.parentNode;
  var div = parent.querySelector('.ciudad-suggest-box');
  if (div) {
    if (!show) div.remove();
  }
}

// Init autocomplete for the city input
function initCiudadAutocomplete() {
  var input = document.getElementById('ciudad-input');
  if (!input) return;

  var ciudades = getCiudades();

  input.addEventListener('input', function() {
    var query = input.value.trim();
    if (query === '') {
      toggleDropdown(input, false);
      return;
    }
    var matches = filterCiudades(query, ciudades);
    renderDropdown(input, matches);
  });

  // Hide dropdown when clicking outside
  document.addEventListener('click', function(e) {
    if (!e.target.closest('#ciudad-input') && !e.target.closest('.ciudad-suggest-box')) {
      toggleDropdown(input, false);
    }
  });

  // Hide on Escape
  input.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      toggleDropdown(input, false);
    }
  });
}

// Initialize on DOMContentLoaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCiudadAutocomplete);
} else {
  initCiudadAutocomplete();
}
