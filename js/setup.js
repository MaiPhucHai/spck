(() => {
  'use strict';

  const toSlug = (str) =>
    str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'studio-digital';

  const params = new URLSearchParams(window.location.search);
  const state = {
    step: 1,
    storeName: params.get('store') || 'Studio Digital',
    slug: params.get('slug') || '',
    description: '',
    logoDataUrl: '',
    brandColor: '',
    currency: 'VND',
    theme: 'light'
  };

  if (!state.slug) state.slug = toSlug(state.storeName);

  // Elements
  const shopNameInput = document.getElementById('shopName');
  const shopUrlPreview = document.getElementById('shopUrlPreview');
  const shopDescInput = document.getElementById('shopDesc');
  const charCount = document.getElementById('charCount');
  const logoFile = document.getElementById('logoFile');
  const uploadLogoBtn = document.getElementById('uploadLogoBtn');
  const logoPreview = document.getElementById('logoPreview');
  const brandColorInput = document.getElementById('brandColor');
  const colorSwatch = document.getElementById('colorSwatch');
  const colorLabel = document.getElementById('colorLabel');
  const clearColorBtn = document.getElementById('clearColorBtn');
  const currencySelect = document.getElementById('currency');
  const step1Error = document.getElementById('step1Error');

  const stepEyebrow = document.getElementById('stepEyebrow');
  const stepTitle = document.getElementById('stepTitle');
  const stepSubtitle = document.getElementById('stepSubtitle');
  const backBtn = document.getElementById('backBtn');
  const nextBtn = document.getElementById('nextBtn');

  // Prefill from signup query params
  if (shopNameInput) {
    shopNameInput.value = state.storeName;
    if (shopUrlPreview) shopUrlPreview.textContent = `https://${state.slug}.digitaldrop.io.vn`;

    shopNameInput.addEventListener('input', () => {
      state.storeName = shopNameInput.value.trim();
      state.slug = toSlug(state.storeName);
      if (shopUrlPreview) shopUrlPreview.textContent = `https://${state.slug}.digitaldrop.io.vn`;
    });
  }

  // Description counter
  if (shopDescInput && charCount) {
    shopDescInput.addEventListener('input', () => {
      state.description = shopDescInput.value.trim();
      charCount.textContent = `${shopDescInput.value.length} / 600`;
    });
  }

  // Logo upload preview
  if (uploadLogoBtn && logoFile && logoPreview) {
    uploadLogoBtn.addEventListener('click', () => logoFile.click());
    logoFile.addEventListener('change', () => {
      const file = logoFile.files && logoFile.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        state.logoDataUrl = String(reader.result);
        logoPreview.innerHTML = `<img src="${state.logoDataUrl}" alt="Logo cửa hàng">`;
      };
      reader.readAsDataURL(file);
    });
  }

  // Brand color picker
  const applyColorUI = () => {
    if (!colorSwatch || !colorLabel || !clearColorBtn) return;
    if (state.brandColor) {
      colorSwatch.style.background = state.brandColor;
      colorSwatch.classList.add('has-color');
      colorLabel.textContent = state.brandColor.toUpperCase();
      clearColorBtn.hidden = false;
    } else {
      colorSwatch.style.background = 'transparent';
      colorSwatch.classList.remove('has-color');
      colorLabel.textContent = 'Chọn màu';
      clearColorBtn.hidden = true;
    }
  };

  if (brandColorInput) {
    brandColorInput.addEventListener('input', () => {
      state.brandColor = brandColorInput.value;
      applyColorUI();
    });
  }

  if (clearColorBtn) {
    clearColorBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      state.brandColor = '';
      applyColorUI();
    });
  }

  // Currency select
  if (currencySelect) {
    currencySelect.addEventListener('change', () => {
      state.currency = currencySelect.value;
    });
  }

  // Step 2 building simulation -> live storefront preview
  const buildBox = document.getElementById('buildBox');
  const previewReady = document.getElementById('previewReady');
  const buildStatus = document.getElementById('buildStatus');
  const buildProgress = document.getElementById('buildProgress');
  const buildProgressFill = document.getElementById('buildProgressFill');
  const setupActions = document.querySelector('.setup-actions');
  const retryDesignBtn = document.getElementById('retryDesignBtn');
  const retryCountText = document.getElementById('retryCountText');
  const storefrontFrame = document.getElementById('storefrontFrame');
  let buildTimer = null;
  let retriesLeft = 2;
  let variantIdx = 0;

  const variants = [
    { accent: '#EB6A3A', bg: '#FAF7F2', title: 'Sản phẩm số chọn lọc, <span>giao ngay</span> trong chớp mắt' },
    { accent: '#6571FF', bg: '#F6F7FF', title: 'Trải nghiệm mua sắm <span>mượt mà</span> cho mọi khách hàng' },
    { accent: '#0F766E', bg: '#F2FAF9', title: 'Cửa hàng số hiện đại, <span>tin cậy</span> từng đơn hàng' }
  ];

  const renderStorefrontPreview = () => {
    const preset = variants[variantIdx % variants.length];
    const accent = variantIdx === 0 && state.brandColor ? state.brandColor : preset.accent;
    const sfBrand = document.getElementById('sfBrand');
    const sfEyebrow = document.getElementById('sfEyebrow');
    const sfHeadline = document.getElementById('sfHeadline');
    const sfSub = document.getElementById('sfSub');
    const previewReadySub = document.getElementById('previewReadySub');
    const openStoreBtn = document.getElementById('openStoreBtn');

    if (storefrontFrame) {
      storefrontFrame.style.setProperty('--sf-accent', accent);
      storefrontFrame.style.setProperty('--sf-bg', preset.bg);
    }
    if (sfBrand) {
      if (state.logoDataUrl) {
        sfBrand.innerHTML = `<img src="${state.logoDataUrl}" alt="Logo"><span></span>`;
        const span = sfBrand.querySelector('span');
        if (span) span.textContent = state.storeName || 'Studio Digital';
      } else {
        sfBrand.textContent = state.storeName || 'Studio Digital';
      }
    }
    if (sfEyebrow) sfEyebrow.textContent = `Chào mừng đến với ${state.storeName || 'Studio Digital'}`;
    if (sfHeadline) sfHeadline.innerHTML = preset.title;
    if (sfSub) sfSub.textContent = state.description || 'Cung cấp sản phẩm chất lượng cao, thanh toán nhanh chóng và giao hàng tự động 24/7.';
    if (previewReadySub) previewReadySub.textContent = `Thiết kế cho ${state.storeName || 'Studio Digital'}: màu sắc, phông chữ, bố cục và nội dung trang chủ.`;
    if (openStoreBtn) openStoreBtn.setAttribute('href', `https://${state.slug}.digitaldrop.io.vn`);
  };

  const stopBuild = () => {
    if (buildTimer) {
      window.clearInterval(buildTimer);
      buildTimer = null;
    }
  };

  const buildStages = [
    { pct: 25, text: 'Đang dàn trang chủ...' },
    { pct: 55, text: 'Đang áp dụng màu sắc & logo thương hiệu...' },
    { pct: 85, text: 'Đang tối ưu hiển thị đa thiết bị...' },
    { pct: 100, text: 'Hoàn tất! Đang mở bản xem trước...' }
  ];

  const startBuildSequence = () => {
    stopBuild();
    if (buildBox) buildBox.classList.remove('is-hidden');
    if (previewReady) previewReady.classList.add('is-hidden');
    if (setupActions) setupActions.classList.add('is-hidden');

    let idx = 0;
    const applyStage = (stage) => {
      if (buildStatus) buildStatus.textContent = stage.text;
      if (buildProgressFill) buildProgressFill.style.width = `${stage.pct}%`;
      if (buildProgress) buildProgress.setAttribute('aria-valuenow', String(stage.pct));
    };

    applyStage(buildStages[0]);

    buildTimer = window.setInterval(() => {
      idx += 1;
      if (idx < buildStages.length) {
        applyStage(buildStages[idx]);
      } else {
        stopBuild();
        renderStorefrontPreview();
        if (buildBox) buildBox.classList.add('is-hidden');
        if (previewReady) previewReady.classList.remove('is-hidden');
        if (setupActions) setupActions.classList.remove('is-hidden');
      }
    }, 900);
  };

  if (retryDesignBtn) {
    retryDesignBtn.addEventListener('click', () => {
      if (retriesLeft <= 0) return;
      retriesLeft -= 1;
      variantIdx += 1;
      if (retryCountText) retryCountText.textContent = `(còn ${retriesLeft} lượt hôm nay)`;
      if (retriesLeft === 0) retryDesignBtn.disabled = true;
      startBuildSequence();
    });
  }

  const renderDone = () => {
    const doneName = document.getElementById('doneName');
    const doneUrl = document.getElementById('doneUrl');
    const doneCurrency = document.getElementById('doneCurrency');
    const doneColor = document.getElementById('doneColor');
    if (doneName) doneName.textContent = state.storeName || 'Studio Digital';
    if (doneUrl) doneUrl.textContent = `https://${state.slug}.digitaldrop.io.vn`;
    if (doneCurrency) doneCurrency.textContent = state.currency;
    if (doneColor) doneColor.textContent = (state.brandColor || '#6571FF').toUpperCase();
  };

  const copy = {
    1: {
      eyebrow: 'BƯỚC 1 · TRONG 3',
      title: 'Giới thiệu về cửa hàng',
      subtitle: 'Tên, mô tả sản phẩm và logo sẽ là nền tảng để dựng trang bán hàng của bạn.',
      next: 'Tạo giao diện cửa hàng'
    },
    2: {
      eyebrow: 'BƯỚC 2 · TRONG 3',
      title: 'Giao diện cửa hàng',
      subtitle: 'Trang chủ được thiết kế theo thương hiệu của bạn, sẵn sàng đón khách.',
      next: 'Hoàn tất thiết lập'
    },
    3: {
      eyebrow: 'BƯỚC 3 · TRONG 3',
      title: 'Thiết lập hoàn tất',
      subtitle: 'Mọi thông tin cửa hàng của bạn đã sẵn sàng.',
      next: 'Vào bảng điều khiển'
    }
  };

  const setStep = (step) => {
    stopBuild();
    state.step = step;
    document.querySelectorAll('[data-pane]').forEach((pane) => {
      pane.classList.toggle('is-active', Number(pane.getAttribute('data-pane')) === step);
    });
    document.querySelectorAll('[data-step-ind]').forEach((el) => {
      const n = Number(el.getAttribute('data-step-ind'));
      el.classList.toggle('is-active', n === step);
      el.classList.toggle('is-done', n < step);
    });
    document.querySelectorAll('[data-conn]').forEach((el) => {
      const n = Number(el.getAttribute('data-conn'));
      el.classList.toggle('is-done', n < step);
    });

    if (stepEyebrow) stepEyebrow.textContent = copy[step].eyebrow;
    if (stepTitle) stepTitle.textContent = copy[step].title;
    if (stepSubtitle) stepSubtitle.textContent = copy[step].subtitle;
    if (setupActions) setupActions.classList.toggle('is-hidden', step === 2);
    if (backBtn) backBtn.disabled = step === 1;
    if (nextBtn) {
      nextBtn.innerHTML = `${copy[step].next} <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>`;
    }

    if (step === 2) startBuildSequence();
    if (step === 3) renderDone();
  };

  if (backBtn) {
    backBtn.addEventListener('click', () => {
      if (state.step > 1) setStep(state.step - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (state.step === 1) {
        const name = shopNameInput ? shopNameInput.value.trim() : '';
        const desc = shopDescInput ? shopDescInput.value.trim() : '';

        if (shopNameInput) shopNameInput.classList.remove('is-invalid');
        if (shopDescInput) shopDescInput.classList.remove('is-invalid');

        if (name.length < 2) {
          if (shopNameInput) {
            shopNameInput.classList.add('is-invalid');
            shopNameInput.focus();
          }
          if (step1Error) {
            step1Error.textContent = 'Vui lòng nhập tên cửa hàng (tối thiểu 2 ký tự).';
            step1Error.classList.add('is-visible');
          }
          return;
        }

        if (desc.length < 10) {
          if (shopDescInput) {
            shopDescInput.classList.add('is-invalid');
            shopDescInput.focus();
          }
          if (step1Error) {
            step1Error.textContent = 'Vui lòng mô tả sản phẩm tối thiểu 10 ký tự.';
            step1Error.classList.add('is-visible');
          }
          return;
        }

        if (step1Error) step1Error.classList.remove('is-visible');
        state.storeName = name;
        state.slug = toSlug(name);
        state.description = desc;
        setStep(2);
        return;
      }

      if (state.step === 2) {
        setStep(3);
        return;
      }

      try {
        localStorage.setItem(
          'digitaldrop_store',
          JSON.stringify({
            storeName: state.storeName,
            slug: state.slug,
            currency: state.currency,
            brandColor: state.brandColor,
            email: params.get('email') || ''
          })
        );
      } catch {
        // ignore storage restrictions
      }
      window.location.href = 'dashboard.html';
    });
  }
})();
