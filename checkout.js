(() => {
  const $ = id => document.getElementById(id);
  const bag = (() => {
    try { return JSON.parse(localStorage.getItem('btf-bag') || '[]'); }
    catch (_) { return []; }
  })();
  const countries = (window.BTF_COUNTRIES || []).filter(country => country.code && country.name);
  const ghanaRegions = ['Ahafo','Ashanti','Bono','Bono East','Central','Eastern','Greater Accra','North East','Northern','Oti','Savannah','Upper East','Upper West','Volta','Western','Western North'];
  const usStates = ['Alabama','Alaska','Arizona','Arkansas','California','Colorado','Connecticut','Delaware','Florida','Georgia','Hawaii','Idaho','Illinois','Indiana','Iowa','Kansas','Kentucky','Louisiana','Maine','Maryland','Massachusetts','Michigan','Minnesota','Mississippi','Missouri','Montana','Nebraska','Nevada','New Hampshire','New Jersey','New Mexico','New York','North Carolina','North Dakota','Ohio','Oklahoma','Oregon','Pennsylvania','Rhode Island','South Carolina','South Dakota','Tennessee','Texas','Utah','Vermont','Virginia','Washington','West Virginia','Wisconsin','Wyoming'];
  const nlProvinces = window.BTF_NL_PROVINCES || ['Drenthe','Flevoland','Friesland','Gelderland','Groningen','Limburg','North Brabant','North Holland','Overijssel','South Holland','Utrecht','Zeeland'];
  const nlProvincesDutch = ['Drenthe','Flevoland','Friesland','Gelderland','Groningen','Limburg','Noord-Brabant','Noord-Holland','Overijssel','Zuid-Holland','Utrecht','Zeeland'];
  const t = key => window.BTFI18n?.t(key) || key;
  const countryByCode = code => countries.find(country => country.code === code);
  const flag = code => String(code || '').toUpperCase().replace(/[A-Z]/g, char => String.fromCodePoint(char.charCodeAt(0) + 127397));
  const localizedCountryName = country => {
    if (!country) return '';
    const language = window.BTFI18n?.getLanguage() || 'en';
    try {
      if (typeof Intl.DisplayNames === 'function') return new Intl.DisplayNames([language], {type:'region'}).of(country.code) || country.name;
    } catch (_) {}
    return country.name;
  };
  const amount = value => Number.isInteger(Number(value)) ? Number(value).toLocaleString('en-US') : Number(value || 0).toFixed(2);
  const formatGhs = value => `GH₵${amount(value)}`;
  const formatEur = value => `€${amount(value)}`;
  const itemEuroPrice = item => Number(item.euroPrice ?? (/sweatshirt/i.test(item.name || '') ? 55 : 40));
  const dualMarkup = (ghs, eur) => `<span class="dual-currency"><span><small>${t('currency.ghanaPrice')}</small>${formatGhs(ghs)}</span><span><small>${t('currency.euroPrice')}</small>${formatEur(eur)}</span></span>`;
  const subtotalGhs = bag.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0);
  const subtotalEur = bag.reduce((sum, item) => sum + itemEuroPrice(item) * Number(item.qty || 0), 0);
  const processingFee = value => Math.round(value * 0.0295 * 100) / 100;
  const colourLabel = colour => {
    const lower = String(colour || '').toLowerCase();
    return lower === 'white' ? t('shop.white') : lower === 'cream' ? t('shop.cream') : lower === 'black' ? t('shop.black') : colour;
  };
  const productLabel = item => /sweatshirt/i.test(item.name || '') ? t('product.sweatshirtTitle') : t('product.shirtTitle');

  function renderItems() {
    const markup = !bag.length
      ? `<p class="empty-summary"><span>${t('checkout.empty')}</span> <a href="shop.html">${t('checkout.emptyReturn')}</a></p>`
      : bag.map(item => {
        const qty = Number(item.qty || 0);
        const ghs = Number(item.price || 0) * qty;
        const eur = itemEuroPrice(item) * qty;
        const image = item.image || `images/shirt-${String(item.colour || 'black').toLowerCase()}-front.jpeg`;
        const details = [colourLabel(item.colour), item.size ? `${t('product.size')} ${item.size}` : ''].filter(Boolean).join(' · ');
        return `<div class="summary-item"><img src="${image}" alt=""><div><h3>${productLabel(item)}</h3><p>${details}</p><p>${t('checkout.quantity')}: ${qty}</p></div><strong>${dualMarkup(ghs, eur)}</strong></div>`;
      }).join('');
    $('summaryItems').innerHTML = markup;
    $('summaryItemsMobile').innerHTML = markup;
  }
  function renderTotals() {
    const feeGhs = processingFee(subtotalGhs);
    const feeEur = processingFee(subtotalEur);
    ['subtotal','subtotalMobile'].forEach(id => $(id).innerHTML = dualMarkup(subtotalGhs, subtotalEur));
    ['delivery','deliveryMobile'].forEach(id => $(id).textContent = t('checkout.deliveryEstimate'));
    ['processing','processingMobile'].forEach(id => $(id).innerHTML = dualMarkup(feeGhs, feeEur));
    ['total','totalMobile'].forEach(id => $(id).innerHTML = dualMarkup(subtotalGhs + feeGhs, subtotalEur + feeEur));
  }
  renderItems();
  renderTotals();

  function fillCountryOptions(select, includeDial) {
    const selected = select.value || 'GH';
    // The two primary delivery markets are deliberately first; all other countries follow alphabetically.
    const ordered = [...countries].sort((a,b) => {
      const priority = code => code === 'GH' ? 0 : code === 'NL' ? 1 : 2;
      return priority(a.code) - priority(b.code) || localizedCountryName(a).localeCompare(localizedCountryName(b));
    });
    select.innerHTML = ordered.map(country => {
      const name = localizedCountryName(country);
      const label = `${flag(country.code)} ${name}`;
      return `<option value="${country.code}">${label}</option>`;
    }).join('');
    select.value = countryByCode(selected) ? selected : 'GH';
  }

  const countrySelect = $('countrySelect');
  const phoneCountry = $('phoneCountry');
  fillCountryOptions(countrySelect, false);
  fillCountryOptions(phoneCountry, true);
  countrySelect.value = 'GH';
  phoneCountry.value = 'GH';

  // Custom flag pickers avoid platform-dependent native-select rendering of flag emoji.
  const countryPickers = new Map();
  function refreshCountryPicker(select) {
    const wrapper = select.closest('.phone-country-wrap, .country-select-wrap');
    if (!wrapper) return;
    let picker = countryPickers.get(select);
    if (!picker) {
      picker = document.createElement('div');
      picker.className = 'country-picker';
      picker.innerHTML = `<button type="button" class="country-picker-trigger" aria-haspopup="listbox" aria-expanded="false"><span class="picker-flag"></span><span class="picker-name"></span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button><div class="country-picker-menu" hidden><input class="country-picker-search" type="search" autocomplete="off" placeholder="${t('checkout.searchCountries')}" aria-label="${t('checkout.searchCountries')}"><div class="country-picker-options" role="listbox"></div></div>`;
      wrapper.appendChild(picker);
      countryPickers.set(select, picker);
      const trigger = picker.querySelector('.country-picker-trigger');
      const menu = picker.querySelector('.country-picker-menu');
      const search = picker.querySelector('.country-picker-search');
      trigger.addEventListener('click', () => {
        const opening = menu.hidden;
        document.querySelectorAll('.country-picker-menu').forEach(other => other.hidden = true);
        document.querySelectorAll('.country-picker-trigger').forEach(other => other.setAttribute('aria-expanded','false'));
        menu.hidden = !opening;
        trigger.setAttribute('aria-expanded', String(opening));
        if (opening) { search.value = ''; picker.querySelectorAll('[role=option]').forEach(option => option.hidden = false); search.focus(); }
      });
      search.addEventListener('input', () => {
        const q = search.value.trim().toLocaleLowerCase();
        picker.querySelectorAll('[role=option]').forEach(option => { option.hidden = !option.dataset.search.includes(q); });
      });
      picker.querySelector('.country-picker-options').addEventListener('click', event => {
        const option = event.target.closest('[data-country-code]');
        if (!option) return;
        select.value = option.dataset.countryCode;
        select.dispatchEvent(new Event('change', {bubbles:true}));
        menu.hidden = true;
        trigger.setAttribute('aria-expanded','false');
      });
    }
    const selected = countryByCode(select.value) || countryByCode('GH');
    picker.querySelector('.picker-flag').textContent = flag(selected.code);
    picker.querySelector('.picker-name').textContent = localizedCountryName(selected);
    picker.querySelector('.country-picker-search').placeholder = t('checkout.searchCountries');
    picker.querySelector('.country-picker-search').setAttribute('aria-label', t('checkout.searchCountries'));
    const ordered = [...countries].sort((a,b) => {
      const priority = code => code === 'GH' ? 0 : code === 'NL' ? 1 : 2;
      return priority(a.code) - priority(b.code) || localizedCountryName(a).localeCompare(localizedCountryName(b));
    });
    picker.querySelector('.country-picker-options').innerHTML = ordered.map(country => {
      const name = localizedCountryName(country);
      return `<button type="button" role="option" aria-selected="${country.code === select.value}" data-country-code="${country.code}" data-search="${(name + ' ' + country.code).toLocaleLowerCase()}"><span class="picker-flag">${flag(country.code)}</span><span>${name}</span></button>`;
    }).join('');
  }
  refreshCountryPicker(countrySelect);
  refreshCountryPicker(phoneCountry);
  document.addEventListener('click', event => {
    if (event.target.closest('.country-picker')) return;
    document.querySelectorAll('.country-picker-menu').forEach(menu => menu.hidden = true);
    document.querySelectorAll('.country-picker-trigger').forEach(trigger => trigger.setAttribute('aria-expanded','false'));
  });

  function updatePhoneCountryPreview() {
    const selected = countryByCode(phoneCountry.value);
    $('phoneFlagPreview').textContent = flag(phoneCountry.value);
    $('phoneDialPreview').textContent = selected?.dial || '';
  }
  phoneCountry.addEventListener('change', () => { updatePhoneCountryPreview(); refreshCountryPicker(phoneCountry); });
  updatePhoneCountryPreview();

  const optionList = (items, placeholderKey) => `<option value="">${t(placeholderKey)}</option>${items.map(item => `<option value="${item}">${item}</option>`).join('')}`;
  const field = (labelKey, id, required=true, placeholderKey='', autocomplete='') => {
    const placeholder = placeholderKey ? `placeholder="${t(placeholderKey)}"` : '';
    const auto = autocomplete ? `autocomplete="${autocomplete}"` : '';
    return `<label><span data-i18n="${labelKey}">${t(labelKey)}</span><input id="${id}" name="${id}" type="text" ${required ? 'required' : ''} ${placeholder} ${auto}></label>`;
  };
  const selectField = (labelKey, id, values, placeholderKey) => `<label><span data-i18n="${labelKey}">${t(labelKey)}</span><select id="${id}" name="${id}" required>${optionList(values, placeholderKey)}</select></label>`;

  function updateCountryFlag() {
    const badge = $('countryFlagPreview');
    if (badge) badge.textContent = flag(countrySelect.value);
    countrySelect.dataset.selectedCountry = countrySelect.value;
  }
  function buildAddressFields() {
    const code = countrySelect.value;
    const root = $('addressFields');
    if (!root || !countryByCode(code)) return;
    const noteKey = code === 'GH' ? 'checkout.countryGhana' : code === 'NL' ? 'checkout.countryNl' : code === 'US' ? 'checkout.countryUs' : 'checkout.countryOther';
    const note = `<div class="address-country-note"><span>${flag(code)}</span><p>${t(noteKey)}</p></div>`;
    const deliveryTitle = $('deliveryCountryTitle');
    const deliveryNote = $('deliveryCountryNote');
    const countryName = localizedCountryName(countryByCode(code));
    if (deliveryTitle) deliveryTitle.textContent = t('checkout.deliveryTitleFor').replace('{country}', countryName);
    if (deliveryNote) deliveryNote.textContent = t(code === 'GH' ? 'checkout.deliveryNoteGhana' : code === 'NL' ? 'checkout.deliveryNoteNl' : code === 'US' ? 'checkout.deliveryNoteUs' : 'checkout.deliveryNoteOther');
    let fields = '';
    if (code === 'GH') {
      fields = `${field('checkout.address','address',true,'checkout.streetPlaceholder','street-address')}
        ${field('checkout.address2','address2',false,'checkout.addressLine2Placeholder','address-line2')}
        <div class="field-grid">${field('checkout.city','city',true,'checkout.cityPlaceholder','address-level2')}${selectField('checkout.region','region',ghanaRegions,'checkout.selectRegion')}</div>
        ${field('checkout.postal','postalCode',false,'checkout.ghanaGps','postal-code')}`;
    } else if (code === 'NL') {
      fields = `<div class="field-grid">${field('checkout.address','address',true,'checkout.streetPlaceholder','street-address')}${field('checkout.house','houseNumber',true,'checkout.housePlaceholder','on')}
        </div><div class="field-grid">${field('checkout.postal','postalCode',true,'checkout.postcodePlaceholder','postal-code')}${field('checkout.city','city',true,'checkout.cityPlaceholder','address-level2')}</div>
        ${selectField('checkout.province','region',(window.BTFI18n?.getLanguage() === 'nl' ? nlProvincesDutch : nlProvinces),'checkout.selectProvince')}
        ${field('checkout.address2','address2',false,'checkout.addressLine2Placeholder','address-line2')}`;
    } else if (code === 'US') {
      fields = `${field('checkout.address','address',true,'checkout.streetPlaceholder','address-line1')}
        ${field('checkout.address2','address2',false,'checkout.addressLine2Placeholder','address-line2')}
        <div class="field-grid">${field('checkout.city','city',true,'checkout.cityPlaceholder','address-level2')}${selectField('checkout.state','region',usStates,'checkout.selectState')}</div>
        ${field('checkout.postal','postalCode',true,'checkout.zipPlaceholder','postal-code')}`;
    } else {
      fields = `${field('checkout.otherAddress','address',true,'checkout.internationalAddress','address-line1')}
        ${field('checkout.otherInfo','address2',false,'checkout.internationalAddress2','address-line2')}
        <div class="field-grid">${field('checkout.city','city',true,'checkout.cityPlaceholder','address-level2')}${field('checkout.region','region',false,'checkout.regionPlaceholder','address-level1')}</div>
        ${field('checkout.postal','postalCode',false,'checkout.postcodePlaceholder','postal-code')}`;
    }
    // Replacing this entire country-specific region removes all fields from the previous country.
    root.dataset.country = code;
    root.innerHTML = note + fields;
    window.BTFI18n?.apply();
    updateCountryFlag();
    refreshCountryPicker(countrySelect);
  }
  buildAddressFields();
  countrySelect.addEventListener('change', buildAddressFields);

  window.addEventListener('btf:languagechange', () => {
    const deliveryCountry = countrySelect.value;
    const phoneCodeCountry = phoneCountry.value;
    fillCountryOptions(countrySelect, false);
    fillCountryOptions(phoneCountry, true);
    countrySelect.value = deliveryCountry;
    phoneCountry.value = phoneCodeCountry;
    refreshCountryPicker(countrySelect);
    refreshCountryPicker(phoneCountry);
    updatePhoneCountryPreview();
    buildAddressFields();
    renderItems();
    renderTotals();
  });

  const modal = $('checkoutModal');
  $('checkoutForm').addEventListener('submit', event => {
    event.preventDefault();
    if (!bag.length) {
      alert(t('checkout.emptyAlert'));
      return;
    }
    if (!$('checkoutForm').reportValidity()) return;
    const phoneCountryData = countryByCode(phoneCountry.value);
    const deliveryCountry = countryByCode(countrySelect.value);
    const phoneNumber = $('phone').value.trim();
    const customer = {
      email: $('email').value.trim(),
      phoneCountry: phoneCountry.value,
      phoneDialCode: phoneCountryData?.dial || '',
      phone: phoneNumber,
      phoneE164: `${phoneCountryData?.dial || ''}${phoneNumber.replace(/[^0-9]/g, '')}`,
      firstName: $('firstName').value.trim(),
      lastName: $('lastName').value.trim(),
      country: countrySelect.value,
      countryName: localizedCountryName(deliveryCountry),
      address: $('address')?.value.trim() || '',
      address2: $('address2')?.value.trim() || '',
      houseNumber: $('houseNumber')?.value.trim() || '',
      city: $('city')?.value.trim() || '',
      region: $('region')?.value.trim() || '',
      postalCode: $('postalCode')?.value.trim() || '',
      note: $('note').value.trim()
    };
    const feeGhs = processingFee(subtotalGhs);
    const feeEur = processingFee(subtotalEur);
    const order = {
      customer,
      items: bag,
      subtotalGhs,
      subtotalEur,
      delivery: t('checkout.deliveryEstimate'),
      processingFeeGhs: feeGhs,
      processingFeeEur: feeEur,
      totalBeforeDeliveryGhs: subtotalGhs + feeGhs,
      totalBeforeDeliveryEur: subtotalEur + feeEur
    };
    try { localStorage.setItem('btf-pending-order', JSON.stringify(order)); }
    catch (_) { alert('Could not save the order details in this browser.'); return; }
    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
  });

  const returnToShop = () => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden','true');
    location.href = 'shop.html';
  };
  $('modalClose').addEventListener('click', returnToShop);
  $('modalOkay').addEventListener('click', returnToShop);
  modal.addEventListener('click', event => {
    if (event.target === modal) {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden','true');
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden','true');
    }
  });
})();
