import { GoogleGenAI, Type, FunctionDeclaration, Tool, Content, Part } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";
import { 
  executeManajemenPasien, 
  executePenjadwalan, 
  executeInformasiMedis, 
  executeAdministrasi 
} from "./mockDatabase";
import { AgentType } from "../types";

// --- 1. Define Function Declarations (Tools) ---

const toolManajemenPasien: FunctionDeclaration = {
  name: AgentType.MANAJEMEN_PASIEN,
  description: "Menangani manajemen data pasien, pendaftaran, update data, cek status rawat, atau rekam medis.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      jenis_aksi: {
        type: Type.STRING,
        description: "Jenis tindakan: RegistrasiBaru, UpdateData, CekStatusRawat, AmbilCatatanMedis",
      },
      nomor_identitas: {
        type: Type.STRING,
        description: "NIK atau Nomor RM pasien.",
      },
      detail_data_pasien: {
        type: Type.STRING,
        description: "Detail data untuk input/update (opsional).",
      },
    },
    required: ["jenis_aksi", "nomor_identitas"],
  },
};

const toolPenjadwalan: FunctionDeclaration = {
  name: AgentType.PENJADWALAN_MEDIS,
  description: "Mengelola jadwal dokter, janji temu, dan ketersediaan fasilitas/kamar.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      jenis_layanan: {
        type: Type.STRING,
        description: "Fokus layanan: BuatJanjiTemu, CekJadwalDokter, CekKetersediaanFasilitas",
      },
      subjek_layanan: {
        type: Type.STRING,
        description: "Nama dokter, spesialisasi, atau fasilitas medis.",
      },
      tanggal_waktu: {
        type: Type.STRING,
        description: "Tanggal dan waktu spesifik.",
      },
      nomor_identitas_pasien: {
        type: Type.STRING,
        description: "Nomor RM pasien (opsional).",
      },
    },
    required: ["jenis_layanan", "subjek_layanan", "tanggal_waktu"],
  },
};

const toolInformasiMedis: FunctionDeclaration = {
  name: AgentType.INFORMASI_MEDIS,
  description: "Menyediakan informasi medis umum, SOP, atau panduan kesehatan (RAG).",
  parameters: {
    type: Type.OBJECT,
    properties: {
      topik_pertanyaan: {
        type: Type.STRING,
        description: "Topik atau istilah medis yang dicari.",
      },
      sumber_prioritas: {
        type: Type.STRING,
        description: "Prioritas sumber: Guideline Klinis, Edukasi Pasien, Umum.",
      },
    },
    required: ["topik_pertanyaan"],
  },
};

const toolAdministrasi: FunctionDeclaration = {
  name: AgentType.ADMINISTRASI_RS,
  description: "Menangani fungsi back-office: Billing, Klaim Asuransi, Laporan Keuangan, Aset.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      jenis_administrasi: {
        type: Type.STRING,
        description: "Kategori: CekBilling, KlaimAsuransi, LapKeuangan, ManajemenAset, CekInventaris",
      },
      detail_referensi: {
        type: Type.STRING,
        description: "Nomor tagihan, nama asuransi, nama aset, dll.",
      },
      periode_laporan: {
        type: Type.STRING,
        description: "Periode waktu (opsional).",
      },
    },
    required: ["jenis_administrasi"],
  },
};

// Combine into a Tool object
const hospitalTools: Tool = {
  functionDeclarations: [
    toolManajemenPasien,
    toolPenjadwalan,
    toolInformasiMedis,
    toolAdministrasi,
  ],
};

// --- 3. Fallback / Mock Router for Demo Mode ---
const runFallbackRouter = async (
  text: string, 
  onToolCall: (name: string, args: any) => void
): Promise<GenAIResponse> => {
  await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate thinking
  
  const lowerText = text.toLowerCase();
  let responseText = "";
  const demoPrefix = "\n\n*(Mode Demo: Menggunakan logika fallback tanpa AI)*";

  if (lowerText.match(/pasien|daftar|nik|rm|rawat/)) {
    const name = AgentType.MANAJEMEN_PASIEN;
    const args = { 
      jenis_aksi: lowerText.includes('daftar') ? 'RegistrasiBaru' : 'CekStatusRawat',
      nomor_identitas: '000000',
      detail_data_pasien: text 
    };
    onToolCall(name, args);
    responseText = executeManajemenPasien(args);
  
  } else if (lowerText.match(/jadwal|dokter|janji|temu|kamar/)) {
    const name = AgentType.PENJADWALAN_MEDIS;
    const args = {
      jenis_layanan: lowerText.includes('kamar') ? 'CekKetersediaanFasilitas' : 'CekJadwalDokter',
      subjek_layanan: 'Dokter Umum / Fasilitas',
      tanggal_waktu: 'Hari ini'
    };
    onToolCall(name, args);
    responseText = executePenjadwalan(args);

  } else if (lowerText.match(/gejala|sakit|info|penyakit|obat/)) {
    const name = AgentType.INFORMASI_MEDIS;
    const args = { topik_pertanyaan: text, sumber_prioritas: 'Umum' };
    onToolCall(name, args);
    responseText = executeInformasiMedis(args);

  } else if (lowerText.match(/tagihan|bayar|aset|uang|laporan|biaya/)) {
    const name = AgentType.ADMINISTRASI_RS;
    const args = { 
      jenis_administrasi: lowerText.includes('aset') ? 'ManajemenAset' : 'CekBilling',
      detail_referensi: 'Referensi Demo'
    };
    onToolCall(name, args);
    responseText = executeAdministrasi(args);

  } else {
    return { 
      text: "Maaf, saya tidak dapat memproses permintaan ini di Mode Demo. Silakan gunakan kata kunci medis yang spesifik." + demoPrefix 
    };
  }

  return { text: responseText + demoPrefix };
};

// --- 4. Main Chat Logic ---

export interface GenAIResponse {
  text: string;
  toolCalls?: { name: string; args: any }[];
}

export const sendMessageToGemini = async (
  apiKey: string,
  history: Content[],
  newMessage: string,
  onToolCall: (name: string, args: any) => void
): Promise<GenAIResponse> => {
  
  try {
    if (!apiKey) {
      throw new Error("API Key is missing");
    }

    // Initialize with NEW SDK pattern
    const ai = new GoogleGenAI({ apiKey });
    
    // Create Chat Session
    const chat = ai.chats.create({
      model: "gemini-2.5-flash",
      history: history, 
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [hospitalTools],
      },
    });

    // 1. Send user message
    let result = await chat.sendMessage({ message: newMessage });
    // In new SDK, result IS the response object wrapper usually, but let's be safe
    // The key is checking result.functionCalls which is a getter
    
    const executedToolLogs: { name: string; args: any }[] = [];
    
    // 2. Loop to handle multiple tool calls (turn-based)
    // We loop as long as the model wants to call functions
    while (result.functionCalls && result.functionCalls.length > 0) {
      const toolCalls = result.functionCalls;
      const responseParts: Part[] = [];

      for (const call of toolCalls) {
        const { name, args, id } = call;
        
        // Log for UI
        executedToolLogs.push({ name, args });
        onToolCall(name, args); 

        // Execute local mock logic (Router)
        let apiResult = "";
        switch (name) {
          case AgentType.MANAJEMEN_PASIEN:
            apiResult = executeManajemenPasien(args);
            break;
          case AgentType.PENJADWALAN_MEDIS:
            apiResult = executePenjadwalan(args);
            break;
          case AgentType.INFORMASI_MEDIS:
            apiResult = executeInformasiMedis(args);
            break;
          case AgentType.ADMINISTRASI_RS:
            apiResult = executeAdministrasi(args);
            break;
          default:
            apiResult = "Error: Function not found locally.";
        }

        // Construct FunctionResponse Part strictly typed
        responseParts.push({
          functionResponse: {
            name: name,
            response: { result: apiResult },
            id: id // Critical for matching request/response in Gemini 2.0/Flash
          }
        });
      }

      // 3. Send tool execution results back to Gemini
      // This continues the conversation loop
      result = await chat.sendMessage(responseParts);
    }

    // 4. Final text response
    const responseText = result.text || "Permintaan berhasil diproses (Data Only).";

    return {
      text: responseText,
      toolCalls: executedToolLogs.length > 0 ? executedToolLogs : undefined,
    };

  } catch (error: any) {
    console.error("Gemini System Error:", error);
    
    // If it's a critical API error, fall back to mock
    if (error.message.includes("API Key") || error.message.includes("fetch")) {
         const fallbackResponse = await runFallbackRouter(newMessage, onToolCall);
         return { 
           text: `⚠️ **Mode Fallback**\n(Error: ${error.message})\n\n${fallbackResponse.text}` 
         };
    }
    
    throw error;
  }
};