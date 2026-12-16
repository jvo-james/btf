(() => {
  const $ = id => document.getElementById(id);
  const t = key => window.BTFI18n?.t(key) || key;
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const countries = (window.BTF_COUNTRIES || []).filter(country => country.code && country.name);
  const ghanaRegions = ['Ahafo','Ashanti','Bono','Bono East','Central','Eastern','Greater Accra','North East','Northern','Oti','Savannah','Upper East','Upper West','Volta','Western','Western North'];
  const usStates = ['Alabama','Alaska','Arizona','Arkansas','California','Colorado','Connecticut','Delaware','Florida','Georgia','Hawaii','Idaho','Illinois','Indiana','Iowa','Kansas','Kentucky','Louisiana','Maine','Maryland','Massachusetts','Michigan','Minnesota','Mississippi','Missouri','Montana','Nebraska','Nevada','New Hampshire','New Jersey','New Mexico','New York','North Carolina','North Dakota','Ohio','Oklahoma','Oregon','Pennsylvania','Rhode Island','South Carolina','South Dakota','Tennessee','Texas','Utah','Vermont','Virginia','Washington','West Virginia','Wisconsin','Wyoming'];
  const nlProvinces = ['Drenthe','Flevoland','Friesland','Gelderland','Groningen','Limburg','North Brabant','North Holland','Overijssel','South Holland','Utrecht','Zeeland'];
  const nlProvincesDutch = ['Drenthe','Flevoland','Friesland','Gelderland','Groningen','Limburg','Noord-Brabant','Noord-Holland','Overijssel','Zuid-Holland','Utrecht','Zeeland'];
  const countryByCode = code => countries.find(country => country.code === code);
  const flag = code => String(code || '').toUpperCase().replace(/[A-Z]/g, char => String.fromCodePoint(char.charCodeAt(0) + 127397));
  const language = () => window.BTFI18n?.getLanguage() || 'en';
  const localizedCountryName = country => {
    if (!country) return '';
    try {
      if (typeof Intl.DisplayNames === 'function') return new Intl.DisplayNames([language()], {type:'region'}).of(country.code) || country.name;
    } catch (_) {}
    return country.name;
  };
  const orderedCountries = () => [...countries].sort((a,b) => {
    const priority = code => code === 'GH' ? 0 : code === 'NL' ? 1 : 2;
    return priority(a.code) - priority(b.code) || localizedCountryName(a).localeCompare(localizedCountryName(b));
  });

  // Convert any legacy local-currency cart records to the single EUR price model.
  let bag = [];
  try {
    const stored = JSON.parse(localStorage.getItem('btf-bag') || '[]');
    bag = Array.isArray(stored) ? stored : [];
  } catch (_) { bag = []; }
  bag = bag.map(item => {
    const name = String(item.name || '');
    const oldPrice = Number(item.price);
    let euroPrice = Number(item.euroPrice ?? oldPrice);
    if (oldPrice === 350 || euroPrice === 350) euroPrice = 40;
    if (oldPrice === 700 || euroPrice === 700) euroPrice = 55;
    if (!Number.isFinite(euroPrice) || euroPrice <= 0) euroPrice = /sweatshirt/i.test(name) ? 55 : 40;
    const next = {...item, price:euroPrice};
    delete next.euroPrice;
    return next;
  });
  try { localStorage.setItem('btf-bag', JSON.stringify(bag)); } catch (_) {}

  let itemSubtotal = bag.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0);
  let catalogueSyncReady = false;

  // Refresh cart names, images and EUR prices from the server catalogue so a
  // price or availability change made in admin is reflected before checkout.
  fetch('/.netlify/functions/catalog', { headers: { Accept: 'application/json' } })
    .then(response => response.ok ? response.json() : Promise.reject(new Error('Catalogue unavailable')))
    .then(data => {
      const catalogue = new Map((data.products || []).map(product => [product.id, product]));
      bag = bag.map(item => {
        let id = item.productId;
        if (!id) {
          const colour = String(item.colour || 'white').toLowerCase();
          id = /sweatshirt/i.test(item.name || '') ? `statement-sweatshirt-${colour}` : `signature-shirt-${colour}`;
        }
        const product = catalogue.get(id);
        if (!product) return { ...item, unavailable: true };
        return {
          ...item, productId: product.id, name: product.name, colour: product.colour,
          price: Number(product.priceEur), image: product.images?.[0] || item.image,
          images: product.images || item.images || [], unavailable: product.available === false
        };
      });
      itemSubtotal = bag.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0);
      try { localStorage.setItem('btf-bag', JSON.stringify(bag)); } catch (_) {}
      catalogueSyncReady = true;
      renderSummaryItems();
      renderTotals();
    })
    .catch(() => { catalogueSyncReady = true; });
  const processingFee = amount => Math.round(amount * 0.0295 * 100) / 100;
  const money = value => {
    const locale = language() === 'nl' ? 'nl-NL' : 'en-IE';
    const formatted = Number(value || 0).toLocaleString(locale, {minimumFractionDigits:2, maximumFractionDigits:2});
    return `€${formatted}`;
  };
  const colourLabel = colour => {
    const key = String(colour || '').toLowerCase();
    if (key === 'white') return t('shop.white');
    if (key === 'black') return t('shop.black');
    if (key === 'cream') return t('shop.cream');
    return colour || '';
  };
  const productLabel = item => /sweatshirt/i.test(item.name || '') ? t('product.sweatshirtTitle') : t('product.shirtTitle');

  function renderSummaryItems() {
    const markup = bag.length === 0
      ? `<p class="empty-summary"><span>${t('checkout.empty')}</span> <a href="shop.html">${t('checkout.emptyReturn')}</a></p>`
      : bag.map(item => {
          const qty = Math.max(1, Number(item.qty || 1));
          const image = item.image || `images/shirt-${String(item.colour || 'black').toLowerCase()}-front.jpeg`;
          const details = [colourLabel(item.colour), item.size ? `${t('product.size')} ${item.size}` : ''].filter(Boolean).join(' · ');
          return `<div class="summary-item"><img src="${escapeHtml(image)}" alt=""><div><h3>${escapeHtml(productLabel(item))}</h3><p>${escapeHtml(details)}</p><p>${t('checkout.quantity')}: ${qty}</p></div><strong>${money(Number(item.price || 0) * qty)}</strong></div>`;
        }).join('');
    $('summaryItems').innerHTML = markup;
    $('summaryItemsMobile').innerHTML = markup;
  }
  function renderTotals() {
    const fee = processingFee(itemSubtotal);
    ['subtotal','subtotalMobile'].forEach(id => { $(id).textContent = money(itemSubtotal); });
    ['delivery','deliveryMobile'].forEach(id => { $(id).textContent = t('checkout.deliveryEstimate'); });
    ['processing','processingMobile'].forEach(id => { $(id).textContent = money(fee); });
    ['total','totalMobile'].forEach(id => { $(id).textContent = money(itemSubtotal + fee); });
  }

  let phoneCountryCode = 'GH';
  let deliveryCountryCode = 'GH';
  const pickerDefinitions = [
    {id:'phoneCountryPicker', trigger:'phoneCountryTrigger', menu:'phoneCountryMenu', search:'phoneCountrySearch', options:'phoneCountryOptions', flag:'phoneCountryFlag', name:'phoneCountryName', dial:'phoneDialCode', type:'phone'},
    {id:'deliveryCountryPicker', trigger:'deliveryCountryTrigger', menu:'deliveryCountryMenu', search:'deliveryCountrySearch', options:'deliveryCountryOptions', flag:'deliveryCountryFlag', name:'deliveryCountryName', type:'delivery'}
  ];
  const closePickers = except => pickerDefinitions.forEach(def => {
    if (def.id === except) return;
    const menu = $(def.menu);
    const trigger = $(def.trigger);
    if (menu) menu.hidden = true;
    trigger?.setAttribute('aria-expanded','false');
  });

  function renderPicker(def) {
    const selectedCode = def.type === 'phone' ? phoneCountryCode : deliveryCountryCode;
    const selected = countryByCode(selectedCode) || countryByCode('GH');
    const trigger = $(def.trigger);
    const menu = $(def.menu);
    const search = $(def.search);
    const options = $(def.options);
    if (!selected || !trigger || !menu || !search || !options) return;

    $(def.flag).textContent = flag(selected.code);
    if ($(def.name)) $(def.name).textContent = localizedCountryName(selected);
    if (def.dial) $(def.dial).textContent = selected.dial || '';
    search.placeholder = t('checkout.searchCountries');
    search.setAttribute('aria-label', def.type === 'phone' ? t('checkout.phoneCountryAria') : t('checkout.deliveryCountryAria'));

    options.innerHTML = orderedCountries().map(country => {
      const name = localizedCountryName(country);
      const dial = def.type === 'phone' ? `<span class="country-option-dial">${country.dial || ''}</span>` : '';
      return `<button type="button" role="option" aria-selected="${country.code === selectedCode}" data-country-code="${country.code}" data-search="${(name + ' ' + country.name + ' ' + country.code + ' ' + (country.dial || '')).toLocaleLowerCase()}"><span class="picker-flag" aria-hidden="true">${flag(country.code)}</span><span class="picker-name">${name}</span>${dial}</button>`;
    }).join('');
  }

  pickerDefinitions.forEach(def => {
    const trigger = $(def.trigger);
    const menu = $(def.menu);
    const search = $(def.search);
    const options = $(def.options);
    trigger.addEventListener('click', () => {
      const opening = menu.hidden;
      closePickers(def.id);
      menu.hidden = !opening;
      trigger.setAttribute('aria-expanded', String(opening));
      if (opening) { search.value = ''; options.querySelectorAll('[role="option"]').forEach(option => { option.hidden = false; }); search.focus(); }
    });
    search.addEventListener('input', () => {
      const query = search.value.trim().toLocaleLowerCase();
      options.querySelectorAll('[role="option"]').forEach(option => { option.hidden = !option.dataset.search.includes(query); });
    });
    options.addEventListener('click', event => {
      const option = event.target.closest('[data-country-code]');
      if (!option) return;
      if (def.type === 'phone') phoneCountryCode = option.dataset.countryCode;
      else {
        deliveryCountryCode = option.dataset.countryCode;
        buildAddressFields();
      }
      renderPicker(def);
      menu.hidden = true;
      trigger.setAttribute('aria-expanded','false');
    });
  });
  document.addEventListener('click', event => {
    if (event.target.closest('.country-picker')) return;
    closePickers(null);
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closePickers(null); });

  const optionMarkup = (values, placeholder) => `<option value="">${placeholder}</option>${values.map(value => `<option value="${value}">${value}</option>`).join('')}`;
  const inputField = (labelKey, id, required=true, placeholderKey='', autocomplete='') => {
    const requiredAttr = required ? 'required' : '';
    const placeholder = placeholderKey ? `placeholder="${t(placeholderKey)}"` : '';
    const auto = autocomplete ? `autocomplete="${autocomplete}"` : '';
    return `<label class="generated-address-field"><span>${t(labelKey)}</span><input id="${id}" name="${id}" type="text" ${requiredAttr} ${placeholder} ${auto}></label>`;
  };
  const selectField = (labelKey, id, values, promptKey) => `<label class="generated-address-field"><span>${t(labelKey)}</span><select id="${id}" name="${id}" required>${optionMarkup(values, t(promptKey))}</select></label>`;

  function buildAddressFields() {
    const root = $('addressFields');
    const country = countryByCode(deliveryCountryCode);
    if (!root || !country) return;
    const countryName = localizedCountryName(country);
    const noteKey = deliveryCountryCode === 'GH' ? 'checkout.countryGhana' : deliveryCountryCode === 'NL' ? 'checkout.countryNl' : deliveryCountryCode === 'US' ? 'checkout.countryUs' : 'checkout.countryOther';
    const deliveryNoteKey = deliveryCountryCode === 'GH' ? 'checkout.deliveryNoteGhana' : deliveryCountryCode === 'NL' ? 'checkout.deliveryNoteNl' : deliveryCountryCode === 'US' ? 'checkout.deliveryNoteUs' : 'checkout.deliveryNoteOther';
    $('deliveryCountryTitle').textContent = t('checkout.deliveryTitleFor').replace('{country}', countryName);
    $('deliveryCountryNote').textContent = t(deliveryNoteKey);

    let fields = '';
    if (deliveryCountryCode === 'GH') {
      fields = `${inputField('checkout.address','address',true,'checkout.streetPlaceholder','street-address')}
        ${inputField('checkout.address2','address2',false,'checkout.addressLine2Placeholder','address-line2')}
        <div class="field-grid">${inputField('checkout.city','city',true,'checkout.cityPlaceholder','address-level2')}${selectField('checkout.region','region',ghanaRegions,'checkout.selectRegion')}</div>
        ${inputField('checkout.ghanaGps','postalCode',false,'checkout.ghanaGps','postal-code')}`;
    } else if (deliveryCountryCode === 'NL') {
      const provinces = language() === 'nl' ? nlProvincesDutch : nlProvinces;
      fields = `<div class="field-grid">${inputField('checkout.address','address',true,'checkout.streetPlaceholder','street-address')}${inputField('checkout.house','houseNumber',true,'checkout.housePlaceholder','on')}</div>
        <div class="field-grid">${inputField('checkout.postal','postalCode',true,'checkout.postcodePlaceholder','postal-code')}${inputField('checkout.city','city',true,'checkout.cityPlaceholder','address-level2')}</div>
        ${selectField('checkout.province','region',provinces,'checkout.selectProvince')}
        ${inputField('checkout.address2','address2',false,'checkout.addressLine2Placeholder','address-line2')}`;
    } else if (deliveryCountryCode === 'US') {
      fields = `${inputField('checkout.address','address',true,'checkout.streetPlaceholder','address-line1')}
        ${inputField('checkout.address2','address2',false,'checkout.addressLine2Placeholder','address-line2')}
        <div class="field-grid">${inputField('checkout.city','city',true,'checkout.cityPlaceholder','address-level2')}${selectField('checkout.state','region',usStates,'checkout.selectState')}</div>
        ${inputField('checkout.postal','postalCode',true,'checkout.zipPlaceholder','postal-code')}`;
    } else {
      fields = `${inputField('checkout.otherAddress','address',true,'checkout.internationalAddress','address-line1')}
        ${inputField('checkout.otherInfo','address2',false,'checkout.internationalAddress2','address-line2')}
        <div class="field-grid">${inputField('checkout.city','city',true,'checkout.cityPlaceholder','address-level2')}${inputField('checkout.region','region',false,'checkout.regionPlaceholder','address-level1')}</div>
        ${inputField('checkout.postal','postalCode',false,'checkout.postcodePlaceholder','postal-code')}`;
    }
    root.dataset.country = deliveryCountryCode;
    root.innerHTML = `<div class="address-country-note"><span aria-hidden="true">${flag(deliveryCountryCode)}</span><p>${t(noteKey)}</p></div>${fields}`;
  }

  function refreshLocalizedCheckout() {
    const root = $('addressFields');
    const saved = {};
    root?.querySelectorAll('input,select').forEach(field => { saved[field.id] = field.value; });
    pickerDefinitions.forEach(renderPicker);
    buildAddressFields();
    Object.entries(saved).forEach(([id, value]) => {
      const field = $(id);
      if (!field) return;
      let nextValue = value;
      if (id === 'region' && deliveryCountryCode === 'NL') {
        const provincePairs = {'North Brabant':'Noord-Brabant','North Holland':'Noord-Holland','South Holland':'Zuid-Holland'};
        const reversePairs = Object.fromEntries(Object.entries(provincePairs).map(([en,nl]) => [nl,en]));
        if (language() === 'nl') nextValue = provincePairs[value] || value;
        else nextValue = reversePairs[value] || value;
      }
      field.value = nextValue;
    });
    renderSummaryItems();
    renderTotals();
  }

  refreshLocalizedCheckout();
  window.addEventListener('btf:languagechange', refreshLocalizedCheckout);

  const submitButton = $('checkoutForm').querySelector('button[type="submit"]');
  const checkoutError = $('checkoutError');
  $('checkoutForm').addEventListener('submit', async event => {
    event.preventDefault();
    if (!bag.length) { alert(t('checkout.emptyAlert')); return; }
    if (!catalogueSyncReady) {
      if (checkoutError) { checkoutError.textContent = language() === 'nl' ? 'We werken de actuele prijzen bij. Probeer het zo opnieuw.' : 'We are refreshing the latest prices. Please try again in a moment.'; checkoutError.hidden = false; }
      return;
    }
    if (bag.some(item => item.unavailable)) {
      if (checkoutError) {
        checkoutError.textContent = language() === 'nl' ? 'Een of meer artikelen in je winkelmand zijn niet meer beschikbaar. Verwijder ze voordat je verdergaat.' : 'One or more items in your bag are no longer available. Please remove them before continuing.';
        checkoutError.hidden = false;
      }
      return;
    }
    if (!$('checkoutForm').reportValidity()) return;
    const phoneCountry = countryByCode(phoneCountryCode);
    const deliveryCountry = countryByCode(deliveryCountryCode);
    const rawPhone = $('phone').value.trim();
    const nationalNumber = rawPhone.replace(/[^0-9]/g, '').replace(/^0+/, '');
    const customer = {
      email: $('email').value.trim(),
      phoneCountry: phoneCountryCode,
      phoneDialCode: phoneCountry?.dial || '',
      phone: rawPhone,
      phoneE164: `${phoneCountry?.dial || ''}${nationalNumber}`,
      firstName: $('firstName').value.trim(),
      lastName: $('lastName').value.trim(),
      country: deliveryCountryCode,
      countryName: localizedCountryName(deliveryCountry),
      address: $('address')?.value.trim() || '',
      address2: $('address2')?.value.trim() || '',
      houseNumber: $('houseNumber')?.value.trim() || '',
      city: $('city')?.value.trim() || '',
      region: $('region')?.value.trim() || '',
      postalCode: $('postalCode')?.value.trim() || '',
      note: $('note').value.trim()
    };
    if (checkoutError) { checkoutError.hidden = true; checkoutError.textContent = ''; }
    submitButton.disabled = true;
    submitButton.dataset.originalText = submitButton.textContent;
    submitButton.textContent = language() === 'nl' ? 'BETALING WORDT GESTART…' : 'STARTING SECURE PAYMENT…';
    try {
      const response = await fetch('/.netlify/functions/create-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ customer, items: bag })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.authorizationUrl) throw new Error(result.error || 'We could not start your payment. Please try again.');
      try {
        sessionStorage.setItem('btf-pending-payment', JSON.stringify({ reference: result.reference, orderNumber: result.orderNumber }));
      } catch (_) {}
      location.assign(result.authorizationUrl);
    } catch (error) {
      if (checkoutError) {
        checkoutError.textContent = error.message || 'Payment could not be started. Please try again.';
        checkoutError.hidden = false;
      } else alert(error.message || 'Payment could not be started.');
      submitButton.disabled = false;
      submitButton.textContent = submitButton.dataset.originalText || t('checkout.pay');
    }
  });
})();
