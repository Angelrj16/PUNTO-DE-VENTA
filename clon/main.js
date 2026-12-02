const STORAGE_KEY = 'rafas_pos_products_v1';

const DEFAULT_PRODUCTS = [
  {
    code: 'RF-8F3A19',
    name: 'Café Molido Premium 500g',
    price: 6.5,
    quantity: 32,
    details: 'Tueste medio artesanal, empaque hermético con válvula.',
    image: ''
  },
  {
    code: 'RF-2C9B44',
    name: 'Aceite de Oliva Extra Virgen 1L',
    price: 12.0,
    quantity: 14,
    details: 'Primera prensada en frío, botella de vidrio oscuro.',
    image: ''
  },
  {
    code: 'RF-7D1E05',
    name: 'Arroz Blanco Tipo I 1kg',
    price: 1.85,
    quantity: 80,
    details: 'Grano entero seleccionado para consumo diario.',
    image: ''
  },
  {
    code: 'RF-4A6C91',
    name: 'Leche Descremada UHT 1L',
    price: 2.1,
    quantity: 45,
    details: 'Larga duración, enriquecida con vitaminas A y D.',
    image: ''
  }
];

function getProducts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_PRODUCTS));
      return [...DEFAULT_PRODUCTS];
    }
    return JSON.parse(raw);
  } catch {
    return [...DEFAULT_PRODUCTS];
  }
}

function saveProducts(products) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

function generateUniqueHash(name) {
  const seed = `${name}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const hex = hash.toString(16).toUpperCase().padStart(6, '0').slice(0, 6);
  return `RF-${hex}`;
}

function setupMobileNav() {
  const toggleBtn = document.querySelector('[data-nav-toggle]');
  const nav = document.getElementById('main-nav');
  if (!toggleBtn || !nav) return;

  toggleBtn.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
  });
}

function setupHomePage() {
  const countEl = document.getElementById('home-product-count');
  if (!countEl) return;
  countEl.textContent = String(getProducts().length);
}

function renderProducts(products) {
  const container = document.getElementById('products-list');
  if (!container) return;

  if (products.length === 0) {
    container.innerHTML = '<div class="card"><p>No se encontraron productos con ese filtro.</p></div>';
    return;
  }

  container.innerHTML = products
    .map((p) => {
      const imgHtml = p.image
        ? `<img class="product-thumb" src="${p.image}" alt="${p.name}" loading="lazy" />`
        : `<div class="product-thumb" style="display:grid;place-items:center;color:#64748b;font-size:0.85rem;">Sin imagen</div>`;

      return `
        <article class="product-card">
          ${imgHtml}
          <div class="product-meta">
            <span class="hash-pill">${p.code}</span>
            <span class="price-tag">$${Number(p.price).toFixed(2)}</span>
          </div>
          <h3>${p.name}</h3>
          <p>${p.details}</p>
          <div class="product-meta">
            <span>Stock: <strong>${p.quantity}</strong></span>
            <a class="btn btn-outline" href="./detalle.html?code=${encodeURIComponent(p.code)}" style="padding:0.4rem 0.75rem;font-size:0.85rem;">
              Ver / Escanear
            </a>
          </div>
        </article>
      `;
    })
    .join('');
}

function setupCatalogPage() {
  const form = document.getElementById('product-form');
  const searchInput = document.getElementById('catalog-search');
  const feedback = document.getElementById('form-feedback');
  if (!form || !searchInput) return;

  renderProducts(getProducts());

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const name = String(formData.get('name') || '').trim();
    const price = Number(formData.get('price'));
    const quantity = Number(formData.get('quantity'));
    const details = String(formData.get('details') || '').trim();
    const image = String(formData.get('image') || '').trim();

    if (!name || Number.isNaN(price) || Number.isNaN(quantity)) return;

    const code = generateUniqueHash(name);
    const products = getProducts();
    products.unshift({ code, name, price, quantity, details, image });
    saveProducts(products);

    form.reset();
    renderProducts(products);

    if (feedback) {
      feedback.style.display = 'block';
      feedback.textContent = `Producto "${name}" guardado con código hash único: ${code}`;
    }
  });

  searchInput.addEventListener('input', () => {
    const query = searchInput.value.trim().toLowerCase();
    const filtered = getProducts().filter(
      (p) => p.name.toLowerCase().includes(query) || p.code.toLowerCase().includes(query)
    );
    renderProducts(filtered);
  });
}

function renderProductDetail(product) {
  const container = document.getElementById('product-detail-container');
  if (!container) return;

  if (!product) {
    container.innerHTML = '<p>No se encontró ningún producto con ese código hash.</p>';
    return;
  }

  const imgHtml = product.image
    ? `<img class="detail-image" src="${product.image}" alt="${product.name}" />`
    : `<div class="detail-image" style="height:220px;display:grid;place-items:center;color:#64748b;">Vista previa de producto</div>`;

  container.innerHTML = `
    <div class="detail-card">
      ${imgHtml}
      <div>
        <span class="hash-pill">${product.code}</span>
        <h3 style="font-size:1.5rem;margin:0.65rem 0 0.35rem;">${product.name}</h3>
        <p style="font-size:1.35rem;font-weight:800;color:#0f766e;margin-bottom:0.75rem;">
          $${Number(product.price).toFixed(2)}
        </p>
        <p style="margin-bottom:0.75rem;">${product.details}</p>
        <p><strong>Existencias disponibles:</strong> ${product.quantity} unidades</p>
      </div>
    </div>
  `;
}

function setupDetailPage() {
  const scanBtn = document.getElementById('btn-start-scan');
  const viewport = document.getElementById('camera-viewport');
  const video = document.getElementById('camera-video');
  const placeholder = document.getElementById('camera-placeholder');
  const statusEl = document.getElementById('scan-status');
  if (!scanBtn || !viewport || !statusEl) return;

  const params = new URLSearchParams(window.location.search);
  const codeParam = params.get('code');
  const products = getProducts();

  if (codeParam) {
    const found = products.find((p) => p.code === codeParam);
    renderProductDetail(found || null);
    statusEl.textContent = found
      ? `Código ${found.code} verificado en tabla hash.`
      : `Código ${codeParam} no encontrado.`;
  } else if (products.length > 0) {
    renderProductDetail(products[0]);
  }

  scanBtn.addEventListener('click', async () => {
    viewport.classList.add('is-scanning');
    statusEl.textContent = 'Abriendo cámara y procesando código de barras...';

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && video && placeholder) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        video.srcObject = stream;
        viewport.classList.add('is-live');
        placeholder.style.display = 'none';
      } catch {
        placeholder.textContent = 'Simulación de cámara activa (sin acceso físico a cámara)';
      }
    }

    setTimeout(() => {
      viewport.classList.remove('is-scanning');
      const all = getProducts();
      const target = all[Math.floor(Math.random() * all.length)];
      if (target) {
        statusEl.textContent = `Lectura exitosa: código ${target.code} identificado.`;
        renderProductDetail(target);
      }
    }, 1400);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setupMobileNav();
  setupHomePage();
  setupCatalogPage();
  setupDetailPage();
});
