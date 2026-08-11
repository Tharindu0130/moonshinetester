import time
import os
import librosa
from typing import Dict, Any, Optional

class SpeechRecognizer:
    def __init__(self, model_id: str = "moonshine/base", mock_mode: bool = False):
        self.mock_mode = mock_mode
        self.model_id = f"{model_id} (Mock Mode)" if mock_mode else model_id
        self.transcriber = None
        self.is_loaded = False

    def load_model(self) -> None:
        """
        Loads the Moonshine model.
        """
        print(f"Loading Moonshine model: {self.model_id}...")
        
        if self.mock_mode:
            time.sleep(1)
            self.is_loaded = True
            print("Model loaded successfully in mock mode.")
            return

        try:
            from moonshine_voice import Transcriber, get_model_for_language
            # We use English by default
            model_path, model_arch = get_model_for_language("en")
            self.transcriber = Transcriber(model_path=model_path, model_arch=model_arch)
            self.is_loaded = True
            print("Moonshine model loaded successfully.")
        except Exception as e:
            print(f"Failed to load Moonshine model: {e}")
            raise RuntimeError(f"Could not load Moonshine model {self.model_id}")

    def transcribe(self, audio_file_path: str) -> Dict[str, Any]:
        """
        Transcribes the given audio file using Moonshine.
        Returns a dictionary containing the transcription text and metadata.
        """
        if not self.is_loaded:
            raise RuntimeError("Model is not loaded. Call load_model() first.")
        
        start_time = time.time()
        print(f"Processing audio file: {audio_file_path}")
        
        if self.mock_mode:
            time.sleep(2.5) 
            mock_text = "Mock transcription"
            processing_time = round(time.time() - start_time, 2)
            return {
                "text": mock_text,
                "processing_time": f"{processing_time}s",
                "word_count": len(mock_text.split()),
                "character_count": len(mock_text),
                "model": self.model_id,
                "confidence": 0.98
            }
        
        # Load audio using librosa, resample to 16kHz which Moonshine expects
        try:
            audio_data, sample_rate = librosa.load(audio_file_path, sr=16000)
            
            # Moonshine expects a 1D float32 array
            result = self.transcriber.transcribe_without_streaming(audio_data, sample_rate)
            result_text = " ".join(line.text for line in result.lines) if result.lines else ""
            
            processing_time = round(time.time() - start_time, 2)
            
            return {
                "text": result_text,
                "processing_time": f"{processing_time}s",
                "word_count": len(result_text.split()),
                "character_count": len(result_text),
                "model": self.model_id,
                "confidence": 1.0 # Moonshine API might not return confidence per word yet
            }
        except Exception as e:
            print(f"Error during transcription: {e}")
            raise RuntimeError(f"Failed to transcribe audio: {e}")
