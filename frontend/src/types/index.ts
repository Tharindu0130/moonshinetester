export interface TranscriptionResult {
  text: string;
  processing_time: string;
  word_count: number;
  character_count: number;
  model: string;
  confidence: number | null;
}

export interface BackendStatus {
  status: string;
  model?: string;
  is_loaded?: boolean;
}
