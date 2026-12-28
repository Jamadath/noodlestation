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
