/**
 * ARMES — Lógica de Catálogo, Carrito y Registro de Ganancias Totales
 * 100% Client-Side (Vanilla JS + LocalStorage) para GitHub Pages.
 */

const STORAGE_KEYS = {
    PRODUCTS: 'armes_perfumes_catalog_v1',
    SALES: 'armes_perfumes_sales_v1'
};

// Catálogo inicial predeterminado de ARMES
const DEFAULT_PRODUCTS = [
    {
        id: 'armes-01',
        name: 'ARMES Noir Absolu',
        family: 'Amaderada',
        volume: 100,
        price: 135.00,
        cost: 48.00,
        notes: 'Oud ahumado, vetiver de Haití, pimienta negra y cuero.',
        tint: 'linear-gradient(180deg, rgba(212,175,55,0.28), rgba(45,35,20,0.85))'
    },
    {
        id: 'armes-02',
        name: 'ARMES Soleil d’Or',
        family: 'Cítrica',
        volume: 100,
        price: 110.00,
        cost: 38.00,
        notes: 'Bergamota de Calabria, neroli, flor de azahar y almizcle blanco.',
        tint: 'linear-gradient(180deg, rgba(245,208,97,0.35), rgba(90,72,25,0.75))'
    },
    {
        id: 'armes-03',
        name: 'ARMES Velours Rouge',
        family: 'Oriental',
        volume: 100,
        price: 145.00,
        cost: 52.00,
        notes: 'Rosa de Damasco, azafrán, vainilla de Madagascar y ámbar.',
        tint: 'linear-gradient(180deg, rgba(185,48,68,0.38), rgba(58,16,24,0.85))'
    },
    {
        id: 'armes-04',
        name: 'ARMES Jardin Blanc',
        family: 'Floral',
        volume: 100,
        price: 118.00,
        cost: 41.00,
        notes: 'Jazmín sambac, peonía, iris florentino y madera de cachemira.',
        tint: 'linear-gradient(180deg, rgba(226,220,205,0.32), rgba(65,62,58,0.8))'
    },
    {
        id: 'armes-05',
        name: 'ARMES Santal Royal',
        family: 'Amaderada',
        volume: 100,
        price: 128.00,
        cost: 44.00,
        notes: 'Sándalo australiano, cardamomo, higo silvestre y cedro.',
        tint: 'linear-gradient(180deg, rgba(176,126,74,0.35), rgba(54,36,20,0.85))'
    },
    {
        id: 'armes-06',
        name: 'ARMES Éclat Nuit',
        family: 'Oriental',
        volume: 100,
        price: 150.00,
        cost: 55.00,
        notes: 'Haba tonka, incienso de Omán, café tostado y benjuí.',
        tint: 'linear-gradient(180deg, rgba(96,112,165,0.32), rgba(22,26,42,0.9))'
    }
];

// Estado de la aplicación
let products = loadFromStorage(STORAGE_KEYS.PRODUCTS, DEFAULT_PRODUCTS);
let sales = loadFromStorage(STORAGE_KEYS.SALES, []);
let cart = [];

// Utilidades
function loadFromStorage(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
        console.warn('Error leyendo LocalStorage:', e);
        return fallback;
    }
}

function saveToStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
        console.warn('Error guardando en LocalStorage:', e);
    }
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ==========================================================================
// RENDERIZADO DEL CATÁLOGO
// ==========================================================================
function renderCatalog() {
    const grid = document.getElementById('product-grid');
    const filterValue = document.getElementById('category-filter').value;

    const filtered = filterValue === 'all'
        ? products
        : products.filter(p => p.family === filterValue);

    grid.innerHTML = filtered.map(product => {
        const unitProfit = product.price - product.cost;
        const marginPct = product.price > 0 ? Math.round((unitProfit / product.price) * 100) : 0;

        return `
            <article class="product-card">
                <div class="bottle-visual">
                    <span class="family-pill">${product.family} · ${product.volume}ml</span>
                    <span class="margin-pill">+${marginPct}% margen</span>
                    <div class="perfume-bottle" style="background: ${product.tint || 'rgba(212,175,55,0.2)'}">
                        <div class="bottle-label">
                            <span>ARMES</span>
                        </div>
                    </div>
                </div>
                <div class="product-body">
                    <h3 class="product-title">${escapeHtml(product.name)}</h3>
                    <p class="product-notes">${escapeHtml(product.notes)}</p>
                    <div class="product-metrics">
                        <span class="product-price">${formatCurrency(product.price)}</span>
                        <span class="product-profit-hint">Ganancia: +${formatCurrency(unitProfit)}</span>
                    </div>
                    <button class="btn btn-primary btn-block" onclick="addToCart('${product.id}')">
                        Añadir al Carrito
                    </button>
                </div>
            </article>
        `;
    }).join('');

    populateManualSaleSelect();
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// ==========================================================================
// CARRITO DE COMPRAS Y CHECKOUT
// ==========================================================================
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existing = cart.find(item => item.productId === productId);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ productId, qty: 1 });
    }

    updateCartUI();
    showToast(`"${product.name}" añadido al carrito.`);
}

function updateCartQty(productId, delta) {
    const index = cart.findIndex(item => item.productId === productId);
    if (index === -1) return;

    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
        cart.splice(index, 1);
    }
    updateCartUI();
}

function updateCartUI() {
    const countEl = document.getElementById('cart-count');
    const container = document.getElementById('cart-items-container');
    const subtotalEl = document.getElementById('cart-subtotal');
    const profitEl = document.getElementById('cart-estimated-profit');
    const checkoutBtn = document.getElementById('checkout-btn');

    const totalItems = cart.reduce((acc, item) => acc + item.qty, 0);
    countEl.textContent = totalItems;

    if (cart.length === 0) {
        container.innerHTML = `<p class="empty-state">Tu carrito está vacío. Selecciona una fragancia del catálogo.</p>`;
        subtotalEl.textContent = '$0.00';
        profitEl.textContent = '+$0.00';
        checkoutBtn.disabled = true;
        return;
    }

    let grossTotal = 0;
    let netProfitTotal = 0;

    container.innerHTML = cart.map(item => {
        const product = products.find(p => p.id === item.productId);
        if (!product) return '';

        const itemGross = product.price * item.qty;
        const itemProfit = (product.price - product.cost) * item.qty;
        grossTotal += itemGross;
        netProfitTotal += itemProfit;

        return `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${escapeHtml(product.name)}</h4>
                    <p>${formatCurrency(product.price)} c/u · Ganancia: +${formatCurrency(itemProfit)}</p>
                </div>
                <div class="qty-controls">
                    <button class="qty-btn" onclick="updateCartQty('${product.id}', -1)">−</button>
                    <span>${item.qty}</span>
                    <button class="qty-btn" onclick="updateCartQty('${product.id}', 1)">+</button>
                </div>
            </div>
        `;
    }).join('');

    subtotalEl.textContent = formatCurrency(grossTotal);
    profitEl.textContent = `+${formatCurrency(netProfitTotal)}`;
    checkoutBtn.disabled = false;
}

function processCheckout() {
    if (cart.length === 0) return;

    const timestamp = new Date().toISOString();
    let totalOrderProfit = 0;

    cart.forEach(item => {
        const product = products.find(p => p.id === item.productId);
        if (!product) return;

        const gross = product.price * item.qty;
        const cost = product.cost * item.qty;
        const profit = gross - cost;
        totalOrderProfit += profit;

        sales.unshift({
            id: 'V-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 5).toUpperCase(),
            date: timestamp,
            productId: product.id,
            productName: product.name,
            qty: item.qty,
            gross,
            cost,
            profit,
            customer: 'Venta Web'
        });
    });

    saveToStorage(STORAGE_KEYS.SALES, sales);
    cart = [];
    updateCartUI();
    renderFinanceDashboard();
    toggleCartDrawer(false);
    showToast(`Venta registrada. Ganancia neta añadida: +${formatCurrency(totalOrderProfit)}`);
}

// ==========================================================================
// PANEL DE REGISTRO DE GANANCIAS TOTALES
// ==========================================================================
function renderFinanceDashboard() {
    let totalGross = 0;
    let totalCost = 0;
    let totalProfit = 0;
    let totalUnits = 0;

    const profitByProduct = {};

    sales.forEach(sale => {
        totalGross += sale.gross;
        totalCost += sale.cost;
        totalProfit += sale.profit;
        totalUnits += sale.qty;

        if (!profitByProduct[sale.productName]) {
            profitByProduct[sale.productName] = 0;
        }
        profitByProduct[sale.productName] += sale.profit;
    });

    const avgMargin = totalGross > 0 ? ((totalProfit / totalGross) * 100).toFixed(1) : '0.0';

    // Actualizar KPIs y cabecera
    document.getElementById('header-net-profit').textContent = formatCurrency(totalProfit);
    document.getElementById('kpi-gross-revenue').textContent = formatCurrency(totalGross);
    document.getElementById('kpi-total-cost').textContent = formatCurrency(totalCost);
    document.getElementById('kpi-net-profit').textContent = formatCurrency(totalProfit);
    document.getElementById('kpi-margin-rate').textContent = `Margen neto promedio: ${avgMargin}%`;
    document.getElementById('kpi-units-sold').textContent = totalUnits;
    document.getElementById('kpi-orders-count').textContent = `En ${sales.length} ${sales.length === 1 ? 'transacción' : 'transacciones'}`;

    // Renderizar gráfico de barras de ganancia por perfume
    const chartContainer = document.getElementById('product-performance-chart');
    const entries = Object.entries(profitByProduct).sort((a, b) => b[1] - a[1]);

    if (entries.length === 0) {
        chartContainer.innerHTML = `<p class="empty-state">Sin datos de rendimiento aún.</p>`;
    } else {
        const maxProfit = Math.max(...entries.map(e => e[1]), 1);
        chartContainer.innerHTML = entries.map(([name, profit]) => {
            const pct = Math.max(4, Math.round((profit / maxProfit) * 100));
            return `
                <div class="chart-row">
                    <div class="chart-row-header">
                        <span>${escapeHtml(name)}</span>
                        <strong class="text-gold">+${formatCurrency(profit)}</strong>
                    </div>
                    <div class="chart-bar-bg">
                        <div class="chart-bar-fill" style="width: ${pct}%"></div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Renderizar tabla de historial de ventas
    const tbody = document.getElementById('sales-table-body');
    const emptyMsg = document.getElementById('empty-sales-msg');

    if (sales.length === 0) {
        tbody.innerHTML = '';
        emptyMsg.style.display = 'block';
    } else {
        emptyMsg.style.display = 'none';
        tbody.innerHTML = sales.map(sale => {
            const dateObj = new Date(sale.date);
            const dateStr = dateObj.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }) +
                ' ' + dateObj.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

            return `
                <tr>
                    <td>${dateStr}</td>
                    <td>
                        <strong>${escapeHtml(sale.productName)}</strong><br>
                        <small class="text-muted">${escapeHtml(sale.customer || 'Cliente')}</small>
                    </td>
                    <td>${sale.qty}</td>
                    <td>${formatCurrency(sale.gross)}</td>
                    <td class="profit-cell">+${formatCurrency(sale.profit)}</td>
                    <td>
                        <button class="delete-sale-btn" title="Eliminar registro" onclick="deleteSale('${sale.id}')">&times;</button>
                    </td>
                </tr>
            `;
        }).join('');
    }
}

function deleteSale(saleId) {
    sales = sales.filter(s => s.id !== saleId);
    saveToStorage(STORAGE_KEYS.SALES, sales);
    renderFinanceDashboard();
    showToast('Registro de venta eliminado.');
}

function exportSalesToCSV() {
    if (sales.length === 0) {
        showToast('No hay ventas para exportar.');
        return;
    }

    const headers = ['ID', 'Fecha', 'Perfume', 'Cliente', 'Cantidad', 'Ingreso_Bruto', 'Costo', 'Ganancia_Neta'];
    const rows = sales.map(s => [
        s.id,
        s.date,
        `"${s.productName.replace(/"/g, '""')}"`,
        `"${(s.customer || '').replace(/"/g, '""')}"`,
        s.qty,
        s.gross.toFixed(2),
        s.cost.toFixed(2),
        s.profit.toFixed(2)
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `armes-ganancias-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Reporte CSV descargado.');
}

// ==========================================================================
// MODALES Y EVENTOS
// ==========================================================================
function toggleCartDrawer(open) {
    const drawer = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-overlay');
    drawer.classList.toggle('open', open);
    overlay.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', String(!open));
}

function openModal(id) {
    document.getElementById(id).classList.add('open');
}

function closeModal(id) {
    document.getElementById(id).classList.remove('open');
}

function populateManualSaleSelect() {
    const select = document.getElementById('sale-product-select');
    select.innerHTML = products.map(p =>
        `<option value="${p.id}">${escapeHtml(p.name)} — ${formatCurrency(p.price)} (Ganancia: +${formatCurrency(p.price - p.cost)})</option>`
    ).join('');
}

document.addEventListener('DOMContentLoaded', () => {
    renderCatalog();
    renderFinanceDashboard();
    updateCartUI();

    // Filtro de categoría
    document.getElementById('category-filter').addEventListener('change', renderCatalog);

    // Drawer del carrito
    document.getElementById('open-cart-btn').addEventListener('click', () => toggleCartDrawer(true));
    document.getElementById('close-cart-btn').addEventListener('click', () => toggleCartDrawer(false));
    document.getElementById('cart-overlay').addEventListener('click', () => toggleCartDrawer(false));
    document.getElementById('checkout-btn').addEventListener('click', processCheckout);

    // Botones de apertura de modales
    document.getElementById('open-new-product-modal').addEventListener('click', () => openModal('product-modal'));
    document.getElementById('open-manual-sale-modal').addEventListener('click', () => openModal('manual-sale-modal'));

    // Cerrar modales
    document.querySelectorAll('[data-close-modal]').forEach(btn => {
        btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close-modal')));
    });

    // Formulario: Nuevo Perfume
    document.getElementById('new-product-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('prod-name').value.trim();
        const family = document.getElementById('prod-family').value;
        const volume = parseInt(document.getElementById('prod-volume').value, 10);
        const price = parseFloat(document.getElementById('prod-price').value);
        const cost = parseFloat(document.getElementById('prod-cost').value);
        const notes = document.getElementById('prod-notes').value.trim();

        const newProduct = {
            id: 'armes-' + Date.now(),
            name,
            family,
            volume,
            price,
            cost,
            notes,
            tint: 'linear-gradient(180deg, rgba(212,175,55,0.35), rgba(35,35,43,0.9))'
        };

        products.push(newProduct);
        saveToStorage(STORAGE_KEYS.PRODUCTS, products);
        renderCatalog();
        e.target.reset();
        closeModal('product-modal');
        showToast(`Perfume "${name}" agregado al catálogo.`);
    });

    // Formulario: Venta Manual Directa
    document.getElementById('manual-sale-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const productId = document.getElementById('sale-product-select').value;
        const qty = parseInt(document.getElementById('sale-qty').value, 10);
        const customer = document.getElementById('sale-customer').value.trim() || 'Mostrador';

        const product = products.find(p => p.id === productId);
        if (!product || qty < 1) return;

        const gross = product.price * qty;
        const cost = product.cost * qty;
        const profit = gross - cost;

        sales.unshift({
            id: 'V-' + Date.now().toString(36).toUpperCase(),
            date: new Date().toISOString(),
            productId: product.id,
            productName: product.name,
            qty,
            gross,
            cost,
            profit,
            customer
        });

        saveToStorage(STORAGE_KEYS.SALES, sales);
        renderFinanceDashboard();
        e.target.reset();
        closeModal('manual-sale-modal');
        showToast(`Venta directa registrada (+${formatCurrency(profit)} ganancia).`);
    });

    // Exportar CSV y Reiniciar historial
    document.getElementById('export-csv-btn').addEventListener('click', exportSalesToCSV);
    document.getElementById('reset-sales-btn').addEventListener('click', () => {
        if (sales.length === 0) return;
        if (confirm('¿Seguro que deseas borrar todo el historial de ventas y reiniciar las ganancias a $0.00?')) {
            sales = [];
            saveToStorage(STORAGE_KEYS.SALES, sales);
            renderFinanceDashboard();
            showToast('Historial de ganancias reiniciado.');
        }
    });
});
