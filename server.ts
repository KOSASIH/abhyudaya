import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_ID = 'gemini-4-hydrogen';
const TTS_MODEL_ID = 'gemini-3.8-flash-lite-tts';

const INITIAL_API_KEY = process.env.GEMINI_API_KEY?.trim();
const HAS_INITIAL_KEY = Boolean(INITIAL_API_KEY && INITIAL_API_KEY !== 'MY_GEMINI_API_KEY');

const sharedAi = HAS_INITIAL_KEY
  ? new GoogleGenAI({
      apiKey: INITIAL_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// speechMetadata and speechConfig require v1beta (SDK 3.0+ defaults to v1).
const ttsAi = HAS_INITIAL_KEY
  ? new GoogleGenAI({
      apiKey: INITIAL_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

function createAiClient(): GoogleGenAI | null {
  if (sharedAi) return sharedAi;
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function handleAiError(res: express.Response, err: unknown) {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return res.status(403).json({
      error:
        'Kunci Gemini API belum valid atau ditolak. Periksa GEMINI_API_KEY di panel Settings > Secrets.',
    });
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return res.status(429).json({
      error:
        'Batas permintaan Gemini AI tercapai sementara. Silakan tunggu beberapa detik atau periksa kuota di Settings > Secrets.',
    });
  }
  return res.status(502).json({
    error: 'Layanan AI AOI sedang sibuk. Silakan coba lagi dalam beberapa saat.',
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  // Health check (never returns keys or sensitive environment details)
  app.get('/api/health', (_req, res) => {
    const ai = createAiClient();
    res.json({
      status: 'ok',
      service: 'ABHYUDAYA Web4 AOI Core',
      aiReady: Boolean(ai),
    });
  });

  // 1. Lapis 1 AI — ABHYUDAYA ASSISTANT (7,000 Languages, Citizen Context-Aware)
  app.post('/api/aoi/assistant', async (req, res) => {
    const ai = createAiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'GEMINI_API_KEY belum aktif di Settings > Secrets. Aktifkan untuk menggunakan otak cerdas AOI real-time.',
      });
    }

    const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim().slice(0, 1500) : '';
    const targetLang =
      typeof req.body?.targetLang === 'string' && req.body.targetLang.trim()
        ? req.body.targetLang.trim().slice(0, 60)
        : 'Bahasa Indonesia';
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-6) : [];
    const citizenContext =
      req.body?.citizenContext && typeof req.body.citizenContext === 'object'
        ? req.body.citizenContext
        : {};

    if (!prompt) {
      return res.status(400).json({ error: 'Pertanyaan tidak boleh kosong.' });
    }

    const citizenSummary = [
      `Nama ABHYUDAYAN: ${String(citizenContext.citizenName || 'ABHYUDAYAN #001').slice(0, 80)}`,
      `Saldo: ${Number(citizenContext.balanceAbh || 101)} ABH (1 ABH = 1 Kg Beras + 1 L Air + 1 kWh Listrik)`,
      `Streak UBI: ${Number(citizenContext.streakDays || 3)} hari berturut-turut`,
      citizenContext.region ? `Wilayah: ${String(citizenContext.region).slice(0, 120)}` : '',
    ]
      .filter(Boolean)
      .join(' | ');

    const historyText = history
      .map((m: { role?: string; text?: string }) =>
        `${m?.role === 'user' ? 'Warga' : 'AOI'}: ${String(m?.text || '').slice(0, 300)}`
      )
      .join('\n');

    try {
      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: `${historyText ? `Konteks percakapan sebelumnya:\n${historyText}\n\n` : ''}Permintaan terbaru warga: ${prompt}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: `Anda adalah ABHYUDAYA ASSISTANT (Lapis 1 AI terhubung ke 8 Lapis Kecerdasan ABHYUDAYA SABHYATA).
Profil warga saat ini: ${citizenSummary}.
Aturan wajib:
1. Jawab HANYA dalam bahasa target: ${targetLang}.
2. Berikan jawaban yang sangat cerdas, konkret, ramah, membumi, langsung bisa dipraktikkan (sebutkan angka, fitur Toko Petani, QR Bayar Fee 0, Streak UBI +7 ABH, Verifikasi Profil +5 ABH, Edu +2 ABH, atau langkah pertanian/ekonomi bila relevan).
3. Jangan pernah mengarang atau menyebut private key, password, atau rahasia Founder apa pun.
4. Buat jawaban ringkas namun padat makna (maksimal 4–5 kalimat jelas).`,
        },
      });

      const reply = (response.text ?? '').trim();
      if (!reply) {
        return res.status(502).json({ error: 'AOI tidak mengembalikan respons teks.' });
      }
      return res.json({ reply, model: MODEL_ID });
    } catch (err) {
      return handleAiError(res, err);
    }
  });

  // 2. 8-Layer Autonomous Intelligence Engine (L1 AI -> L8 AOI)
  app.post('/api/aoi/layer-simulation', async (req, res) => {
    const ai = createAiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'GEMINI_API_KEY belum aktif di Settings > Secrets. Aktifkan untuk menjalankan simulasi 8 Lapis AOI.',
      });
    }

    const layerLevel = Number(req.body?.layerLevel) || 8;
    const layerCode =
      typeof req.body?.layerCode === 'string' ? req.body.layerCode.slice(0, 40) : 'Autonomous OI';
    const scenario =
      typeof req.body?.scenario === 'string' && req.body.scenario.trim()
        ? req.body.scenario.trim().slice(0, 400)
        : 'Keseimbangan pangan, air bersih, dan pasokan petani Luragung & Nusantara hari ini';
    const lang = req.body?.lang === 'en' ? 'en' : 'id';

    try {
      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: `Jalankan simulasi nyata untuk Lapis ${layerLevel} (${layerCode}) pada skenario: "${scenario}".`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: `Anda adalah mesin keputusan 8 Lapis Kecerdasan ABHYUDAYA (Web4). Gunakan bahasa ${
            lang === 'id' ? 'Indonesia' : 'Inggris'
          }. Hasilkan analisis super cerdas, spesifik, terukur, dan optimistis berbasis aset nyata (Kg Beras, Liter Air, kWh Listrik, Petani Subak Nusantara & Luragung).`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              situationAnalysis: {
                type: Type.STRING,
                description: 'Analisis mendalam 2 kalimat oleh lapisan kecerdasan terpilih.',
              },
              concreteAction: {
                type: Type.STRING,
                description: 'Aksi otonom spesifik yang langsung dijalankan sistem.',
              },
              impactMetric: {
                type: Type.STRING,
                description: 'Dampak terukur singkat (misal: +850 Kg Beras dialihkan, 0 kelaparan).',
              },
              confidencePct: {
                type: Type.STRING,
                description: 'Tingkat kepastian prediksi misal 99.4%.',
              },
            },
            required: ['situationAnalysis', 'concreteAction', 'impactMetric', 'confidencePct'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json(parsed);
    } catch (err) {
      return handleAiError(res, err);
    }
  });

  // 3. AHI Lapis 7 — Real Medical-Guidance AI Doctor
  app.post('/api/aoi/health-diagnose', async (req, res) => {
    const ai = createAiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'GEMINI_API_KEY belum aktif di Settings > Secrets. Aktifkan untuk Diagnosa Dokter AI real-time.',
      });
    }

    const symptomInput =
      typeof req.body?.symptomInput === 'string' ? req.body.symptomInput.trim().slice(0, 600) : '';
    const lang = req.body?.lang === 'en' ? 'en' : 'id';

    if (!symptomInput) {
      return res.status(400).json({ error: 'Keluhan atau gejala belum diisi.' });
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: `Keluhan warga ABHYUDAYAN: "${symptomInput}".`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: `Anda adalah AHI Lapis 7 (Dokter AI Gratis ABHYUDAYA HEALTH). Gunakan bahasa ${
            lang === 'id' ? 'Indonesia yang hangat, menenangkan, dan jelas' : 'clear, compassionate English'
          }. Jangan menggantikan diagnosa medis gawat darurat: jika keluhan terdengar berat (nyeri dada hebat, sesak napas berat, pingsan, demam tinggi >3 hari), tetapkan urgencyLevel = "klinik" dan sarankan segera ke klinik/dokter terdekat.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              diagnosis: {
                type: Type.STRING,
                description: 'Ringkasan kondisi & kemungkinan penyebab ringan dalam 1-2 kalimat.',
              },
              foodAdvice: {
                type: Type.STRING,
                description: 'Saran makanan bergizi, buah, sayur, dan hidrasi air bersih.',
              },
              restAdvice: {
                type: Type.STRING,
                description: 'Saran pola istirahat, tidur, dan jeda layar/aktivitas.',
              },
              herbalCare: {
                type: Type.STRING,
                description: 'Perawatan alami rumahan yang aman seperti jahe hangat, madu, atau kompres.',
              },
              urgencyLevel: {
                type: Type.STRING,
                description: 'Pilih salah satu persis: ringan, pantau, atau klinik.',
              },
              accuracyPct: {
                type: Type.STRING,
                description: 'Estimasi tingkat kejelasan indikasi misal 97%.',
              },
            },
            required: [
              'diagnosis',
              'foodAdvice',
              'restAdvice',
              'herbalCare',
              'urgencyLevel',
              'accuracyPct',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json(parsed);
    } catch (err) {
      return handleAiError(res, err);
    }
  });

  // 4. Smart Farmer & Agronomy Advisor in Toko Petani
  app.post('/api/aoi/farmer-advisor', async (req, res) => {
    const ai = createAiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'GEMINI_API_KEY belum aktif di Settings > Secrets. Aktifkan untuk menggunakan Konsultan Agronomi SI/HI.',
      });
    }

    const question =
      typeof req.body?.question === 'string' ? req.body.question.trim().slice(0, 600) : '';
    const region =
      typeof req.body?.region === 'string' ? req.body.region.trim().slice(0, 100) : 'Luragung, Kuningan';
    const balanceAbh = Number(req.body?.balanceAbh) || 101;
    const lang = req.body?.lang === 'en' ? 'en' : 'id';

    if (!question) {
      return res.status(400).json({ error: 'Pertanyaan agronomi belum diisi.' });
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: `Wilayah: ${region}. Saldo warga: ${balanceAbh} ABH. Pertanyaan Toko Petani / Pertanian: "${question}"`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: `Anda adalah Konsultan Pertanian & Pangan Cerdas ABHYUDAYA (Lapis 2 SI + Lapis 3 HI). Jawab dalam bahasa ${
            lang === 'id' ? 'Indonesia' : 'Inggris'
          } secara praktis untuk petani maupun pembeli di Toko Petani (Beras Subak 2 ABH, Kopi Luragung 1 ABH, Sayur Organik 1 ABH, Fee 0 tanpa tengkulak). Maksimal 4 kalimat yang sangat membantu.`,
        },
      });

      return res.json({ answer: (response.text ?? '').trim() });
    } catch (err) {
      return handleAiError(res, err);
    }
  });

  // 5. Autonomous OI Public Transparency Audit in ABHYUDAYA SCAN
  app.post('/api/aoi/scan-audit', async (req, res) => {
    const ai = createAiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'GEMINI_API_KEY belum aktif di Settings > Secrets. Aktifkan untuk Audit Publik AOI otomatis.',
      });
    }

    const transactions = Array.isArray(req.body?.transactions) ? req.body.transactions.slice(0, 20) : [];
    const lang = req.body?.lang === 'en' ? 'en' : 'id';

    const ledgerText = transactions
      .map(
        (t: { txCode?: string; titleId?: string; signedLabel?: string; feeAbh?: number }) =>
          `${String(t.txCode || '')}: ${String(t.titleId || '')} | ${String(t.signedLabel || '')} | Fee ${Number(
            t.feeAbh || 0
          )}`
      )
      .join('\n');

    try {
      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: `Audit catatan transaksi publik ABHYUDAYA SCAN terbaru berikut:\n${ledgerText}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: `Anda adalah Lapis 8 Autonomous OI (Auditor Transparansi Publik ABHYUDAYA SCAN). Jawab dalam bahasa ${
            lang === 'id' ? 'Indonesia' : 'Inggris'
          }. Buat ringkasan audit 3-4 kalimat yang mengonfirmasi transparansi aliran ABH, dukungan langsung ke petani tanpa tengkulak, Fee 0 ABH, dan integritas 0% korupsi.`,
        },
      });

      return res.json({ auditReport: (response.text ?? '').trim() });
    } catch (err) {
      return handleAiError(res, err);
    }
  });

  // 6. Multimodal Vision AI — Crop, Grain & Leaf Quality Scanner (Toko Petani)
  app.post('/api/aoi/vision-crop', express.json({ limit: '4mb' }), async (req, res) => {
    const ai = createAiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'GEMINI_API_KEY belum aktif di Settings > Secrets. Aktifkan untuk analisa foto panen Vision AI.',
      });
    }

    const ALLOWED_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
    const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim() : '';
    const imageBase64 =
      typeof req.body?.imageBase64 === 'string' ? req.body.imageBase64.trim() : '';
    const note = typeof req.body?.note === 'string' ? req.body.note.trim().slice(0, 300) : '';
    const lang = req.body?.lang === 'en' ? 'en' : 'id';

    if (!ALLOWED_MIMES.has(mimeType)) {
      return res.status(400).json({
        error: 'Format gambar harus JPG, PNG, atau WEBP.',
      });
    }
    if (!imageBase64 || imageBase64.length > 4_000_000 || !/^[A-Za-z0-9+/=]+$/.test(imageBase64)) {
      return res.status(400).json({
        error: 'Data gambar tidak valid atau melebihi batas ukuran (maks 3 MB).',
      });
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: {
          parts: [
            { inlineData: { mimeType, data: imageBase64 } },
            {
              text: `Analisa foto hasil panen, tanaman, kopi, beras, atau sayuran ini.${
                note ? ` Catatan petani/pembeli: "${note}".` : ''
              }`,
            },
          ],
        },
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: `Anda adalah Vision AI Agronomi ABHYUDAYA (Lapis 2 SI + Lapis 3 HI). Jawab dalam bahasa ${
            lang === 'id' ? 'Indonesia' : 'Inggris'
          }. Identifikasi komoditas/tanaman pada foto, nilai kesegaran atau indikasi hama/kelembapan secara jujur berdasarkan gambar, dan beri saran perawatan atau nilai wajar ABH (1 ABH = 1 Kg Beras).`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              subject: {
                type: Type.STRING,
                description: 'Objek/tanaman/hasil panen yang terlihat pada foto.',
              },
              qualityGrade: {
                type: Type.STRING,
                description: 'Misal: Grade A · Segar Prima, Grade B · Baik, atau Perlu Perhatian.',
              },
              healthFindings: {
                type: Type.STRING,
                description: 'Observasi visual kondisi daun, biji, warna, atau kesegaran.',
              },
              recommendedAction: {
                type: Type.STRING,
                description: 'Saran praktis penyimpanan, pemupukan organik, atau pemasaran di Toko Petani.',
              },
            },
            required: ['subject', 'qualityGrade', 'healthFindings', 'recommendedAction'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json(parsed);
    } catch (err) {
      return handleAiError(res, err);
    }
  });

  // 7. ABHYUDAYA EDU — AI Personal Tutor (Lapis 1 + Lapis 5 Autonomous AI)
  app.post('/api/aoi/edu-tutor', async (req, res) => {
    const ai = createAiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'GEMINI_API_KEY belum aktif di Settings > Secrets. Aktifkan untuk menggunakan Tutor AI Sekolah Dunia.',
      });
    }

    const courseTitle =
      typeof req.body?.courseTitle === 'string' ? req.body.courseTitle.trim().slice(0, 150) : '';
    const lessonSummary =
      typeof req.body?.lessonSummary === 'string' ? req.body.lessonSummary.trim().slice(0, 600) : '';
    const question =
      typeof req.body?.question === 'string' ? req.body.question.trim().slice(0, 500) : '';
    const lang = req.body?.lang === 'en' ? 'en' : 'id';

    if (!question) {
      return res.status(400).json({ error: 'Pertanyaan untuk Tutor AI belum diisi.' });
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: `Kelas: ${courseTitle}\nRingkasan Materi: ${lessonSummary}\nPertanyaan Murid ABHYUDAYAN: "${question}"`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: `Anda adalah Tutor AI Sekolah Dunia Gratis ABHYUDAYA EDU. Jawab dalam bahasa ${
            lang === 'id' ? 'Indonesia yang sangat ramah, mudah dimengerti anak SMP maupun petani' : 'clear, friendly English'
          }. Jelaskan konsep dengan contoh nyata sehari-hari (maksimal 4 kalimat).`,
        },
      });

      return res.json({ explanation: (response.text ?? '').trim() });
    } catch (err) {
      return handleAiError(res, err);
    }
  });

  // 8. ABHYUDAYA VOTE — Lapis 6 Autonomous SI Policy Impact Analyzer
  app.post('/api/aoi/policy-impact', async (req, res) => {
    const ai = createAiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'GEMINI_API_KEY belum aktif di Settings > Secrets. Aktifkan untuk Analisis Dampak Kebijakan Lapis 6 SI.',
      });
    }

    const title = typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 200) : '';
    const description =
      typeof req.body?.description === 'string' ? req.body.description.trim().slice(0, 500) : '';
    const region = typeof req.body?.region === 'string' ? req.body.region.trim().slice(0, 100) : 'Global';
    const budgetAbh = Number(req.body?.budgetAbh) || 1000;
    const options = Array.isArray(req.body?.options)
      ? req.body.options.slice(0, 5).map((o: unknown) => String(o).slice(0, 80))
      : [];
    const lang = req.body?.lang === 'en' ? 'en' : 'id';

    if (!title) {
      return res.status(400).json({ error: 'Judul proposal tidak valid.' });
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: `Analisa dampak kebijakan voting berikut:\nJudul: ${title}\nWilayah: ${region}\nAnggaran: ${budgetAbh} ABH\nDeskripsi: ${description}${
          options.length ? `\nOpsi Voting: ${options.join(' | ')}` : ''
        }`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: `Anda adalah Lapis 6 Autonomous SI (Policy Impact Simulator ABHYUDAYA). Jawab dalam bahasa ${
            lang === 'id' ? 'Indonesia' : 'Inggris'
          }. Berikan simulasi objektif manfaat jangka pendek dan jangka panjang bagi warga & petani sebelum mereka memilih (1 ABHYUDAYAN = 1 Suara).`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.STRING,
                description: 'Ringkasan analisis trade-off dan dampak utama dalam 2 kalimat.',
              },
              farmerImpact: {
                type: Type.STRING,
                description: 'Dampak spesifik pada ketahanan pangan, petani, atau ekonomi warga.',
              },
              prosperityScore: {
                type: Type.STRING,
                description: 'Skor estimasi dampak kesejahteraan misal 94/100.',
              },
              recommendation: {
                type: Type.STRING,
                description: 'Panduan singkat bagi pemilih untuk menimbang pilihan.',
              },
            },
            required: ['summary', 'farmerImpact', 'prosperityScore', 'recommendation'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json(parsed);
    } catch (err) {
      return handleAiError(res, err);
    }
  });

  // 9. Lapis 4 OI — Global & Nusantara Surplus-to-Deficit Resource Dispatch
  app.post('/api/aoi/oi-dispatch', async (req, res) => {
    const ai = createAiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'GEMINI_API_KEY belum aktif di Settings > Secrets. Aktifkan untuk menjalankan Radar Penyeimbang OI.',
      });
    }

    const ALLOWED_RESOURCES = new Set(['Beras', 'Air', 'Listrik']);
    const surplusRegion =
      typeof req.body?.surplusRegion === 'string' ? req.body.surplusRegion.trim().slice(0, 120) : '';
    const deficitRegion =
      typeof req.body?.deficitRegion === 'string' ? req.body.deficitRegion.trim().slice(0, 120) : '';
    const resourceType =
      typeof req.body?.resourceType === 'string' && ALLOWED_RESOURCES.has(req.body.resourceType)
        ? (req.body.resourceType as 'Beras' | 'Air' | 'Listrik')
        : 'Beras';
    const rawAmount = Number(req.body?.amount);
    const amount = Number.isFinite(rawAmount) ? Math.min(1_000_000, Math.max(1, Math.round(rawAmount))) : 500;
    const lang = req.body?.lang === 'en' ? 'en' : 'id';

    if (!surplusRegion || !deficitRegion) {
      return res.status(400).json({
        error: 'Wilayah pengirim (surplus) dan wilayah tujuan (defisit) wajib diisi.',
      });
    }

    const unitLabel = resourceType === 'Beras' ? 'Kg Beras' : resourceType === 'Air' ? 'Liter Air Bersih' : 'kWh Listrik Surya';

    try {
      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: `Hitung jalur distribusi otomatis Lapis 4 OI (Omni Intelligence):
Sumber Surplus: ${surplusRegion}
Wilayah Tujuan Kebutuhan: ${deficitRegion}
Komoditas & Jumlah: ${amount} ${unitLabel} (Biaya Kirim 0 ABH, target tiba di bawah 1 jam).`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: `Anda adalah Lapis 4 OI (Omni Intelligence — Koordinator Kelimpahan Bumi ABHYUDAYA). Jawab dalam bahasa ${
            lang === 'id' ? 'Indonesia' : 'Inggris'
          }. Rancang pengiriman otonom tanpa tengkulak dari wilayah surplus ke wilayah yang membutuhkan dalam waktu kurang dari 1 jam sambil memastikan stok pengirim tetap aman.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              routePlan: {
                type: Type.STRING,
                description: 'Rincian jalur logistik darat/drone/jaringan listrik pintas dalam 1-2 kalimat.',
              },
              etaLabel: {
                type: Type.STRING,
                description: 'Estimasi waktu tiba singkat di bawah 1 jam, misal: 42 menit via Koridor Pintas Nusantara.',
              },
              caloriesOrUnitsDelivered: {
                type: Type.STRING,
                description: 'Dampak langsung ke keluarga atau fasilitas warga penerima.',
              },
              stabilityNote: {
                type: Type.STRING,
                description: 'Konfirmasi cadangan wilayah pengirim tetap aman & seimbang.',
              },
            },
            required: ['routePlan', 'etaLabel', 'caloriesOrUnitsDelivered', 'stabilityNote'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json(parsed);
    } catch (err) {
      return handleAiError(res, err);
    }
  });

  // 10. Natural Voice Speech Audio (Gemini 3.8 Flash Lite TTS via v1beta)
  app.post('/api/aoi/tts', async (req, res) => {
    if (!ttsAi) {
      return res.status(503).json({
        error:
          'GEMINI_API_KEY belum aktif di Settings > Secrets. Aktifkan untuk suara alami Gemini TTS.',
      });
    }

    const ALLOWED_VOICES = new Set(['Kore', 'Puck', 'Zephyr', 'Charon', 'Fenrir']);
    const text = typeof req.body?.text === 'string' ? req.body.text.trim().slice(0, 600) : '';
    const langLabel =
      typeof req.body?.lang === 'string' && req.body.lang.trim()
        ? req.body.lang.trim().slice(0, 60)
        : 'Bahasa Indonesia';
    const voiceName =
      typeof req.body?.voiceName === 'string' && ALLOWED_VOICES.has(req.body.voiceName)
        ? req.body.voiceName
        : 'Kore';

    if (!text) {
      return res.status(400).json({ error: 'Teks untuk dibacakan tidak boleh kosong.' });
    }

    try {
      const response = await ttsAi.models.generateContent({
        model: TTS_MODEL_ID,
        contents: [
          {
            role: 'user',
            parts: [
              {
                text,
                speechMetadata: {
                  style: `Clear, warm, trustworthy narrator speaking ${langLabel}`,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const audioBase64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!audioBase64) {
        return res.status(502).json({ error: 'Layanan suara Gemini TTS tidak mengembalikan audio.' });
      }
      return res.json({ audioBase64, mimeType: 'audio/wav' });
    } catch (err) {
      return handleAiError(res, err);
    }
  });

  // Mount Vite Dev Middleware OR serve built dist SPA
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ABHYUDAYA Web4 server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ABHYUDAYA server:', err);
  process.exit(1);
});
