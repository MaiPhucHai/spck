(() => {
  'use strict';

  const heading = document.getElementById('signupHeading');
  const subtitle = document.getElementById('signupSubtitle');

  const stepPanes = {
    1: document.getElementById('stepAccountForm'),
    2: document.getElementById('stepShopForm'),
    3: document.getElementById('stepLaunchPane')
  };

  const stepCopy = {
    1: {
      title: 'Tạo tài khoản',
      subtitle: 'Thiết lập cửa hàng và bắt đầu bán hàng chỉ trong vài phút.'
    },
    2: {
      title: 'Thông tin cửa hàng',
      subtitle: 'Đặt tên và đường dẫn riêng cho cửa hàng sản phẩm số của bạn.'
    },
    3: {
      title: 'Hoàn tất đăng ký',
      subtitle: 'Tài khoản của bạn đã sẵn sàng để bắt đầu thêm sản phẩm.'
    }
  };

  const setStep = (step) => {
    Object.entries(stepPanes).forEach(([num, el]) => {
      if (el) el.classList.toggle('is-active', Number(num) === step);
    });

    document.querySelectorAll('[data-step-indicator]').forEach((el) => {
      const n = Number(el.getAttribute('data-step-indicator'));
      el.classList.toggle('is-active', n === step);
      el.classList.toggle('is-done', n < step);
    });

    document.querySelectorAll('[data-connector]').forEach((el) => {
      const n = Number(el.getAttribute('data-connector'));
      el.classList.toggle('is-done', n < step);
    });

    if (heading && stepCopy[step]) heading.textContent = stepCopy[step].title;
    if (subtitle && stepCopy[step]) subtitle.textContent = stepCopy[step].subtitle;
  };

  const showError = (el, msg) => {
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle('is-visible', Boolean(msg));
  };

  // Password show/hide toggle
  const passwordInput = document.getElementById('password');
  const togglePasswordBtn = document.getElementById('togglePassword');
  const eyeIcon = document.getElementById('eyeIcon');

  if (passwordInput && togglePasswordBtn && eyeIcon) {
    togglePasswordBtn.addEventListener('click', () => {
      const showing = passwordInput.type === 'text';
      passwordInput.type = showing ? 'password' : 'text';
      togglePasswordBtn.setAttribute('aria-pressed', String(!showing));
      togglePasswordBtn.setAttribute('aria-label', showing ? 'Hiện mật khẩu' : 'Ẩn mật khẩu');
      eyeIcon.innerHTML = showing
        ? '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>'
        : '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line>';
    });
  }

  // Step 1 validation
  const emailInput = document.getElementById('email');
  const termsCheckbox = document.getElementById('terms');
  const step1Error = document.getElementById('step1Error');
  const step1Form = stepPanes[1];

  const accountData = { email: '', storeName: '', storeSlug: '' };

  if (step1Form && emailInput && passwordInput && termsCheckbox) {
    step1Form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = emailInput.value.trim();
      const password = passwordInput.value;

      emailInput.classList.remove('is-invalid');
      passwordInput.classList.remove('is-invalid');

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        emailInput.classList.add('is-invalid');
        showError(step1Error, 'Vui lòng nhập địa chỉ email hợp lệ.');
        emailInput.focus();
        return;
      }

      if (password.length < 8) {
        passwordInput.classList.add('is-invalid');
        showError(step1Error, 'Mật khẩu cần tối thiểu 8 ký tự.');
        passwordInput.focus();
        return;
      }

      if (!termsCheckbox.checked) {
        showError(step1Error, 'Vui lòng đồng ý với điều khoản để tiếp tục.');
        termsCheckbox.focus();
        return;
      }

      showError(step1Error, '');
      accountData.email = email;
      setStep(2);
      const storeNameEl = document.getElementById('storeName');
      if (storeNameEl) storeNameEl.focus();
    });
  }

  // Google button demo hint
  const googleBtn = document.getElementById('googleSignupBtn');
  if (googleBtn && step1Error) {
    googleBtn.addEventListener('click', () => {
      showError(step1Error, 'Đăng ký bằng Google cần kết nối backend OAuth (chưa cấu hình ở bản demo tĩnh).');
    });
  }

  // Step 2: slugify store name + validation
  const storeNameInput = document.getElementById('storeName');
  const storeSlugInput = document.getElementById('storeSlug');
  const step2Error = document.getElementById('step2Error');
  const backToStep1 = document.getElementById('backToStep1');
  const step2Form = stepPanes[2];
  let slugEditedManually = false;

  const toSlug = (str) =>
    str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

  if (storeNameInput && storeSlugInput) {
    storeNameInput.addEventListener('input', () => {
      if (!slugEditedManually) {
        storeSlugInput.value = toSlug(storeNameInput.value);
      }
    });

    storeSlugInput.addEventListener('input', () => {
      slugEditedManually = storeSlugInput.value.length > 0;
    });
  }

  if (backToStep1) {
    backToStep1.addEventListener('click', () => setStep(1));
  }

  if (step2Form && storeNameInput && storeSlugInput) {
    step2Form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = storeNameInput.value.trim();
      const slug = toSlug(storeSlugInput.value);

      storeNameInput.classList.remove('is-invalid');
      storeSlugInput.classList.remove('is-invalid');

      if (name.length < 2) {
        storeNameInput.classList.add('is-invalid');
        showError(step2Error, 'Vui lòng nhập tên cửa hàng (tối thiểu 2 ký tự).');
        storeNameInput.focus();
        return;
      }

      if (!slug || slug.length < 2) {
        storeSlugInput.classList.add('is-invalid');
        showError(step2Error, 'Đường dẫn cửa hàng chỉ nên gồm chữ cái, số và dấu gạch ngang.');
        storeSlugInput.focus();
        return;
      }

      showError(step2Error, '');
      accountData.storeName = name;
      accountData.storeSlug = slug;

      const query = new URLSearchParams({
        store: accountData.storeName,
        slug: accountData.storeSlug,
        email: accountData.email
      });
      window.location.href = `setup.html?${query.toString()}`;
    });
  }

  // Prefill email if passed from homepage (?email=...)
  const params = new URLSearchParams(window.location.search);
  const prefillEmail = params.get('email');
  if (prefillEmail && emailInput) {
    emailInput.value = prefillEmail;
  }
})();
