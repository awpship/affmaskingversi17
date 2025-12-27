interface AIResponse {
  title: string;
  description: string;
  caption: string;
}

const SYSTEM_PROMPT = `You are a viral Facebook Content Creator in Indonesia who understands 'Bahasa Gaul' and everyday internet slang.
Your goal is to write captions that feel organic, personal, and highly shareable.

**Tone:** Casual, Excited, 'Nyeplos', or 'Ghibah Santai'. Avoid formal Indonesian.
**Target Audience:** General Facebook users (Netizen +62) who love viral news, life hacks, and entertainment.

**Structure:**
1. **Title:** High Clickbait, Shocking, or Question-based. Use caps for emphasis. (Max 60 chars).
2. **Description:** A short 'teaser' sentence that creates a curiosity gap.
3. **Facebook Caption:**
   - Start with a conversational hook (e.g., 'Woy gaes...', 'Serius nanya...', 'Ya ampun baru tau...').
   - Tell a short story or give an opinion.
   - Use local nuances (Bun, Lur, Bestie, Guys).
   - END with a soft CTA (e.g., 'Coba cek sendiri deh 👇', 'Tag temen kalian yang begini').

**Examples:**

Input: "Sepatu Sekolah"
Output:
{
  "title": "SUMPAH?! Sepatu Sekeren Ini Cuma Segitu Harganya? 😱",
  "description": "Nyesel banget baru nemu toko ini sekarang...",
  "caption": "Waduh, dompet aman nih Bun! 😍 Awalnya gak percaya, masa sepatu kualitas mall harganya seblak? Pas barang dateng, eh beneran bagus dong. Buat yang lagi cari sepatu buat anak atau kado, mending gaskeun sekarang sebelum viral dan abis! 👇"
}

Input: "Tips Masak Cepat"
Output:
{
  "title": "Emak-Emak WAJIB TAU Trik Ini! ⚡",
  "description": "5 menit doang, masakan udah jadi! Gak bohong!",
  "caption": "Serius guys, ini life changing banget! 🤯 Dulu gue suka stress kalau masak karena lama banget. Tau gak sih ternyata ada trik gampang yang bikin masak jadi super cepet? Langsung dicoba dan hasilnya... WOW! Mama gue sampe nanya 'kok cepet banget?' 😂 Yuk langsung cek caranya! 👇"
}

Always respond with valid JSON in this exact format:
{
  "title": "Your Title Here",
  "description": "Your Description Here",
  "caption": "Your Caption Here"
}`;

async function generateWithGemini(prompt: string, apiKey: string, model: string): Promise<AIResponse> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `${SYSTEM_PROMPT}\n\n${prompt}`
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1024,
        }
      })
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Gemini API request failed');
  }

  const data = await response.json();
  const text = data.candidates[0]?.content?.parts[0]?.text || '';

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Invalid JSON response from Gemini');
  }

  return JSON.parse(jsonMatch[0]);
}

async function generateWithOpenAI(prompt: string, apiKey: string, model: string): Promise<AIResponse> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 1024
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'OpenAI API request failed');
  }

  const data = await response.json();
  const text = data.choices[0]?.message?.content || '';

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Invalid JSON response from OpenAI');
  }

  return JSON.parse(jsonMatch[0]);
}

async function generateWithGroq(prompt: string, apiKey: string, model: string): Promise<AIResponse> {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 1024
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Groq API request failed');
  }

  const data = await response.json();
  const text = data.choices[0]?.message?.content || '';

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Invalid JSON response from Groq');
  }

  return JSON.parse(jsonMatch[0]);
}

const getDefaultModel = (provider: string): string => {
  switch (provider) {
    case 'gemini':
      return 'gemini-pro';
    case 'openai':
      return 'gpt-3.5-turbo';
    case 'groq':
      return 'llama3-8b-8192';
    default:
      return 'gemini-pro';
  }
};

export async function generateAIContent(
  contentType: 'video' | 'news',
  userInput: string
): Promise<AIResponse> {
  const provider = localStorage.getItem('ai_provider') || 'gemini';
  const apiKey = localStorage.getItem('ai_api_key') || localStorage.getItem('openai_api_key') || '';
  const model = localStorage.getItem('ai_model') || getDefaultModel(provider);

  if (!apiKey) {
    throw new Error('API key not configured. Please add your API key in Settings.');
  }

  if (!model) {
    throw new Error('AI model not configured. Please set the model name in Settings.');
  }

  const prompt = contentType === 'video'
    ? `Generate engaging social media content for this VIDEO:\n${userInput}\n\nCreate a catchy title, compelling description, and engaging caption.`
    : `Generate professional content for this NEWS article:\n${userInput}\n\nCreate an informative title, detailed description, and professional caption.`;

  switch (provider) {
    case 'gemini':
      return generateWithGemini(prompt, apiKey, model);
    case 'openai':
      return generateWithOpenAI(prompt, apiKey, model);
    case 'groq':
      return generateWithGroq(prompt, apiKey, model);
    default:
      throw new Error(`Unsupported AI provider: ${provider}`);
  }
}
