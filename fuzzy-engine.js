// ===============================================
// FUZZY TSUKAMOTO ENGINE (DIPERBAIKI)
// ===============================================

class FuzzyEngine {
    constructor() {
        // Definisi Membership Functions
        this.membershipFunctions = {
            kepribadian: {
                tidakAktif: { type: 'trapmf', points: [0, 0, 2, 6], label: 'Tidak Aktif' },
                aktif: { type: 'trapmf', points: [4, 8, 10, 10], label: 'Aktif' }
            },
            bakat: {
                rendah: { type: 'trapmf', points: [0, 0, 20, 60], label: 'Rendah' },
                sedang: { type: 'trimf', points: [20, 60, 100], label: 'Sedang' },
                tinggi: { type: 'trapmf', points: [60, 100, 100, 100], label: 'Tinggi' }
            },
            logika: {
                lemah: { type: 'trapmf', points: [0, 0, 10, 50], label: 'Lemah' },
                sedang: { type: 'trimf', points: [10, 50, 100], label: 'Sedang' },
                kuat: { type: 'trapmf', points: [50, 100, 100, 100], label: 'Kuat' }
            }
        };

        // Definisi Fuzzy Rules (sesuai dokumen)
        this.fuzzyRules = [
            {
                id: 'R1',
                description: 'Kepribadian Tidak Aktif ∧ Logika Kuat → Sesuai',
                antecedent: [
                    { variable: 'kepribadian', term: 'tidakAktif' },
                    { variable: 'logika', term: 'kuat' }
                ],
                consequent: 'sesuai'
            },
            {
                id: 'R2',
                description: 'Kepribadian Aktif ∧ Logika Sedang → Sesuai',
                antecedent: [
                    { variable: 'kepribadian', term: 'aktif' },
                    { variable: 'logika', term: 'sedang' }
                ],
                consequent: 'sesuai'
            },
            {
                id: 'R3',
                description: 'Bakat Tinggi ∧ Logika Lemah → Tidak Sesuai',
                antecedent: [
                    { variable: 'bakat', term: 'tinggi' },
                    { variable: 'logika', term: 'lemah' }
                ],
                consequent: 'tidakSesuai'
            },
            {
                id: 'R4',
                description: 'Bakat Sedang ∧ Logika Kuat → Sesuai',
                antecedent: [
                    { variable: 'bakat', term: 'sedang' },
                    { variable: 'logika', term: 'kuat' }
                ],
                consequent: 'sesuai'
            },
            {
                id: 'R5',
                description: 'Kepribadian Aktif ∧ Bakat Tinggi → Sesuai',
                antecedent: [
                    { variable: 'kepribadian', term: 'aktif' },
                    { variable: 'bakat', term: 'tinggi' }
                ],
                consequent: 'sesuai'
            }
        ];
    }

    // ===============================================
    // FUZZIFIKASI
    // ===============================================
    
    /**
     * Menghitung derajat keanggotaan berdasarkan membership function
     */
    fuzzify(value, membershipFunction) {
        const { type, points } = membershipFunction;
        
        if (type === 'trapmf') {
            return this.trapezoidalMF(value, points);
        } else if (type === 'trimf') {
            return this.triangularMF(value, points);
        }
        
        return 0;
    }

    /**
     * Membership Function Trapesium (untuk bahu kiri dan kanan)
     */
    trapezoidalMF(x, [a, b, c, d]) {
        if (x <= a || x >= d) return 0;
        if (x >= b && x <= c) return 1;
        if (x > a && x < b) return (x - a) / (b - a);
        if (x > c && x < d) return (d - x) / (d - c);
        return 0;
    }

    /**
     * Membership Function Segitiga
     */
    triangularMF(x, [a, b, c]) {
        if (x <= a || x >= c) return 0;
        if (x === b) return 1;
        if (x > a && x < b) return (x - a) / (b - a);
        if (x > b && x < c) return (c - x) / (c - b);
        return 0;
    }

    // ===============================================
    // FUZZIFIKASI SEMUA INPUT
    // ===============================================
    
    fuzzifyInputs(inputs) {
        const fuzzified = {};

        // Fuzzifikasi Kepribadian
        fuzzified.kepribadian = {
            tidakAktif: this.fuzzify(inputs.kepribadian, this.membershipFunctions.kepribadian.tidakAktif),
            aktif: this.fuzzify(inputs.kepribadian, this.membershipFunctions.kepribadian.aktif)
        };

        // Fuzzifikasi Bakat
        fuzzified.bakat = {
            rendah: this.fuzzify(inputs.bakat, this.membershipFunctions.bakat.rendah),
            sedang: this.fuzzify(inputs.bakat, this.membershipFunctions.bakat.sedang),
            tinggi: this.fuzzify(inputs.bakat, this.membershipFunctions.bakat.tinggi)
        };

        // Fuzzifikasi Logika
        fuzzified.logika = {
            lemah: this.fuzzify(inputs.logika, this.membershipFunctions.logika.lemah),
            sedang: this.fuzzify(inputs.logika, this.membershipFunctions.logika.sedang),
            kuat: this.fuzzify(inputs.logika, this.membershipFunctions.logika.kuat)
        };

        return fuzzified;
    }

    // ===============================================
    // RULE EVALUATION (INFERENSI)
    // ===============================================
    
    evaluateRules(fuzzified) {
        const firedRules = [];

        this.fuzzyRules.forEach(rule => {
            // Hitung α-predikat (firing strength) menggunakan MIN operator
            const alphas = rule.antecedent.map(ant => {
                return fuzzified[ant.variable][ant.term];
            });

            const alpha = Math.min(...alphas);

            // Hanya proses rule yang ter-fire (alpha > 0)
            if (alpha > 0) {
                // Hitung nilai crisp z menggunakan metode Tsukamoto
                const z = this.calculateZ(alpha, rule.consequent);

                firedRules.push({
                    ruleId: rule.id,
                    description: rule.description,
                    alpha: alpha,
                    z: z,
                    alphas: alphas,
                    antecedent: rule.antecedent,
                    consequent: rule.consequent
                });
            }
        });

        return firedRules;
    }

    // ===============================================
    // PERHITUNGAN Z (METODE TSUKAMOTO) - DIPERBAIKI
    // ===============================================
    
    /**
     * Menghitung nilai crisp (z) dari α-predikat
     * Sesuai dengan rumus di dokumen
     */
    calculateZ(alpha, consequent) {
        // Untuk "Sesuai" (bahu kanan)
        // μSesuai = (80 - z) / 60
        // α = (80 - z) / 60
        // z = 80 - (α × 60)
        if (consequent === 'sesuai') {
            return 80 - (alpha * 60);
        }

        // Untuk "Tidak Sesuai" (bahu kiri)
        // μTidakSesuai = (z - 20) / 60
        // α = (z - 20) / 60
        // z = 20 + (α × 60)
        if (consequent === 'tidakSesuai') {
            return 20 + (alpha * 60);
        }

        return 0;
    }

    // ===============================================
    // DEFUZZIFIKASI (Weighted Average)
    // ===============================================
    
    defuzzify(firedRules) {
        if (firedRules.length === 0) return 0;

        let numerator = 0;
        let denominator = 0;

        firedRules.forEach(rule => {
            numerator += rule.alpha * rule.z;
            denominator += rule.alpha;
        });

        return denominator !== 0 ? numerator / denominator : 0;
    }

    // ===============================================
    // PROSES LENGKAP FUZZY INFERENCE
    // ===============================================
    
    process(inputs) {
        // 1. Fuzzifikasi
        const fuzzified = this.fuzzifyInputs(inputs);

        // 2. Evaluasi Rules
        const firedRules = this.evaluateRules(fuzzified);

        // 3. Defuzzifikasi
        const score = this.defuzzify(firedRules);

        // 4. Tentukan kategori
        const category = score >= 50 ? 'SESUAI' : 'TIDAK SESUAI';

        return {
            inputs: inputs,
            fuzzified: fuzzified,
            firedRules: firedRules,
            score: score,
            category: category
        };
    }
}

// Data Jurusan
const jurusanData = {
    informatika: {
        nama: 'Teknik Informatika',
        deskripsi: 'Program studi yang mempelajari ilmu komputer, pemrograman, dan teknologi informasi.',
        icon: '💻'
    },
    pendidikan: {
        nama: 'Ilmu Pendidikan',
        deskripsi: 'Program studi yang fokus pada teori dan praktik pendidikan.',
        icon: '📚'
    },
    hukum: {
        nama: 'Hukum',
        deskripsi: 'Program studi yang mempelajari sistem hukum dan peraturan perundangan.',
        icon: '⚖️'
    },
    pjok: {
        nama: 'PJOK',
        deskripsi: 'Program studi Pendidikan Jasmani, Olahraga, dan Kesehatan.',
        icon: '⚽'
    }
};