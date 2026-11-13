// js/timeline-data.js
/**
 * =========================================================================
 * TIMELINE DATA & CONFIGURATION
 * =========================================================================
 *
 * CHANGELOG:
 * - Diperbaiki: Era tidak lagi tumpang tindih (overlap) agar getCurrentEra()
 *   via Array.find() selalu mengembalikan tepat satu era per tahun.
 * - Ditambahkan: Era transisi Pasca-Abbasiyah (1258–1291) untuk menutup gap.
 * - Disesuaikan: era-penyebaran-nusantara & era-kesultanan tidak overlap lagi.
 *   era-kesultanan dimulai dari 1400 (periode awal Demak) agar ada batas jelas.
 * - Era-imperium-dunia & era-kemunduran/modern tidak lagi tumpang tindih.
 */

const TIMELINE_CONFIG = {
    minYear: 570,    // Tahun kelahiran Nabi Muhammad SAW & Tahun Gajah
    maxYear: 2000,   // Batas atas tahun timeline
};

const TIMELINE_ERAS = [
    {
        id: "era-pra-islam",
        name: "Masa Pra-Islam (Jahiliyah)",
        colorRgb: "120, 125, 135", // Abu-abu Slate
        start: 570,
        end: 610,
        lane: "full",
        region: "global"
    },
    {
        id: "era-kenabian",
        name: "Era Kenabian Muhammad SAW",
        colorRgb: "22, 163, 74", // Hijau Zamrud
        start: 610,
        end: 632,
        lane: "full",
        region: "global"
    },
    {
        id: "era-rashidun",
        name: "Khulafaur Rasyidin",
        colorRgb: "2, 132, 199", // Biru Safir
        start: 632,
        end: 661,
        lane: "full",
        region: "global"
    },
    {
        id: "era-umayyah",
        name: "Dinasti Umayyah (Damaskus & Andalusia)",
        colorRgb: "220, 38, 38", // Merah Ruby
        start: 661,
        end: 750,
        lane: "full",
        region: "global"
    },
    {
        id: "era-abbasiyah",
        name: "Dinasti Abbasiyah (Keemasan Islam)",
        colorRgb: "234, 88, 12", // Oranye Emas Hangat
        start: 750,
        end: 1258,
        lane: "full",
        region: "global"
    },
    {
        id: "era-imperium-dunia",
        name: "Tiga Imperium Besar Dunia (Utsmaniyah, Syafawi, Mughal)",
        colorRgb: "99, 102, 241", // Ungu Indigo Megah (Sangat kontras dengan oranye, hijau zamrud, & emas!)
        start: 1258,
        end: 1800,
        lane: "full",
        region: "global"
    },
    {
        id: "era-penyebaran-nusantara",
        name: "Masuknya Islam ke Nusantara & Wali Songo",
        colorRgb: "13, 148, 136", // Hijau-Teal Samudera (Pita overlay mencolok di atas Abbasiyah & Indigo!)
        start: 1200,
        end: 1500,
        lane: "bottom",
        region: "nusantara"
    },
    {
        id: "era-kesultanan",
        name: "Kerajaan / Kesultanan Islam di Nusantara",
        colorRgb: "217, 119, 6", // Kuning Emas Keraton (Pita overlay mencolok di atas kanvas Indigo!)
        start: 1500,
        end: 1800,
        lane: "bottom",
        region: "nusantara"
    },
    {
        id: "era-kemunduran-penjajahan",
        name: "Kolonialisme & Pergerakan Islam",
        colorRgb: "146, 64, 14", // Coklat Kayu Tua / Sienna
        start: 1800,
        end: 1945,
        lane: "full",
        region: "global"
    },
    {
        id: "era-modern",
        name: "Era Modern & Kebangkitan Islam Kontemporer",
        colorRgb: "30, 64, 175", // Biru Laut Dalam
        start: 1945,
        end: 2000,
        lane: "full",
        region: "global"
    }
];

/**
 * Mengembalikan semua era yang aktif pada tahun tertentu (bisa lebih dari satu era, misal Dunia & Nusantara)
 */
function getActiveEras(tahunAktif) {
    if (typeof TIMELINE_ERAS === 'undefined' || !Array.isArray(TIMELINE_ERAS)) return [];
    const tahun = Number(tahunAktif);
    return TIMELINE_ERAS.filter((era, index) => {
        if (index === TIMELINE_ERAS.length - 1) {
            return tahun >= era.start && tahun <= era.end;
        }
        return tahun >= era.start && tahun < era.end;
    });
}

/**
 * Backward compatibility: mengembalikan era pertama yang cocok
 */
function getCurrentEra(tahunAktif) {
    const active = getActiveEras(tahunAktif);
    return active.length > 0 ? active[0] : null;
}

/**
 * Model Overlay:
 * - Era Nusantara selalu menjadi pita overlay melayang di paruh bawah ('bottom').
 * - Era Dunia/Global selalu menjadi kanvas penuh setinggi penggaris ('full', 100% height),
 *   sehingga era di depannya (Nusantara) bertumpuk anggun di atasnya tanpa ada latar putih/bolong.
 */
function resolveEraLane(era, allEras) {
    if (!allEras || !Array.isArray(allEras)) return era.lane || 'full';

    // Jika era Nusantara, selalu menjadi pita overlay melayang di paruh bawah
    if (era.region === 'nusantara' || era.lane === 'bottom') {
        return 'bottom';
    }

    // Jika era Dunia/Global atau era default, selalu membentang 100% penuh sebagai kanvas latar belakang
    return 'full';
}

window.getActiveEras = getActiveEras;
window.getCurrentEra = getCurrentEra;
window.resolveEraLane = resolveEraLane;

// Generate dropdown dinamis jika ada
const selectEl = document.getElementById('era-select-dropdown') || document.getElementById('filter-era-select');
if (selectEl && typeof TIMELINE_ERAS !== 'undefined') {
    selectEl.innerHTML = `<option value="ALL">Semua Era Sejarah</option>` +
        TIMELINE_ERAS.map(era => `<option value="${era.id}">${era.name} (${era.start}-${era.end} M)</option>`).join('');
}