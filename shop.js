// ─── Edit these before going live ───────────────────────────────
const SHOP = {
  price: 2500,      // DA per cup
  sample: false,    // true = says the cup price is a sample. Set false once it is real
  endpoint: '',     // URL that receives each order as JSON (Google Apps Script, your store's API...)
  instagram: 'https://www.instagram.com/storeone.dz7'
};
// HHD Express, Alger agency: [code, wilaya, to the door, stop desk] in DA.
// Wilayas that are not listed cannot be chosen (33, 37, 49, 50 and 52 to 58 are left out).
const DELIVERY = [
  ['01', 'أدرار', 1150, 550],
  ['02', 'الشلف', 650, 400],
  ['03', 'الأغواط', 800, 450],
  ['04', 'أم البواقي', 800, 450],
  ['05', 'باتنة', 800, 450],
  ['06', 'بجاية', 700, 400],
  ['07', 'بسكرة', 800, 450],
  ['08', 'بشار', 1100, 550],
  ['09', 'البليدة', 550, 300],
  ['10', 'البويرة', 650, 400],
  ['11', 'تمنراست', 1200, 650],
  ['12', 'تبسة', 850, 500],
  ['13', 'تلمسان', 850, 450],
  ['14', 'تيارت', 700, 400],
  ['15', 'تيزي وزو', 600, 400],
  ['16', 'الجزائر', 550, 250],
  ['17', 'الجلفة', 750, 400],
  ['18', 'جيجل', 750, 400],
  ['19', 'سطيف', 700, 400],
  ['20', 'سعيدة', 800, 400],
  ['21', 'سكيكدة', 750, 450],
  ['22', 'سيدي بلعباس', 750, 400],
  ['23', 'عنابة', 800, 450],
  ['24', 'قالمة', 800, 450],
  ['25', 'قسنطينة', 800, 400],
  ['26', 'المدية', 600, 400],
  ['27', 'مستغانم', 750, 400],
  ['28', 'المسيلة', 750, 450],
  ['29', 'معسكر', 750, 400],
  ['30', 'ورقلة', 950, 500],
  ['31', 'وهران', 700, 400],
  ['32', 'البيض', 900, 500],
  ['34', 'برج بوعريريج', 700, 400],
  ['35', 'بومرداس', 600, 350],
  ['36', 'الطارف', 850, 450],
  ['38', 'تيسمسيلت', 700, 400],
  ['39', 'الوادي', 900, 450],
  ['40', 'خنشلة', 850, 450],
  ['41', 'سوق أهراس', 850, 450],
  ['42', 'تيبازة', 600, 350],
  ['43', 'ميلة', 750, 400],
  ['44', 'عين الدفلى', 650, 400],
  ['45', 'النعامة', 900, 500],
  ['46', 'عين تموشنت', 750, 400],
  ['47', 'غرداية', 900, 500],
  ['48', 'غليزان', 700, 400],
  ['51', 'أولاد جلال', 800, 500]
];
// ────────────────────────────────────────────────────────────────
{
  const RATE = Object.fromEntries(DELIVERY.map(([, w, home, desk]) => [w, { home, desk }]));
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
      <div class="f"><label for="wilaya">الولاية</label><select id="wilaya" name="wilaya" aria-describedby="e-wilaya"><option value="">اختار</option>${DELIVERY.map(([c, w]) => `<option value="${w}">${c} ${w}</option>`).join('')}</select><p class="err" id="e-wilaya"></p></div>
      <div class="f"><label for="commune">البلدية</label><input id="commune" name="commune" aria-describedby="e-commune"><p class="err" id="e-commune"></p></div>
    </div>
    <fieldset class="ship"><legend>التوصيل</legend>
      <label><input type="radio" name="ship" id="s-home" value="home" checked><span>حتى للدار<b data-fee="home"></b></span></label>
      <label><input type="radio" name="ship" id="s-desk" value="desk"><span>لمكتب التوصيل<b data-fee="desk"></b></span></label>
    </fieldset>
    <div class="qty"><span id="q-l">شحال من كأس؟</span><div role="group" aria-labelledby="q-l"><button type="button" data-q="1" aria-label="زيد واحد">+</button><output id="qty">1</output><button type="button" data-q="-1" aria-label="نقص واحد">−</button></div></div>
    <div class="sum"><span id="sum-l"></span><strong id="total" aria-live="polite"></strong></div>
    <button class="send">أكد الطلب</button>
    <p class="note">تخلص كي يوصلك الطلب.${SHOP.sample ? ' سعر الكأس هنا تجريبي حتى يأكدو المحل.' : ''}</p>
  </form>`;

  const form = $('form', box), KEY = 'lenscup-draft';
  let qty = 1;
  const store = v => { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(KEY)) || {}; v ? sessionStorage.setItem(KEY, JSON.stringify(v)) : sessionStorage.removeItem(KEY); } catch { return {}; } };
  const data = () => ({ ...Object.fromEntries(new FormData(form)), qty });
  const rate = () => RATE[form.elements.wilaya.value];
  const total = () => SHOP.price * qty + (rate() ? rate()[form.elements.ship.value] : 0);

  function draw() {
    $('#qty').textContent = qty;
    $('#total').textContent = da(total());
    $('#sum-l').textContent = rate() ? 'المجموع مع التوصيل' : 'المجموع بلا توصيل';
    $$('[data-fee]').forEach(e => e.textContent = rate() ? da(rate()[e.dataset.fee]) : 'حسب الولاية');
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
    const order = { ...data(), page: location.pathname.split('/').pop().replace('.html', '') || 'index', phone: tidy(form.elements.phone.value), delivery: rate()[form.elements.ship.value], total: total() }, send = $('.send', form);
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
