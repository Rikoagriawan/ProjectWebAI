const amountInput = document.getElementById('amount');
const tenantForm = document.getElementById('tenantForm');
const tenantTableBody = document.getElementById('tenantTableBody');
const tenantNameInput = document.getElementById('tenantName');
const tenantPhoneInput = document.getElementById('phone');
const newTenantNameInput = document.getElementById('newTenantName');
const newTenantPhoneInput = document.getElementById('newTenantPhone');
const billForm = document.getElementById('billForm');

// Data
let tenants = loadTenants();
let editingTenantId = null;

// Inisialisasi
renderTenantList();
setupNavigation();

// Format Rupiah saat input
amountInput.addEventListener('input', function() {
    this.value = formatRupiahInput(this.value);
});

// Simpan penyewa
tenantForm.addEventListener('submit', function(event) {
    event.preventDefault();

    const name = newTenantNameInput.value.trim();
    const phone = newTenantPhoneInput.value.trim();
    if (!name || !phone) return;

    if (editingTenantId) {
        const tenant = tenants.find(item => item.id === editingTenantId);
        if (tenant) {
            tenant.name = name;
            tenant.phone = phone;
        }
        editingTenantId = null;
    } else {
        tenants.push({ id: Date.now().toString(), name, phone });
    }

    saveTenants();
    renderTenantList();
    tenantForm.reset();
});

// Kirim penagihan via WhatsApp
billForm.addEventListener('submit', function(event) {
    event.preventDefault();

    const tenantName = tenantNameInput.value;
    const amount = parseRupiah(amountInput.value);
    const month = document.getElementById('month').value;
    const phone = tenantPhoneInput.value;

    const formattedAmount = new Intl.NumberFormat('id-ID').format(amount);

    const message = `Assalamu'alaikum ${tenantName}, untuk mengingatkan tagihan kontrakan sebagai berikut :\n    1. Bulan ${month} \n    2. Sebesar Rp ${formattedAmount}.\n\n    Mohon dibayar segera. Terima kasih.\n    Note: Pesan ini dikirim otomatis oleh sistem.`;

    const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

    window.open(whatsappUrl, '_blank');
});

// Render daftar penyewa dalam tabel
function renderTenantList() {
    tenantTableBody.innerHTML = '';

    if (tenants.length === 0) {
        tenantTableBody.innerHTML = '<tr><td colspan="4" class="no-data">Belum ada data penyewa.</td></tr>';
        return;
    }

    tenants.forEach((tenant, index) => {
        const tr = document.createElement('tr');

        // Nomor
        const tdNo = document.createElement('td');
        tdNo.textContent = index + 1;
        tdNo.className = 'td-no';

        // Nama Penyewa
        const tdName = document.createElement('td');
        const nameLink = document.createElement('a');
        nameLink.href = '#';
        nameLink.className = 'tenant-name-link';
        nameLink.textContent = tenant.name;
        nameLink.addEventListener('click', function(e) {
            e.preventDefault();
            tenantNameInput.value = tenant.name;
            tenantPhoneInput.value = tenant.phone;
            switchPage('billing-page');
        });
        tdName.appendChild(nameLink);

        // Nomor WhatsApp
        const tdPhone = document.createElement('td');
        tdPhone.textContent = tenant.phone;
        tdPhone.className = 'td-phone';

        // Aksi
        const tdAction = document.createElement('td');
        tdAction.className = 'td-action';

        const editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.className = 'btn-action btn-edit';
        editButton.textContent = '✎ Edit';
        editButton.addEventListener('click', function() {
            editingTenantId = tenant.id;
            newTenantNameInput.value = tenant.name;
            newTenantPhoneInput.value = tenant.phone;
            newTenantNameInput.focus();
        });

        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.className = 'btn-action btn-delete';
        deleteButton.textContent = '✕ Hapus';
        deleteButton.addEventListener('click', function() {
            if (confirm(`Hapus data penyewa "${tenant.name}"?`)) {
                tenants = tenants.filter(item => item.id !== tenant.id);
                saveTenants();
                renderTenantList();
            }
        });

        tdAction.appendChild(editButton);
        tdAction.appendChild(deleteButton);

        tr.appendChild(tdNo);
        tr.appendChild(tdName);
        tr.appendChild(tdPhone);
        tr.appendChild(tdAction);
        tenantTableBody.appendChild(tr);
    });
}

// Navigasi halaman
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const pageName = this.getAttribute('data-page');
            switchPage(pageName);
        });
    });
}

function switchPage(pageName) {
    // Sembunyikan semua halaman
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => page.classList.remove('active'));

    // Hapus active dari semua nav links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => link.classList.remove('active'));

    // Tampilkan halaman yang dipilih
    const targetPage = document.getElementById(pageName);
    if (targetPage) {
        targetPage.classList.add('active');
    }

    // Set active pada nav link
    const activeLink = document.querySelector(`[data-page="${pageName}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
}

// Simpan dan muat penyewa
function loadTenants() {
    const saved = localStorage.getItem('tenantDatabase');
    const parsed = saved ? JSON.parse(saved) : [];
    return parsed.map(item => ({ id: item.id, name: item.name, phone: item.phone || '' }));
}

function saveTenants() {
    localStorage.setItem('tenantDatabase', JSON.stringify(tenants));
}

// Format dan parse Rupiah
function formatRupiahInput(value) {
    const numbers = value.replace(/[^0-9]/g, '');
    if (!numbers) return '';
    return 'Rp ' + numbers.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function parseRupiah(value) {
    return value.replace(/[^0-9]/g, '') || '0';
}

