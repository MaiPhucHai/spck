(() => {
  'use strict';

  const STORAGE_KEY = 'digitaldrop_products';

  const TEMPLATES = {
    serial_keys: {
      label: 'Serial Keys / License Keys',
      mode: 'deliverables',
      placeholder: 'VD: Windows 11 Pro Key',
      sub: 'Nhập serial key hoặc nội dung giao hàng, mỗi mục một dòng.',
      format: 'XXXXX-XXXXX-XXXXX-XXXXX',
      variants: null
    },
    gift_cards: {
      label: 'Game Top-Up / Gift Cards',
      mode: 'deliverables',
      placeholder: 'VD: Steam Gift Card',
      sub: 'Chọn mệnh giá rồi nhập mã gift card, mỗi mã một dòng.',
      format: 'XXXXX-XXXXX-XXXXX-XXXXX',
      variants: ['$5', '$10', '$25']
    },
    software: {
      label: 'Cheats / Software',
      mode: 'deliverables',
      placeholder: 'VD: Pro Tool License',
      sub: 'Chọn thời hạn bản quyền rồi nhập key, mỗi key một dòng.',
      format: 'XXXXX-XXXXX-XXXXX-XXXXX',
      variants: ['1 ngày', '7 ngày', '30 ngày', 'Trọn đời']
    },
    accounts: {
      label: 'Accounts',
      mode: 'deliverables',
      placeholder: 'VD: Netflix Premium Account',
      sub: 'Nhập danh sách tài khoản, mỗi tài khoản một dòng.',
      format: 'email@example.com:password',
      variants: null
    },
    subscriptions: {
      label: 'Subscriptions / Memberships',
      mode: 'deliverables',
      placeholder: 'VD: Spotify Family 1 Tháng',
      sub: 'Nhập thông tin gói đăng ký, mỗi mục một dòng.',
      format: 'email@example.com:password',
      variants: null
    },
    discord_nitro: {
      label: 'Discord Nitro Gifts',
      mode: 'deliverables',
      placeholder: 'VD: Discord Nitro Boost 1 Month',
      sub: 'Nhập đường dẫn quà tặng Nitro, mỗi link một dòng.',
      format: 'https://discord.com/....',
      variants: null
    },
    digital_download: {
      label: 'Digital Downloads',
      mode: 'simple_stock',
      placeholder: 'VD: Bộ UI Kit SaaS 2026',
      format: '',
      variants: null
    },
    service: {
      label: 'Service',
      mode: 'simple_stock',
      placeholder: 'VD: Thiết kế logo thương hiệu',
      format: '',
      variants: null
    },
    physical_product: {
      label: 'Physical Product',
      mode: 'simple_stock',
      placeholder: 'VD: Áo thun DigitalDrop Edition',
      format: '',
      variants: null
    },
    dynamic_delivery: {
      label: 'Dynamic Delivery',
      mode: 'dynamic',
      placeholder: 'VD: API Key Tự Động',
      format: '',
      variants: null
    }
  };

  // DOM refs
  const listView = document.getElementById('prodListSubView');
  const templateView = document.getElementById('prodTemplateSubView');
  const wizardView = document.getElementById('prodWizardSubView');
  const editorView = document.getElementById('prodEditorSubView');
  const emptyCard = document.getElementById('prodEmptyCard');
  const tableCard = document.getElementById('prodTableCard');
  const tableBody = document.getElementById('prodTableBody');

  const dot1 = document.getElementById('wizardDot1');
  const dot2 = document.getElementById('wizardDot2');
  const stepName = document.getElementById('wizardStepName');
  const stepDeliv = document.getElementById('wizardStepDeliverables');
  const stepDynamic = document.getElementById('wizardStepDynamic');
  const stepSimple = document.getElementById('wizardStepSimpleStock');

  const nameInput = document.getElementById('wizardNameInput');
  const pressEnterHint = document.getElementById('pressEnterHint');
  const nameNextBtn = document.getElementById('nameNextBtn');
  const nameBackBtn = document.getElementById('nameBackBtn');

  const delivSub = document.getElementById('delivSub');
  const variantRow = document.getElementById('wizardVariantRow');
  const delivTextarea = document.getElementById('delivTextarea');
  const delivFormatChip = document.getElementById('delivFormatChip');
  const delivItemCount = document.getElementById('delivItemCount');

  const webhookInput = document.getElementById('webhookUrlInput');
  const dynStockInput = document.getElementById('dynStockInput');
  const dynInfinityBtn = document.getElementById('dynInfinityBtn');

  const simpleStockInput = document.getElementById('simpleStockInput');
  const simpleInfinityBtn = document.getElementById('simpleInfinityBtn');

  const toastEl = document.getElementById('dashToast');
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove('is-visible'), 2500);
  };

  const loadProducts = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const saveProducts = (items) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  };

  const escHtml = (str) =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const countLines = (text) =>
    text
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean).length;

  const draft = {
    tplKey: 'serial_keys',
    name: '',
    activeVariant: '',
    variantText: {},
    singleText: '',
    webhookUrl: '',
    dynStock: '',
    dynUnlimited: false,
    simpleStock: '',
    simpleUnlimited: false
  };

  const showSubView = (which) => {
    if (listView) listView.classList.toggle('is-hidden', which !== 'list');
    if (templateView) templateView.classList.toggle('is-hidden', which !== 'template');
    if (wizardView) wizardView.classList.toggle('is-hidden', which !== 'wizard');
    if (editorView) editorView.classList.toggle('is-hidden', which !== 'editor');
  };

  const renderList = () => {
    const products = loadProducts();
    const hasItems = products.length > 0;
    if (emptyCard) emptyCard.classList.toggle('is-hidden', hasItems);
    if (tableCard) tableCard.classList.toggle('is-hidden', !hasItems);
    if (!tableBody) return;

    tableBody.innerHTML = products
      .map(
        (p) => `
        <tr>
          <td><strong>${escHtml(p.name)}</strong></td>
          <td><span class="prod-type-badge">${escHtml(p.typeLabel)}</span></td>
          <td class="prod-stock-badge">${escHtml(p.stockSummary)}</td>
          <td style="text-align:right;">
            <button type="button" class="prod-del-btn" data-delete-id="${escHtml(p.id)}">Xóa</button>
          </td>
        </tr>`
      )
      .join('');

    tableBody.querySelectorAll('[data-delete-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-delete-id');
        saveProducts(loadProducts().filter((item) => item.id !== id));
        renderList();
        showToast('Đã xóa sản phẩm.');
      });
    });
  };

  const showList = () => {
    renderList();
    showSubView('list');
  };

  const resetDraft = (tplKey) => {
    const tpl = TEMPLATES[tplKey] || TEMPLATES.serial_keys;
    draft.tplKey = tplKey;
    draft.name = '';
    draft.activeVariant = tpl.variants ? tpl.variants[0] : '';
    draft.variantText = {};
    if (tpl.variants) tpl.variants.forEach((v) => { draft.variantText[v] = ''; });
    draft.singleText = '';
    draft.webhookUrl = '';
    draft.dynStock = '';
    draft.dynUnlimited = false;
    draft.simpleStock = '';
    draft.simpleUnlimited = false;
  };

  const updateNameUI = () => {
    const hasName = nameInput ? nameInput.value.trim().length > 0 : false;
    if (pressEnterHint) pressEnterHint.classList.toggle('is-visible', hasName);
    if (nameNextBtn) nameNextBtn.disabled = !hasName;
  };

  const openNameStep = () => {
    const tpl = TEMPLATES[draft.tplKey] || TEMPLATES.serial_keys;
    showSubView('wizard');
    if (dot1) dot1.classList.add('is-active');
    if (dot2) dot2.classList.remove('is-active');
    if (stepName) stepName.classList.remove('is-hidden');
    if (stepDeliv) stepDeliv.classList.add('is-hidden');
    if (stepDynamic) stepDynamic.classList.add('is-hidden');
    if (stepSimple) stepSimple.classList.add('is-hidden');

    if (nameInput) {
      nameInput.placeholder = tpl.placeholder;
      nameInput.value = draft.name;
      nameInput.focus();
    }
    updateNameUI();
  };

  const updateDeliverablesCount = () => {
    if (!delivItemCount || !delivTextarea) return;
    const tpl = TEMPLATES[draft.tplKey];
    let total = 0;
    if (tpl && tpl.variants) {
      draft.variantText[draft.activeVariant] = delivTextarea.value;
      total = Object.values(draft.variantText).reduce((sum, t) => sum + countLines(t), 0);
    } else {
      draft.singleText = delivTextarea.value;
      total = countLines(draft.singleText);
    }
    delivItemCount.textContent = `${total} mục đã nhập`;
  };

  const renderVariantPills = (tpl) => {
    if (!variantRow) return;
    if (!tpl.variants || !tpl.variants.length) {
      variantRow.classList.add('is-hidden');
      variantRow.innerHTML = '';
      return;
    }

    variantRow.classList.remove('is-hidden');
    variantRow.innerHTML = tpl.variants
      .map(
        (v) =>
          `<button type="button" class="variant-pill${v === draft.activeVariant ? ' is-active' : ''}" data-variant="${escHtml(v)}">${escHtml(v)}</button>`
      )
      .join('');

    variantRow.querySelectorAll('[data-variant]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (delivTextarea) draft.variantText[draft.activeVariant] = delivTextarea.value;
        draft.activeVariant = btn.getAttribute('data-variant') || '';
        variantRow.querySelectorAll('[data-variant]').forEach((b) => {
          b.classList.toggle('is-active', b === btn);
        });
        if (delivTextarea) {
          delivTextarea.value = draft.variantText[draft.activeVariant] || '';
          delivTextarea.focus();
        }
        updateDeliverablesCount();
      });
    });
  };

  const syncInfinityUI = (inputEl, btnEl, isUnlimited) => {
    if (btnEl) {
      btnEl.classList.toggle('is-active', isUnlimited);
      btnEl.setAttribute('aria-pressed', String(isUnlimited));
    }
    if (inputEl) {
      inputEl.disabled = isUnlimited;
      inputEl.placeholder = isUnlimited ? '∞ Không giới hạn' : '100';
      if (isUnlimited) inputEl.value = '';
    }
  };

  const openStockStep = () => {
    const val = nameInput ? nameInput.value.trim() : '';
    if (!val) return;
    draft.name = val;

    const tpl = TEMPLATES[draft.tplKey] || TEMPLATES.serial_keys;
    if (dot1) dot1.classList.remove('is-active');
    if (dot2) dot2.classList.add('is-active');
    if (stepName) stepName.classList.add('is-hidden');
    if (stepDeliv) stepDeliv.classList.add('is-hidden');
    if (stepDynamic) stepDynamic.classList.add('is-hidden');
    if (stepSimple) stepSimple.classList.add('is-hidden');

    if (tpl.mode === 'deliverables') {
      if (stepDeliv) stepDeliv.classList.remove('is-hidden');
      if (delivSub) delivSub.textContent = tpl.sub;
      if (delivFormatChip) delivFormatChip.textContent = tpl.format;
      renderVariantPills(tpl);
      if (delivTextarea) {
        delivTextarea.value = tpl.variants ? draft.variantText[draft.activeVariant] || '' : draft.singleText;
        delivTextarea.focus();
      }
      updateDeliverablesCount();
      return;
    }

    if (tpl.mode === 'dynamic') {
      if (stepDynamic) stepDynamic.classList.remove('is-hidden');
      if (webhookInput) {
        webhookInput.value = draft.webhookUrl;
        webhookInput.focus();
      }
      if (dynStockInput) dynStockInput.value = draft.dynStock;
      syncInfinityUI(dynStockInput, dynInfinityBtn, draft.dynUnlimited);
      return;
    }

    if (stepSimple) stepSimple.classList.remove('is-hidden');
    if (simpleStockInput) {
      simpleStockInput.value = draft.simpleStock;
      simpleStockInput.focus();
    }
    syncInfinityUI(simpleStockInput, simpleInfinityBtn, draft.simpleUnlimited);
  };

  const DELIVERY_META = {
    serials: {
      label: 'Serials',
      how: 'Giao các mục nạp sẵn, mỗi mục một dòng.',
      stock: 'Dựa trên số lượng dòng đã nhập',
      best: 'License key, tài khoản, gift card, mã nạp'
    },
    service: {
      label: 'Service',
      how: 'Giao tin nhắn hướng dẫn hoặc xử lý đơn hàng thủ công.',
      stock: 'Đặt thủ công, có thể không giới hạn',
      best: 'Hướng dẫn, dịch vụ theo yêu cầu, cày thuê'
    },
    dynamic: {
      label: 'Dynamic',
      how: 'Lấy nội dung giao hàng từ Webhook URL khi thanh toán hoàn tất.',
      stock: 'Đặt thủ công, có thể không giới hạn',
      best: 'Key tạo từ API, hệ thống bên ngoài'
    },
    files: {
      label: 'Files',
      how: 'Giao tệp tải xuống đính kèm cho từng biến thể.',
      stock: 'Đặt thủ công, có thể không giới hạn',
      best: 'E-book, template, tài nguyên số'
    },
    physical: {
      label: 'Physical',
      how: 'Không giao tự động. Bạn tự vận chuyển hàng cho khách.',
      stock: 'Đặt thủ công, có thể không giới hạn',
      best: 'Áo thun, phụ kiện, hàng hóa vật lý'
    }
  };

  const toSlug = (str) =>
    String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'san-pham';

  const editorState = {
    deliveryType: 'serials',
    pendingDelivery: 'serials',
    stockText: '0 mục trong kho',
    stockSummary: '0 mục',
    images: [],
    extraDescTabs: 0
  };

  const edNameInput = document.getElementById('edNameInput');
  const edVarName = document.getElementById('edVarName');
  const edVarHeadName = document.getElementById('edVarHeadName');
  const edPriceInput = document.getElementById('edPriceInput');
  const edStockText = document.getElementById('edStockText');
  const edVarStockPill = document.getElementById('edVarStockPill');
  const edDelivSummary = document.getElementById('edDelivSummary');
  const edDelivSwitcher = document.getElementById('edDelivSwitcher');
  const edSlugInput = document.getElementById('edSlugInput');
  const edMetaTitle = document.getElementById('edMetaTitle');
  const edMetaTitleCount = document.getElementById('edMetaTitleCount');
  const edMetaDesc = document.getElementById('edMetaDesc');
  const edDescArea = document.getElementById('edDescArea');
  const edThumbGrid = document.getElementById('edThumbGrid');
  const seoImgWarn = document.getElementById('seoImgWarn');

  const updateSeoPreview = () => {
    const slug = (edSlugInput && edSlugInput.value.trim()) || toSlug((edNameInput && edNameInput.value) || draft.name);
    const title = (edMetaTitle && edMetaTitle.value.trim()) || (edNameInput && edNameInput.value.trim()) || draft.name || 'Tên sản phẩm';
    const desc = (edMetaDesc && edMetaDesc.value.trim()) || (edDescArea && edDescArea.textContent.trim()) || 'Mô tả ngắn của sản phẩm sẽ hiển thị tại đây.';

    let storeSlug = 'studio-digital';
    try {
      const s = JSON.parse(localStorage.getItem('digitaldrop_store') || '{}');
      if (s.slug) storeSlug = s.slug;
    } catch {
      // ignore
    }

    const urlEl = document.getElementById('seoPreviewUrl');
    const titleEl = document.getElementById('seoPreviewTitle');
    const descEl = document.getElementById('seoPreviewDesc');
    if (urlEl) urlEl.textContent = `https://${storeSlug}.digitaldrop.io.vn › product › ${slug}`;
    if (titleEl) titleEl.textContent = `${title} - DigitalDrop`;
    if (descEl) descEl.textContent = desc.slice(0, 140);
    if (edMetaTitleCount && edMetaTitle) edMetaTitleCount.textContent = `${edMetaTitle.value.length} / 60`;
    if (seoImgWarn) seoImgWarn.classList.toggle('is-hidden', editorState.images.length > 0);
  };

  const setEditorTab = (key) => {
    document.querySelectorAll('[data-ed-tab]').forEach((btn) => {
      const active = btn.getAttribute('data-ed-tab') === key;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('[data-ed-pane]').forEach((pane) => {
      pane.classList.toggle('is-hidden', pane.getAttribute('data-ed-pane') !== key);
    });
    if (key === 'advanced') updateSeoPreview();
  };

  const renderDeliverySummary = () => {
    const meta = DELIVERY_META[editorState.deliveryType] || DELIVERY_META.serials;
    if (edDelivSummary) edDelivSummary.innerHTML = `<strong>${meta.label}</strong> &middot; ${meta.how}`;
  };

  const renderDeliverySwitcher = (typeKey) => {
    editorState.pendingDelivery = typeKey;
    const meta = DELIVERY_META[typeKey] || DELIVERY_META.serials;
    document.querySelectorAll('[data-deliv-type]').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-deliv-type') === typeKey);
    });
    const howEl = document.getElementById('delivHowText');
    const stockEl = document.getElementById('delivStockText');
    const bestEl = document.getElementById('delivBestText');
    const warnEl = document.getElementById('delivWarnText');
    const applyBtn = document.getElementById('edApplyDelivBtn');
    if (howEl) howEl.textContent = meta.how;
    if (stockEl) stockEl.textContent = meta.stock;
    if (bestEl) bestEl.textContent = meta.best;

    const isSame = typeKey === editorState.deliveryType;
    if (warnEl) {
      warnEl.textContent = isSame
        ? 'Đây là hình thức giao hàng hiện tại.'
        : `Tồn kho hoạt động khác với ${meta.label}, hãy kiểm tra lại biến thể sau khi chuyển.`;
      warnEl.classList.toggle('is-current', isSame);
    }
    if (applyBtn) {
      applyBtn.disabled = isSame;
      applyBtn.textContent = isSame ? `Đang sử dụng ${meta.label}` : `✓ Chuyển sang ${meta.label}`;
    }
  };

  const mapTplToDelivery = (tplKey) => {
    if (tplKey === 'dynamic_delivery') return 'dynamic';
    if (tplKey === 'digital_download') return 'files';
    if (tplKey === 'service') return 'service';
    if (tplKey === 'physical_product') return 'physical';
    return 'serials';
  };

  const openEditorFromWizard = (skipped) => {
    const tpl = TEMPLATES[draft.tplKey] || TEMPLATES.serial_keys;
    let stockSummary = 'Chưa thiết lập';
    let stockText = '0 mục trong kho';

    if (!skipped) {
      if (tpl.mode === 'deliverables') {
        const count = tpl.variants
          ? Object.values(draft.variantText).reduce((sum, t) => sum + countLines(t), 0)
          : countLines(draft.singleText);
        stockSummary = `${count} mục`;
        stockText = `${count} mục trong kho`;
      } else if (tpl.mode === 'dynamic') {
        const qty = draft.dynUnlimited ? '∞' : dynStockInput && dynStockInput.value ? dynStockInput.value : '∞';
        stockSummary = `Webhook · ${qty}`;
        stockText = `Tồn kho: ${qty}`;
      } else {
        const qty = draft.simpleUnlimited ? '∞ Không giới hạn' : simpleStockInput && simpleStockInput.value ? `${simpleStockInput.value} sản phẩm` : '0 sản phẩm';
        stockSummary = qty;
        stockText = qty;
      }
    }

    editorState.deliveryType = mapTplToDelivery(draft.tplKey);
    editorState.stockSummary = stockSummary;
    editorState.stockText = stockText;
    editorState.images = [];

    if (edNameInput) edNameInput.value = draft.name;
    if (edVarName) edVarName.value = draft.activeVariant || 'Mặc định';
    if (edVarHeadName) edVarHeadName.textContent = draft.activeVariant || 'Mặc định';
    if (edStockText) edStockText.textContent = stockText;
    if (edVarStockPill) edVarStockPill.textContent = stockSummary;
    if (edSlugInput) edSlugInput.value = toSlug(draft.name);
    if (edMetaTitle) edMetaTitle.value = draft.name;
    if (edMetaDesc) edMetaDesc.value = '';
    if (edDescArea) edDescArea.innerHTML = '';
    if (edThumbGrid) edThumbGrid.innerHTML = '';
    if (edDelivSwitcher) edDelivSwitcher.classList.add('is-hidden');
    if (edChangeDelivBtn) edChangeDelivBtn.textContent = 'Thay đổi';

    renderDeliverySummary();
    renderDeliverySwitcher(editorState.deliveryType);
    updateSeoPreview();
    setEditorTab('general');
    showSubView('editor');
  };

  const commitProduct = () => {
    const tpl = TEMPLATES[draft.tplKey] || TEMPLATES.serial_keys;
    const finalName = (edNameInput && edNameInput.value.trim()) || draft.name || 'Sản phẩm mới';
    const priceNum = edPriceInput && edPriceInput.value ? Number(edPriceInput.value) : 0;
    const summaryWithPrice = priceNum > 0 ? `${editorState.stockSummary} · ${priceNum.toLocaleString('vi-VN')} ₫` : editorState.stockSummary;

    const list = loadProducts();
    list.unshift({
      id: `p_${Date.now()}`,
      name: finalName,
      tplKey: draft.tplKey,
      typeLabel: DELIVERY_META[editorState.deliveryType]?.label || tpl.label,
      stockSummary: summaryWithPrice
    });
    saveProducts(list);
    showList();
    showToast(`Đã tạo sản phẩm "${finalName}".`);
  };

  // Wire editor controls
  document.querySelectorAll('[data-ed-tab]').forEach((btn) => {
    btn.addEventListener('click', () => setEditorTab(btn.getAttribute('data-ed-tab') || 'general'));
  });

  document.querySelectorAll('.seg-control').forEach((group) => {
    group.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        group.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      });
    });
  });

  const edCancelBtn = document.getElementById('edCancelBtn');
  if (edCancelBtn) edCancelBtn.addEventListener('click', showList);
  const edSaveExitBtn = document.getElementById('edSaveExitBtn');
  if (edSaveExitBtn) edSaveExitBtn.addEventListener('click', commitProduct);
  const edCreateBtn = document.getElementById('edCreateBtn');
  if (edCreateBtn) edCreateBtn.addEventListener('click', commitProduct);

  const edChangeDelivBtn = document.getElementById('edChangeDelivBtn');
  if (edChangeDelivBtn && edDelivSwitcher) {
    edChangeDelivBtn.addEventListener('click', () => {
      const hidden = edDelivSwitcher.classList.toggle('is-hidden');
      edChangeDelivBtn.textContent = hidden ? 'Thay đổi' : '× Hủy';
      if (!hidden) renderDeliverySwitcher(editorState.deliveryType);
    });
  }

  document.querySelectorAll('[data-deliv-type]').forEach((btn) => {
    btn.addEventListener('click', () => renderDeliverySwitcher(btn.getAttribute('data-deliv-type') || 'serials'));
  });

  const edApplyDelivBtn = document.getElementById('edApplyDelivBtn');
  if (edApplyDelivBtn && edDelivSwitcher) {
    edApplyDelivBtn.addEventListener('click', () => {
      editorState.deliveryType = editorState.pendingDelivery;
      renderDeliverySummary();
      renderDeliverySwitcher(editorState.deliveryType);
      edDelivSwitcher.classList.add('is-hidden');
      if (edChangeDelivBtn) edChangeDelivBtn.textContent = 'Thay đổi';
      showToast(`Đã chuyển hình thức giao hàng sang ${DELIVERY_META[editorState.deliveryType].label}.`);
    });
  }

  const edEditStockBtn = document.getElementById('edEditStockBtn');
  if (edEditStockBtn) edEditStockBtn.addEventListener('click', () => { showSubView('wizard'); openStockStep(); });

  if (edVarName && edVarHeadName) {
    edVarName.addEventListener('input', () => {
      edVarHeadName.textContent = edVarName.value.trim() || 'Mặc định';
    });
  }

  // Image uploads
  const edUploadImgBtn = document.getElementById('edUploadImgBtn');
  const edImageFile = document.getElementById('edImageFile');
  const renderThumbs = () => {
    if (!edThumbGrid) return;
    edThumbGrid.innerHTML = editorState.images
      .map(
        (src, i) =>
          `<div class="ed-thumb"><img src="${src}" alt="Ảnh sản phẩm ${i + 1}"><button type="button" class="ed-thumb-remove" data-rm-img="${i}" aria-label="Xóa ảnh">&times;</button></div>`
      )
      .join('');
    edThumbGrid.querySelectorAll('[data-rm-img]').forEach((btn) => {
      btn.addEventListener('click', () => {
        editorState.images.splice(Number(btn.getAttribute('data-rm-img')), 1);
        renderThumbs();
        updateSeoPreview();
      });
    });
  };

  if (edUploadImgBtn && edImageFile) {
    edUploadImgBtn.addEventListener('click', () => edImageFile.click());
    edImageFile.addEventListener('change', () => {
      Array.from(edImageFile.files || []).forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => {
          editorState.images.push(String(reader.result));
          renderThumbs();
          updateSeoPreview();
        };
        reader.readAsDataURL(file);
      });
      edImageFile.value = '';
    });
  }

  // Simple RTE formatting + add description tab
  document.querySelectorAll('[data-rte]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.execCommand(btn.getAttribute('data-rte'), false, null);
      if (edDescArea) edDescArea.focus();
    });
  });

  const edAddDescTabBtn = document.getElementById('edAddDescTabBtn');
  const edDescTabs = document.getElementById('edDescTabs');
  if (edAddDescTabBtn && edDescTabs) {
    edAddDescTabBtn.addEventListener('click', () => {
      editorState.extraDescTabs += 1;
      const chip = document.createElement('span');
      chip.className = 'ed-desc-tab';
      chip.textContent = `Tab mới ${editorState.extraDescTabs}`;
      edDescTabs.appendChild(chip);
    });
  }

  // Checkout custom fields & Advanced metadata rows
  const addDynamicRow = (containerId, ph1, ph2) => {
    const container = document.getElementById(containerId);
    if (!container) return;
    const row = document.createElement('div');
    row.className = 'meta-row';
    row.innerHTML = `<input type="text" class="ed-input" placeholder="${ph1}"><input type="text" class="ed-input" placeholder="${ph2}"><button type="button" class="prod-del-btn">Xóa</button>`;
    const del = row.querySelector('button');
    if (del) del.addEventListener('click', () => row.remove());
    container.appendChild(row);
  };

  ['edAddFieldBtn', 'edAddFieldTopBtn'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', () => addDynamicRow('edCustomFieldsList', 'Nhãn (VD: Tên Discord)', 'Gợi ý nhập'));
  });

  const edAddMetaBtn = document.getElementById('edAddMetaBtn');
  if (edAddMetaBtn) edAddMetaBtn.addEventListener('click', () => addDynamicRow('edMetaList', 'Key', 'Value'));

  const edAddBadgeBtn = document.getElementById('edAddBadgeBtn');
  if (edAddBadgeBtn) edAddBadgeBtn.addEventListener('click', () => showToast('Đã thêm huy hiệu "Mới" (bản demo).'));

  const edAddVariantBtn = document.getElementById('edAddVariantBtn');
  if (edAddVariantBtn) edAddVariantBtn.addEventListener('click', () => showToast('Có thể thêm tối đa 10 biến thể (bản demo).'));

  [edNameInput, edSlugInput, edMetaTitle, edMetaDesc].forEach((el) => {
    if (el) el.addEventListener('input', updateSeoPreview);
  });

  document.querySelectorAll('[data-seo-plat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-seo-plat]').forEach((b) => b.classList.toggle('is-active', b === btn));
    });
  });

  const finishProduct = (skipped) => openEditorFromWizard(skipped);

  // Wire buttons
  document.querySelectorAll('[data-open-create-product]').forEach((btn) => {
    btn.addEventListener('click', () => showSubView('template'));
  });

  const tplBackBtn = document.getElementById('tplBackBtn');
  if (tplBackBtn) tplBackBtn.addEventListener('click', showList);

  document.querySelectorAll('[data-tpl]').forEach((card) => {
    card.addEventListener('click', () => {
      const tplKey = card.getAttribute('data-tpl') || 'serial_keys';
      resetDraft(tplKey);
      openNameStep();
    });
  });

  if (nameInput) {
    nameInput.addEventListener('input', updateNameUI);
    nameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && nameInput.value.trim().length > 0) {
        e.preventDefault();
        openStockStep();
      }
    });
  }

  if (nameBackBtn) nameBackBtn.addEventListener('click', () => showSubView('template'));
  if (nameNextBtn) nameNextBtn.addEventListener('click', openStockStep);

  if (delivTextarea) {
    delivTextarea.addEventListener('input', updateDeliverablesCount);
  }

  if (webhookInput) {
    webhookInput.addEventListener('input', () => {
      draft.webhookUrl = webhookInput.value;
    });
  }

  if (dynStockInput) {
    dynStockInput.addEventListener('input', () => {
      draft.dynStock = dynStockInput.value;
    });
  }

  if (dynInfinityBtn) {
    dynInfinityBtn.addEventListener('click', () => {
      draft.dynUnlimited = !draft.dynUnlimited;
      syncInfinityUI(dynStockInput, dynInfinityBtn, draft.dynUnlimited);
    });
  }

  if (simpleStockInput) {
    simpleStockInput.addEventListener('input', () => {
      draft.simpleStock = simpleStockInput.value;
    });
  }

  if (simpleInfinityBtn) {
    simpleInfinityBtn.addEventListener('click', () => {
      draft.simpleUnlimited = !draft.simpleUnlimited;
      syncInfinityUI(simpleStockInput, simpleInfinityBtn, draft.simpleUnlimited);
    });
  }

  document.querySelectorAll('[data-wizard-back-name]').forEach((btn) => {
    btn.addEventListener('click', openNameStep);
  });

  document.querySelectorAll('[data-wizard-save-skip]').forEach((btn) => {
    btn.addEventListener('click', () => finishProduct(true));
  });

  document.querySelectorAll('[data-wizard-finish]').forEach((btn) => {
    btn.addEventListener('click', () => finishProduct(false));
  });

  const prodTourBtn = document.getElementById('prodTourBtn');
  if (prodTourBtn) {
    prodTourBtn.addEventListener('click', () => showToast('Bấm "Tạo sản phẩm" để chọn mẫu và thêm tồn kho.'));
  }

  const prodEmbedBtn = document.getElementById('prodEmbedBtn');
  if (prodEmbedBtn) {
    prodEmbedBtn.addEventListener('click', () => showToast('Tính năng nhúng sản phẩm sẽ khả dụng khi nối backend.'));
  }

  const prodGuideLink = document.getElementById('prodGuideLink');
  if (prodGuideLink) {
    prodGuideLink.addEventListener('click', (e) => {
      e.preventDefault();
      showToast('Mỗi dòng trong ô nhập tương ứng với 1 sản phẩm giao tự động.');
    });
  }

  window.digitalDropProducts = { showList };
  renderList();
})();
