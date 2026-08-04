export interface FontOption {
  id: string;
  name: string;
  family: string;
  category: 'english' | 'hindi' | 'monospace';
  sampleText: string;
  isCustomKeymap?: boolean;
}

export const SUPPORTED_FONTS: FontOption[] = [
  // English Fonts
  { id: 'calibri', name: 'Calibri', family: 'Calibri, "Segoe UI", sans-serif', category: 'english', sampleText: 'The quick brown fox jumps' },
  { id: 'arial', name: 'Arial', family: 'Arial, Helvetica, sans-serif', category: 'english', sampleText: 'The quick brown fox jumps' },
  { id: 'times', name: 'Times New Roman', family: '"Times New Roman", Times, serif', category: 'english', sampleText: 'The quick brown fox jumps' },
  { id: 'georgia', name: 'Georgia', family: 'Georgia, serif', category: 'english', sampleText: 'The quick brown fox jumps' },
  { id: 'garamond', name: 'Garamond', family: 'Garamond, serif', category: 'english', sampleText: 'The quick brown fox jumps' },
  { id: 'courier', name: 'Courier New', family: '"Courier New", Courier, monospace', category: 'monospace', sampleText: 'The quick brown fox jumps' },
  { id: 'poppins', name: 'Poppins', family: 'Poppins, sans-serif', category: 'english', sampleText: 'The quick brown fox jumps' },

  // Hindi Fonts
  { 
    id: 'kruti-dev', 
    name: 'Kruti Dev 010 (Remington)', 
    family: '"Kruti Dev 010", "KrutiDev010", "Kruti Dev", custom-kruti-dev, sans-serif', 
    category: 'hindi', 
    sampleText: 'ÃºÃ¯Ã¨Ã­ (Ã§Â¹Â¹Ã¨ Â¹ÃªÂ¯Ã¬Â¹Ã°Ã°)',
    isCustomKeymap: true
  },
  { 
    id: 'mangal', 
    name: 'Mangal (Unicode Hindi)', 
    family: 'Mangal, "Noto Sans Devanagari", "Hind", sans-serif', 
    category: 'hindi', 
    sampleText: 'नमस्ते भारत (हिन्दी भाषा)' 
  },
  { 
    id: 'noto-devanagari', 
    name: 'Noto Sans Devanagari', 
    family: '"Noto Sans Devanagari", sans-serif', 
    category: 'hindi', 
    sampleText: 'नमस्ते भारत' 
  },
  { 
    id: 'hind', 
    name: 'Hind (Modern Hindi)', 
    family: '"Hind", sans-serif', 
    category: 'hindi', 
    sampleText: 'नमस्ते भारत (हिन्दी)' 
  },
  { 
    id: 'kalam', 
    name: 'Kalam (Hindi Handwriting)', 
    family: '"Kalam", cursive', 
    category: 'hindi', 
    sampleText: 'नमस्ते भारत' 
  },
  { 
    id: 'rozha', 
    name: 'Rozha One (Bold Hindi Heading)', 
    family: '"Rozha One", serif', 
    category: 'hindi', 
    sampleText: 'नमस्ते भारत' 
  },
  { 
    id: 'tiro', 
    name: 'Tiro Devanagari Hindi', 
    family: '"Tiro Devanagari Hindi", serif', 
    category: 'hindi', 
    sampleText: 'नमस्ते भारत' 
  }
];

export const FONT_SIZES = [
  '8pt', '9pt', '10pt', '11pt', '12pt', '14pt', '16pt', '18pt', '20pt', '22pt', '24pt', '28pt', '36pt', '48pt', '72pt'
];

export const KRUTI_DEV_CSS = `
@font-face {
  font-family: 'Kruti Dev 010';
  src: url('https://cdn.jsdelivr.net/gh/rohit-sharma/kruti-dev-font@master/Kruti_Dev_010.ttf') format('truetype');
  font-weight: normal;
  font-style: normal;
  font-display: swap;
}

.font-kruti-dev {
  font-family: 'Kruti Dev 010', 'KrutiDev010', 'Kruti Dev', sans-serif !important;
}

.font-mangal {
  font-family: 'Mangal', 'Noto Sans Devanagari', 'Hind', sans-serif !important;
}
`;
