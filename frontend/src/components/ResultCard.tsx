import React from 'react';
import type { TranscriptionResult } from '../types';
import { Copy, Download, Clock, Type, AlignLeft, Bot, CheckCircle2 } from 'lucide-react';

interface ResultCardProps {
  result: TranscriptionResult | null;
  onClear: () => void;
}

export const ResultCard: React.FC<ResultCardProps> = ({ result, onClear }) => {
  if (!result) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result.text);
      // Optional: add a tiny toast notification here
    } catch (err) {
      console.error('Failed to copy text', err);
    }
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([result.text], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = 'transcription.txt';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="glass-card overflow-hidden mt-8 animate-in slide-in-from-bottom-4 duration-500 fade-in">
      <div className="bg-blue-900/40 p-4 border-b border-gray-700/50 flex justify-between items-center">
        <h3 className="font-semibold flex items-center gap-2">
          <CheckCircle2 className="text-green-400" size={20} />
          Transcription Result
        </h3>
        <div className="flex gap-2">
          <button onClick={handleCopy} className="icon-btn" title="Copy to clipboard">
            <Copy size={18} />
          </button>
          <button onClick={handleDownload} className="icon-btn" title="Download TXT">
            <Download size={18} />
          </button>
        </div>
      </div>
      
      <div className="p-6">
        <div className="bg-gray-900/50 rounded-xl p-6 min-h-[120px] mb-6 border border-gray-800">
          <p className="text-lg leading-relaxed text-gray-200">
            {result.text}
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-800/50 p-4 rounded-lg flex flex-col items-center justify-center text-center">
            <Clock className="text-blue-400 mb-2" size={20} />
            <span className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Time</span>
            <span className="font-semibold">{result.processing_time}</span>
          </div>
          
          <div className="bg-gray-800/50 p-4 rounded-lg flex flex-col items-center justify-center text-center">
            <AlignLeft className="text-purple-400 mb-2" size={20} />
            <span className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Words</span>
            <span className="font-semibold">{result.word_count}</span>
          </div>

          <div className="bg-gray-800/50 p-4 rounded-lg flex flex-col items-center justify-center text-center">
            <Type className="text-pink-400 mb-2" size={20} />
            <span className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Characters</span>
            <span className="font-semibold">{result.character_count}</span>
          </div>

          <div className="bg-gray-800/50 p-4 rounded-lg flex flex-col items-center justify-center text-center">
            <Bot className="text-green-400 mb-2" size={20} />
            <span className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Model</span>
            <span className="font-semibold text-sm truncate w-full" title={result.model}>{result.model}</span>
          </div>
        </div>
        
        <div className="mt-6 flex justify-end">
          <button onClick={onClear} className="secondary-btn">
            Clear Result
          </button>
        </div>
      </div>
    </div>
  );
};
