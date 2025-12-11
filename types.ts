export enum Sender {
  USER = 'USER',
  BOT = 'BOT',
  SYSTEM = 'SYSTEM' // Used for tool execution logs
}

export interface ChatMessage {
  id: string;
  sender: Sender;
  text: string;
  timestamp: Date;
  isToolLog?: boolean; // If true, displayed differently (e.g., "Calling Agent...")
  toolName?: string;
  toolArgs?: Record<string, any>;
}

export interface ToolExecutionResult {
  result: string;
}

// Sub-Agent Enums based on prompt
export enum AgentType {
  MANAJEMEN_PASIEN = 'manajemen_pasien_data',
  PENJADWALAN_MEDIS = 'penjadwalan_medis',
  INFORMASI_MEDIS = 'informasi_medis_umum',
  ADMINISTRASI_RS = 'administrasi_rs_operasional',
}