// ===============================================
// MAIN APPLICATION
// ===============================================

class FuzzyDecisionApp {
    constructor() {
        this.fuzzyEngine = new FuzzyEngine();
        this.initElements();
        this.initEventListeners();
    }

    // ===============================================
    // INISIALISASI ELEMENTS
    // ===============================================
    
    initElements() {
        // Input elements
        this.kepribadianInput = document.getElementById('kepribadian');
        this.kepribadianSlider = document.getElementById('kepribadian-slider');
        this.bakatInput = document.getElementById('bakat');
        this.bakatSlider = document.getElementById('bakat-slider');
        this.logikaInput = document.getElementById('logika');
        this.logikaSlider = document.getElementById('logika-slider');
        this.jurusanSelect = document.getElementById('jurusan');
        this.prosesBtn = document.getElementById('proses-btn');

        // Results elements
        this.resultsSection = document.getElementById('results-section');
        this.scoreValue = document.getElementById('score-value');
        this.scoreCategory = document.getElementById('score-category');
        this.recommendationText = document.getElementById('recommendation-text');
        this.detailsContent = document.getElementById('details-content');
    }

    // ===============================================
    // EVENT LISTENERS
    // ===============================================
    
    initEventListeners() {
        // Sync number input dengan slider
        this.syncInputs(this.kepribadianInput, this.kepribadianSlider);
        this.syncInputs(this.bakatInput, this.bakatSlider);
        this.syncInputs(this.logikaInput, this.logikaSlider);

        // Proses button
        this.prosesBtn.addEventListener('click', () => this.processFuzzy());

        // Enter key untuk proses
        [this.kepribadianInput, this.bakatInput, this.logikaInput].forEach(input => {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.processFuzzy();
            });
        });
    }

    syncInputs(input, slider) {
        input.addEventListener('input', () => {
            slider.value = input.value;
        });

        slider.addEventListener('input', () => {
            input.value = slider.value;
        });
    }

    // ===============================================
    // VALIDASI INPUT
    // ===============================================
    
    validateInputs() {
        const kepribadian = parseFloat(this.kepribadianInput.value);
        const bakat = parseFloat(this.bakatInput.value);
        const logika = parseFloat(this.logikaInput.value);

        if (isNaN(kepribadian) || kepribadian < 2 || kepribadian > 8) {
            alert('Nilai Kepribadian harus antara 2-8');
            return false;
        }

        if (isNaN(bakat) || bakat < 20 || bakat > 100) {
            alert('Nilai Bakat harus antara 20-100');
            return false;
        }

        if (isNaN(logika) || logika < 10 || logika > 100) {
            alert('Nilai Logika harus antara 10-100');
            return false;
        }

        return true;
    }

    // ===============================================
    // PROSES FUZZY TSUKAMOTO
    // ===============================================
    
    processFuzzy() {
        // Validasi
        if (!this.validateInputs()) return;

        // Ambil input values
        const inputs = {
            kepribadian: parseFloat(this.kepribadianInput.value),
            bakat: parseFloat(this.bakatInput.value),
            logika: parseFloat(this.logikaInput.value)
        };

        const jurusanId = this.jurusanSelect.value;
        const jurusan = jurusanData[jurusanId];

        // Proses dengan Fuzzy Engine
        const result = this.fuzzyEngine.process(inputs);

        // Tampilkan hasil
        this.displayResults(result, jurusan);
    }

    // ===============================================
    // DISPLAY RESULTS
    // ===============================================
    
    displayResults(result, jurusan) {
        // Show results section
        this.resultsSection.style.display = 'block';
        this.resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        // Animate score
        this.animateScore(result.score);

        // Set category dengan styling
        this.scoreCategory.textContent = result.category;
        this.scoreCategory.className = 'score-category ' + 
            (result.category === 'SESUAI' ? 'sesuai' : 'tidak-sesuai');

        // Set recommendation text
        const rekomendasi = result.category === 'SESUAI' 
            ? `Berdasarkan analisis Fuzzy Tsukamoto, Anda <strong>SESUAI</strong> untuk jurusan <strong>${jurusan.icon} ${jurusan.nama}</strong>. ${jurusan.deskripsi}`
            : `Berdasarkan analisis Fuzzy Tsukamoto, Anda <strong>KURANG SESUAI</strong> untuk jurusan <strong>${jurusan.icon} ${jurusan.nama}</strong>. Pertimbangkan untuk mengeksplorasi jurusan lain yang lebih sesuai dengan profil Anda.`;

        this.recommendationText.innerHTML = rekomendasi;

        // Generate detail perhitungan
        this.generateCalculationDetails(result);
    }

    // ===============================================
    // ANIMATE SCORE
    // ===============================================
    
    animateScore(targetScore) {
        const duration = 1000; // 1 detik
        const startTime = Date.now();
        const startScore = 0;

        const animate = () => {
            const currentTime = Date.now();
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Easing function (easeOutCubic)
            const easeProgress = 1 - Math.pow(1 - progress, 3);
            const currentScore = startScore + (targetScore - startScore) * easeProgress;

            this.scoreValue.textContent = currentScore.toFixed(1);

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        animate();
    }

    // ===============================================
    // GENERATE CALCULATION DETAILS
    // ===============================================
    
    generateCalculationDetails(result) {
        let html = '';

        // 1. INPUT VALUES
        html += `
            <div class="detail-section">
                <h4>1️⃣ Input Data</h4>
                <div class="fuzzy-value">Kepribadian = ${result.inputs.kepribadian}</div>
                <div class="fuzzy-value">Bakat = ${result.inputs.bakat}</div>
                <div class="fuzzy-value">Logika = ${result.inputs.logika}</div>
            </div>
        `;

        // 2. FUZZIFIKASI
        html += `
            <div class="detail-section">
                <h4>2️⃣ Fuzzifikasi</h4>
                <p><strong>Kepribadian:</strong></p>
                <div class="fuzzy-value">μ Tidak Aktif = ${result.fuzzified.kepribadian.tidakAktif.toFixed(3)}</div>
                <div class="fuzzy-value">μ Aktif = ${result.fuzzified.kepribadian.aktif.toFixed(3)}</div>
                
                <p><strong>Bakat:</strong></p>
                <div class="fuzzy-value">μ Rendah = ${result.fuzzified.bakat.rendah.toFixed(3)}</div>
                <div class="fuzzy-value">μ Sedang = ${result.fuzzified.bakat.sedang.toFixed(3)}</div>
                <div class="fuzzy-value">μ Tinggi = ${result.fuzzified.bakat.tinggi.toFixed(3)}</div>
                
                <p><strong>Logika:</strong></p>
                <div class="fuzzy-value">μ Lemah = ${result.fuzzified.logika.lemah.toFixed(3)}</div>
                <div class="fuzzy-value">μ Sedang = ${result.fuzzified.logika.sedang.toFixed(3)}</div>
                <div class="fuzzy-value">μ Kuat = ${result.fuzzified.logika.kuat.toFixed(3)}</div>
            </div>
        `;

        // 3. RULE EVALUATION
        html += `
            <div class="detail-section">
                <h4>3️⃣ Evaluasi Rules (Inferensi)</h4>
        `;

        result.firedRules.forEach(rule => {
            html += `
                <div class="rule-item">
                    <strong>[${rule.ruleId}]</strong> ${rule.description}<br>
                    α-predikat = min(${rule.alphas.map(a => a.toFixed(3)).join(', ')}) = <strong>${rule.alpha.toFixed(3)}</strong><br>
                    z (nilai crisp) = <strong>${rule.z.toFixed(2)}</strong>
                </div>
            `;
        });

        html += `</div>`;

        // 4. DEFUZZIFIKASI
        const numeratorParts = result.firedRules.map(r => 
            `(${r.alpha.toFixed(3)} × ${r.z.toFixed(2)})`
        ).join(' + ');
        
        const denominatorParts = result.firedRules.map(r => 
            r.alpha.toFixed(3)
        ).join(' + ');

        const numeratorSum = result.firedRules.reduce((sum, r) => sum + (r.alpha * r.z), 0);
        const denominatorSum = result.firedRules.reduce((sum, r) => sum + r.alpha, 0);

        html += `
            <div class="detail-section">
                <h4>4️⃣ Defuzzifikasi (Weighted Average)</h4>
                <div class="defuzz-formula">
                    Z = (${numeratorParts}) / (${denominatorParts})
                    <br><br>
                    Z = ${numeratorSum.toFixed(2)} / ${denominatorSum.toFixed(3)}
                    <br><br>
                    Z = <strong>${result.score.toFixed(1)}</strong>
                </div>
            </div>
        `;

        // 5. KESIMPULAN
        html += `
            <div class="detail-section">
                <h4>5️⃣ Kesimpulan</h4>
                <div class="fuzzy-value">
                    Skor Kesesuaian = <strong>${result.score.toFixed(1)}</strong><br>
                    Kategori: <strong>${result.category}</strong>
                </div>
            </div>
        `;

        this.detailsContent.innerHTML = html;
    }
}

// ===============================================
// INITIALIZE APP
// ===============================================

document.addEventListener('DOMContentLoaded', () => {
    const app = new FuzzyDecisionApp();
    console.log('✅ Fuzzy Decision System initialized');
});