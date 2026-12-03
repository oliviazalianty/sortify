let currentPage = 1;
let totalPages = 1;
let chart = null;
let latestResults = null;
let statusTimer = null;

const $ = (id) => document.getElementById(id);

function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  $('page-' + name).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.page === name));
  const titles = {dashboard:'Dashboard',data:'Data Mahasiswa',complexity:'Analisis Kompleksitas',graph:'Grafik Perbandingan',infographic:'Infografis Hasil Analisis'};
  $('top-title').textContent = titles[name] || 'Sortify';
  if (name === 'data') loadData();
  if (name === 'graph' || name === 'infographic') refreshBenchmarkStatus();
}
document.querySelectorAll('.nav-item').forEach(b => b.addEventListener('click', () => showPage(b.dataset.page)));
document.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => showPage(b.dataset.goto)));

async function loadData() {
  const params = new URLSearchParams({
    q: $('search-input').value,
    algorithm: $('algorithm-select').value,
    order: $('order-select').value,
    page: currentPage,
    per_page: 50
  });
  $('table-status').textContent = 'Memuat data mahasiswa...';
  try {
    const response = await fetch('/api/data?' + params);
    const result = await response.json();
    const body = $('student-table');
    body.innerHTML = '';
    result.rows.forEach(row => {
      const tr = document.createElement('tr');
      [row.NIM, row.Nama, row.Prodi, Number(row.Nilai).toFixed(2)].forEach(value => {
        const td = document.createElement('td');
        td.textContent = value;
        tr.appendChild(td);
      });
      body.appendChild(tr);
    });
    $('table-status').textContent = `Menampilkan ${result.rows.length} dari ${result.total.toLocaleString('id-ID')} data`;
    totalPages = result.pages;
    $('page-info').textContent = `Halaman ${result.page} dari ${result.pages}`;
    $('prev-page').disabled = currentPage <= 1;
    $('next-page').disabled = currentPage >= totalPages;
    if (!result.rows.length) body.innerHTML = '<tr><td colspan="4">Data tidak ditemukan.</td></tr>';
  } catch (err) {
    $('table-status').textContent = 'Gagal memuat data: ' + err.message;
  }
}
let searchDelay;
$('search-input').addEventListener('input', () => {
  clearTimeout(searchDelay);
  searchDelay = setTimeout(() => { currentPage = 1; loadData(); }, 250);
});
$('sort-btn').addEventListener('click', () => { currentPage = 1; loadData(); });
$('algorithm-select').addEventListener('change', () => { currentPage = 1; loadData(); });
$('order-select').addEventListener('change', () => { currentPage = 1; loadData(); });
$('prev-page').addEventListener('click', () => { if (currentPage > 1) { currentPage--; loadData(); } });
$('next-page').addEventListener('click', () => { if (currentPage < totalPages) { currentPage++; loadData(); } });

function renderChart(results) {
  const names = Object.keys(results);
  const values = Object.values(results);
  if (chart) chart.destroy();
  chart = new Chart($('execution-chart'), {
    type: 'bar',
    data: { labels: names, datasets: [{ label: 'Waktu eksekusi (detik)', data: values, backgroundColor: ['#8b83e8','#e6a14a','#48a88b','#4f91d9','#d9788a'], borderRadius: 6 }] },
    options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => `${ctx.raw.toFixed(6)} detik` } } },
      scales: { x: { beginAtZero: true, title: { display: true, text: 'Waktu Eksekusi (detik)' } }, y: { title: { display: true, text: 'Algoritma' } } } }
  });
  $('execution-chart').parentElement.style.height = '350px';
  const fastest = names.reduce((a,b) => results[a] < results[b] ? a : b);
  $('result-summary').hidden = false;
  $('result-summary').innerHTML = `<strong>HASIL PENGUJIAN</strong><br>Algoritma tercepat: ${fastest}<br>Waktu eksekusi: ${results[fastest].toFixed(6)} detik`;
  latestResults = results;
  buildInfographic(results);
}
function buildInfographic(results) {
  const names = Object.keys(results), vals = Object.values(results);
  const fastest = names.reduce((a,b) => results[a] < results[b] ? a : b);
  const slowest = names.reduce((a,b) => results[a] > results[b] ? a : b);
  $('infographic-empty').hidden = true;
  $('poster').hidden = false;
  $('poster-stats').innerHTML = `
    <div class="poster-stat"><small>JUMLAH DATA</small><strong>${DATA_TOTAL.toLocaleString('id-ID')}</strong></div>
    <div class="poster-stat"><small>JUMLAH ALGORITMA</small><strong>5</strong></div>
    <div class="poster-stat"><small>ALGORITMA TERCEPAT</small><strong>${fastest}</strong></div>`;
  const max = Math.max(...vals) || 1;
  $('poster-bars').innerHTML = names.map(name => `<div class="bar-row"><strong>${name}</strong><div class="bar-track"><div class="bar-fill" style="width:${Math.max(1,results[name]/max*100)}%"></div></div><b>${results[name].toFixed(5)} s</b></div>`).join('');
  $('poster-findings').innerHTML = `
    <div class="finding"><small>TERCEPAT</small><strong>${fastest} — ${results[fastest].toFixed(6)} detik</strong></div>
    <div class="finding redline"><small>TERLAMBAT</small><strong>${slowest} — ${results[slowest].toFixed(6)} detik</strong></div>`;
  $('poster-conclusion').textContent = `Pengujian terhadap ${DATA_TOTAL.toLocaleString('id-ID')} data mahasiswa menunjukkan bahwa ${fastest} memperoleh waktu eksekusi tercepat, yaitu ${results[fastest].toFixed(6)} detik. Namun, hasil pengujian dapat dipengaruhi oleh perangkat, kondisi data, dan implementasi algoritma. Secara teori, Merge Sort memiliki kompleksitas O(n log n) pada seluruh kasus, sedangkan algoritma sederhana seperti Bubble Sort, Selection Sort, dan Insertion Sort umumnya memiliki kompleksitas rata-rata O(n²).`;
}
async function refreshBenchmarkStatus() {
  try {
    const response = await fetch('/api/benchmark/status');
    const data = await response.json();
    if (data.running) {
      $('benchmark-message').textContent = 'Pengujian sedang berlangsung. Algoritma dengan kompleksitas O(n²) dapat membutuhkan waktu lebih lama pada dataset besar.';
      $('progress-bar').style.width = '65%';
      $('benchmark-btn').disabled = true;
      if (!statusTimer) statusTimer = setInterval(refreshBenchmarkStatus, 1200);
    } else {
      if (statusTimer) { clearInterval(statusTimer); statusTimer = null; }
      $('benchmark-btn').disabled = false;
      if (data.done && data.results && Object.keys(data.results).length) {
        $('benchmark-message').textContent = 'Pengujian selesai. Grafik dan infografis sudah diperbarui.';
        $('progress-bar').style.width = '100%';
        renderChart(data.results);
      } else if (data.error) {
        $('benchmark-message').textContent = 'Pengujian gagal: ' + data.error;
        $('progress-bar').style.width = '0%';
      } else if (!data.running) {
        $('progress-bar').style.width = '0%';
      }
    }
  } catch (err) {
    $('benchmark-message').textContent = 'Tidak dapat memeriksa status pengujian.';
  }
}
$('benchmark-btn').addEventListener('click', async () => {
  $('benchmark-btn').disabled = true;
  $('benchmark-message').textContent = 'Menyiapkan pengujian...';
  try {
    const response = await fetch('/api/benchmark/start', {method:'POST'});
    const result = await response.json();
    if (!result.ok) {
      $('benchmark-message').textContent = result.message;
      $('benchmark-btn').disabled = false;
      return;
    }
    refreshBenchmarkStatus();
    if (!statusTimer) statusTimer = setInterval(refreshBenchmarkStatus, 1200);
  } catch (err) {
    $('benchmark-message').textContent = 'Gagal memulai pengujian: ' + err.message;
    $('benchmark-btn').disabled = false;
  }
});
$('reset-benchmark').addEventListener('click', async () => {
  const response = await fetch('/api/benchmark/reset', {method:'POST'});
  const result = await response.json();
  if (!result.ok) { $('benchmark-message').textContent = result.message; return; }
  if (chart) { chart.destroy(); chart = null; }
  latestResults = null;
  $('result-summary').hidden = true;
  $('infographic-empty').hidden = false;
  $('poster').hidden = true;
  $('benchmark-message').textContent = 'Hasil pengujian direset.';
  $('progress-bar').style.width = '0%';
});
$('print-poster').addEventListener('click', () => window.print());
