(function(){
  "use strict";

  /* Yıl */
  var yearEl = document.getElementById('year');
  if(yearEl){ yearEl.textContent = new Date().getFullYear(); }

  /* Header scroll durumu */
  var header = document.getElementById('siteHeader');
  if(header){
    var onScroll = function(){ header.classList.toggle('is-scrolled', window.scrollY > 40); };
    document.addEventListener('scroll', onScroll, {passive:true});
    onScroll();
  }

  /* Aktif menü linki: mevcut sayfa adına göre */
  var here = (location.pathname.split('/').pop() || 'index.html');
  document.querySelectorAll('.nav-links a').forEach(function(a){
    var href = a.getAttribute('href');
    if(href === here || (here === '' && href === 'index.html')){
      a.classList.add('is-active');
      a.setAttribute('aria-current', 'page');
    }
  });

  /* Mobil menü */
  var toggle = document.getElementById('menuToggle');
  var navLinks = document.getElementById('navLinks');
  if(toggle && navLinks){
    toggle.addEventListener('click', function(){
      var open = navLinks.classList.toggle('is-open');
      toggle.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    navLinks.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click', function(){
        navLinks.classList.remove('is-open');
        toggle.classList.remove('is-open');
        toggle.setAttribute('aria-expanded','false');
        document.body.style.overflow = '';
      });
    });
  }

  /* Scroll reveal */
  var revealEls = document.querySelectorAll('.reveal');
  if(revealEls.length){
    if('IntersectionObserver' in window){
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if(entry.isIntersecting){
            entry.target.classList.add('in-view');
            io.unobserve(entry.target);
          }
        });
      }, {threshold:0.15, rootMargin:'0px 0px -60px 0px'});
      revealEls.forEach(function(el){ io.observe(el); });
    } else {
      revealEls.forEach(function(el){ el.classList.add('in-view'); });
    }
  }

  /* Otomatik oynayan (muted/loop) videolar: yüklenemezse görsel yer tutucuya zarif geçiş */
  document.querySelectorAll('video[data-autoplay]').forEach(function(video){
    video.addEventListener('error', function(){ video.classList.add('media-error'); }, true);
    var playPromise = video.play();
    if(playPromise && playPromise.catch){ playPromise.catch(function(){}); }
  });

  /* ---------- RANDEVU: silüet ön-seçimi (koleksiyon sayfasından gelirse) + form ---------- */
  var styleSelect = document.getElementById('fld-style');
  if(styleSelect){
    var params = new URLSearchParams(location.search);
    var pre = params.get('stil');
    if(pre){
      var match = Array.prototype.find.call(styleSelect.options, function(o){ return o.value === pre; });
      if(match){ styleSelect.value = pre; }
    }
  }

  var form = document.getElementById('appointmentForm');
  if(form){
    var apptForm = document.getElementById('apptForm');
    var success = document.getElementById('formSuccess');
    var errorBox = document.getElementById('formError');
    var submitBtn = form.querySelector('button[type="submit"]');
    form.addEventListener('submit', function(e){
      e.preventDefault();
      if(!form.checkValidity()){ form.reportValidity(); return; }

      if(errorBox){ errorBox.classList.remove('is-visible'); }
      var originalLabel = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Gönderiliyor…';

      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: {'Accept': 'application/json'}
      }).then(function(res){
        if(!res.ok){ throw new Error('submit-failed'); }
        var name = document.getElementById('fld-name').value.trim().split(' ')[0];
        var successName = document.getElementById('successName');
        if(successName){ successName.textContent = name ? ', ' + name : ''; }
        apptForm.classList.add('is-submitted');
        success.classList.add('is-visible');
        success.setAttribute('tabindex','-1');
        success.focus();
      }).catch(function(){
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
        if(errorBox){
          errorBox.classList.add('is-visible');
          errorBox.setAttribute('tabindex','-1');
          errorBox.focus();
        }
      });
    });
  }

  /* ---------- RANDEVU: KVKK Aydınlatma Metni modalı ---------- */
  var kvkkModal = document.getElementById('kvkkModal');
  var kvkkOpen = document.getElementById('kvkkLinkOpen');
  if(kvkkModal && kvkkOpen){
    var openModal = function(e){
      if(e){ e.preventDefault(); }
      kvkkModal.classList.add('is-open');
      kvkkModal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      var closeBtn = kvkkModal.querySelector('.modal-close');
      if(closeBtn){ closeBtn.focus(); }
    };
    var closeModal = function(){
      kvkkModal.classList.remove('is-open');
      kvkkModal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      kvkkOpen.focus();
    };
    kvkkOpen.addEventListener('click', openModal);
    kvkkModal.querySelectorAll('[data-modal-close]').forEach(function(el){
      el.addEventListener('click', closeModal);
    });
    document.addEventListener('keydown', function(e){
      if(e.key === 'Escape' && kvkkModal.classList.contains('is-open')){ closeModal(); }
    });
  }

})();
