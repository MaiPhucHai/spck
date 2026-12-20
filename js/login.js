(() => {
  'use strict';

  const form = document.getElementById('loginForm');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const toggleBtn = document.getElementById('togglePassword');
  const eyeIcon = document.getElementById('eyeIcon');
  const errorBox = document.getElementById('loginError');
  const successBox = document.getElementById('loginSuccess');
  const forgotLink = document.getElementById('forgotLink');
  const googleBtn = document.getElementById('googleLoginBtn');

  const showMessage = (target, msg) => {
    if (!target) return;
    target.textContent = msg;
    target.classList.toggle('is-visible', Boolean(msg));
  };

  if (passwordInput && toggleBtn && eyeIcon) {
    toggleBtn.addEventListener('click', () => {
      const showing = passwordInput.type === 'text';
      passwordInput.type = showing ? 'password' : 'text';
      toggleBtn.setAttribute('aria-pressed', String(!showing));
      toggleBtn.setAttribute('aria-label', showing ? 'Hiện mật khẩu' : 'Ẩn mật khẩu');
      eyeIcon.innerHTML = showing
        ? '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>'
        : '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line>';
    });
  }

  if (form && emailInput && passwordInput) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = emailInput.value.trim();
      const password = passwordInput.value;

      emailInput.classList.remove('is-invalid');
      passwordInput.classList.remove('is-invalid');
      showMessage(errorBox, '');
      showMessage(successBox, '');

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        emailInput.classList.add('is-invalid');
        showMessage(errorBox, 'Vui lòng nhập địa chỉ email hợp lệ.');
        emailInput.focus();
        return;
      }

      if (!password) {
        passwordInput.classList.add('is-invalid');
        showMessage(errorBox, 'Vui lòng nhập mật khẩu.');
        passwordInput.focus();
        return;
      }

      try {
        const existing = JSON.parse(localStorage.getItem('digitaldrop_store') || '{}');
        localStorage.setItem('digitaldrop_store', JSON.stringify({ ...existing, email }));
      } catch {
        // ignore storage restrictions
      }
      window.location.href = 'dashboard.html';
    });
  }

  if (forgotLink && emailInput) {
    forgotLink.addEventListener('click', (e) => {
      e.preventDefault();
      const email = emailInput.value.trim();
      showMessage(errorBox, '');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        emailInput.classList.add('is-invalid');
        showMessage(errorBox, 'Nhập email của bạn trước khi chọn Quên mật khẩu.');
        emailInput.focus();
        return;
      }
      emailInput.classList.remove('is-invalid');
      showMessage(successBox, `Đã ghi nhận yêu cầu đặt lại mật khẩu cho ${email} (demo tĩnh).`);
    });
  }

  if (googleBtn) {
    googleBtn.addEventListener('click', () => {
      showMessage(successBox, '');
      showMessage(errorBox, 'Đăng nhập bằng Google cần kết nối backend OAuth (chưa cấu hình ở bản demo tĩnh).');
    });
  }
})();
