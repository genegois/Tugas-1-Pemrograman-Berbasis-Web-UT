/* Fungsi untuk mengecek login 
 */
function getUser() {
  return JSON.parse(localStorage.getItem('user') || 'null');
}

function logout() {
  localStorage.removeItem('user');
  location.href = 'index.html';
}

/* Halaman login 
*/
(function loginModule() {
  const loginBtn = document.getElementById('loginBtn');
  if (!loginBtn) return; 

  // handle login
  loginBtn.onclick = () => {
    const user = dataPengguna.find(u => 
      u.email === document.getElementById('email').value.trim() && 
      u.password === document.getElementById('password').value.trim()
    );
    
    if (!user) return alert('Email/password yang anda masukkan salah');
    localStorage.setItem('user', JSON.stringify(user));
    location.href = 'dashboard.html';
  };

  // modal di login
  const modal = document.getElementById('modal');
  const closeModal = document.getElementById('closeModal');
  
  function showModal(title) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').textContent = 'Silakan hubungi admin UT';
    modal.style.display = 'flex';
  }

  // setup modal events
  modal.onclick = closeModal.onclick = () => modal.style.display = 'none';
  document.getElementById('forgotBtn').onclick = () => showModal('Lupa Password');
  document.getElementById('registerBtn').onclick = () => showModal('Daftar');
})();

/* Halaman Dashboard
*/
(function dashboardModule() {
  // sapaan
  const greeting = document.getElementById('greeting');
  if (!greeting) return;

  const user = getUser();
  if (!user) return location.href = 'index.html';
  const hasFullAccess = user.role === 'Administrator' || user.role === 'Puslaba';

  // atur waktu biar sesuai di waktu ketika user akses
  const hour = new Date().getHours();
  const greet = hour < 11 ? 'pagi' : hour < 15 ? 'siang' : hour < 18 ? 'sore' : 'malam';
  greeting.textContent = `Selamat ${greet}, ${user.nama}! Selamat Datang di aplikasi pemesanan bahan 
ajar SITTA!`;

  // halaman tambahan untuk role admin dan Puslaba
  const menu = document.getElementById('mainMenu');
  if (hasFullAccess && menu) {
    menu.insertBefore(Object.assign(document.createElement('button'), {
      onclick: () => location.href = 'stok.html',
      textContent: 'Informasi Bahan Ajar'
    }), menu.firstChild);

    menu.insertBefore(Object.assign(document.createElement('div'), {
      className: 'dropdown',
      innerHTML: `
        <button>Laporan ▼</button>
        <div class="dropdown-content">
          <button onclick="showMonitoring()">Monitoring Progress</button>
          <button onclick="showRekap()">Rekap Bahan Ajar</button>
        </div>
      `
    }), menu.querySelector('button[onclick="showHistori()"]'));
  }

  function showContent(html) {
    document.getElementById('content').innerHTML = `<div class='card'>${html}</div>`;
  }

  window.showMonitoring = function() {
    showContent(`
      <h4>Monitoring Progress</h4>
      ${Object.values(dataTracking).map(t => `<p><b>${t.nomorDO}</b> - ${t.nama} (${t.status})</p>`).join('')}
    `);
  };

  window.showRekap = function() {
    showContent(`
      <h4>Rekap Bahan Ajar</h4>
      <table>
        <tr><th>Nama</th><th>Stok</th></tr>
        ${dataBahanAjar.map(d => `<tr><td>${d.namaBarang}</td><td>${d.stok}</td></tr>`).join('')}
      </table>
    `);
  };

  // Histori bahan ajar
  window.showHistori = function() {
    showContent(`
      <h4>Histori Pengiriman</h4>
      <table>
        <tr><th>Nomor DO</th><th>Nama</th><th>Status</th><th>Detail</th></tr>
        ${Object.entries(dataTracking)
          .filter(([,t]) => hasFullAccess || t.nama === user.nama)
          .map(([id,t]) => `
            <tr>
              <td>${t.nomorDO}</td>
              <td>${t.nama}</td>
              <td>${t.status}</td>
              <td>
                <button onclick="showDetail('${id}')" style="background: #0b63d0; color: white">Lihat Detail</button>
              </td>
            </tr>
          `).join('')}
      </table>
    `);
  };

  window.showDetail = function(id) {
    const t = dataTracking[id];
    showContent(`
      <h4>Detail Pengiriman</h4>
      <p><b>Nomor DO:</b> ${t.nomorDO}</p>
      <p><b>Nama:</b> ${t.nama}</p>
      <p><b>Status:</b> ${t.status}</p>
      <p><b>Ekspedisi:</b> ${t.ekspedisi}</p>
      <p><b>Tanggal kirim:</b> ${t.tanggalKirim}</p>
      <p><b>Jenis Paket:</b> ${t.paket}</p>
      <p><b>Total:</b> ${t.total}</p>
      <h5>Riwayat Perjalanan:</h5>
      <table>
        <tr><th>Waktu</th><th>Keterangan</th></tr>
        ${t.perjalanan.map(p => `<tr><td>${p.waktu}</td><td>${p.keterangan}</td></tr>`).join('')}
      </table>
      <button onclick="showHistori()" style="margin-top: 10px; background: #0b63d0; color: white">Kembali</button>
    `);
  };

  /* Tombol logout 
  */
  window.logout = logout;
})();

/* Halaman stok bahan ajar
*/
(function stokModule() {
  const dataEl = document.getElementById('data');
  if (!dataEl) return;

  const user = getUser();
  if (!user || (user.role !== 'Administrator' && user.role !== 'Puslaba')) return location.href = 'index.html';

  function render() {
    dataEl.innerHTML = `
      <table>
        <tr><th>Cover</th><th>Nama</th><th>Stok</th></tr>
        ${dataBahanAjar.map(d => `
          <tr>
            <td><img src="${d.cover.replace('img/', 'assets/')}" onerror="this.style.display='none'"></td>
            <td>${d.namaBarang}</td>
            <td>${d.stok}</td>
          </tr>
        `).join('')}
      </table>
    `;
  }
  render();

  window.tambah = function() {
    const nama = document.getElementById('nama').value.trim();
    const kode = document.getElementById('kode').value.trim();
    const stok = parseInt(document.getElementById('stok').value);

    if (!nama || !kode || isNaN(stok)) return alert('Lengkapi semua kolom');

    dataBahanAjar.push({ kodeBarang: kode, namaBarang: nama, stok, edisi: '1', jenisBarang: 'BMP', cover: 'assets/buku-baru.jpg' });
    render();
    alert('Data ditambah (simulasi)');
  };
})();

/* Halaman untuk tracking paket
*/
(function trackingModule() {
  const inputDO = document.getElementById('inputDO');
  if (!inputDO) return;
  
  const user = getUser();
  if (!user) return location.href = 'index.html';
  
  const hasilElement = document.getElementById('hasil');
  if (hasilElement) hasilElement.style.display = 'none';

  window.cari = function() {
    const nomorDO = inputDO.value.trim();
    const hasil = hasilElement;

    if (!nomorDO) {
      alert('Silakan masukkan Nomor DO terlebih dahulu');
      inputDO.focus();
      if (hasil) hasil.style.display = 'none';
      return;
    }

    if (hasil) hasil.style.display = 'block';

    const data = dataTracking[nomorDO];
    if (!data) {
      if (hasil) hasil.innerHTML = '<p>Data tidak ditemukan</p>';
      return;
    }

    const displayStatus = data.status;

    if (hasil) hasil.innerHTML = `
      <div class="tracking-header">
        <h4 style="margin:0">${data.nama}</h4>
        <div class="muted">Nomor DO: ${data.nomorDO || nomorDO}</div>
      </div>

      <div class="tracking-status">
        <div class="status-badge">${displayStatus}</div>
      </div>

      <div class="tracking-meta">
        <div>Ekspedisi: <strong>${data.ekspedisi}</strong></div>
        <div>Tanggal Kirim: <strong>${data.tanggalKirim}</strong></div>
        <div>Jenis Paket: <strong>${data.paket || '-'}</strong></div>
        <div>Total Pembayaran: <strong>${data.total || '-'}</strong></div>
      </div>

      <h5>Riwayat Perjalanan:</h5>
      <ul>${(data.perjalanan || []).map(p => `<li>${p.waktu} - ${p.keterangan}</li>`).join('')}</ul>
    `;
  };
})();
