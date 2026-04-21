import type { Language } from '@/context/LanguageContext';
import type { DiseaseRisk } from '@/services/mlPrediction';

const LANG_MAP: Record<Language, string> = { en: 'en-US', ta: 'ta-IN' };

export function speakText(text: string, lang: Language = 'en', onEnd?: () => void): SpeechSynthesisUtterance | null {
  if (!('speechSynthesis' in window)) return null;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.95; utterance.pitch = 1.0; utterance.volume = 1.0; utterance.lang = LANG_MAP[lang];
  const voices = window.speechSynthesis.getVoices();
  const langPrefix = LANG_MAP[lang].split('-')[0];
  const preferred = voices.find(v => v.lang.startsWith(langPrefix) && v.name.includes('Google')) || voices.find(v => v.lang.startsWith(langPrefix));
  if (preferred) utterance.voice = preferred;
  if (onEnd) utterance.onend = onEnd;
  window.speechSynthesis.speak(utterance);
  return utterance;
}

export function stopSpeaking() { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); }

export function generateHealthReport(result: { isSafe: boolean; waterQualityIndex: number; healthRiskScore: number; confidence: number; }, lang: Language = 'en'): string {
  if (lang === 'ta') {
    const safety = result.isSafe ? 'குடிப்பதற்கு பாதுகாப்பானது' : 'குடிப்பதற்கு பாதுகாப்பானது அல்ல';
    const risk = result.healthRiskScore <= 30 ? 'குறைவு' : result.healthRiskScore <= 60 ? 'மிதமான' : 'அதிகம்';
    return `உங்கள் நீர் தர பகுப்பாய்வு முடிந்தது. இந்த நீர் ${safety}. நீர் தர குறியீடு ${result.waterQualityIndex} மதிப்பெண். ஒட்டுமொத்த உடல்நல ஆபத்து ${risk}. நம்பகத்தன்மை ${result.confidence} சதவீதம்.`;
  }
  const safety = result.isSafe ? 'safe for drinking' : 'not safe for drinking';
  const risk = result.healthRiskScore <= 30 ? 'low' : result.healthRiskScore <= 60 ? 'moderate' : 'high';
  return `Your water quality analysis is complete. The water is ${safety}. The water quality index score is ${result.waterQualityIndex}. The overall health risk is ${risk}. Model confidence is ${result.confidence} percent.`;
}

export function generateDiseaseVoiceReport(diseases: DiseaseRisk[], lang: Language = 'en'): string {
  if (lang === 'ta') {
    return diseases.map(d => {
      const tamilData = DISEASE_TRANSLATIONS_TA[d.disease];
      if (!tamilData) return '';
      const risk = d.riskLevel === 'critical' ? 'மிகவும் ஆபத்தான' : d.riskLevel === 'high' ? 'அதிக' : d.riskLevel === 'medium' ? 'மிதமான' : 'குறைந்த';
      return `${tamilData.disease}. ஆபத்து நிலை ${risk}, ${d.riskPercentage} சதவீதம். அறிகுறிகள்: ${tamilData.symptoms.join(', ')}. தடுப்பு: ${tamilData.prevention.slice(0, 2).join(', ')}. பரிந்துரைக்கப்பட்ட தீர்வு: ${tamilData.solution}.`;
    }).filter(Boolean).join(' ');
  }
  return diseases.map(d => `${d.disease}. Risk level: ${d.riskLevel}, ${d.riskPercentage} percent. Common symptoms include ${d.symptoms.slice(0, 3).join(', ')}. ${d.solution}`).join(' ');
}

export interface DiseaseTranslation { disease: string; description: string; symptoms: string[]; prevention: string[]; solution: string; }

export const DISEASE_TRANSLATIONS_TA: Record<string, DiseaseTranslation> = {
  'Gastroenteritis': { disease: 'இரைப்பை குடல் அழற்சி', description: 'மாசுபட்ட நீரில் உள்ள பாக்டீரியா, வைரஸ்கள் அல்லது ஒட்டுண்ணிகளால் ஏற்படும் வயிறு மற்றும் குடல் வீக்கம்.', symptoms: ['குமட்டல் மற்றும் வாந்தி', 'வயிற்றுப்போக்கு', 'வயிற்றுப் பிடிப்புகள்', 'காய்ச்சல்', 'நீரிழப்பு'], prevention: ['குடிக்கும் முன் நீரை கொதிக்கவைக்கவும்', 'நீர் சுத்திகரிப்பு மாத்திரைகள் பயன்படுத்தவும்', 'UV நீர் வடிகட்டி நிறுவவும்', 'தொடர்ந்து நீர் பரிசோதனை செய்யவும்'], solution: 'UV கிருமி நீக்கம் மற்றும் செயல்படுத்தப்பட்ட கார்பன் வடிகட்டுதலுடன் பல-நிலை நீர் சுத்திகரிப்பு அமைப்பை நிறுவவும்.' },
  'Cholera': { disease: 'காலரா', description: 'மாசுபட்ட நீர் மூலம் பரவும் விப்ரியோ காலரா பாக்டீரியாவால் ஏற்படும் கடுமையான வயிற்றுப்போக்கு நோய்.', symptoms: ['கடுமையான நீர் வயிற்றுப்போக்கு', 'விரைவான நீரிழப்பு', 'கால் பிடிப்புகள்', 'வாந்தி', 'குறைந்த இரத்த அழுத்தம்'], prevention: ['குளோரினேற்றப்பட்ட நீரைப் பயன்படுத்தவும்', 'சுத்திகரிக்கப்படாத நீர் ஆதாரங்களைத் தவிர்க்கவும்', 'கை சுகாதாரத்தை கடைப்பிடிக்கவும்', 'காலரா தடுப்பூசி போடவும்'], solution: 'குளோரினேற்ற அமைப்பு மற்றும் சரியான கழிவுநீர் சுத்திகரிப்பை செயல்படுத்தவும்.' },
  'Diarrhea': { disease: 'வயிற்றுப்போக்கு', description: 'மாசுபட்ட நீர் விநியோகத்தில் உள்ள நோய்க்கிருமிகளால் ஏற்படும் அடிக்கடி தளர்வான அல்லது நீர் மல இயக்கம்.', symptoms: ['தளர்வான மலம்', 'வயிற்று வலி', 'வீக்கம்', 'அவசரம்', 'நீரிழப்பு அறிகுறிகள்'], prevention: ['குடிநீரை கொதிக்கவைக்கவும்', 'சுத்தமான கொள்கலன்களில் நீரை சேமிக்கவும்', 'சான்றளிக்கப்பட்ட நீர் வடிகட்டிகளைப் பயன்படுத்தவும்', 'நீர் அமைப்பு சுகாதாரத்தை பராமரிக்கவும்'], solution: 'தலைகீழ் சவ்வூடுபரவல் (RO) நீர் சுத்திகரிப்பை நிறுவவும். சரியான நீர் சேமிப்பு மற்றும் வழக்கமான பராமரிப்பை உறுதிசெய்யவும்.' },
  'Typhoid Fever': { disease: 'டைஃபாய்டு காய்ச்சல்', description: 'சால்மோனெல்லா டைஃபி பாக்டீரியாவால் ஏற்படும் பாக்டீரியா தொற்று, பொதுவாக மாசுபட்ட நீர் மற்றும் உணவு மூலம் பரவுகிறது.', symptoms: ['அதிக காய்ச்சல்', 'தலைவலி', 'பலவீனம்', 'வயிற்று வலி', 'மார்பில் ரோஜா நிற புள்ளிகள்'], prevention: ['சுத்திகரிக்கப்பட்ட நீரை மட்டுமே குடிக்கவும்', 'டைஃபாய்டு தடுப்பூசி போடவும்', 'அடிக்கடி கைகளை கழுவவும்', 'சுத்திகரிக்கப்படாத நீரில் கழுவிய பச்சை உணவுகளைத் தவிர்க்கவும்'], solution: 'பல-தடுப்பு நீர் சுத்திகரிப்பு அணுகுமுறை: உறைதல், வடிகட்டுதல் மற்றும் கிருமி நீக்கம்.' },
};
