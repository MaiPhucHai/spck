(() => {
  'use strict';

  // 1. Mobile navigation toggle
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  if (menuToggle && mobileMenu) {
    const closeMenu = () => {
      mobileMenu.classList.remove('is-open');
      mobileMenu.setAttribute('aria-hidden', 'true');
      menuToggle.setAttribute('aria-expanded', 'false');
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('is-open');
      mobileMenu.setAttribute('aria-hidden', String(!isOpen));
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        closeMenu();
        menuToggle.focus();
      }
    });
  }

  // 2. Hero email quick-start form validation
  const heroForm = document.getElementById('heroForm');
  const storeEmail = document.getElementById('storeEmail');
  const heroFeedback = document.getElementById('heroFeedback');

  if (heroForm && storeEmail && heroFeedback) {
    heroForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = storeEmail.value.trim();
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      heroFeedback.classList.remove('is-success', 'is-error');

      if (!valid) {
        heroFeedback.textContent = 'Vui lòng nhập địa chỉ email hợp lệ để bắt đầu.';
        heroFeedback.classList.add('is-error');
        storeEmail.focus();
        return;
      }

      heroFeedback.textContent = `Đã ghi nhận ${email}. Sẵn sàng tạo cửa hàng mới.`;
      heroFeedback.classList.add('is-success');
    });
  }

  // 3. Dashboard preview sidebar tab switching
  const tabMeta = {
    overview: {
      title: 'Tổng quan cửa hàng',
      subtitle: 'Theo dõi doanh thu, đơn hàng và tốc độ tăng trưởng theo thời gian thực.'
    },
    orders: {
      title: 'Quản lý đơn hàng',
      subtitle: 'Kiểm tra trạng thái thanh toán và lịch sử giao hàng tự động.'
    },
    products: {
      title: 'Danh mục sản phẩm',
      subtitle: 'Cập nhật kho license key, tệp tải xuống và bảng giá từng gói.'
    },
    customers: {
      title: 'Hồ sơ khách hàng',
      subtitle: 'Xem lịch sử mua hàng, nhóm khách hàng thân thiết và hỗ trợ nhanh.'
    },
    analytics: {
      title: 'Phân tích chuyên sâu',
      subtitle: 'So sánh kênh bán, tỷ lệ chuyển đổi và xu hướng theo chu kỳ.'
    }
  };

  const previewHeading = document.getElementById('previewHeading');
  const previewSubtitle = document.getElementById('previewSubtitle');
  const navTabs = document.querySelectorAll('.preview-nav-btn');

  navTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-tab');
      const info = tabMeta[key];
      if (!info) return;

      navTabs.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');

      if (previewHeading) previewHeading.textContent = info.title;
      if (previewSubtitle) previewSubtitle.textContent = info.subtitle;
    });
  });

  // 4. Dashboard revenue chart timeframe toggle
  const rangeData = {
    '7d': {
      label: '7 ngày gần nhất',
      revenue: '34,2 tr ₫',
      revenueDelta: '+12,4%',
      orders: '386',
      ordersDelta: '+9,1%',
      conv: '4,2%',
      convDelta: '+0,4%',
      line: 'M0,112 C75,104 110,76 175,84 C235,92 275,58 340,66 C405,74 445,48 510,54 C550,58 575,38 600,34'
    },
    '30d': {
      label: '30 ngày gần nhất',
      revenue: '128,4 tr ₫',
      revenueDelta: '+24,8%',
      orders: '1.482',
      ordersDelta: '+18,2%',
      conv: '4,6%',
      convDelta: '+0,8%',
      line: 'M0,118 C65,112 95,94 150,88 C210,82 245,98 300,72 C360,44 405,60 460,42 C515,24 555,34 600,18'
    },
    '90d': {
      label: '90 ngày gần nhất',
      revenue: '392,6 tr ₫',
      revenueDelta: '+41,5%',
      orders: '4.610',
      ordersDelta: '+33,7%',
      conv: '5,1%',
      convDelta: '+1,3%',
      line: 'M0,130 C70,122 120,104 180,96 C240,88 290,74 350,62 C410,50 470,36 530,24 C560,18 582,16 600,12'
    }
  };

  const rangeButtons = document.querySelectorAll('.range-pill');
  const chartLine = document.getElementById('chartLine');
  const chartArea = document.getElementById('chartArea');
  const chartRangeLabel = document.getElementById('chartRangeLabel');
  const kpiRevenue = document.getElementById('kpiRevenue');
  const kpiRevenueDelta = document.getElementById('kpiRevenueDelta');
  const kpiOrders = document.getElementById('kpiOrders');
  const kpiOrdersDelta = document.getElementById('kpiOrdersDelta');
  const kpiConv = document.getElementById('kpiConv');
  const kpiConvDelta = document.getElementById('kpiConvDelta');

  rangeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const range = btn.getAttribute('data-range');
      const data = rangeData[range];
      if (!data) return;

      rangeButtons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      if (chartRangeLabel) chartRangeLabel.textContent = data.label;
      if (kpiRevenue) kpiRevenue.textContent = data.revenue;
      if (kpiRevenueDelta) kpiRevenueDelta.textContent = data.revenueDelta;
      if (kpiOrders) kpiOrders.textContent = data.orders;
      if (kpiOrdersDelta) kpiOrdersDelta.textContent = data.ordersDelta;
      if (kpiConv) kpiConv.textContent = data.conv;
      if (kpiConvDelta) kpiConvDelta.textContent = data.convDelta;
      if (chartLine) chartLine.setAttribute('d', data.line);
      if (chartArea) chartArea.setAttribute('d', `${data.line} L600,150 L0,150 Z`);
    });
  });

  // 5. Pricing billing cycle toggle
  const billingBtns = document.querySelectorAll('.billing-btn');
  const priceAmounts = document.querySelectorAll('.price-amount');

  billingBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-billing');
      billingBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      priceAmounts.forEach((el) => {
        const nextVal = el.getAttribute(`data-${mode}`);
        if (nextVal) el.textContent = nextVal;
      });
    });
  });

  // 6. Subtle scroll reveal (respects prefers-reduced-motion)
  const revealEls = document.querySelectorAll('.reveal');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
  );

  revealEls.forEach((el) => observer.observe(el));
})();
