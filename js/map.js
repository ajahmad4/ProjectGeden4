/**
 * KONFIGURASI DAN INISIALISASI PETA UTAMA (LEAFLET ENG)
 * File ini mengontrol pembuatan komponen spasial, penentuan batas wilayah (bounds),
 * manajemen basemap, penataan layer kontrol overlay, serta integrasi plugin MiniMap.
 */

// ==========================================
// 1. INISIALISASI LAYER GROUP (MANAJEMEN SPASIAL)
// ==========================================
// Membagi data spasial menjadi beberapa klaster kelompok layer independen 
// agar mempermudah fitur filter (menyala/mati) pada kontrol overlay peta.
var layerMasjid = L.layerGroup();
var layerKerajaan = L.layerGroup();
var layerPelabuhan = L.layerGroup();
var layerKota = L.layerGroup();

var layerJalurSitus = L.layerGroup();
var layerWilayahKekuasaan = L.layerGroup();

// ==========================================
// 2. STABILISASI DAN PEMBUATAN MESIN PETA (L.map)
// ==========================================
// Inisialisasi kontainer peta utama yang membidik elemen dengan ID 'map'
const map = L.map('map', {
    center: [1.0, 115.0],              // Koordinat titik tengah (center) geografis wilayah Indonesia
    zoom: 5,                            // Skala zoom awal untuk menampilkan lanskap Nusantara secara utuh
    zoomControl: false,                 // Mematikan kontrol tombol zoom default agar bisa diatur posisinya secara kustom
    layers: [
        layerMasjid, 
        layerKerajaan, 
        layerPelabuhan, 
        layerJalurSitus,
        layerKota, 
        layerWilayahKekuasaan
    ] // Seluruh klaster layer otomatis aktif di awal pemuatan
});

// Membatasi ruang navigasi skala interaksi peta (mencegah distorsi atau peta blank)
map.setMinZoom(4);                      // Batas maksimal zoom out (skala makro Nusantara)
map.setMaxZoom(15);                     // Batas maksimal zoom in (skala mikro situs lokal)

/// ==========================================
// 3. INTEGRASI RENDER BASEMAP UTAMA
// ==========================================
// Menggunakan ubin peta OpenStreetMap Standar (100% Gratis & Tanpa API Key)
const OSM_TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

let currentBasemap = null;

function setBasemap() {
    if (currentBasemap) {
        map.removeLayer(currentBasemap);
    }
    currentBasemap = L.tileLayer(OSM_TILE_URL, { 
        maxZoom: 18,
        attribution: OSM_ATTRIBUTION
    }).addTo(map);
}

// Initial basemap load
setBasemap();

// ==========================================
// 4. MANAJEMEN KONTROL LAYER & NAVIGASI UI
// ==========================================
// Menyusun objek overlay berdasarkan klaster layer sejarah kebudayaan Islam terbaru
const baseLayers = {}; 
const overlays = {
    "Situs Masjid": layerMasjid,
    "Pusat Kesultanan/Kerajaan": layerKerajaan,
    "Pelabuhan/Bandar Transaksi": layerPelabuhan,
    "Jalur Dakwah/Perdagangan": layerJalurSitus,
    "Wilayah Kekuasaan Kesultanan":layerWilayahKekuasaan,
    "kota" : layerKota
};

// Menempatkan menu kontrol layer di pojok kanan atas agar estetik dan fungsional
L.control.layers(baseLayers, overlays, { 
    position: 'topright',
    collapsed: true // Panel layer tetap terbuka secara default agar interaktif bagi siswa
}).addTo(map);

// Menyisipkan kembali tombol kontrol zoom (+/-) tepat di bawah panel manajemen layer
L.control.zoom({ position: 'topright' }).addTo(map);

// ==========================================
// 5. IMPLEMENTASI PLUGIN LEAFLET-MINIMAP
// ==========================================
// Membuat layer independen sekunder khusus untuk peta kecil penunjuk orientasi regional
const initialMiniTile = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

var layerMini = L.tileLayer(initialMiniTile, {
    minZoom: 0,
    maxZoom: 13,
    attribution: false 
});

// Pengaturan parameter dimensi, posisi, dan perilaku reaktivitas minimap
var opsiMinimap = {
    position: 'bottomright',  
    width: 150,               
    height: 150,              
    collapsedWidth: 24,       
    collapsedHeight: 24,      
    zoomLevelOffset: -4,      // Menjaga perbandingan skala kedalaman zoom (peta mini 4 tingkat lebih jauh)
    toggleDisplay: true,      
    autoToggleDisplay: true   // Suspensi otomatis aktif demi menjaga kestabilan memori render browser
};

// Eksekusi inisialisasi MiniMap kontrol ke dalam peta utama
var miniMap = new L.Control.MiniMap(layerMini, opsiMinimap).addTo(map);

// Listener dari js/theme.js
window.updateMapTheme = function(theme) {
    // Mode gelap ditangani via filter CSS pada container peta OSM sehingga 100% bebas API key dan tanpa watermark
};

// ==========================================
// 6. ADAPTASI RENDER PENANDA KUSTOM (CUSTOM MARKER)
// ==========================================
/**
 * Merender representasi grafis penanda (marker) secara dinamis memanfaatkan kolaborasi
 * kelas gaya utilitas Tailwind CSS serta pustaka simbol dari Google Material Symbols (utils.js).
 * @param {string} kategori - Jenis identitas data geografis ('masjid', 'kerajaan', 'pelabuhan')
 * @returns {object} Instansiasi dari L.divIcon sebagai penanda kustom Leaflet
 */
// Palet warna diferensiasi visual per kategori historis (Lookup Map O(1))
const WARNA_KATEGORI = {
    masjid: "#1f4b3a",      // Hijau tua   — pusat ibadah
    kerajaan: "#8a6d3b",    // Emas-coklat — pusat kekuasaan
    pelabuhan: "#547792",   // Biru-abu    — jalur maritim
    kota: "#687076",        // Abu netral  — pusat kota
    tokoh: "#5c4a8a",       // Ungu        — figur historis
    kenabian: "#2e7d32",    // Hijau cerah — peristiwa kenabian
    dakwah: "#00695c",      // Teal        — penyebaran ajaran
    mukjizat: "#6a1b9a",    // Ungu tua    — peristiwa mukjizat
    politik: "#1565c0",     // Biru tua    — peristiwa politik
    militer: "#b71c1c",     // Merah tua   — peristiwa militer
    perjanjian: "#e65100"   // Oranye      — perjanjian/pakta
};

function buatIkonSejarah(kategori) {
    const namaIkon = getMaterialIcon(kategori);
    const warnaLatar = WARNA_KATEGORI[kategori] || "#5d6d7e"; // Fallback abu-biru

    // Komposisi DOM HTML marker kustom dengan ikon & warna dinamis
    return L.divIcon({
        html: `
        <div
            class="atlas-marker"
            style="background:${warnaLatar}; opacity:1;">
            <span class="material-symbols-outlined">
                ${namaIkon}
            </span>
        </div>
        `,
        className: 'bg-transparent',
        iconSize: [44, 46],
        iconAnchor: [22, 46]
    });
}




// ==========================================
// 7. INISIALISASI LAYER & PETA KURIKULUM (NARRATIVE MAP)
// ==========================================
var narrativeLayerMasjid = L.layerGroup();
var narrativeLayerKerajaan = L.layerGroup();
var narrativeLayerPelabuhan = L.layerGroup();
var narrativeLayerKota = L.layerGroup();
var narrativeLayerJalurSitus = L.layerGroup();
var narrativeLayerWilayahKekuasaan = L.layerGroup();

// Variable global untuk map narasi
let narrativeMap = null;
let narrativeTileLayer = null;
let narrativeMiniMap = null;
let narrativeLayerControl = null;
let narrativeZoomControl = null;

function initNarrativeMap() {
    if (narrativeMap) return; // Mencegah inisialisasi ulang jika sudah ada

    // Inisialisasi Leaflet di div #narrative-map
    narrativeMap = L.map('narrative-map', {
        zoomControl: false, // Dinonaktifkan di awal agar posisi kustom L.control.zoom bisa diatur
        attributionControl: false,
        layers: [
            narrativeLayerMasjid,
            narrativeLayerKerajaan,
            narrativeLayerPelabuhan,
            narrativeLayerJalurSitus,
            narrativeLayerKota,
            narrativeLayerWilayahKekuasaan
        ]
    }).setView([-2.548926, 118.014863], 5); // Default Indonesia

    narrativeMap.setMinZoom(3);
    narrativeMap.setMaxZoom(15);

    // Tambahkan Basemap OpenStreetMap (100% Bebas API Key & Tanpa Watermark)
    narrativeTileLayer = L.tileLayer(OSM_TILE_URL, {
        maxZoom: 19,
        attribution: OSM_ATTRIBUTION
    }).addTo(narrativeMap);

    // 1. Filter Kontrol Layer Overlay (seperti di mode bebas)
    const narrativeBaseLayers = {};
    const narrativeOverlays = {
        "Situs Masjid": narrativeLayerMasjid,
        "Pusat Kesultanan/Kerajaan": narrativeLayerKerajaan,
        "Pelabuhan/Bandar Transaksi": narrativeLayerPelabuhan,
        "Jalur Dakwah/Perdagangan": narrativeLayerJalurSitus,
        "Wilayah Kekuasaan Kesultanan": narrativeLayerWilayahKekuasaan,
        "kota": narrativeLayerKota
    };

    narrativeLayerControl = L.control.layers(narrativeBaseLayers, narrativeOverlays, {
        position: 'topleft',
        collapsed: true
    }).addTo(narrativeMap);

    // 2. Tombol Zoom (+/-) di topleft tepat di bawah panel layer
    narrativeZoomControl = L.control.zoom({ position: 'topleft' }).addTo(narrativeMap);

    // 3. MiniMap di bottomleft (seperti di mode bebas)
    const narrativeLayerMini = L.tileLayer(OSM_TILE_URL, {
        minZoom: 0,
        maxZoom: 13,
        attribution: false
    });

    const narrativeOpsiMinimap = {
        position: 'bottomleft',
        width: 150,
        height: 150,
        collapsedWidth: 24,
        collapsedHeight: 24,
        zoomLevelOffset: -4,
        toggleDisplay: true,
        autoToggleDisplay: true
    };

    narrativeMiniMap = new L.Control.MiniMap(narrativeLayerMini, narrativeOpsiMinimap).addTo(narrativeMap);

    // Ekspor variabel ke window agar dapat diakses modul lain
    window.narrativeMap = narrativeMap;
    window.narrativeMiniMap = narrativeMiniMap;
    window.narrativeLayerControl = narrativeLayerControl;
    window.narrativeZoomControl = narrativeZoomControl;
    window.narrativeLayerMasjid = narrativeLayerMasjid;
    window.narrativeLayerKerajaan = narrativeLayerKerajaan;
    window.narrativeLayerPelabuhan = narrativeLayerPelabuhan;
    window.narrativeLayerKota = narrativeLayerKota;
    window.narrativeLayerJalurSitus = narrativeLayerJalurSitus;
    window.narrativeLayerWilayahKekuasaan = narrativeLayerWilayahKekuasaan;
}

window.addEventListener('themeChanged', function (e) {
    if (typeof window.updateMapTheme === 'function') {
        window.updateMapTheme(e.detail.theme);
    }
});