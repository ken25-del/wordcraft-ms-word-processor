export type ActiveRibbonTab = 'file' | 'home' | 'insert' | 'layout' | 'hindi' | 'view';

export type MarginOption = 'normal' | 'narrow' | 'moderate' | 'wide';
export type OrientationOption = 'portrait' | 'landscape';
export type PaperSizeOption = 'a4' | 'letter' | 'legal';

export interface DocumentVersion {
  id: string;
  versionNumber: number;
  title: string;
  content: string; // HTML string
  createdAt: string;
  wordCount: number;
  description?: string;
}

export interface SavedDocument {
  id: string;
  title: string;
  content: string; // HTML string
  updatedAt: string;
  wordCount: number;
  font: string;
  versions?: DocumentVersion[];
}

export type PageNumberPosition = 'bottom-center' | 'bottom-right' | 'top-right' | 'none';
export type MultipageViewMode = 'continuous' | 'pages' | 'two-pages';

export interface EditorSettings {
  title: string;
  activeFont: string;
  activeFontSize: string;
  textColor: string;
  highlightColor: string;
  align: 'left' | 'center' | 'right' | 'justify';
  lineSpacing: string;
  margin: MarginOption;
  orientation: OrientationOption;
  paperSize: PaperSizeOption;
  watermarkText: string;
  pageBgColor: string;
  zoom: number; // Percentage 50 - 200
  remingtonMode: boolean; // Remington Gail typing active
  showRemingtonKeyboard: boolean; // Virtual Remington keyboard overlay
  showRuler: boolean;
  showFindReplace: boolean;
  darkMode: boolean;
  isListening: boolean; // Dictation

  // Multipage settings
  headerText: string;
  footerText: string;
  showHeaderFooter: boolean;
  showPageNumbers: boolean;
  pageNumberPosition: PageNumberPosition;
  viewMode: MultipageViewMode;
  showNavPane: boolean;
}

export interface SelectionState {
  isBold: boolean;
  isItalic: boolean;
  isUnderline: boolean;
  isStrikethrough: boolean;
  isSubscript: boolean;
  isSuperscript: boolean;
  isBulletList: boolean;
  isNumberedList: boolean;
  fontName: string;
  fontSize: string;
  color: string;
  align: 'left' | 'center' | 'right' | 'justify';
}
