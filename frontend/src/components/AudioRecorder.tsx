import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Trash2, Send } from 'lucide-react';

interface AudioRecorderProps {
  onAudioSubmit: (file: File) => void;
  isProcessing: boolean;
  onRecordingChange?: (isRecording: boolean) => void;
}

export const AudioRecorder: React.FC<AudioRecorderProps> = ({ onAudioSubmit, isProcessing, onRecordingChange }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(audioBlob);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      if (onRecordingChange) onRecordingChange(true);
      setRecordingTime(0);
      
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Microphone access is required to record audio.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (onRecordingChange) onRecordingChange(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  const clearRecording = () => {
    setAudioBlob(null);
    setRecordingTime(0);
  };

  const submitRecording = () => {
    if (audioBlob) {
      const file = new File([audioBlob], 'recording.webm', { type: 'audio/webm' });
      onAudioSubmit(file);
      clearRecording();
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (mediaRecorderRef.current && isRecording) {
        mediaRecorderRef.current.stop();
      }
    };
  }, [isRecording]);

  return (
    <div className="glass-card p-6 flex flex-col items-center gap-6">
      <div className="text-center">
        <h3 className="text-xl font-semibold mb-2">Live Microphone</h3>
        <p className="text-muted-foreground text-sm">Record your voice directly</p>
      </div>

      <div className="relative w-32 h-32 flex items-center justify-center">
        {isRecording && (
          <div className="absolute inset-0 bg-blue-500/20 rounded-full animate-pulse-fast"></div>
        )}
        <div className={`w-24 h-24 rounded-full flex items-center justify-center transition-colors duration-300 ${isRecording ? 'bg-red-500/20 text-red-500' : 'bg-gray-800 text-primary'}`}>
          <Mic size={40} className={isRecording ? 'animate-pulse' : ''} />
        </div>
      </div>

      <div className="text-3xl font-mono tracking-wider font-light">
        {formatTime(recordingTime)}
      </div>

      <div className="flex gap-4 w-full justify-center">
        {!isRecording && !audioBlob && (
          <button onClick={startRecording} className="primary-btn w-full max-w-[200px]" disabled={isProcessing}>
            <Mic size={20} />
            Start Recording
          </button>
        )}
        
        {isRecording && (
          <button onClick={stopRecording} className="bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200 active:scale-95 flex items-center justify-center gap-2 w-full max-w-[200px]">
            <Square size={20} />
            Stop Recording
          </button>
        )}

        {!isRecording && audioBlob && (
          <>
            <button onClick={clearRecording} className="secondary-btn flex-1 max-w-[140px]">
              <Trash2 size={20} />
              Clear
            </button>
            <button onClick={submitRecording} className="primary-btn flex-1 max-w-[140px]" disabled={isProcessing}>
              {isProcessing ? 'Processing...' : (
                <>
                  <Send size={20} />
                  Process
                </>
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );
};
