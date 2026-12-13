const DEFAULT_CONFIG = {
    theme: "coral",
    childName: "Muhammad Arka Pratama",
    childShortName: "Arka",
    age: "3",
    birthDate: "20 Desember 2023",
    parentNames: "Bapak Budi Santoso & Ibu Siti Aminah",
    funFacts: "🦖 Suka Dinosaurus, 🍦 Suka Es Krim Cokelat, ⚽ Hobi Main Bola",
    welcomeText: "Dengan penuh kebahagiaan, kami mengundang kehadiran teman-teman dan keluarga tercinta untuk merayakan hari spesial putra/putri kami.",
    eventDateTime: "2026-12-20T10:00",
    eventEndTime: "13.00 WIT",
    venueName: "Kediaman Keluarga Bapak Budi",
    venueAddress: "Jl. Raya Abepura No. 45, Jayapura Selatan, Papua",
    mapsLink: "",
    dressCode: "Warna Ceria (Kuning / Biru Muda / Putih)",
    childPhoto: "https://images.unsplash.com/photo-1519340241574-2cec6aef0c01?auto=format&fit=crop&w=500&q=80",
    musicUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    ownerWa: "6281234567890",
    bankName: "Bank BCA",
    accountNumber: "1234567890",
    accountHolder: "Siti Aminah",
    gallery: [
        {
            src: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=500&q=80",
            caption: "Usia 1 Tahun - Belajar Berjalan"
        },
        {
            src: "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=500&q=80",
            caption: "Usia 2 Tahun - Liburan Pertama ke Pantai"
        },
        {
            src: "https://images.unsplash.com/photo-1540479859555-17af45c78602?auto=format&fit=crop&w=500&q=80",
            caption: "Momen Ceria Bersama Teman"
        },
        {
            src: "https://images.unsplash.com/photo-1519340241574-2cec6aef0c01?auto=format&fit=crop&w=500&q=80",
            caption: "Siap Menyambut Usia ke-3 Tahun!"
        }
    ]
};

const DEFAULT_WISHES = [
    {
        name: "Tante Rina & Om Dimas",
        status: "Hadir",
        count: 2,
        message: "Selamat ulang tahun sayang! Semoga tumbuh sehat, cerdas, dan selalu membanggakan ayah bunda."
    },
    {
        name: "Keluarga Pak Hendra",
        status: "Hadir",
        count: 3,
        message: "Barakallah fii umrik! Sampai ketemu di acara ulang tahun nanti ya."
    }
];

let appConfig = JSON.parse(localStorage.getItem("ultah_custom_config")) || structuredClone(DEFAULT_CONFIG);
let countdownInterval = null;

document.addEventListener("DOMContentLoaded", () => {
    applyConfigToPage();
    initGuestFromURL();
    initCoverAndMusic();
    initGalleryLightbox();
    initWishesAndRSVP();
    initShareAndQR();
    initSettingsModal();
});

// 1. TERAPKAN SEMUA KONFIGURASI KE HALAMAN
function applyConfigToPage() {
    document.documentElement.setAttribute("data-theme", appConfig.theme || "coral");

    document.querySelectorAll("[data-bind]").forEach((el) => {
        const key = el.getAttribute("data-bind");
        if (appConfig[key] !== undefined) {
            el.textContent = appConfig[key];
        }
    });

    document.title = `Undangan Ulang Tahun ke-${appConfig.age} - ${appConfig.childName}`;

    // Foto Anak
    document.getElementById("cover-img").src = appConfig.childPhoto;
    document.getElementById("profile-img").src = appConfig.childPhoto;

    // Hobi / Fun Facts
    const factsContainer = document.getElementById("fun-facts-container");
    factsContainer.innerHTML = "";
    (appConfig.funFacts || "").split(",").forEach((fact) => {
        if (fact.trim()) {
            const span = document.createElement("span");
            span.textContent = fact.trim();
            factsContainer.appendChild(span);
        }
    });

    // Format Tanggal & Jam Acara + Hitung Mundur Otomatis
    const dt = new Date(appConfig.eventDateTime);
    if (!isNaN(dt.getTime())) {
        const optionsDate = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
        const formattedDate = dt.toLocaleDateString("id-ID", optionsDate);
        const jam = String(dt.getHours()).padStart(2, "0");
        const menit = String(dt.getMinutes()).padStart(2, "0");

        document.getElementById("display-event-date").textContent = formattedDate;
        document.getElementById("display-event-time").textContent = `${jam}.${menit} - ${appConfig.eventEndTime}`;
        startCountdown(dt.getTime());
    }

    // Link Navigasi Google Maps
    const navBtn = document.getElementById("maps-nav-btn");
    if (appConfig.mapsLink && appConfig.mapsLink.trim() !== "") {
        navBtn.href = appConfig.mapsLink.trim();
    } else {
        const query = encodeURIComponent(`${appConfig.venueName} ${appConfig.venueAddress}`);
        navBtn.href = `https://www.google.com/maps/search/?api=1&query=${query}`;
    }

    // Render Galeri Foto
    renderGallery();

    // Update Musik Latar
    const bgMusic = document.getElementById("bg-music");
    const musicSource = document.getElementById("music-source");
    if (musicSource.src !== appConfig.musicUrl) {
        musicSource.src = appConfig.musicUrl;
        bgMusic.load();
    }
}

// 2. HITUNG MUNDUR OTOMATIS
function startCountdown(targetTime) {
    if (countdownInterval) clearInterval(countdownInterval);

    function update() {
        const now = new Date().getTime();
        const distance = targetTime - now;

        if (distance <= 0) {
            document.getElementById("countdown").innerHTML = "<h3>Acara Sedang Berlangsung / Telah Selesai! 🎉</h3>";
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        const dEl = document.getElementById("days");
        if (!dEl) return;
        dEl.textContent = String(days).padStart(2, "0");
        document.getElementById("hours").textContent = String(hours).padStart(2, "0");
        document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
        document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
    }

    update();
    countdownInterval = setInterval(update, 1000);
}

// 3. GALERI KENANG-KENANGAN & LIGHTBOX
function renderGallery() {
    const grid = document.getElementById("gallery-grid");
    grid.innerHTML = "";

    appConfig.gallery.forEach((item) => {
        const div = document.createElement("div");
        div.className = "gallery-item";
        div.innerHTML = `
            <img src="${item.src}" alt="${escapeHTML(item.caption)}">
            <span>${escapeHTML(item.caption)}</span>
        `;
        div.addEventListener("click", () => {
            document.getElementById("lightbox-img").src = item.src;
            document.getElementById("lightbox-caption").textContent = item.caption;
            document.getElementById("lightbox").classList.remove("hidden");
        });
        grid.appendChild(div);
    });
}

function initGalleryLightbox() {
    const lightbox = document.getElementById("lightbox");
    document.getElementById("close-lightbox").addEventListener("click", () => lightbox.classList.add("hidden"));
    lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox) lightbox.classList.add("hidden");
    });
}

// 4. NAMA TAMU DARI URL (?to=Nama+Tamu)
function initGuestFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    const guestParam = urlParams.get("to");
    if (guestParam && guestParam.trim() !== "") {
        document.getElementById("guest-name").textContent = guestParam;
        document.getElementById("sender-name").value = guestParam;
    }
}

// 5. ANIMASI COVER & KONTROL MUSIK
function initCoverAndMusic() {
    const cover = document.getElementById("cover");
    const openBtn = document.getElementById("open-invitation");
    const mainContent = document.getElementById("main-content");
    const floatingControls = document.getElementById("floating-controls");
    const bgMusic = document.getElementById("bg-music");
    const musicBtn = document.getElementById("music-btn");
    let isPlaying = false;

    openBtn.addEventListener("click", () => {
        cover.classList.add("fade-out");
        mainContent.classList.remove("hidden");
        floatingControls.classList.remove("hidden");

        bgMusic.play().then(() => {
            isPlaying = true;
            musicBtn.classList.add("spin");
        }).catch(() => {
            isPlaying = false;
        });
    });

    musicBtn.addEventListener("click", () => {
        if (isPlaying) {
            bgMusic.pause();
            musicBtn.classList.remove("spin");
            musicBtn.textContent = "🔇";
        } else {
            bgMusic.play();
            musicBtn.classList.add("spin");
            musicBtn.textContent = "🎵";
        }
        isPlaying = !isPlaying;
    });
}

// 6. BAGIKAN KE WHATSAPP, SALIN LINK & QR CODE
function initShareAndQR() {
    const guestInput = document.getElementById("custom-guest-link");
    const qrImg = document.getElementById("qr-code-img");
    const shareStatus = document.getElementById("share-status");

    function getShareUrl() {
        const baseUrl = window.location.origin + window.location.pathname;
        const guestName = guestInput.value.trim();
        return guestName ? `${baseUrl}?to=${encodeURIComponent(guestName)}` : baseUrl;
    }

    function updateQR() {
        const targetUrl = encodeURIComponent(getShareUrl());
        qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${targetUrl}`;
    }

    updateQR();
    guestInput.addEventListener("input", updateQR);

    document.getElementById("copy-link-btn").addEventListener("click", () => {
        navigator.clipboard.writeText(getShareUrl()).then(() => {
            shareStatus.textContent = "Link undangan berhasil disalin!";
            setTimeout(() => shareStatus.textContent = "", 2500);
        });
    });

    document.getElementById("share-wa-btn").addEventListener("click", () => {
        const link = getShareUrl();
        const guestName = guestInput.value.trim() || "Teman-teman";
        const text = `Halo ${guestName}! 🎈\nKami mengundang Anda ke acara Ulang Tahun ke-${appConfig.age} *${appConfig.childName}*.\n\nInfo lengkap, peta lokasi & konfirmasi kehadiran dapat dibuka melalui link berikut:\n${link}`;
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
    });
}

// 7. RSVP & BUKU UCAPAN + KIRIM KE WHATSAPP PEMILIK ACARA
function initWishesAndRSVP() {
    const wishForm = document.getElementById("wish-form");
    const sendRsvpWaBtn = document.getElementById("send-rsvp-wa");

    function getWishes() {
        return JSON.parse(localStorage.getItem("ultah_wishes_v2")) || DEFAULT_WISHES;
    }

    function renderWishes() {
        const list = getWishes();
        const container = document.getElementById("wishes-list");
        const ownerTable = document.getElementById("owner-rsvp-table");
        container.innerHTML = "";
        ownerTable.innerHTML = "";

        let hadir = 0, ragu = 0, tidak = 0;

        list.forEach((item) => {
            const jml = parseInt(item.count || 1, 10);
            if (item.status === "Hadir") hadir += jml;
            else if (item.status === "Ragu") ragu += jml;
            else tidak += 1;

            const div = document.createElement("div");
            div.className = "wish-item";
            div.innerHTML = `
                <div class="wish-header">
                    <strong>${escapeHTML(item.name)} (${jml} org)</strong>
                    <span class="wish-badge">${escapeHTML(item.status)}</span>
                </div>
                <p>${escapeHTML(item.message)}</p>
            `;
            container.appendChild(div);

            const row = document.createElement("div");
            row.className = "owner-rsvp-row";
            row.innerHTML = `<strong>${escapeHTML(item.name)}</strong> — <em>${escapeHTML(item.status)} (${jml} orang)</em><br>${escapeHTML(item.message)}`;
            ownerTable.appendChild(row);
        });

        document.getElementById("count-hadir").textContent = hadir;
        document.getElementById("count-ragu").textContent = ragu;
        document.getElementById("count-tidak").textContent = tidak;
    }

    wishForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("sender-name").value.trim();
        const status = document.getElementById("attendance").value;
        const count = document.getElementById("guest-count").value || 1;
        const message = document.getElementById("wish-message").value.trim();
        if (!name || !status || !message) return;

        const list = getWishes();
        list.unshift({ name, status, count, message });
        localStorage.setItem("ultah_wishes_v2", JSON.stringify(list));

        wishForm.reset();
        renderWishes();
        alert("Terima kasih! Konfirmasi kehadiran & ucapan Anda telah tersimpan.");
    });

    sendRsvpWaBtn.addEventListener("click", () => {
        const name = document.getElementById("sender-name").value.trim();
        const status = document.getElementById("attendance").value;
        const count = document.getElementById("guest-count").value || 1;
        const message = document.getElementById("wish-message").value.trim();

        if (!name || !status || !message) {
            alert("Silakan isi Nama, Konfirmasi Kehadiran, dan Ucapan terlebih dahulu.");
            return;
        }

        // Simpan juga ke daftar ucapan lokal
        const list = getWishes();
        list.unshift({ name, status, count, message });
        localStorage.setItem("ultah_wishes_v2", JSON.stringify(list));
        renderWishes();

        // Kirim pesan langsung ke nomor WA pemilik acara
        const ownerPhone = (appConfig.ownerWa || "").replace(/[^0-9]/g, "");
        const waText = `Halo Keluarga ${appConfig.childShortName}! 🎂\nSaya *${name}* ingin konfirmasi kehadiran acara Ulang Tahun ke-${appConfig.age}:\n\n• Status: *${status}* (${count} orang)\n• Ucapan & Doa: "${message}"`;
        window.open(`https://wa.me/${ownerPhone}?text=${encodeURIComponent(waText)}`, "_blank");
    });

    document.getElementById("clear-wishes-btn").addEventListener("click", () => {
        if (confirm("Hapus semua daftar ucapan & RSVP?")) {
            localStorage.setItem("ultah_wishes_v2", JSON.stringify([]));
            renderWishes();
        }
    });

    renderWishes();
}

// 8. SALIN NOMOR REKENING
function copyRekening() {
    const rekText = document.getElementById("rek-number").textContent;
    navigator.clipboard.writeText(rekText).then(() => {
        const statusEl = document.getElementById("copy-status");
        statusEl.textContent = "Nomor rekening berhasil disalin!";
        setTimeout(() => statusEl.textContent = "", 2500);
    });
}

// 9. PANEL FORM PENGATURAN UNDANGAN (NO-CODE EDITOR)
function initSettingsModal() {
    const modal = document.getElementById("settings-modal");
    const openBtns = [
        document.getElementById("open-settings-cover"),
        document.getElementById("open-settings-btn")
    ];
    const closeBtn = document.getElementById("close-settings");
    const form = document.getElementById("settings-form");

    // Tab Navigation
    document.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
            document.querySelectorAll(".tab-pane").forEach((p) => p.classList.remove("active"));
            btn.classList.add("active");
            document.getElementById(btn.getAttribute("data-tab")).classList.add("active");
        });
    });

    function populateSettingsForm() {
        document.getElementById("cfg-theme").value = appConfig.theme;
        document.getElementById("cfg-childName").value = appConfig.childName;
        document.getElementById("cfg-childShortName").value = appConfig.childShortName;
        document.getElementById("cfg-age").value = appConfig.age;
        document.getElementById("cfg-birthDate").value = appConfig.birthDate;
        document.getElementById("cfg-parentNames").value = appConfig.parentNames;
        document.getElementById("cfg-funFacts").value = appConfig.funFacts;
        document.getElementById("cfg-welcomeText").value = appConfig.welcomeText;

        document.getElementById("cfg-eventDateTime").value = appConfig.eventDateTime;
        document.getElementById("cfg-eventEndTime").value = appConfig.eventEndTime;
        document.getElementById("cfg-venueName").value = appConfig.venueName;
        document.getElementById("cfg-venueAddress").value = appConfig.venueAddress;
        document.getElementById("cfg-mapsLink").value = appConfig.mapsLink || "";
        document.getElementById("cfg-dressCode").value = appConfig.dressCode;

        document.getElementById("cfg-childPhotoUrl").value = appConfig.childPhoto.startsWith("data:") ? "" : appConfig.childPhoto;
        document.getElementById("cfg-musicUrl").value = appConfig.musicUrl.startsWith("data:") ? "" : appConfig.musicUrl;

        document.getElementById("cfg-ownerWa").value = appConfig.ownerWa;
        document.getElementById("cfg-bankName").value = appConfig.bankName;
        document.getElementById("cfg-accountNumber").value = appConfig.accountNumber;
        document.getElementById("cfg-accountHolder").value = appConfig.accountHolder;

        renderGalleryEditor();
    }

    function renderGalleryEditor() {
        const listEl = document.getElementById("cfg-gallery-list");
        listEl.innerHTML = "";
        appConfig.gallery.forEach((item, idx) => {
            const row = document.createElement("div");
            row.className = "cfg-gallery-row";
            row.innerHTML = `
                <img src="${item.src}" alt="Thumb">
                <input type="text" value="${escapeHTML(item.caption)}" data-idx="${idx}" class="edit-cap-input">
                <button type="button" class="btn-danger" data-del="${idx}">Hapus</button>
            `;
            listEl.appendChild(row);
        });

        listEl.querySelectorAll(".edit-cap-input").forEach((inp) => {
            inp.addEventListener("input", (e) => {
                appConfig.gallery[e.target.dataset.idx].caption = e.target.value;
            });
        });

        listEl.querySelectorAll("[data-del]").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                appConfig.gallery.splice(e.target.dataset.del, 1);
                renderGalleryEditor();
            });
        });
    }

    // Upload Foto Utama Anak dari Perangkat
    document.getElementById("cfg-childPhotoFile").addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            appConfig.childPhoto = reader.result;
        };
        reader.readAsDataURL(file);
    });

    // Tambah Foto Galeri Baru dari Perangkat
    document.getElementById("add-gallery-btn").addEventListener("click", () => {
        const fileInput = document.getElementById("new-gallery-file");
        const captionInput = document.getElementById("new-gallery-caption");
        const file = fileInput.files[0];

        if (!file) {
            alert("Pilih file foto terlebih dahulu!");
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            appConfig.gallery.push({
                src: reader.result,
                caption: captionInput.value.trim() || "Momen Kenangan"
            });
            fileInput.value = "";
            captionInput.value = "";
            renderGalleryEditor();
        };
        reader.readAsDataURL(file);
    });

    // Upload File Musik MP3 dari Perangkat
    document.getElementById("cfg-musicFile").addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            appConfig.musicUrl = reader.result;
        };
        reader.readAsDataURL(file);
    });

    openBtns.forEach((btn) => {
        if (btn) btn.addEventListener("click", () => {
            populateSettingsForm();
            modal.classList.remove("hidden");
        });
    });

    closeBtn.addEventListener("click", () => modal.classList.add("hidden"));

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        appConfig.theme = document.getElementById("cfg-theme").value;
        appConfig.childName = document.getElementById("cfg-childName").value.trim();
        appConfig.childShortName = document.getElementById("cfg-childShortName").value.trim();
        appConfig.age = document.getElementById("cfg-age").value.trim();
        appConfig.birthDate = document.getElementById("cfg-birthDate").value.trim();
        appConfig.parentNames = document.getElementById("cfg-parentNames").value.trim();
        appConfig.funFacts = document.getElementById("cfg-funFacts").value.trim();
        appConfig.welcomeText = document.getElementById("cfg-welcomeText").value.trim();

        appConfig.eventDateTime = document.getElementById("cfg-eventDateTime").value;
        appConfig.eventEndTime = document.getElementById("cfg-eventEndTime").value.trim();
        appConfig.venueName = document.getElementById("cfg-venueName").value.trim();
        appConfig.venueAddress = document.getElementById("cfg-venueAddress").value.trim();
        appConfig.mapsLink = document.getElementById("cfg-mapsLink").value.trim();
        appConfig.dressCode = document.getElementById("cfg-dressCode").value.trim();

        const photoUrlVal = document.getElementById("cfg-childPhotoUrl").value.trim();
        if (photoUrlVal) appConfig.childPhoto = photoUrlVal;

        const musicUrlVal = document.getElementById("cfg-musicUrl").value.trim();
        if (musicUrlVal) appConfig.musicUrl = musicUrlVal;

        appConfig.ownerWa = document.getElementById("cfg-ownerWa").value.trim();
        appConfig.bankName = document.getElementById("cfg-bankName").value.trim();
        appConfig.accountNumber = document.getElementById("cfg-accountNumber").value.trim();
        appConfig.accountHolder = document.getElementById("cfg-accountHolder").value.trim();

        try {
            localStorage.setItem("ultah_custom_config", JSON.stringify(appConfig));
        } catch (err) {
            alert("Ukuran file foto/musik terlalu besar untuk penyimpanan browser, gunakan ukuran foto yang lebih kecil (< 500KB).");
        }

        applyConfigToPage();
        modal.classList.add("hidden");
        alert("Pengaturan undangan berhasil diperbarui!");
    });

    document.getElementById("reset-default-btn").addEventListener("click", () => {
        if (confirm("Kembalikan semua pengaturan ke tampilan awal?")) {
            localStorage.removeItem("ultah_custom_config");
            appConfig = structuredClone(DEFAULT_CONFIG);
            populateSettingsForm();
            applyConfigToPage();
        }
    });
}

function escapeHTML(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[m]));
}
