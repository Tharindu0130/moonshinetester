import React from 'react';
import { Stethoscope } from 'lucide-react';

export const DentalPhrases: React.FC = () => {
  const phrases = [
    "Patient has distal caries on tooth twenty six.",
    "Recommend root canal treatment followed by zirconia crown.",
    "Scaling and polishing required.",
    "Patient requires extraction of tooth thirty eight.",
    "Generalized gingivitis is present."
  ];

  return (
    <div className="glass-card p-6">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-700/50">
        <div className="bg-primary/20 p-2 rounded-lg text-primary">
          <Stethoscope size={24} />
        </div>
        <h3 className="text-xl font-semibold">Dental Test Phrases</h3>
      </div>
      
      <p className="text-sm text-muted-foreground mb-4">
        Try reading these phrases aloud to test the medical terminology accuracy of the model:
      </p>
      
      <ul className="space-y-3">
        {phrases.map((phrase, idx) => (
          <li key={idx} className="bg-gray-800/50 p-3 rounded-lg border border-gray-700/50 text-sm hover:bg-gray-700/50 transition-colors">
            <span className="text-primary font-mono text-xs mr-2">#{idx + 1}</span>
            {phrase}
          </li>
        ))}
      </ul>
    </div>
  );
};
