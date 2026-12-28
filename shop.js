// ─── Edit these before going live ───────────────────────────────
const SHOP = {
  price: 2900,      // DA per cup
  home: 600,        // DA, delivery to the door
  desk: 400,        // DA, pick-up at the delivery office
  sample: true,     // true = shows the "sample prices" note. Set false once the prices are real
  endpoint: '',     // URL that receives each order as JSON (Google Apps Script, your store's API...)
  instagram: 'https://www.instagram.com/storeone.dz7'
};
// ────────────────────────────────────────────────────────────────
{
  const WILAYAS = 'أدرار,الشلف,الأغواط,أم البواقي,باتنة,بجاية,بسكرة,بشار,البليدة,البويرة,تمنراست,تبسة,تلمسان,تيارت,تيزي وزو,الجزائر,الجلفة,جيجل,سطيف,سعيدة,سكيكدة,سيدي بلعباس,عنابة,قالمة,قسنطينة,المدية,مستغانم,المسيلة,معسكر,ورقلة,وهران,البيض,إليزي,برج بوعريريج,بومرداس,الطارف,تندوف,تيسمسيلت,الوادي,خنشلة,سوق أهراس,تيبازة,ميلة,عين الدفلى,النعامة,عين تموشنت,غرداية,غليزان,تيميمون,برج باجي مختار,أولاد جلال,بني عباس,عين صالح,عين قزام,تقرت,جانت,المغير,المنيعة'.split(',');
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const da = n => n + ' دج';
  const box = $('#order-form');

  box.innerHTML = `
  <form novalidate>
    <fieldset class="models"><legend>الموديل</legend>
      <label><input type="radio" name="model" id="m-24" value="24-105" checked><img src="img/cup24.webp" alt=""><span>24-105</span></label>
      <label><input type="radio" name="model" id="m-sdm" value="SDM"><img src="img/cupsdm.webp" alt=""><span>SDM</span></label>
    </fieldset>
    <div class="f"><label for="name">الاسم الكامل</label><input id="name" name="name" autocomplete="name" aria-describedby="e-name"><p class="err" id="e-name"></p></div>
    <div class="f"><label for="phone">رقم الهاتف</label><input id="phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" placeholder="05 / 06 / 07" aria-describedby="e-phone"><p class="err" id="e-phone"></p></div>
    <div class="two">
      <div class="f"><label for="wilaya">الولاية</label><select id="wilaya" name="wilaya" aria-describedby="e-wilaya"><option value="">اختار</option>${WILAYAS.map((w, i) => `<option value="${w}">${String(i + 1).padStart(2, '0')} ${w}</option>`).join('')}</select><p class="err" id="e-wilaya"></p></div>
      <div class="f"><label for="commune">البلدية</label><input id="commune" name="commune" aria-describedby="e-commune"><p class="err" id="e-commune"></p></div>
    </div>
    <fieldset class="ship"><legend>التوصيل</legend>
      <label><input type="radio" name="ship" id="s-home" value="home" checked><span>حتى للدار<b>${da(SHOP.home)}</b></span></label>
      <label><input type="radio" name="ship" id="s-desk" value="desk"><span>لمكتب التوصيل<b>${da(SHOP.desk)}</b></span></label>
    </fieldset>
    <div class="qty"><span id="q-l">شحال من كأس؟</span><div role="group" aria-labelledby="q-l"><button type="button" data-q="1" aria-label="زيد واحد">+</button><output id="qty">1</output><button type="button" data-q="-1" aria-label="نقص واحد">−</button></div></div>
    <div class="sum"><span>المجموع مع التوصيل</span><strong id="total" aria-live="polite"></strong></div>
    <button class="send">أكد الطلب</button>
    <p class="note">تخلص كي يوصلك الطلب.${SHOP.sample ? ' الأسعار هنا تجريبية حتى يأكدها المحل.' : ''}</p>
  </form>`;

  const form = $('form', box), KEY = 'lenscup-draft';
  let qty = 1;
  const store = v => { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(KEY)) || {}; v ? sessionStorage.setItem(KEY, JSON.stringify(v)) : sessionStorage.removeItem(KEY); } catch { return {}; } };
  const data = () => ({ ...Object.fromEntries(new FormData(form)), qty });
  const total = () => SHOP.price * qty + SHOP[form.elements.ship.value];

  function draw() {
    $('#qty').textContent = qty;
    $('#total').textContent = da(total());
    $$('[data-price]').forEach(e => e.textContent = da(SHOP.price));
    const m = form.elements.model.value;
    $$('[data-model]').forEach(b => b.setAttribute('aria-pressed', b.dataset.model === m));
  }
  const saved = store();
  for (const k of ['name', 'phone', 'wilaya', 'commune', 'model', 'ship']) if (saved[k]) form.elements[k].value = saved[k];
  if (saved.qty > 0) qty = Math.min(20, saved.qty | 0);
  draw();

  const goOrder = () => $('#order').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  $$('[data-buy]').forEach(b => b.addEventListener('click', goOrder));
  $$('[data-model]').forEach(b => b.addEventListener('click', () => { form.elements.model.value = b.dataset.model; draw(); store(data()); }));
  $$('[data-q]').forEach(b => b.addEventListener('click', () => { qty = Math.min(20, Math.max(1, qty + +b.dataset.q)); draw(); store(data()); }));

  const tidy = p => { p = p.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d+]/g, ''); return p.replace(/^(\+|00)213/, '0'); };
  const rules = {
    name: v => v.trim().length > 2 ? '' : 'اكتب اسمك الكامل',
    phone: v => /^0[567]\d{8}$/.test(tidy(v)) ? '' : 'الرقم لازم 10 أرقام ويبدا بـ 05 أو 06 أو 07',
    wilaya: v => v ? '' : 'اختار الولاية',
    commune: v => v.trim() ? '' : 'اكتب البلدية'
  };
  const check = k => { const e = form.elements[k], m = rules[k](e.value); $('#e-' + k).textContent = m; e.setAttribute('aria-invalid', !!m); return !m; };
  form.addEventListener('input', e => { draw(); store(data()); if (e.target.getAttribute('aria-invalid') === 'true') check(e.target.name); });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const bad = Object.keys(rules).filter(k => !check(k));
    if (bad.length) return form.elements[bad[0]].focus();
    const order = { ...data(), page: location.pathname.split('/').pop().replace('.html', '') || 'index', phone: tidy(form.elements.phone.value), total: total() }, send = $('.send', form);
    if (SHOP.endpoint) {
      send.disabled = true; send.textContent = 'راه يتبعث...';
      try { const r = await fetch(SHOP.endpoint, { method: 'POST', body: JSON.stringify(order) }); if (!r.ok || !(await r.json()).ok) throw 0; }
      catch { send.disabled = false; send.textContent = 'أكد الطلب'; $('.note', form).textContent = 'الطلب ما تبعثش. شوف الكونيكسيون وعاود.'; return; }
    }
    store(null);
    const done = document.createElement('div'); done.className = 'done'; done.tabIndex = -1;
    const h = document.createElement('h3'), p = document.createElement('p'), n = document.createElement('p');
    h.textContent = 'شكرا ' + order.name.trim().split(' ')[0];
    p.textContent = `${order.qty} × موديل ${order.model}، ${order.commune.trim()}، ${order.wilaya}. المجموع ${da(order.total)}. نعيطولك على ${order.phone} باش نأكدو.`;
    n.className = 'note'; n.textContent = !SHOP.endpoint ? 'هذي نسخة تجريبية: الطلب ما تبعث لحتى واحد.' : SHOP.sample ? 'هذي نسخة تجريبية: الطلب تسجل في الجدول برك.' : '';
    done.append(h, p, n); form.replaceWith(done); done.focus({ preventScroll: true }); goOrder();
  });

  // the floating button rests while the first buy button or the form is on screen
  const bar = $('.bar'), first = $$('[data-buy]').find(b => !bar.contains(b)), seen = new Map();
  const io = new IntersectionObserver(xs => {
    xs.forEach(x => seen.set(x.target, x.isIntersecting || (x.target.id === 'order' && x.boundingClientRect.top < 0)));
    const hide = [...seen.values()].some(Boolean); bar.classList.toggle('off', hide); bar.inert = hide;
  });
  io.observe(first); io.observe($('#order'));
}
