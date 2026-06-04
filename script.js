let transaksi = JSON.parse(localStorage.getItem('arusdana_transaksi')) || [];
let jenisTerpilih = 'pemasukan'; 
let dashboardChartInstance = null; 

const dummyTransaksi = [
    {
        id: "tx_" + (Date.now() - 500000000),
        nama: "Gaji Bulanan Utama",
        jumlah: 7500000,
        tanggal: "2026-05-25",
        jenis: "pemasukan",
        kategori: "Gaji"
    },
    {
        id: "tx_" + (Date.now() - 400000000),
        nama: "Belanja Bulanan di Supermarket",
        jumlah: 1250000,
        tanggal: "2026-05-26",
        jenis: "pengeluaran",
        kategori: "Belanja"
    },
    {
        id: "tx_" + (Date.now() - 300000000),
        nama: "Dividen Saham BBRI",
        jumlah: 450000,
        tanggal: "2026-05-28",
        jenis: "pemasukan",
        kategori: "Investasi"
    },
    {
        id: "tx_" + (Date.now() - 200000000),
        nama: "Makan Siang Bareng Tim",
        jumlah: 185000,
        tanggal: "2026-05-29",
        jenis: "pengeluaran",
        kategori: "Makanan"
    },
    {
        id: "tx_" + (Date.now() - 150000000),
        nama: "Beli Token Listrik Rumah",
        jumlah: 500000,
        tanggal: "2026-06-01",
        jenis: "pengeluaran",
        kategori: "Tagihan"
    },
    {
        id: "tx_" + (Date.now() - 100000000),
        nama: "Fee Proyek Landing Page",
        jumlah: 1500000,
        tanggal: "2026-06-02",
        jenis: "pemasukan",
        kategori: "Sampingan"
    },
    {
        id: "tx_" + (Date.now() - 50000000),
        nama: "Langganan Netflix & Spotify",
        jumlah: 235000,
        tanggal: "2026-06-02",
        jenis: "pengeluaran",
        kategori: "Hiburan"
    },
    {
        id: "tx_" + Date.now(),
        nama: "Isi Saldo e-Toll",
        jumlah: 200000,
        tanggal: "2026-06-03",
        jenis: "pengeluaran",
        kategori: "Transportasi"
    }
];

localStorage.setItem('arusdana_transaksi', JSON.stringify(dummyTransaksi));

function formatRupiah(angka) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(angka);
}

window.addEventListener('pageshow', () => {
    initTheme(); 

    transaksi = JSON.parse(localStorage.getItem('arusdana_transaksi')) || [];

    if (document.getElementById('valSaldo')) {
        initDashboard();
    }
    if (document.getElementById('namaInput')) {
        initTambahTransaksi();
    }
    if (document.getElementById('txTableBody')) {
        initRiwayat();
    }
    if (document.getElementById('pieChart') || document.querySelector('.statistik-page')) {
        initStatistik();
    }
});

function initDashboard() {
    const opsiOpsi = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const todayLabel = document.getElementById('todayLabel');
    if (todayLabel) {
        todayLabel.innerText = new Date().toLocaleDateString('id-ID', opsiOpsi);
    }

    updateDashboardStats();
    renderDashboardChart();
    renderRecentTransactions();
}

function updateDashboardStats() {
    let totalMasuk = 0, countMasuk = 0;
    let totalKeluar = 0, countKeluar = 0;
    let kategoriBoros = {};

    transaksi.forEach(tx => {
        const jumlah = parseFloat(tx.jumlah) || 0;
        if (tx.jenis === 'pemasukan') {
            totalMasuk += jumlah;
            countMasuk++;
        } else {
            totalKeluar += jumlah;
            countKeluar++;
            kategoriBoros[tx.kategori] = (kategoriBoros[tx.kategori] || 0) + jumlah;
        }
    });

    const totalSaldo = totalMasuk - totalKeluar;
    const avgKeluar = countKeluar > 0 ? totalKeluar / countKeluar : 0;

    let topKategori = '—';
    let maxBoros = 0;
    for (let kat in kategoriBoros) {
        if (kategoriBoros[kat] > maxBoros) {
            maxBoros = kategoriBoros[kat];
            topKategori = kat;
        }
    }

    if (document.getElementById('valSaldo')) document.getElementById('valSaldo').innerText = formatRupiah(totalSaldo);
    if (document.getElementById('valMasuk')) document.getElementById('valMasuk').innerText = formatRupiah(totalMasuk);
    if (document.getElementById('countMasuk')) document.getElementById('countMasuk').innerText = `${countMasuk} transaksi masuk`;
    if (document.getElementById('valKeluar')) document.getElementById('valKeluar').innerText = formatRupiah(totalKeluar);
    if (document.getElementById('countKeluar')) document.getElementById('countKeluar').innerText = `${countKeluar} transaksi keluar`;
    
    if (document.getElementById('qTotalTx')) document.getElementById('qTotalTx').innerText = transaksi.length;
    if (document.getElementById('qAvgKeluar')) document.getElementById('qAvgKeluar').innerText = formatRupiah(avgKeluar);
    if (document.getElementById('qBulanIni')) document.getElementById('qBulanIni').innerText = formatRupiah(totalKeluar);
    if (document.getElementById('qKategori')) document.getElementById('qKategori').innerText = topKategori;
}

function renderDashboardChart() {
    const ctx = document.getElementById('expenseChart');
    if (!ctx) return;

    const dataKategori = {};
    transaksi.filter(t => t.jenis === 'pengeluaran').forEach(t => {
        dataKategori[t.kategori] = (dataKategori[t.kategori] || 0) + parseFloat(t.jumlah);
    });

    if (dashboardChartInstance) {
        dashboardChartInstance.destroy();
    }

    dashboardChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(dataKategori).length ? Object.keys(dataKategori) : ['Belum ada data'],
            datasets: [{
                label: 'Pengeluaran (Rp)',
                data: Object.values(dataKategori).length ? Object.values(dataKategori) : [0],
                backgroundColor: '#2d6a4f',
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } }
        }
    });
}

function renderRecentTransactions() {
    const listContainer = document.getElementById('recentTxList');
    if (!listContainer) return;

    listContainer.innerHTML = '';
    const terbaru = [...transaksi].reverse().slice(0, 5);

    if (terbaru.length === 0) {
        listContainer.innerHTML = '<p style="color:var(--text-3); text-align:center; padding: 20px;">Belum ada transaksi terbaru.</p>';
        return;
    }

    terbaru.forEach(tx => {
        const item = document.createElement('div');
        item.className = 'preview-card';
        item.style.marginBottom = '8px';
        
        const isMasuk = tx.jenis === 'pemasukan';
        const warnaIkon = isMasuk ? 'var(--success)' : 'var(--danger)';
        const bgIkon = isMasuk ? '#e8f5e9' : '#ffebee';
        const tanda = isMasuk ? '+' : '-';

        item.innerHTML = `
            <div class="preview-icon" style="background:${bgIkon}; color:${warnaIkon};">
                <i class="${isMasuk ? 'fas fa-arrow-trend-up' : 'fas fa-arrow-trend-down'}"></i>
            </div>
            <div class="preview-info">
                <div class="preview-name">${tx.nama}</div>
                <div class="preview-meta">${tx.kategori} • ${tx.tanggal}</div>
            </div>
            <div class="preview-amount" style="color:${warnaIkon};">${tanda} ${formatRupiah(tx.jumlah)}</div>
        `;
        listContainer.appendChild(item);
    });
}

const daftarKategori = {
    pemasukan: ['Gaji', 'Investasi', 'Sampingan', 'E-Commerce', 'Lainnya'],
    pengeluaran: ['Makanan', 'Belanja', 'Edukasi', 'Hiburan', 'Transportasi', 'Tagihan']
};

function initTambahTransaksi() {
    const tglInput = document.getElementById('tanggalInput');
    if (tglInput) {
        tglInput.value = new Date().toISOString().substring(0, 10);
    }
    
    renderKategoriGrid();
    setupPreviewListeners();
}

function setJenis(jenis) {
    jenisTerpilih = jenis;
    const btnMasuk = document.getElementById('btnMasuk');
    const btnKeluar = document.getElementById('btnKeluar');

    if (jenis === 'pemasukan') {
        if (btnMasuk) btnMasuk.className = 'jenis-btn active-masuk';
        if (btnKeluar) btnKeluar.className = 'jenis-btn';
    } else {
        if (btnMasuk) btnMasuk.className = 'jenis-btn';
        if (btnKeluar) btnKeluar.className = 'jenis-btn active-keluar';
    }
    
    renderKategoriGrid();
    livePreview();
}

function renderKategoriGrid() {
    const grid = document.getElementById('catGrid');
    if (!grid) return;
    grid.innerHTML = '';

    daftarKategori[jenisTerpilih].forEach(kat => {
        const btn = document.createElement('button');
        btn.className = 'jenis-btn';
        btn.innerText = kat;
        btn.type = 'button';
        btn.onclick = () => {
            document.querySelectorAll('#catGrid .jenis-btn').forEach(b => b.classList.remove('active-masuk', 'active-keluar'));
            btn.classList.add(jenisTerpilih === 'pemasukan' ? 'active-masuk' : 'active-keluar');
            document.getElementById('kategoriVal').value = kat;
            livePreview();
        };
        grid.appendChild(btn);
    });
    document.getElementById('kategoriVal').value = '';
}

function setupPreviewListeners() {
    const namaInput = document.getElementById('namaInput');
    const jumlahInput = document.getElementById('jumlahInput');

    if (namaInput) namaInput.addEventListener('input', livePreview);
    if (jumlahInput) {
        jumlahInput.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/[^0-9]/g, ''); 
            livePreview();
        });
    }
}

function livePreview() {
    const nama = document.getElementById('namaInput').value || 'Preview transaksi...';
    const jumlah = document.getElementById('jumlahInput').value || '0';
    const kategori = document.getElementById('kategoriVal').value || 'Pilih Kategori';

    if (document.getElementById('previewName')) document.getElementById('previewName').innerText = nama;
    if (document.getElementById('previewMeta')) document.getElementById('previewMeta').innerText = `${jenisTerpilih.toUpperCase()} • ${kategori}`;
    if (document.getElementById('previewAmount')) document.getElementById('previewAmount').innerText = formatRupiah(jumlah);
    
    const iconContainer = document.getElementById('previewIcon');
    if (iconContainer) {
        if (jenisTerpilih === 'pemasukan') {
            iconContainer.style.background = '#e8f5e9';
            iconContainer.style.color = 'var(--success)';
        } else {
            iconContainer.style.background = '#ffebee';
            iconContainer.style.color = 'var(--danger)';
        }
    }
}

function submitForm() {
    const nama = document.getElementById('namaInput').value.trim();
    const jumlah = document.getElementById('jumlahInput').value.trim();
    const tanggal = document.getElementById('tanggalInput').value;
    const kategori = document.getElementById('kategoriVal').value;

    if (!nama || !jumlah || !tanggal || !kategori) {
        alert('Mohon lengkapi seluruh kolom input beserta pilihan Kategori!');
        return;
    }

    const dataBaru = {
        id: 'tx_' + Date.now(),
        nama,
        jumlah: parseInt(jumlah),
        tanggal,
        jenis: jenisTerpilih,
        kategori
    };

    transaksi.push(dataBaru);
    simpanKeStorage();
    alert('Transaksi berhasil disimpan!');
    window.location.href = 'index.html'; 
}

function resetForm() {
    document.getElementById('namaInput').value = '';
    document.getElementById('jumlahInput').value = '';
    document.getElementById('kategoriVal').value = '';
    setJenis('pemasukan');
}

function initRiwayat() {
    renderRiwayatTable(transaksi);
    
    document.getElementById('searchInput').addEventListener('input', jalankanFilterTabel);
    document.getElementById('filterJenis').addEventListener('change', jalankanFilterTabel);
    document.getElementById('filterDateFrom').addEventListener('change', jalankanFilterTabel);
    document.getElementById('filterDateTo').addEventListener('change', jalankanFilterTabel);
    
    const selectKat = document.getElementById('filterKategori');
    if (selectKat && selectKat.options.length <= 1) { 
        const semuaKat = [...daftarKategori.pemasukan, ...daftarKategori.pengeluaran];
        semuaKat.forEach(k => {
            const opt = document.createElement('option');
            opt.value = k.toLowerCase();
            opt.innerText = k;
            selectKat.appendChild(opt);
        });
        selectKat.addEventListener('change', jalankanFilterTabel);
    }
}

function renderRiwayatTable(dataArray) {
    const tbody = document.getElementById('txTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    if (dataArray.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--text-3); padding: 20px;">Tidak ada data transaksi yang cocok.</td></tr>`;
        return;
    }

    dataArray.forEach(tx => {
        const tr = document.createElement('tr');
        const badgeClass = tx.jenis === 'pemasukan' ? 'badge-masuk' : 'badge-keluar';
        
        tr.innerHTML = `
            <td>${tx.tanggal}</td>
            <td><strong>${tx.nama}</strong></td>
            <td>${tx.kategori}</td>
            <td><span class="badge ${badgeClass}">${tx.jenis}</span></td>
            <td><strong>${formatRupiah(tx.jumlah)}</strong></td>
            <td>
                <button class="btn btn-ghost btn-sm" onclick="bukaModalHapus('${tx.id}', '${tx.nama}')" style="color:var(--danger)"><i class="fas fa-trash"></i> Hapus</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function jalankanFilterTabel() {
    const kataKunci = document.getElementById('searchInput').value.toLowerCase();
    const jenis = document.getElementById('filterJenis').value;
    const kategori = document.getElementById('filterKategori').value;
    const tglDari = document.getElementById('filterDateFrom').value;
    const tglSampai = document.getElementById('filterDateTo').value;

    const dataHasilFilter = transaksi.filter(tx => {
        const matchKata = tx.nama.toLowerCase().includes(kataKunci);
        const matchJenis = jenis === '' || tx.jenis === jenis;
        const matchKategori = kategori === '' || tx.kategori.toLowerCase() === kategori;
        const matchDari = tglDari === '' || new Date(tx.tanggal) >= new Date(tglDari);
        const matchSampai = tglSampai === '' || new Date(tx.tanggal) <= new Date(tglSampai);

        return matchKata && matchJenis && matchKategori && matchDari && matchSampai;
    });

    renderRiwayatTable(dataHasilFilter);
}

function resetFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('filterJenis').value = '';
    document.getElementById('filterKategori').value = '';
    document.getElementById('filterDateFrom').value = '';
    document.getElementById('filterDateTo').value = '';
    renderRiwayatTable(transaksi);
}

let idTargetHapus = '';
function bukaModalHapus(id, nama) {
    idTargetHapus = id;
    const deleteName = document.getElementById('deleteName');
    if (deleteName) deleteName.innerText = nama;
    
    const modal = document.getElementById('deleteModal');
    if (modal) modal.classList.add('active');
}

function closeDeleteModal() {
    const modal = document.getElementById('deleteModal');
    if (modal) modal.classList.remove('active');
}

function confirmDelete() {
    transaksi = transaksi.filter(t => t.id !== idTargetHapus);
    simpanKeStorage();
    closeDeleteModal();
    initRiwayat();
}

let statistikChartInstance = null;
let lineChartInstance = null;

function initStatistik() {
    updateStatistikCards();
    renderStatistikCharts();
    renderRincianPerKategori(); 
    renderTren6BulanChart();
    renderTop5Pengeluaran();
}

function updateStatistikCards() {
    let totalKeluar = 0, countKeluar = 0;
    let kategoriBoros = {};
    let pengeluaranTerbesar = 0;

    transaksi.forEach(tx => {
        const jumlah = parseFloat(tx.jumlah) || 0;
        if (tx.jenis === 'pengeluaran') {
            totalKeluar += jumlah;
            countKeluar++;
            kategoriBoros[tx.kategori] = (kategoriBoros[tx.kategori] || 0) + jumlah;

            if (jumlah > pengeluaranTerbesar) {
                pengeluaranTerbesar = jumlah;
            }
        }
    });

    const avgKeluar = countKeluar > 0 ? totalKeluar / countKeluar : 0;

    let topKategori = '—';
    let maxBoros = 0;
    for (let kat in kategoriBoros) {
        if (kategoriBoros[kat] > maxBoros) {
            maxBoros = kategoriBoros[kat];
            topKategori = kat;
        }
    }

    if (document.getElementById('iMaxKeluar')) document.getElementById('iMaxKeluar').innerText = formatRupiah(pengeluaranTerbesar);
    if (document.getElementById('iTopKat')) document.getElementById('iTopKat').innerText = topKategori;
    if (document.getElementById('iTotalTx')) document.getElementById('iTotalTx').innerText = transaksi.length;
    if (document.getElementById('iAvgDaily')) document.getElementById('iAvgDaily').innerText = formatRupiah(avgKeluar);
}

function renderStatistikCharts() {
    const pieCtx = document.getElementById('pieChart');
    if (!pieCtx) return;

    const dataKategori = {};
    transaksi.filter(t => t.jenis === 'pengeluaran').forEach(t => {
        dataKategori[t.kategori] = (dataKategori[t.kategori] || 0) + parseFloat(t.jumlah);
    });

    if (statistikChartInstance) {
        statistikChartInstance.destroy();
    }

    statistikChartInstance = new Chart(pieCtx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(dataKategori).length ? Object.keys(dataKategori) : ['Belum ada data'],
            datasets: [{
                data: Object.values(dataKategori).length ? Object.values(dataKategori) : [0],
                backgroundColor: ['#1b4332', '#2d6a4f', '#40916c', '#52b788', '#74c69d', '#95d5b2']
            }]
        },
        options: { responsive: true, maintainAspectRatio: false }
    });
}

function renderRincianPerKategori() {
    const rincianContainer = document.getElementById('catBreakdown');
    if (!rincianContainer) return;
    
    rincianContainer.innerHTML = '';
    const dataKategori = {};
    
    transaksi.filter(t => t.jenis === 'pengeluaran').forEach(t => {
        dataKategori[t.kategori] = (dataKategori[t.kategori] || 0) + parseFloat(t.jumlah);
    });

    if (Object.keys(dataKategori).length === 0) {
        rincianContainer.innerHTML = '<p style="color:var(--text-3); text-align:center; padding: 20px;">Belum ada data pengeluaran.</p>';
        return;
    }

    for (let kat in dataKategori) {
        const row = document.createElement('div');
        row.style.display = 'flex';
        row.style.justifyContent = 'space-between';
        row.style.alignItems = 'center';
        row.style.padding = '12px 0';
        row.style.borderBottom = '1px solid rgba(0,0,0,0.05)';
        
        row.innerHTML = `
            <span style="font-weight: 500; color: var(--text-1);">${kat}</span>
            <strong style="color: var(--text-1);">${formatRupiah(dataKategori[kat])}</strong>
        `;
        rincianContainer.appendChild(row);
    }
}

function renderTren6BulanChart() {
    const lineCtx = document.getElementById('lineChart');
    if (!lineCtx) return;

    const bulanLabels = [];
    const dataBulanan = [];
    const namaBulan = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

    for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        bulanLabels.push(`${namaBulan[d.getMonth()]} ${d.getFullYear()}`);
        let totalBulanIni = 0;
        transaksi.filter(t => t.jenis === 'pengeluaran').forEach(t => {
            const txDate = new Date(t.tanggal);
            if (txDate.getMonth() === d.getMonth() && txDate.getFullYear() === d.getFullYear()) {
                totalBulanIni += parseFloat(t.jumlah);
            }
        });
        dataBulanan.push(totalBulanIni);
    }

    if (lineChartInstance) {
        lineChartInstance.destroy();
    }

    lineChartInstance = new Chart(lineCtx, {
        type: 'line',
        data: {
            labels: bulanLabels,
            datasets: [{
                label: 'Tren Pengeluaran (Rp)',
                data: dataBulanan,
                borderColor: '#40916c',
                backgroundColor: 'rgba(64, 145, 108, 0.1)',
                fill: true,
                tension: 0.3,
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } }
        }
    });
}

function renderTop5Pengeluaran() {
    const listContainer = document.getElementById('topTxList');
    if (!listContainer) return;

    listContainer.innerHTML = '';

    const top5 = transaksi
        .filter(t => t.jenis === 'pengeluaran')
        .sort((a, b) => parseFloat(b.jumlah) - parseFloat(a.jumlah))
        .slice(0, 5);

    if (top5.length === 0) {
        listContainer.innerHTML = '<p style="color:var(--text-3); text-align:center; padding: 20px;">Belum ada data pengeluaran besar.</p>';
        return;
    }

    top5.forEach((tx, index) => {
        const item = document.createElement('div');
        item.style.display = 'flex';
        item.style.justifyContent = 'space-between';
        item.style.alignItems = 'center';
        item.style.padding = '12px 16px';
        item.style.marginBottom = '8px';
        item.style.background = 'rgba(0,0,0,0.02)';
        item.style.borderRadius = '8px';

        item.innerHTML = `
            <div style="display: flex; align-items: center; gap: 12px;">
                <span style="font-weight: bold; color: var(--text-2); min-width: 20px;">#${index + 1}</span>
                <div>
                    <div style="font-weight: 600; color: var(--text-1);">${tx.nama}</div>
                    <small style="color: var(--text-3);">${tx.kategori} • ${tx.tanggal}</small>
                </div>
            </div>
            <strong style="color: var(--danger);">${formatRupiah(tx.jumlah)}</strong>
        `;
        listContainer.appendChild(item);
    });
}

function initTheme() {
    const toggleBtn = document.querySelector('[data-toggle-theme]');
    if (!toggleBtn) return;

    const temaSekarang = localStorage.getItem('danaWise_theme') || 'light';
    if (temaSekarang === 'dark') {
        document.body.classList.add('dark-theme');
    } else {
        document.body.classList.remove('dark-theme');
    }

    toggleBtn.replaceWith(toggleBtn.cloneNode(true));
    
    const newToggleBtn = document.querySelector('[data-toggle-theme]');
    newToggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark-theme');
        const temaBaru = document.body.classList.contains('dark-theme') ? 'dark' : 'light';
        localStorage.setItem('danaWise_theme', temaBaru);
    });
}