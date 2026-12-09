import { productApi } from './product.api.ts';

export function startProductView() {
  const root = document.getElementById('app');
  if (!root) return;

  root.innerHTML = `
    <div style="padding: 20px; font-family: sans-serif;">
      <h2>Punto de Venta · Productos</h2>
      <div id="product-list">Cargando productos...</div>
    </div>
  `;

  productApi.list().then((products) => {
    const listEl = document.getElementById('product-list');
    if (!listEl) return;
    if (products.length === 0) {
      listEl.innerHTML = '<p>No hay productos registrados.</p>';
      return;
    }
    listEl.innerHTML = `
      <table border="1" cellpadding="8" style="border-collapse: collapse; width: 100%;">
        <thead>
          <tr>
            <th>ID</th>
            <th>Código</th>
            <th>Nombre</th>
            <th>Precio</th>
            <th>Stock</th>
          </tr>
        </thead>
        <tbody>
          ${products.map((p) => `
            <tr>
              <td>${p.id}</td>
              <td>${p.barcode}</td>
              <td>${p.name}</td>
              <td>$${p.price.toFixed(2)}</td>
              <td>${p.stock}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }).catch((err) => {
    const listEl = document.getElementById('product-list');
    if (listEl) listEl.innerHTML = `<p style="color: red;">Error al cargar productos: ${err.message}</p>`;
  });
}
