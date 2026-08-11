import React, { useCallback, useRef, useState } from 'react';
import { UploadCloud, FileAudio } from 'lucide-react';

interface UploaderProps {
  onAudioSubmit: (file: File) => void;
  isProcessing: boolean;
}

export const Uploader: React.FC<UploaderProps> = ({ onAudioSubmit, isProcessing }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('audio/')) {
        onAudioSubmit(file);
      } else {
        alert('Please upload an audio file (.wav, .mp3, .m4a, .ogg)');
      }
    }
  }, [onAudioSubmit]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      onAudioSubmit(file);
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="glass-card p-6 flex flex-col items-center gap-6">
      <div className="text-center">
        <h3 className="text-xl font-semibold mb-2">Upload Audio</h3>
        <p className="text-muted-foreground text-sm">Select an existing audio file</p>
      </div>

      <div 
        className={`w-full border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center transition-all duration-200 cursor-pointer ${
          isDragging 
            ? 'border-primary bg-primary/10 scale-[1.02]' 
            : 'border-gray-600 hover:border-gray-500 hover:bg-gray-700/30'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="bg-gray-800 p-4 rounded-full mb-4">
          <UploadCloud size={32} className="text-primary" />
        </div>
        <p className="font-medium mb-1">Click or drag & drop</p>
        <p className="text-sm text-muted-foreground mb-4">WAV, MP3, M4A, OGG</p>
        
        <input 
          type="file" 
          ref={fileInputRef}
          className="hidden" 
          accept="audio/*"
          onChange={handleFileSelect}
          disabled={isProcessing}
        />
        
        <button 
          className="secondary-btn w-full max-w-[200px]"
          disabled={isProcessing}
          onClick={(e) => {
            e.stopPropagation();
            fileInputRef.current?.click();
          }}
        >
          <FileAudio size={18} />
          Browse Files
        </button>
      </div>
    </div>
  );
};
