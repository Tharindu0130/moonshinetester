import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AudioRecorder } from '../components/AudioRecorder';
import { Uploader } from '../components/Uploader';
import { ResultCard } from '../components/ResultCard';
import { DentalPhrases } from '../components/DentalPhrases';
import type { BackendStatus, TranscriptionResult } from '../types';
import { Activity, Server, Cpu } from 'lucide-react';

export const Home: React.FC = () => {
  const [status, setStatus] = useState<BackendStatus | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<TranscriptionResult | null>(null);

  const [processingState, setProcessingState] = useState<'Idle' | 'Recording' | 'Uploading' | 'Processing' | 'Completed' | 'Error'>('Idle');

  useEffect(() => {
    let isMounted = true;
    const checkStatus = async () => {
      try {
        const res = await axios.get('http://localhost:8000/');
        if (isMounted) setStatus(res.data);
      } catch (err) {
        if (isMounted) setStatus({ status: 'offline' });
      }
    };
    
    checkStatus();
    const interval = setInterval(checkStatus, 3000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const handleAudioSubmit = async (file: File) => {
    setIsProcessing(true);
    setProcessingState('Processing');
    setResult(null);

    const formData = new FormData();
    formData.append('audio', file);

    try {
      const res = await axios.post('http://localhost:8000/api/transcribe', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setResult(res.data);
      setProcessingState('Completed');
    } catch (err) {
      console.error('Transcription error:', err);
      setProcessingState('Error');
      alert('Error during transcription. Ensure backend is running.');
    } finally {
      setIsProcessing(false);
      // Reset to idle if not completed/error
      setTimeout(() => {
        setProcessingState(prev => prev === 'Completed' || prev === 'Error' ? prev : 'Idle');
      }, 5000);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      
      {/* Status Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-card p-4 flex items-center gap-4">
          <div className={`p-3 rounded-full ${status?.status === 'running' || status?.status === 'online' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
            <Server size={24} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Backend Status</p>
            <p className="font-semibold capitalize">{(status?.status === 'running' || status?.status === 'online') ? 'Online' : (status?.status || 'Checking...')}</p>
          </div>
        </div>

        <div className="glass-card p-4 flex items-center gap-4">
          <div className="bg-blue-500/20 p-3 rounded-full text-blue-500">
            <Cpu size={24} />
          </div>
          <div className="overflow-hidden">
            <p className="text-sm text-muted-foreground">Active Model</p>
            <p className="font-semibold truncate">{status?.model || 'None'}</p>
          </div>
        </div>

        <div className="glass-card p-4 flex items-center gap-4">
          <div className="bg-purple-500/20 p-3 rounded-full text-purple-500">
            <Activity size={24} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Processing Status</p>
            <p className="font-semibold">{processingState}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <AudioRecorder 
              onAudioSubmit={handleAudioSubmit} 
              isProcessing={isProcessing} 
              onRecordingChange={(isRec) => setProcessingState(isRec ? 'Recording' : 'Idle')}
            />
            <Uploader 
              onAudioSubmit={handleAudioSubmit} 
              isProcessing={isProcessing} 
            />
          </div>
          
          {isProcessing && (
            <div className="glass-card p-12 flex flex-col items-center justify-center space-y-4">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              <p className="text-lg font-medium animate-pulse">Transcribing Audio...</p>
              <p className="text-sm text-muted-foreground">Processing with Moonshine</p>
            </div>
          )}

          <ResultCard result={result} onClear={() => setResult(null)} />
        </div>

        <div className="lg:col-span-1">
          <DentalPhrases />
        </div>
      </div>
    </div>
  );
};
