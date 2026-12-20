(() => {
  'use strict';

  const savedStore = (() => {
    try {
      return JSON.parse(localStorage.getItem('digitaldrop_store') || '{}');
    } catch {
      return {};
    }
  })();

  const storeNameEl = document.getElementById('sidebarStoreName');
  const openStoreExternal = document.getElementById('openStoreExternal');
  const userEmailEl = document.getElementById('userEmail');
  const userAvatarEl = document.getElementById('userAvatar');
  const currencySelect = document.getElementById('currencySelect');

  if (storeNameEl && savedStore.storeName) storeNameEl.textContent = savedStore.storeName;
  if (openStoreExternal && savedStore.slug) {
    openStoreExternal.setAttribute('href', `https://${savedStore.slug}.digitaldrop.io.vn`);
  }
  if (userEmailEl && savedStore.email) {
    userEmailEl.textContent = savedStore.email;
    if (userAvatarEl) userAvatarEl.textContent = savedStore.email[0].toUpperCase();
  }
  if (currencySelect && savedStore.currency) {
    currencySelect.value = savedStore.currency;
  }

  // Toast helper
  const toastEl = document.getElementById('dashToast');
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove('is-visible'), 2500);
  };

  // Mobile sidebar drawer
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');

  const closeSidebar = () => {
    if (sidebar) sidebar.classList.remove('is-open');
    if (backdrop) backdrop.classList.remove('is-open');
  };

  if (mobileMenuBtn && sidebar && backdrop) {
    mobileMenuBtn.addEventListener('click', () => {
      sidebar.classList.toggle('is-open');
      backdrop.classList.toggle('is-open');
    });
    backdrop.addEventListener('click', closeSidebar);
  }

  // Notifications & Filter popovers
  const notifBtn = document.getElementById('notifBtn');
  const notifPopover = document.getElementById('notifPopover');
  const filterToggleBtn = document.getElementById('filterToggleBtn');
  const filterPopover = document.getElementById('filterPopover');

  if (notifBtn && notifPopover) {
    notifBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = notifPopover.classList.toggle('is-open');
      notifBtn.setAttribute('aria-expanded', String(open));
    });
  }

  if (filterToggleBtn && filterPopover) {
    filterToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = filterPopover.classList.toggle('is-open');
      filterToggleBtn.setAttribute('aria-expanded', String(open));
    });
  }

  document.addEventListener('click', (e) => {
    if (notifPopover && notifBtn && !notifPopover.contains(e.target) && !notifBtn.contains(e.target)) {
      notifPopover.classList.remove('is-open');
      notifBtn.setAttribute('aria-expanded', 'false');
    }
    if (filterPopover && filterToggleBtn && !filterPopover.contains(e.target) && !filterToggleBtn.contains(e.target)) {
      filterPopover.classList.remove('is-open');
      filterToggleBtn.setAttribute('aria-expanded', 'false');
    }
  });

  // Collapsible sidebar groups
  document.querySelectorAll('.nav-group-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const group = btn.closest('.nav-group');
      if (!group) return;
      const collapsed = group.classList.toggle('is-collapsed');
      btn.setAttribute('aria-expanded', String(!collapsed));
    });
  });

  // Sidebar navigation active highlight
  const pageTitle = document.getElementById('pageTitle');
  const pageSub = document.getElementById('pageSub');
  const navItems = document.querySelectorAll('.nav-item[data-nav]');

  const overviewView = document.getElementById('overviewView');
  const productsView = document.getElementById('productsView');

  const activateNav = (name) => {
    navItems.forEach((n) => n.classList.toggle('is-active', n.getAttribute('data-nav') === name));
    const isProducts = name === 'Sản phẩm';
    if (overviewView) overviewView.classList.toggle('is-hidden', isProducts);
    if (productsView) productsView.classList.toggle('is-hidden', !isProducts);
    if (isProducts && window.digitalDropProducts) {
      window.digitalDropProducts.showList();
    }
    if (pageTitle) pageTitle.textContent = name;
    if (pageSub) {
      pageSub.textContent =
        name === 'Tổng quan'
          ? 'Khám phá các cập nhật và số liệu mới nhất về cửa hàng của bạn hôm nay.'
          : `Đang xem mục ${name} (bản giao diện demo).`;
    }
    closeSidebar();
  };

  navItems.forEach((item) => {
    item.addEventListener('click', () => activateNav(item.getAttribute('data-nav') || 'Tổng quan'));
  });

  document.querySelectorAll('[data-jump-nav]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = link.getAttribute('data-jump-nav');
      if (target) activateNav(target);
    });
  });

  // Sidebar search + Ctrl+K
  const searchInput = document.getElementById('sidebarSearch');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      navItems.forEach((item) => {
        const text = (item.textContent || '').toLowerCase();
        item.classList.toggle('is-hidden', Boolean(q) && !text.includes(q));
      });
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInput.focus();
      }
    });
  }

  // Dashboard Data & Interactive Charts
  const dates = ['10 Th12, 2026', '11 Th12, 2026', '12 Th12, 2026', '13 Th12, 2026', '14 Th12, 2026', '15 Th12, 2026', '16 Th12, 2026'];
  const xCoords = [62, 155.3, 248.6, 342, 435.3, 528.6, 622];

  const state = {
    tab: 'revenue',
    range: 'today',
    currency: currencySelect ? currencySelect.value : 'VND',
    prodTab: 'best'
  };

  const fmtMoney = (usd) => {
    if (state.currency === 'USD') return `$${usd.toFixed(2)}`;
    if (state.currency === 'EUR') return `€${(usd * 0.92).toFixed(2)}`;
    return `${Math.round(usd * 25000).toLocaleString('vi-VN')} ₫`;
  };

  const fmtShortTick = (usd) => {
    if (state.currency === 'USD') return `$${usd.toFixed(2)}`;
    if (state.currency === 'EUR') return `€${(usd * 0.92).toFixed(2)}`;
    const vnd = Math.round(usd * 25000);
    if (vnd === 0) return '0 ₫';
    if (vnd >= 1000000) return `${(vnd / 1000000).toFixed(1).replace('.', ',')} tr`;
    return `${Math.round(vnd / 1000)}k ₫`;
  };

  const datasets = {
    today: {
      revMax: 4,
      ordMax: 4,
      revSeries: [0, 0, 0, 0, 0, 0, 0],
      ordSeries: [0, 0, 0, 0, 0, 0, 0],
      viewSeries: [0, 0, 0, 0, 0, 0, 0],
      visSeries: [0, 0, 0, 0, 0, 0, 0],
      revenue: { rev: 0, orders: 0, customers: 0, aov: 0, delta: '— 0,00% thay đổi', up: false },
      traffic: { views: 0, visitors: 0, bounce: '0%', conv: '0,00%', delta: '— 0,00% thay đổi', up: false },
      orders: [],
      products: { best: [], decliners: [], risers: [] },
      spenders: [],
      methods: []
    },
    '7d': {
      revMax: 400,
      ordMax: 12,
      revSeries: [110, 160, 140, 240, 210, 320, 360],
      ordSeries: [3, 5, 4, 7, 6, 9, 11],
      viewSeries: [220, 310, 290, 410, 380, 520, 590],
      visSeries: [95, 140, 130, 190, 175, 240, 270],
      revenue: { rev: 1540, orders: 45, customers: 38, aov: 34.22, delta: '+14,20% thay đổi', up: true },
      traffic: { views: 2720, visitors: 1240, bounce: '36,4%', conv: '3,63%', delta: '+9,80% thay đổi', up: true },
      orders: [
        { id: '#DD-1042', customer: 'minh.nguyen@studio.vn', usd: 49, time: '12 phút trước' },
        { id: '#DD-1041', customer: 'linh.tran@design.co', usd: 29, time: '1 giờ trước' },
        { id: '#DD-1040', customer: 'hoang.pham@dev.vn', usd: 79, time: '3 giờ trước' }
      ],
      products: {
        best: [
          { name: 'Gói Pro License', usd: 780 },
          { name: 'Bộ Template UI', usd: 490 },
          { name: 'Gói Starter', usd: 270 }
        ],
        decliners: [{ name: 'Ebook Growth v1', usd: 45 }],
        risers: [
          { name: 'Gói Pro License', usd: 780 },
          { name: 'Bộ Template UI', usd: 490 }
        ]
      },
      spenders: [
        { name: 'anh.le@agency.vn', usd: 238 },
        { name: 'hoang.pham@dev.vn', usd: 158 },
        { name: 'minh.nguyen@studio.vn', usd: 118 }
      ],
      methods: [
        { name: 'Chuyển khoản VietQR', share: '64%' },
        { name: 'Thẻ quốc tế (Stripe)', share: '28%' },
        { name: 'Crypto (USDT)', share: '8%' }
      ]
    },
    '30d': {
      revMax: 1200,
      ordMax: 32,
      revSeries: [420, 560, 630, 790, 860, 1020, 1140],
      ordSeries: [11, 14, 17, 20, 23, 27, 30],
      viewSeries: [980, 1240, 1410, 1620, 1890, 2120, 2460],
      visSeries: [420, 530, 610, 740, 830, 960, 1120],
      revenue: { rev: 5420, orders: 142, customers: 114, aov: 38.17, delta: '+28,40% thay đổi', up: true },
      traffic: { views: 11720, visitors: 5210, bounce: '33,8%', conv: '2,73%', delta: '+21,30% thay đổi', up: true },
      orders: [
        { id: '#DD-1042', customer: 'minh.nguyen@studio.vn', usd: 49, time: '12 phút trước' },
        { id: '#DD-1041', customer: 'linh.tran@design.co', usd: 29, time: '1 giờ trước' },
        { id: '#DD-1040', customer: 'hoang.pham@dev.vn', usd: 79, time: '3 giờ trước' },
        { id: '#DD-1039', customer: 'anh.le@agency.vn', usd: 119, time: 'Hôm qua' }
      ],
      products: {
        best: [
          { name: 'Gói Pro License', usd: 2640 },
          { name: 'Bộ Template UI', usd: 1790 },
          { name: 'Gói Starter', usd: 990 }
        ],
        decliners: [{ name: 'Ebook Growth v1', usd: 140 }],
        risers: [
          { name: 'Gói Pro License', usd: 2640 },
          { name: 'Gói Starter', usd: 990 }
        ]
      },
      spenders: [
        { name: 'anh.le@agency.vn', usd: 620 },
        { name: 'hoang.pham@dev.vn', usd: 440 },
        { name: 'linh.tran@design.co', usd: 310 }
      ],
      methods: [
        { name: 'Chuyển khoản VietQR', share: '68%' },
        { name: 'Thẻ quốc tế (Stripe)', share: '25%' },
        { name: 'Crypto (USDT)', share: '7%' }
      ]
    }
  };

  const yFromVal = (val, max) => {
    const safeMax = max <= 0 ? 1 : max;
    const ratio = Math.max(0, Math.min(1, val / safeMax));
    return 180 - ratio * 160;
  };

  const buildSmoothPath = (series, max) => {
    const pts = series.map((v, i) => ({ x: xCoords[i], y: yFromVal(v, max) }));
    if (series.every((v) => v === 0)) return { path: 'M62,180 L622,180', pts };
    let d = `M${pts[0].x},${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i += 1) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const midX = ((p0.x + p1.x) / 2).toFixed(1);
      d += ` C${midX},${p0.y.toFixed(1)} ${midX},${p1.y.toFixed(1)} ${p1.x},${p1.y.toFixed(1)}`;
    }
    return { path: d, pts };
  };

  let currentChart1 = { pts: [], values: [], format: (v) => String(v) };
  let currentChart2 = { pts: [], values: [], format: (v) => String(v) };

  const renderBreakdowns = () => {
    const data = datasets[state.range] || datasets.today;
    const prodBox = document.getElementById('productsBreakdownBox');
    const spendBox = document.getElementById('spendersBreakdownBox');
    const methBox = document.getElementById('methodsBreakdownBox');

    const prodRows = data.products[state.prodTab] || [];
    if (prodBox) {
      prodBox.innerHTML = prodRows.length
        ? `<ul class="sub-list">${prodRows.map((p) => `<li><span>${p.name}</span><strong>${fmtMoney(p.usd)}</strong></li>`).join('')}</ul>`
        : '<div class="sub-empty">Chưa có dữ liệu trong giai đoạn này.</div>';
    }

    if (spendBox) {
      spendBox.innerHTML = data.spenders.length
        ? `<ul class="sub-list">${data.spenders.map((s) => `<li><span>${s.name}</span><strong>${fmtMoney(s.usd)}</strong></li>`).join('')}</ul>`
        : '<div class="sub-empty">Chưa có dữ liệu trong giai đoạn này.</div>';
    }

    if (methBox) {
      methBox.innerHTML = data.methods.length
        ? `<ul class="sub-list">${data.methods.map((m) => `<li><span>${m.name}</span><strong>${m.share}</strong></li>`).join('')}</ul>`
        : '<div class="sub-empty">Chưa có dữ liệu trong giai đoạn này.</div>';
    }
  };

  const renderDashboard = () => {
    const data = datasets[state.range] || datasets.today;
    const isRevTab = state.tab === 'revenue';

    const labels = isRevTab
      ? ['DOANH THU', 'ĐƠN HÀNG', 'KHÁCH HÀNG', 'GIÁ TRỊ ĐƠN TB']
      : ['LƯỢT XEM TRANG', 'KHÁCH TRUY CẬP', 'TỶ LỆ THOÁT', 'CHUYỂN ĐỔI'];

    const values = isRevTab
      ? [fmtMoney(data.revenue.rev), String(data.revenue.orders), String(data.revenue.customers), fmtMoney(data.revenue.aov)]
      : [
          data.traffic.views.toLocaleString('vi-VN'),
          data.traffic.visitors.toLocaleString('vi-VN'),
          data.traffic.bounce,
          data.traffic.conv
        ];

    const deltaObj = isRevTab ? data.revenue : data.traffic;

    labels.forEach((lbl, i) => {
      const idx = i + 1;
      const lEl = document.getElementById(`kpiLabel${idx}`);
      const vEl = document.getElementById(`kpiVal${idx}`);
      const dEl = document.getElementById(`kpiDelta${idx}`);
      if (lEl) lEl.textContent = lbl;
      if (vEl) vEl.textContent = values[i];
      if (dEl) {
        dEl.textContent = deltaObj.delta;
        dEl.classList.toggle('is-up', deltaObj.up);
      }
    });

    // Charts
    const chart1Title = document.getElementById('chart1Title');
    const chart2Title = document.getElementById('chart2Title');
    if (chart1Title) chart1Title.textContent = isRevTab ? 'DOANH THU' : 'LƯỢT XEM TRANG';
    if (chart2Title) chart2Title.textContent = isRevTab ? 'ĐƠN HÀNG' : 'KHÁCH TRUY CẬP';

    const series1 = isRevTab ? data.revSeries : data.viewSeries;
    const max1 = isRevTab ? data.revMax : Math.max(400, ...data.viewSeries);
    const series2 = isRevTab ? data.ordSeries : data.visSeries;
    const max2 = isRevTab ? data.ordMax : Math.max(200, ...data.visSeries);

    const revYAxis = document.getElementById('revYAxis');
    if (revYAxis) {
      const steps = [1, 0.75, 0.5, 0.25, 0];
      const ys = [24, 64, 104, 144, 184];
      revYAxis.innerHTML = steps
        .map((s, idx) => {
          const val = max1 * s;
          const label = isRevTab ? fmtShortTick(val) : String(Math.round(val));
          return `<text x="50" y="${ys[idx]}" text-anchor="end">${label}</text>`;
        })
        .join('');
    }

    const ordYAxis = document.getElementById('ordYAxis');
    if (ordYAxis) {
      const steps = [1, 0.75, 0.5, 0.25, 0];
      const ys = [24, 64, 104, 144, 184];
      ordYAxis.innerHTML = steps
        .map((s, idx) => `<text x="50" y="${ys[idx]}" text-anchor="end">${Math.round(max2 * s)}</text>`)
        .join('');
    }

    const c1 = buildSmoothPath(series1, max1);
    const c2 = buildSmoothPath(series2, max2);

    const revLine = document.getElementById('revLinePath');
    const revArea = document.getElementById('revAreaPath');
    const ordLine = document.getElementById('ordLinePath');
    const ordArea = document.getElementById('ordAreaPath');

    if (revLine) revLine.setAttribute('d', c1.path);
    if (revArea) revArea.setAttribute('d', `${c1.path} L622,180 L62,180 Z`);
    if (ordLine) ordLine.setAttribute('d', c2.path);
    if (ordArea) ordArea.setAttribute('d', `${c2.path} L622,180 L62,180 Z`);

    currentChart1 = {
      pts: c1.pts,
      values: series1,
      format: (v) => (isRevTab ? fmtMoney(v) : v.toLocaleString('vi-VN'))
    };
    currentChart2 = {
      pts: c2.pts,
      values: series2,
      format: (v) => v.toLocaleString('vi-VN')
    };

    // Latest completed orders
    const ordersBody = document.getElementById('ordersPanelBody');
    if (ordersBody) {
      if (!data.orders.length) {
        ordersBody.innerHTML = '<div class="orders-empty">Chưa có đơn hàng nào.</div>';
      } else {
        ordersBody.innerHTML = `<ul class="orders-list">${data.orders
          .map(
            (o) =>
              `<li class="order-row"><div><div class="order-id">${o.id}</div><div class="order-customer">${o.customer}</div></div><div class="order-right"><div class="order-amount">${fmtMoney(o.usd)}</div><div class="order-time">${o.time}</div></div></li>`
          )
          .join('')}</ul>`;
      }
    }

    renderBreakdowns();
  };

  // Interactive SVG Chart Hover (Vertical line + dot + floating card tooltip)
  const bindChartHover = (wrapId, svgId, lineId, dotId, tipId, dateId, valId, getChart) => {
    const wrap = document.getElementById(wrapId);
    const svg = document.getElementById(svgId);
    const line = document.getElementById(lineId);
    const dot = document.getElementById(dotId);
    const tip = document.getElementById(tipId);
    const dateEl = document.getElementById(dateId);
    const valEl = document.getElementById(valId);
    if (!wrap || !svg || !line || !dot || !tip || !dateEl || !valEl) return;

    svg.addEventListener('mousemove', (e) => {
      const rect = svg.getBoundingClientRect();
      if (!rect.width) return;
      const relX = ((e.clientX - rect.left) / rect.width) * 640;
      const chart = getChart();
      if (!chart.pts.length) return;

      let bestIdx = 0;
      let bestDist = Infinity;
      chart.pts.forEach((p, idx) => {
        const dist = Math.abs(p.x - relX);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });

      const pt = chart.pts[bestIdx];
      line.setAttribute('x1', String(pt.x));
      line.setAttribute('x2', String(pt.x));
      dot.setAttribute('cx', String(pt.x));
      dot.setAttribute('cy', String(pt.y));

      dateEl.textContent = dates[bestIdx];
      valEl.textContent = chart.format(chart.values[bestIdx]);

      const pxX = (pt.x / 640) * rect.width;
      const pxY = (pt.y / 215) * rect.height;
      const flipLeft = pxX > rect.width - 135;
      tip.style.left = `${pxX}px`;
      tip.style.top = `${Math.max(34, pxY - 22)}px`;
      tip.style.transform = flipLeft ? 'translate(calc(-100% - 12px), -50%)' : 'translate(12px, -50%)';
      wrap.classList.add('is-hovering');
    });

    svg.addEventListener('mouseleave', () => {
      wrap.classList.remove('is-hovering');
    });
  };

  bindChartHover('revChartWrap', 'revSvg', 'revHoverLine', 'revHoverDot', 'revTooltip', 'revTipDate', 'revTipVal', () => currentChart1);
  bindChartHover('ordChartWrap', 'ordSvg', 'ordHoverLine', 'ordHoverDot', 'ordTooltip', 'ordTipDate', 'ordTipVal', () => currentChart2);

  // Tabs, Filters, and Products Mini-Tabs
  document.querySelectorAll('.dash-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      state.tab = tab.getAttribute('data-tab') || 'revenue';
      document.querySelectorAll('.dash-tab').forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      renderDashboard();
    });
  });

  document.querySelectorAll('[data-prod-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.prodTab = btn.getAttribute('data-prod-tab') || 'best';
      document.querySelectorAll('[data-prod-tab]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderBreakdowns();
    });
  });

  const rangeSelect = document.getElementById('rangeSelect');
  if (rangeSelect) {
    rangeSelect.addEventListener('change', () => {
      state.range = rangeSelect.value;
      renderDashboard();
    });
  }

  if (currencySelect) {
    currencySelect.addEventListener('change', () => {
      state.currency = currencySelect.value;
      renderDashboard();
    });
  }

  const resetFiltersBtn = document.getElementById('resetFiltersBtn');
  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener('click', () => {
      state.range = 'today';
      if (rangeSelect) rangeSelect.value = 'today';
      const productSelect = document.getElementById('productSelect');
      if (productSelect) productSelect.value = 'all';
      if (filterPopover) filterPopover.classList.remove('is-open');
      renderDashboard();
      showToast('Đã đặt lại bộ lọc mặc định.');
    });
  }

  const tourBtn = document.getElementById('tourBtn');
  if (tourBtn) {
    tourBtn.addEventListener('click', () => {
      showToast('Mẹo: Di chuột lên biểu đồ hoặc đổi "Hôm nay" → "7 ngày qua" để xem dữ liệu.');
    });
  }

  const aiFab = document.getElementById('aiFab');
  if (aiFab) {
    aiFab.addEventListener('click', () => {
      showToast('Trợ lý DigitalDrop sẵn sàng hỗ trợ (demo tĩnh).');
    });
  }

  renderDashboard();
})();
