import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Controls } from './components/Controls';
import { Preview } from './components/Preview';
import { DesignState, AspectRatio, FontStyle, ImageStyle, STYLE_PROMPTS } from './types';
import { optimizeStoryHook, generateStoryImage, suggestImagePrompt, suggestFontStyle, generateImageKeepBody, generateImageFaceSwap, generateChibiFromFace, generateStoryImageWithFaces, restyleImage } from './services/geminiService';
import * as htmlToImage from 'html-to-image';

const STORAGE_KEY = 'storycanvas_design_state';

const DEFAULT_STATE: DesignState = {
  hook: '',
  caption: '',
  authorName: '',
  ctaText: 'Đọc Truyện Full',
  aspectRatio: AspectRatio.PORTRAIT,
  fontStyle: FontStyle.MODERN,
  backgroundImage: 'https://picsum.photos/1000/1200?grayscale',
  referenceFaces: [],
  imageStyle: 'None', // Default style
  overlayColor: '#000000',
  overlayOpacity: 0.6,
  textColor: '#ffffff',
  accentColor: '#facc15',
  hookFontSize: 1.0,
  captionFontSize: 1.0,
  lineHeight: 1.4,
  textAlign: 'text-center',
  verticalAlign: 'justify-center',
};

const App: React.FC = () => {
  const [state, setState] = useState<DesignState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Migrations
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        if ((parsed as any).fontSize && !parsed.hookFontSize) {
           const oldSize = (parsed as any).fontSize;
           parsed.hookFontSize = oldSize;
           parsed.captionFontSize = oldSize;
        }
        if (!parsed.referenceFaces) parsed.referenceFaces = [];
        if (!parsed.imageStyle) parsed.imageStyle = 'None';

        return { ...DEFAULT_STATE, ...parsed };
      }
    } catch (e) {
      console.warn("Failed to load state from localStorage:", e);
    }
    return DEFAULT_STATE;
  });

  const [aiState, setAiState] = useState({
    isGeneratingText: false,
    isGeneratingImage: false,
    isSuggestingFont: false,
    error: null as string | null
  });

  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("Failed to save state to localStorage:", e);
    }
  }, [state]);

  const handleOptimizeHook = useCallback(async () => {
    if (!state.hook && !state.caption) return;
    setAiState(prev => ({ ...prev, isGeneratingText: true, error: null }));
    try {
      const optimized = await optimizeStoryHook(state.hook, state.caption);
      setState(prev => ({ ...prev, hook: optimized }));
    } catch (e) {
      setAiState(prev => ({ ...prev, error: "Không thể tối ưu hóa hook." }));
    } finally {
      setAiState(prev => ({ ...prev, isGeneratingText: false }));
    }
  }, [state.hook, state.caption]);

  const handleGenerateImage = useCallback(async (prompt: string) => {
    if (!prompt) return;
    setAiState(prev => ({ ...prev, isGeneratingImage: true, error: null }));
    try {
      let imageUrl;
      const stylePrompt = STYLE_PROMPTS[state.imageStyle] || STYLE_PROMPTS.None;
      
      if (state.referenceFaces && state.referenceFaces.length > 0) {
          imageUrl = await generateStoryImageWithFaces(prompt, state.referenceFaces, stylePrompt);
      } else {
          imageUrl = await generateStoryImage(prompt, stylePrompt);
      }
      
      setState(prev => ({ ...prev, backgroundImage: imageUrl }));
    } catch (e) {
      console.error(e);
      setAiState(prev => ({ ...prev, error: "Không thể tạo ảnh. Vui lòng thử lại." }));
    } finally {
      setAiState(prev => ({ ...prev, isGeneratingImage: false }));
    }
  }, [state.referenceFaces, state.imageStyle]);

  const handleAutoBackground = useCallback(async () => {
    if (!state.hook && !state.caption) {
        setAiState(prev => ({ ...prev, error: "Vui lòng nhập Hook hoặc Caption trước để AI phân tích." }));
        return;
    }
    
    setAiState(prev => ({ ...prev, isGeneratingImage: true, error: null }));
    try {
        const suggestedPrompt = await suggestImagePrompt(state.hook, state.caption);
        const stylePrompt = STYLE_PROMPTS[state.imageStyle] || STYLE_PROMPTS.None;
        
        let imageUrl;
        if (state.referenceFaces && state.referenceFaces.length > 0) {
            imageUrl = await generateStoryImageWithFaces(suggestedPrompt, state.referenceFaces, stylePrompt);
        } else {
            imageUrl = await generateStoryImage(suggestedPrompt, stylePrompt);
        }

        setState(prev => ({ ...prev, backgroundImage: imageUrl }));
    } catch (e) {
        console.error(e);
        setAiState(prev => ({ ...prev, error: "Không thể tự động tạo ảnh." }));
    } finally {
        setAiState(prev => ({ ...prev, isGeneratingImage: false }));
    }
  }, [state.hook, state.caption, state.referenceFaces, state.imageStyle]);

  const handleRestyleImage = useCallback(async () => {
      if (!state.backgroundImage) {
          setAiState(prev => ({ ...prev, error: "Không có ảnh để biến đổi." }));
          return;
      }
      if (state.backgroundImage.startsWith('http')) {
          setAiState(prev => ({ ...prev, error: "Chỉ hỗ trợ biến đổi ảnh do AI tạo hoặc bạn tải lên (dạng base64)." }));
          // Note: In a real app we might fetch and convert URL to base64, but simplified here.
          return;
      }

      setAiState(prev => ({ ...prev, isGeneratingImage: true, error: null }));
      try {
          // Use current hook/caption to guide the context if needed, but mainly use style
          const stylePrompt = STYLE_PROMPTS[state.imageStyle] || STYLE_PROMPTS.None;
          const imageUrl = await restyleImage(state.backgroundImage, state.hook + " " + state.caption, stylePrompt);
          setState(prev => ({ ...prev, backgroundImage: imageUrl }));
      } catch (e) {
          console.error(e);
          setAiState(prev => ({ ...prev, error: "Không thể biến đổi ảnh." }));
      } finally {
          setAiState(prev => ({ ...prev, isGeneratingImage: false }));
      }
  }, [state.backgroundImage, state.imageStyle, state.hook, state.caption]);

  // Keep existing face/body handlers (they use their own specialized prompts/models usually, 
  // but could be updated to respect style if desired. Leaving as is for now to avoid breaking specialized logic).
  const handleAutoBackgroundWithFace_KeepBody = useCallback(async (fileDataUrl: string) => {
    if (!state.hook && !state.caption) {
        setAiState(prev => ({ ...prev, error: "Vui lòng nhập Hook hoặc Caption trước." }));
        return;
    }
    setAiState(prev => ({ ...prev, isGeneratingImage: true, error: null }));
    try {
        const imageUrl = await generateImageKeepBody(fileDataUrl, state.hook, state.caption);
        setState(prev => ({ ...prev, backgroundImage: imageUrl }));
    } catch (e) {
        setAiState(prev => ({ ...prev, error: "Lỗi tách nền." }));
    } finally {
        setAiState(prev => ({ ...prev, isGeneratingImage: false }));
    }
  }, [state.hook, state.caption]);

  const handleAutoBackgroundWithFace_FaceSwap = useCallback(async (fileDataUrl: string) => {
    if (!state.hook && !state.caption) {
        setAiState(prev => ({ ...prev, error: "Vui lòng nhập Hook hoặc Caption trước." }));
        return;
    }
    setAiState(prev => ({ ...prev, isGeneratingImage: true, error: null }));
    try {
        const imageUrl = await generateImageFaceSwap(fileDataUrl, state.hook, state.caption);
        setState(prev => ({ ...prev, backgroundImage: imageUrl }));
    } catch (e) {
        setAiState(prev => ({ ...prev, error: "Lỗi ghép mặt." }));
    } finally {
        setAiState(prev => ({ ...prev, isGeneratingImage: false }));
    }
  }, [state.hook, state.caption]);

  const handleAutoChibiWithFace = useCallback(async (fileDataUrl: string) => {
    if (!state.hook && !state.caption) {
        setAiState(prev => ({ ...prev, error: "Vui lòng nhập Hook hoặc Caption trước." }));
        return;
    }
    setAiState(prev => ({ ...prev, isGeneratingImage: true, error: null }));
    try {
        const imageUrl = await generateChibiFromFace(fileDataUrl, state.hook, state.caption);
        setState(prev => ({ ...prev, backgroundImage: imageUrl }));
    } catch (e) {
        setAiState(prev => ({ ...prev, error: "Lỗi tạo Chibi." }));
    } finally {
        setAiState(prev => ({ ...prev, isGeneratingImage: false }));
    }
  }, [state.hook, state.caption]);

  const handleAutoFont = useCallback(async () => {
    if (!state.hook && !state.caption) {
      setAiState(prev => ({ ...prev, error: "Vui lòng nhập nội dung để AI chọn font." }));
      return;
    }
    setAiState(prev => ({ ...prev, isSuggestingFont: true, error: null }));
    try {
      const suggestedFont = await suggestFontStyle(state.hook, state.caption);
      setState(prev => ({ ...prev, fontStyle: suggestedFont }));
    } catch (e) {
      setAiState(prev => ({ ...prev, error: "Không thể gợi ý font." }));
    } finally {
      setAiState(prev => ({ ...prev, isSuggestingFont: false }));
    }
  }, [state.hook, state.caption]);

  const handleDownload = useCallback(async () => {
    if (previewRef.current) {
      setAiState(prev => ({ ...prev, error: null }));
      try {
        const dataUrl = await htmlToImage.toPng(previewRef.current, {
             quality: 1.0,
             pixelRatio: 2,
             cacheBust: true,
             skipAutoScale: true,
             filter: (node) => node.tagName !== 'SCRIPT',
        });
        const link = document.createElement('a');
        link.download = 'story-canvas.png';
        link.href = dataUrl;
        link.click();
      } catch (err) {
        console.error('Download failed', err);
        setAiState(prev => ({ ...prev, error: "Tải xuống thất bại. Hãy thử ảnh khác." }));
      }
    }
  }, []);

  return (
    <div className="flex h-screen w-full bg-gray-50 overflow-hidden font-sans">
      <Controls 
        state={state} 
        setState={setState}
        onOptimizeHook={handleOptimizeHook}
        onGenerateImage={handleGenerateImage}
        onAutoBackground={handleAutoBackground}
        onAutoBackgroundWithFace_KeepBody={handleAutoBackgroundWithFace_KeepBody}
        onAutoBackgroundWithFace_FaceSwap={handleAutoBackgroundWithFace_FaceSwap}
        onAutoChibiWithFace={handleAutoChibiWithFace}
        onAutoFont={handleAutoFont}
        onDownload={handleDownload}
        onRestyleImage={handleRestyleImage}
        isGeneratingText={aiState.isGeneratingText}
        isGeneratingImage={aiState.isGeneratingImage}
        isSuggestingFont={aiState.isSuggestingFont}
      />
      <main className="flex-1 h-full relative">
        <Preview ref={previewRef} state={state} />
        {aiState.error && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded-lg shadow-lg text-sm whitespace-nowrap z-50">
                {aiState.error}
            </div>
        )}
      </main>
    </div>
  );
};

export default App;