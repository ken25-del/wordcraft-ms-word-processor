/**
 * Kruti Dev 010 <-> Unicode Devanagari Converter Engine
 * Converts legacy Kruti Dev 010 font ASCII string representations to standard Unicode Devanagari (Mangal/Hind/Noto)
 * and vice-versa.
 */

// Kruti Dev to Unicode character maps
const krutiToUnicodeMap: Array<[string, string]> = [
  ["ñ", "Z"],
  ["Q+Z", "QZ"],
  ["sA", "A"],
  ["S", "Ã"],
  ["s", "Ã"],
  ["%", "Â"],
  ["A", "Ã"],
  ["d", "क"],
  ["D", "क्k"],
  ["[", "ख्k"],
  ["x", "ग"],
  ["X", "ग्k"],
  ["?", "घ"],
  ["M", "ड्k"],
  ["c", "च"],
  ["C", "च्k"],
  ["N", "छ"],
  ["t", "ज"],
  ["T", "ज्k"],
  [">", "झ"],
  ["i", "ञ्k"],
  ["B", "ठ"],
  ["o", "द"],
  ["v", "ट"],
  ["V", "ट्k"],
  ["O", "ध"],
  ["p", "र"],
  ["g", "ह"],
  ["G", "ह्k"],
  ["P", "प"],
  ["m", "म"],
  ["M", "म्k"],
  ["b", "ब"],
  ["B", "ब्k"],
  ["y", "न"],
  ["Y", "न्k"],
  ["n", "द"],
  ["e", "म"],
  ["E", "म्k"],
  ["u", "न"],
  ["U", "न्k"],
  ["i", "प"],
  ["I", "प्k"],
  ["a", "ब"],
  ["A", "ब्k"],
  ["o", "म"],
  ["r", "म"],
  ["R", "म्k"],
  ["j", "र"],
  ["J", "र्k"],
  ["l", "स"],
  ["L", "स्k"],
  ["w", "य"],
  ["W", "य्k"],
  ["h", "ी"],
  ["H", "ीं"],
  ["k", "ा"],
  ["K", "ां"],
  ["f", "ि"],
  ["F", "िं"],
  ["q", "ु"],
  ["Q", "ू"],
  ["w", "ू"],
  ["W", "ू"],
  ["`", "ृ"],
  ["~", "ृ"],
  ["a", "ो"],
  ["A", "ौ"],
  ["s", "े"],
  ["S", "ै"],
  ["z", "्र"],
  ["Z", "र्"],
  ["I", "क्ष"],
  ["K", "ज्ञा"],
  ["=", "्"],
  ["+", "ं"],
  ["*", "ः"],
  ["0", "०"],
  ["1", "१"],
  ["2", "२"],
  ["3", "३"],
  ["4", "४"],
  ["5", "५"],
  ["6", "६"],
  ["7", "७"],
  ["8", "८"],
  ["9", "९"]
];

// Comprehensive mapping table for Kruti Dev 010 -> Unicode
export function convertKrutiDevToUnicode(krutiText: string): string {
  if (!krutiText) return '';

  let text = krutiText;

  // Position fixes for Matras (i matra 'f' appears before character in Kruti Dev)
  const array_of_stext_values = [
    ["ñ", "Z"],
    ["=", "्"],
    ["ï", "ॉ"],
    ["Ãº", "ऑ"],
    ["Ã§", "क"],
    ["Ã", "अ"],
    ["Â", "आ"],
    ["Ã«", "ई"],
    ["Ã©", "इ"],
    ["Ã­", "उ"],
    ["Ã®", "ऊ"],
    ["Ã¬", "ऋ"],
    ["Ãµ", "ए"],
    ["Ã¶", "ऐ"],
    ["Âks", "ओ"],
    ["ÂkS", "औ"],
    ["Âk", "आ"],
    ["Â", "आ"],
    ["d", "क"],
    ["D", "क्"],
    ["[k", "ख"],
    ["[", "ख्"],
    ["x", "ग"],
    ["X", "ग्"],
    ["?k", "घ"],
    ["?", "घ्"],
    ["M", "ङ"],
    ["p", "च"],
    ["P", "च्"],
    ["N", "छ"],
    ["t", "ज"],
    ["T", "ज्"],
    [">", "झ"],
    ["i", "ञ"],
    ["V", "ट"],
    ["C", "ठ"],
    ["M", "ड"],
    ["<", "ढ"],
    [".", "ण"],
    ["r", "त"],
    ["R", "त्"],
    ["Fk", "थ"],
    ["F", "थ्"],
    ["n", "द"],
    ["/k", "ध"],
    ["/", "ध्"],
    ["u", "न"],
    ["U", "न्"],
    ["i", "प"],
    ["I", "प्"],
    ["Q", "फ"],
    ["c", "ब"],
    ["C", "ब्"],
    ["Hk", "भ"],
    ["H", "भ्"],
    ["e", "म"],
    ["E", "म्"],
    [";", "य"],
    ["Y", "य्"],
    ["j", "र"],
    ["y", "ल"],
    ["L", "ल्"],
    ["o", "व"],
    ["O", "व्"],
    ["'k", "श"],
    ["'", "श्"],["\"", "ष्"],
    ["l", "स"],
    ["L", "स्"],
    ["g", "ह"],
    ["{", "क्ष"],
    ["=k", "त्र"],
    ["K", "ज्ञ"],
    ["R", "्त"],
    ["k", "ा"],
    ["f", "ि"],
    ["g", "ी"],
    ["q", "ु"],
    ["w", "ू"],
    ["`", "ृ"],
    ["s", "े"],
    ["S", "ै"],
    ["ks", "ो"],
    ["kS", "ौ"],
    ["a", "ं"],
    ["A", "ँ"],
    ["%", "ः"],
    ["@", "्"],
    ["0", "०"],
    ["1", "१"],
    ["2", "२"],
    ["3", "३"],
    ["4", "४"],
    ["5", "५"],
    ["6", "६"],
    ["7", "७"],
    ["8", "८"],
    ["9", "९"]
  ];

  // Perform substitutions
  for (let i = 0; i < array_of_stext_values.length; i++) {
    const [k, u] = array_of_stext_values[i];
    if (k && u) {
      text = text.replaceAll(k, u);
    }
  }

  // Handle 'f' (ि) matra position shifting in Kruti Dev
  // In Kruti Dev, 'f' comes BEFORE the consonant, e.g. "fd" -> "कि"
  text = text.replace(/f([क-ह])/g, "$1ि");
  text = text.replace(/f(्[क-ह])/g, "$1ि");

  // Handle 'Z' (र्) ref position shifting
  text = text.replace(/([क-ह][ािीुूेैोौ्]*)[ZZ]/g, "र्$1");

  return text;
}

// Convert Unicode Devanagari to Kruti Dev 010 font string
export function convertUnicodeToKrutiDev(unicodeText: string): string {
  if (!unicodeText) return '';

  let text = unicodeText;

  // Key Unicode -> Kruti Dev replacements
  const unicodeToKrutiMap: Array<[string, string]> = [
    ["ऑ", "Ãº"],
    ["ऑ", "Ãº"],
    ["अ", "Ã"],
    ["आ", "Â"],
    ["इ", "Ã©"],
    ["ई", "Ã«"],
    ["उ", "Ã­"],
    ["ऊ", "Ã®"],
    ["ऋ", "Ã¬"],
    ["ए", "Ãµ"],
    ["ऐ", "Ã¶"],
    ["ओ", "Âks"],
    ["औ", "ÂkS"],
    ["क", "d"],
    ["क्", "D"],
    ["ख", "[k"],
    ["ख्", "["],
    ["ग", "x"],
    ["ग्", "X"],
    ["घ", "?k"],
    ["घ्", "?"],
    ["ङ", "M"],
    ["च", "p"],
    ["च्", "P"],
    ["छ", "N"],
    ["ज", "t"],
    ["ज्", "T"],
    ["झ", ">"],
    ["ञ", "i"],
    ["ट", "V"],
    ["ठ", "C"],
    ["ड", "M"],
    ["ढ", "<"],
    ["ण", "."],
    ["त", "r"],
    ["त्", "R"],
    ["थ", "Fk"],
    ["थ्", "F"],
    ["द", "n"],
    ["ध", "/k"],
    ["ध्", "/"],
    ["न", "u"],
    ["न्", "U"],
    ["प", "i"],
    ["प्", "I"],
    ["फ", "Q"],
    ["ब", "c"],
    ["ब्", "C"],
    ["भ", "Hk"],
    ["भ्", "H"],
    ["म", "e"],
    ["म्", "E"],
    ["य", ";"],
    ["य्", "Y"],
    ["र", "j"],
    ["ल", "y"],
    ["ल्", "L"],
    ["व", "o"],
    ["व्", "O"],
    ["श", "'k"],
    ["श्", "'"],
    ["ष", "\""],
    ["स", "l"],
    ["स्", "L"],
    ["ह", "g"],
    ["क्ष", "{" ],
    ["त्र", "=k"],
    ["ज्ञ", "K"],
    ["ा", "k"],
    ["ी", "g"],
    ["ु", "q"],
    ["ू", "w"],
    ["ृ", "`"],
    ["े", "s"],
    ["ै", "S"],
    ["ो", "ks"],
    ["ौ", "kS"],
    ["ं", "a"],
    ["ँ", "A"],
    ["ः", "%"],
    ["्", "@"],
    ["०", "0"],
    ["१", "1"],
    ["२", "2"],
    ["३", "3"],
    ["४", "4"],
    ["५", "5"],
    ["६", "6"],
    ["७", "7"],
    ["८", "8"],
    ["९", "9"]
  ];

  // Re-position 'ि' matra to precede consonant as 'f' in Kruti Dev
  text = text.replace(/([क-ह])ि/g, "f$1");
  text = text.replace(/(्[क-ह])ि/g, "f$1");

  for (let i = 0; i < unicodeToKrutiMap.length; i++) {
    const [u, k] = unicodeToKrutiMap[i];
    if (u && k) {
      text = text.replaceAll(u, k);
    }
  }

  return text;
}

/**
 * Helper to detect if a given text string contains Devanagari Unicode characters
 */
export function isDevanagariUnicode(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}
