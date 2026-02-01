// --- STORE UMR DATA PER KOTA ----
let umrData = {}; 

// --- ELEMENT DOM ---
const form = document.getElementById("salaryForm");
const resultCard = document.getElementById("result");
const salaryValue = document.getElementById("salaryValue");
const umrComparison = document.getElementById("umrComparison");
const predictBtn = document.getElementById("predictBtn");
const retryText = document.getElementById("retryText");

// Select Elements
const jobSelect = document.getElementById("job_title");
const locationSelect = document.getElementById("location");
const careerSelect = document.getElementById('career_level');
const industrySelect = document.getElementById('company_industry');

// Input Elements
const expInput = document.getElementById("experience_level");
const eduSelect = document.getElementById("education_level");
const empSelect = document.getElementById("employment_type");

// --- 1. FUNGSI FETCH DROPDOWN ---
async function populateDropdown(endpoint, element, defaultText) {
    try {
        const response = await fetch(`https://sandking-indonesian-job-salary-predictor.hf.space${endpoint}`);
        if (!response.ok) throw new Error("Gagal mengambil data");
        const items = await response.json();
        
        element.innerHTML = `<option value="">${defaultText}</option>`;
        items.forEach(item => {
            if (item) {
                const option = document.createElement("option");
                option.value = item;
                option.textContent = item;
                element.appendChild(option);
            }
        });
    } catch (error) {
        console.error(`Error loading ${endpoint}:`, error);
    }
}

// --- 2. FUNGSI FETCH DATA UMR ---
async function fetchUmrData() {
    try {
        const response = await fetch('https://sandking-indonesian-job-salary-predictor.hf.space/location/salary');
        if (!response.ok) throw new Error("Gagal ambil data UMR");
        umrData = await response.json();
        console.log("Data UMR dimuat:", umrData);
    } catch (error) {
        console.error("Gagal memuat data UMR:", error);
    }
}

//
function clearAutoFilledVisual() {
    document.querySelectorAll(".auto-filled").forEach(el => {
        el.classList.remove("auto-filled", "pulse");
    });
}



// --- 3. FUNGSI SCROLL ---
function scrollToApp() {
    document.getElementById("app").scrollIntoView({ behavior: "smooth" });
}

// --- 4. LOGIKA PERBANDINGAN UMR ---
function displayUmrComparison(predictedSalary, selectedLocation) {
    umrComparison.className = "umr-badge hidden"; 
    umrComparison.innerHTML = "";

    if (!selectedLocation || !umrData[selectedLocation]) return;

    const localUmr = umrData[selectedLocation];
    const diff = predictedSalary - localUmr;
    const percentage = ((diff / localUmr) * 100).toFixed(1);
    
    umrComparison.classList.remove("hidden");

    if (diff >= 0) {
        umrComparison.classList.add("good");
        umrComparison.innerHTML = `Estimasi Gajimu <strong>${percentage}% lebih tinggi</strong> dari UMR ${selectedLocation}.`;
    } else {
        umrComparison.classList.add("bad");
        const dropPercent = Math.abs(percentage); 
        umrComparison.innerHTML = `⚠️ <strong>Perhatian</strong><br>Estimasi ini <strong>${dropPercent}% di bawah</strong> standar UMR ${selectedLocation}.`;
    }
}


// DOM ELEMENT
document.addEventListener('DOMContentLoaded', () => {

    const deltaEl = document.getElementById("salaryDelta");
    
    function showSalaryDelta(currentSalary) {
        const lastSalary = localStorage.getItem("lastPrediction");

        if (!lastSalary) {
            localStorage.setItem("lastPrediction", currentSalary);
            deltaEl.classList.add("hidden");
            return;
        }

        const diff = currentSalary - Number(lastSalary);

        if (diff === 0) {
            deltaEl.classList.add("hidden");
        } else {
            deltaEl.classList.remove("hidden", "up", "down");

            if (diff > 0) {
                deltaEl.classList.add("up");
                deltaEl.innerText = `⬆️ Naik Rp ${diff.toLocaleString("id-ID")} dari simulasi sebelumnya`;
            } else {
                deltaEl.classList.add("down");
                deltaEl.innerText = `⬇️ Turun Rp ${Math.abs(diff).toLocaleString("id-ID")} dari simulasi sebelumnya`;
            }
        }
        
        localStorage.setItem("lastPrediction", currentSalary);
    }
    
    const insightEl = document.getElementById("insightText");

    function getInputSnapshot() {
        return {
            job_title: jobSelect.value,
            location: locationSelect.value,
            industry: industrySelect.value,
            career: careerSelect.value,
            experience: Number(document.getElementById("experience_level").value) || 0,
            education: document.getElementById("education_level").value,
            employment: document.getElementById("employment_type").value
        };
    }



    function detectDominantChange(prev, curr, salaryDiff) {
        if (!prev) return null;

        // Prioritas faktor (urut UX paling “masuk akal”)
        if (prev.experience !== curr.experience)
            return `💡 <strong>Pengalaman</strong> adalah faktor paling berpengaruh (${prev.experience} → ${curr.experience} tahun).`;

        if (prev.career !== curr.career)
            return `📈 Perubahan <strong>tingkat karier</strong> berdampak signifikan.`;

        if (prev.job_title !== curr.job_title)
            return `🧠 <strong>Job Title</strong> baru memberi pengaruh besar pada estimasi.`;

        if (prev.location !== curr.location)
            return `📍 <strong>Lokasi</strong> memengaruhi standar gaji (UMR & pasar).`;

        if (prev.industry !== curr.industry)
            return `🏭 <strong>Industri</strong> berbeda punya rentang gaji yang berbeda.`;

        if (salaryDiff !== 0)
            return `ℹ️ Kombinasi beberapa faktor memengaruhi perubahan gaji.`;

        return null;
    }

    function markAutoFilled(el) {
        if (!el) return;
        
        el.classList.add("auto-filled", "pulse");
        
        // Hapus animasi pulse biar bisa dipakai ulang
        setTimeout(() => {el.classList.remove("pulse");}, 700);
    }

    function setSelectValueSafely(selectEl, value) {
        if (!value) return;

        const interval = setInterval(() => {
            const optionExists = [...selectEl.options]
                .some(opt => opt.value === value);

            if (optionExists) {
                selectEl.value = value;
                markAutoFilled(selectEl);
                clearInterval(interval);
            }
        }, 100);
    }
    
    // A. LOAD API
    populateDropdown('/jobs', jobSelect, 'Pilih Pekerjaan');
    populateDropdown('/location', locationSelect, 'Pilih Lokasi');
    populateDropdown('/career', careerSelect, 'Pilih Tingkatan Karir');
    populateDropdown('/industry', industrySelect, 'Pilih Industri');
    fetchUmrData();

    // B. INSTANT BUTTON
    const presetButtons = document.querySelectorAll(".preset-btn");

    presetButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const type = btn.dataset.preset;

            // RESET PAS KLAS AKTIF
            presetButtons.forEach(b => b.style.opacity = "0.6");
            btn.style.opacity = "1";

            // AUTO FILLED FORM 
            if (type === "fresh") {
                expInput.value = 0;
                careerSelect.value = "Lulusan baru/Pengalaman kerja kurang dari 1 tahun";
                eduSelect.value = "D3 (Diploma)";
                empSelect.value = "Magang";

                markAutoFilled(expInput);
                markAutoFilled(careerSelect);
                markAutoFilled(eduSelect);
                markAutoFilled(empSelect);

                setSelectValueSafely(jobSelect, "Data Analyst");
                setSelectValueSafely(industrySelect, "Periklanan/Marketing/Promosi/Hubungan Masyarakat");
                setSelectValueSafely(locationSelect, "Depok");

            } else if (type === "mid") {
                expInput.value = 3;
                careerSelect.value = "Pegawai (non-manajemen & non-supervisor)";
                eduSelect.value = "Sarjana (S1)";
                empSelect.value = "Paruh Waktu";

                markAutoFilled(expInput);
                markAutoFilled(careerSelect);
                markAutoFilled(eduSelect);
                markAutoFilled(empSelect);

                setSelectValueSafely(jobSelect, "Data Scientist");
                setSelectValueSafely(industrySelect, "Perbankan/Pelayanan Keuangan");
                setSelectValueSafely(locationSelect, "Bandung");

            } else if (type === "senior") {
                expInput.value = 7;
                careerSelect.value = "Manajer/Asisten Manajer";
                eduSelect.value = "Magister (S2)";
                empSelect.value = "Penuh Waktu";

                markAutoFilled(expInput);
                markAutoFilled(careerSelect);
                markAutoFilled(eduSelect);
                markAutoFilled(empSelect);

                setSelectValueSafely(jobSelect, "Machine Learning Engineer");
                setSelectValueSafely(industrySelect, "Konsultasi (IT, Ilmu Pengetahuan, Teknis & Teknikal)");
                setSelectValueSafely(locationSelect, "Jakarta Pusat");
            }

            // SCROLL FORM SECARA OTOMATIS AFTER KLIK INSTANT BUTTON
            document.getElementById("salaryForm").scrollIntoView({ behavior: "smooth", block: "center" });

        });
    });

    // RETRY TEXT
    retryText.addEventListener("click", () => {
        form.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    // D. SUBMIT BUTTON HANDLER
    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const originalBtnText = predictBtn.innerText;
        predictBtn.innerText = "⏳ Menganalisis...";
        predictBtn.disabled = true;
        resultCard.classList.add("hidden");

        const payload = {
            data: [
                {
                    job_title: jobSelect.value,
                    location: locationSelect.value || null,
                    career_level: careerSelect.value,
                    experience_level: parseInt(expInput.value),
                    education_level: eduSelect.value,
                    employment_type: empSelect.value,
                    company_industry: industrySelect.value
                }
            ]
        };

        try {
            const response = await fetch("https://sandking-indonesian-job-salary-predictor.hf.space/predict", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (!response.ok) throw new Error("Gagal prediksi");
            
            const data = await response.json();
            const predictedSalary = Math.round(parseFloat(data.predictions[0]));

            salaryValue.innerText = "Rp " + predictedSalary.toLocaleString('id-ID');

            showSalaryDelta(predictedSalary);
            
            const selectedLocationText = locationSelect.value; 
            displayUmrComparison(predictedSalary, selectedLocationText);

            const currentInputs = getInputSnapshot();
            const lastInputs = JSON.parse(localStorage.getItem("lastInputs"));

            const lastSalary = Number(localStorage.getItem("lastPrediction")) || null;
            const salaryDiff = lastSalary !== null ? predictedSalary - lastSalary : 0;

            // INSIGHT
            //const insight = detectDominantChange(lastInputs, currentInputs, salaryDiff);
            //if (insight) {
            //    insightEl.innerHTML = insight;
            //    insightEl.classList.remove("hidden");
            //} else {
            //    insightEl.classList.add("hidden");
            //}
            
            localStorage.setItem("lastInputs", JSON.stringify(currentInputs));

            resultCard.classList.remove("hidden");
            retryText.classList.remove("hidden");
            retryText.addEventListener("click", () => {
                form.scrollIntoView({ behavior: "smooth", block: "center" });
            });
            resultCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
        
        } catch (error) {
            console.error(error);
            alert("Terjadi kesalahan koneksi ke server.");
        } finally {
            predictBtn.innerText = originalBtnText;
            predictBtn.disabled = false;

            clearAutoFilledVisual();

            form.reset(); 
        }
    });
}); 