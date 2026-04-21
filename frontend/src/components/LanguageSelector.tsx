import React from 'react';
import { Languages } from 'lucide-react';
import { useLanguage, type Language } from '@/context/LanguageContext';

const languages: { value: Language; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'ta', label: 'தமிழ் (Tamil)' },
];

export default function LanguageSelector() {
  const { language, setLanguage } = useLanguage();
  return (
    <div className="flex items-center gap-2">
      <Languages className="h-4 w-4 text-primary" />
      <select value={language} onChange={e => setLanguage(e.target.value as Language)} className="input-glass !py-1.5 !px-3 w-[140px] text-sm">
        {languages.map(lang => <option key={lang.value} value={lang.value}>{lang.label}</option>)}
      </select>
    </div>
  );
}
