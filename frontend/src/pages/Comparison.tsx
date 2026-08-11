import React, { useState, useRef } from 'react';
import axios from 'axios';
import { Mic, Square, Play, RefreshCw } from 'lucide-react';
import type { TranscriptionResult } from '../types';

export const Comparison: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [webResult, setWebResult] = useState('');
  const [canaryResult, setCanaryResult] = useState<TranscriptionResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<BlobPart[]>([]);
  // @ts-ignore - Web Speech API typing
  const recognitionRef = useRef<any>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Setup Web Speech API
      // @ts-ignore
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        
        recognitionRef.current.onresult = (event: any) => {
          let finalTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            }
          }
          if (finalTranscript) {
            setWebResult((prev) => prev + " " + finalTranscript);
          }
        };
        recognitionRef.current.start();
      } else {
        alert("Web Speech API not supported in this browser.");
      }

      // Setup MediaRecorder for backend
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
      setWebResult('');
      setCanaryResult(null);
      
    } catch (error) {
      console.error('Error starting recording:', error);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        
        // Stop tracks
        mediaRecorderRef.current?.stream.getTracks().forEach(t => t.stop());
        
        // Submit to backend
        await submitToCanary(audioBlob);
      };
      
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const submitToCanary = async (blob: Blob) => {
    setIsProcessing(true);
    const formData = new FormData();
    const file = new File([blob], 'comparison.webm', { type: 'audio/webm' });
    formData.append('audio', file);

    try {
      const res = await axios.post('http://localhost:8000/api/transcribe', formData);
      setCanaryResult(res.data);
    } catch (err) {
      console.error('Error during Canary transcription:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-4">Transcription Engine Comparison</h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Record audio once and see the transcription results from both the browser's built-in Web Speech API and the NVIDIA Canary-Qwen-2.5B backend simultaneously.
        </p>
      </div>

      <div className="flex justify-center mb-12">
        {!isRecording ? (
          <button onClick={startRecording} className="primary-btn px-8 py-4 text-lg rounded-xl" disabled={isProcessing}>
            <Mic size={24} />
            Start Test Recording
          </button>
        ) : (
          <button onClick={stopRecording} className="bg-red-500 hover:bg-red-600 text-white font-medium px-8 py-4 text-lg rounded-xl transition-all duration-200 active:scale-95 flex items-center gap-3">
            <Square size={24} />
            Stop & Process
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Web Speech API Card */}
        <div className="glass-card flex flex-col h-full">
          <div className="bg-gray-800/80 p-4 border-b border-gray-700 flex justify-between items-center rounded-t-2xl">
            <h3 className="font-semibold flex items-center gap-2">
              Browser Web Speech API
            </h3>
            <span className="text-xs bg-gray-700 px-2 py-1 rounded text-gray-300">Client-side</span>
          </div>
          <div className="p-6 flex-1 min-h-[250px] bg-gray-900/30">
            {isRecording && !webResult && (
              <div className="flex items-center gap-2 text-muted-foreground animate-pulse">
                <Mic size={16} /> Listening...
              </div>
            )}
            <p className="text-lg text-gray-200 leading-relaxed">{webResult}</p>
          </div>
        </div>

        {/* Canary Card */}
        <div className="glass-card flex flex-col h-full border-primary/30">
          <div className="bg-blue-900/40 p-4 border-b border-blue-800/50 flex justify-between items-center rounded-t-2xl">
            <h3 className="font-semibold flex items-center gap-2 text-blue-100">
              NVIDIA Canary-Qwen-2.5B
            </h3>
            <span className="text-xs bg-blue-800 px-2 py-1 rounded text-blue-200">Backend</span>
          </div>
          <div className="p-6 flex-1 min-h-[250px] bg-gray-900/30">
            {isProcessing && (
              <div className="flex items-center gap-3 text-blue-400">
                <RefreshCw className="animate-spin" size={18} /> Processing audio with model...
              </div>
            )}
            {canaryResult && (
              <>
                <p className="text-lg text-gray-200 leading-relaxed mb-6">{canaryResult.text}</p>
                <div className="border-t border-gray-800 pt-4 mt-auto">
                  <p className="text-sm text-gray-400">Processing Time: <span className="text-gray-200">{canaryResult.processing_time}</span></p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
