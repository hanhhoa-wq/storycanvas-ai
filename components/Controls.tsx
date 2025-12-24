import React, { useRef } from 'react';
import { AspectRatio, DesignState, FontStyle, TextAlign, VerticalAlign, ImageStyle, STYLE_LABELS } from '../types';
import { Wand2, Image as ImageIcon, Download, Type as TypeIcon, Palette, AlignLeft, AlignCenter, AlignRight, AlignStartVertical, AlignCenterVertical, AlignEndVertical, Smartphone, Monitor, Square, Sparkles, MoveVertical, UserRound, Smile, ScanFace, PersonStanding, Plus, X, Paintbrush } from 'lucide-react';

interface ControlsProps {
  state: DesignState;
  setState: React.Dispatch<React.SetStateAction<DesignState>>;
  onOptimizeHook: () => void;
  onGenerateImage: (prompt: string) => void;
  onAutoBackground: () => void;
  onAutoBackgroundWithFace_KeepBody: (fileDataUrl: string) => void;
  onAutoBackgroundWithFace_FaceSwap: (fileDataUrl: string) => void;
  onAutoChibiWithFace: (fileDataUrl: string) => void;
  onAutoFont: () => void;
  onDownload: () => void;
  onRestyleImage: () => void;
  isGeneratingText: boolean;
  isGeneratingImage: boolean;
  isSuggestingFont: boolean;
}

export const Controls: React.FC<ControlsProps> = ({
  state,
  setState,
  onOptimizeHook,
  onGenerateImage,
  onAutoBackground,
  onAutoBackgroundWithFace_KeepBody,
  onAutoBackgroundWithFace_FaceSwap,
  onAutoChibiWithFace,
  onAutoFont,
  onDownload,
  onRestyleImage,
  isGeneratingText,
  isGeneratingImage,
  isSuggestingFont
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const faceKeepBodyRef = useRef<HTMLInputElement>(null);
  const faceSwapRef = useRef<HTMLInputElement>(null);
  const chibiInputRef = useRef<HTMLInputElement>(null);
  const referenceFaceRef = useRef<HTMLInputElement>(null);
  const [prompt, setPrompt] = React.useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          setState(prev => ({ ...prev, backgroundImage: ev.target!.result as string }));
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleFaceKeepBody = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
            onAutoBackgroundWithFace_KeepBody(ev.target.result as string);
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleFaceSwap = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
            onAutoBackgroundWithFace_FaceSwap(ev.target.result as string);
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleChibiInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
            onAutoChibiWithFace(ev.target.result as string);
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleReferenceFaceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        if (state.referenceFaces.length >= 3) {
            alert("Tối đa 3 khuôn mặt mẫu.");
            return;
        }
        const reader = new FileReader();
        reader.onload = (ev) => {
            if (ev.target?.result) {
                setState(prev => ({
                    ...prev,
                    referenceFaces: [...prev.referenceFaces, ev.target!.result as string]
                }));
            }
        };
        reader.readAsDataURL(e.target.files[0]);
        // Reset value to allow uploading same file again if needed
        e.target.value = '';
    }
  };

  const removeReferenceFace = (index: number) => {
      setState(prev => ({
          ...prev,
          referenceFaces: prev.referenceFaces.filter((_, i) => i !== index)
      }));
  };

  const getRatioIcon = (ratio: AspectRatio) => {
    switch (ratio) {
        case AspectRatio.SQUARE: return <Square size={16} />;
        case AspectRatio.PORTRAIT: return <Smartphone size={16} />;
        case AspectRatio.LANDSCAPE: return <Monitor size={16} />;
    }
  };

  const getRatioLabel = (ratio: AspectRatio) => {
    switch (ratio) {
        case AspectRatio.SQUARE: return "Vuông (1:1)";
        case AspectRatio.PORTRAIT: return "Dọc (4:5)";
        case AspectRatio.LANDSCAPE: return "Ngang (1.91:1)";
    }
  };

  return (
    <div className="w-full lg:w-96 bg-white border-r border-gray-200 h-screen overflow-y-auto p-6 flex flex-col gap-8 shadow-xl z-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">StoryCanvas AI</h1>
        <p className="text-sm text-gray-500">Tạo ảnh trích dẫn truyện Facebook viral.</p>
      </div>

      {/* Content Section */}
      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wider flex items-center gap-2">
          <TypeIcon size={16} /> Nội dung
        </h2>
        
        <div className="space-y-2">
          <label className="block text-xs font-medium text-gray-700">Câu dẫn (Hook)</label>
          <div className="relative">
            <textarea
              className="w-full p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[80px]"
              placeholder="Ví dụ: Anh ấy tưởng cô đã chết..."
              value={state.hook}
              onChange={(e) => setState(s => ({ ...s, hook: e.target.value }))}
            />
            <button
              onClick={onOptimizeHook}
              disabled={isGeneratingText || !state.hook}
              className="absolute bottom-2 right-2 p-1.5 bg-blue-50 text-blue-600 rounded-md hover:bg-blue-100 transition-colors disabled:opacity-50"
              title="Tối ưu hóa câu Hook bằng AI"
            >
              <Wand2 size={14} className={isGeneratingText ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-medium text-gray-700">Trích đoạn (Caption)</label>
          <textarea
            className="w-full p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[100px]"
            placeholder="Dán một đoạn trích ngắn, đầy cảm xúc từ câu chuyện của bạn vào đây...
(Nhấn Enter để xuống dòng)"
            value={state.caption}
            onChange={(e) => setState(s => ({ ...s, caption: e.target.value }))}
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-medium text-gray-700">Tên tác giả</label>
          <input
            type="text"
            className="w-full p-2 border border-gray-300 rounded-lg text-sm"
            placeholder="@ButDanhCuaBan"
            value={state.authorName}
            onChange={(e) => setState(s => ({ ...s, authorName: e.target.value }))}
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-medium text-gray-700">Lời kêu gọi (CTA)</label>
          <input
            type="text"
            className="w-full p-2 border border-gray-300 rounded-lg text-sm"
            placeholder="Ví dụ: Đọc Truyện Full"
            value={state.ctaText}
            onChange={(e) => setState(s => ({ ...s, ctaText: e.target.value }))}
          />
        </div>
      </section>

      <hr className="border-gray-100" />

      {/* Style Section */}
      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wider flex items-center gap-2">
          <Palette size={16} /> Giao diện
        </h2>
        
        {/* Image Size / Aspect Ratio */}
        <div className="space-y-2">
            <label className="block text-xs font-medium text-gray-700">Kích thước ảnh</label>
            <div className="grid grid-cols-3 gap-2">
                {Object.values(AspectRatio).map((ratio) => (
                    <button
                        key={ratio}
                        onClick={() => setState(s => ({...s, aspectRatio: ratio}))}
                        className={`flex flex-col items-center justify-center gap-1 text-xs py-2 px-1 rounded border transition-colors ${state.aspectRatio === ratio ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'}`}
                    >
                        {getRatioIcon(ratio)}
                        <span className="text-[10px]">{getRatioLabel(ratio)}</span>
                    </button>
                ))}
            </div>
        </div>

        {/* Font Style */}
        <div className="space-y-2">
            <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-medium text-gray-700">Kiểu chữ</label>
                <button 
                  onClick={onAutoFont}
                  disabled={isSuggestingFont}
                  className="text-[10px] text-purple-600 flex items-center gap-1 hover:bg-purple-50 px-2 py-0.5 rounded transition-colors disabled:opacity-50"
                >
                  <Sparkles size={10} className={isSuggestingFont ? "animate-spin" : ""} />
                  Gợi ý Font
                </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
                <button
                    onClick={() => setState(s => ({...s, fontStyle: FontStyle.MODERN}))}
                    className={`text-xs py-2 px-1 rounded border font-sans ${state.fontStyle === FontStyle.MODERN ? 'bg-gray-800 text-white border-gray-800' : 'bg-white text-gray-600 border-gray-300'}`}
                >
                    Hiện đại
                </button>
                <button
                    onClick={() => setState(s => ({...s, fontStyle: FontStyle.CLASSIC}))}
                    className={`text-xs py-2 px-1 rounded border font-serif ${state.fontStyle === FontStyle.CLASSIC ? 'bg-gray-800 text-white border-gray-800' : 'bg-white text-gray-600 border-gray-300'}`}
                >
                    Cổ điển
                </button>
                <button
                    onClick={() => setState(s => ({...s, fontStyle: FontStyle.IMPACT}))}
                    className={`text-xs py-2 px-1 rounded border font-display uppercase ${state.fontStyle === FontStyle.IMPACT ? 'bg-gray-800 text-white border-gray-800' : 'bg-white text-gray-600 border-gray-300'}`}
                >
                    Báo chí
                </button>
            </div>
        </div>
        
        {/* Alignment */}
        <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
                <label className="block text-xs font-medium text-gray-700">Căn lề Ngang</label>
                <div className="flex bg-gray-100 rounded-lg p-1 gap-1">
                    {[
                        { align: 'text-left' as TextAlign, icon: AlignLeft },
                        { align: 'text-center' as TextAlign, icon: AlignCenter },
                        { align: 'text-right' as TextAlign, icon: AlignRight }
                    ].map(({align, icon: Icon}) => (
                        <button
                            key={align}
                            onClick={() => setState(s => ({...s, textAlign: align}))}
                            className={`flex-1 flex justify-center py-1.5 rounded ${state.textAlign === align ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            <Icon size={16} />
                        </button>
                    ))}
                </div>
            </div>

            <div className="space-y-2">
                <label className="block text-xs font-medium text-gray-700">Căn lề Dọc</label>
                <div className="flex bg-gray-100 rounded-lg p-1 gap-1">
                    {[
                        { align: 'justify-start' as VerticalAlign, icon: AlignStartVertical },
                        { align: 'justify-center' as VerticalAlign, icon: AlignCenterVertical },
                        { align: 'justify-end' as VerticalAlign, icon: AlignEndVertical }
                    ].map(({align, icon: Icon}) => (
                        <button
                            key={align}
                            onClick={() => setState(s => ({...s, verticalAlign: align}))}
                            className={`flex-1 flex justify-center py-1.5 rounded ${state.verticalAlign === align ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            <Icon size={16} />
                        </button>
                    ))}
                </div>
            </div>
        </div>

        {/* Font Sizes & Spacing */}
        <div className="space-y-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
            <div className="space-y-1">
                <div className="flex justify-between items-center">
                    <label className="block text-xs font-medium text-gray-700">Cỡ chữ Hook</label>
                    <span className="text-[10px] text-gray-500">{Math.round(state.hookFontSize * 100)}%</span>
                </div>
                <input 
                    type="range" 
                    min="0.1" 
                    max="3.0" 
                    step="0.05" 
                    value={state.hookFontSize}
                    onChange={(e) => setState(s => ({...s, hookFontSize: parseFloat(e.target.value)}))}
                    className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
            </div>

            <div className="space-y-1">
                <div className="flex justify-between items-center">
                    <label className="block text-xs font-medium text-gray-700">Cỡ chữ Caption</label>
                    <span className="text-[10px] text-gray-500">{Math.round(state.captionFontSize * 100)}%</span>
                </div>
                <input 
                    type="range" 
                    min="0.1" 
                    max="2.5" 
                    step="0.05" 
                    value={state.captionFontSize}
                    onChange={(e) => setState(s => ({...s, captionFontSize: parseFloat(e.target.value)}))}
                    className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
            </div>
            
            <div className="space-y-1 pt-2 border-t border-gray-200">
                <div className="flex justify-between items-center">
                    <label className="block text-xs font-medium text-gray-700 flex items-center gap-1">
                        <MoveVertical size={12} /> Khoảng cách dòng
                    </label>
                    <span className="text-[10px] text-gray-500">{state.lineHeight}x</span>
                </div>
                <input 
                    type="range" 
                    min="0.8" 
                    max="2.5" 
                    step="0.1" 
                    value={state.lineHeight}
                    onChange={(e) => setState(s => ({...s, lineHeight: parseFloat(e.target.value)}))}
                    className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
            </div>
        </div>

        <div className="flex gap-4">
            <div className="flex-1">
                <label className="block text-xs font-medium text-gray-700 mb-1">Màu chữ</label>
                <input 
                    type="color" 
                    value={state.textColor}
                    onChange={(e) => setState(s => ({...s, textColor: e.target.value}))}
                    className="w-full h-8 rounded cursor-pointer border border-gray-200"
                />
            </div>
            <div className="flex-1">
                <label className="block text-xs font-medium text-gray-700 mb-1">Màu nhấn</label>
                <input 
                    type="color" 
                    value={state.accentColor}
                    onChange={(e) => setState(s => ({...s, accentColor: e.target.value}))}
                    className="w-full h-8 rounded cursor-pointer border border-gray-200"
                />
            </div>
        </div>
      </section>

      <hr className="border-gray-100" />

      {/* Background Section (Moved down) */}
      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wider flex items-center gap-2">
          <ImageIcon size={16} /> Hình nền
        </h2>
        
        {/* Style Selection */}
        <div className="space-y-2">
             <div className="flex justify-between items-center">
                 <label className="block text-xs font-medium text-gray-700">Phong cách ảnh (AI)</label>
             </div>
             <select 
                value={state.imageStyle}
                onChange={(e) => setState(s => ({...s, imageStyle: e.target.value as ImageStyle}))}
                className="w-full p-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-purple-500 outline-none"
             >
                 {Object.entries(STYLE_LABELS).map(([key, label]) => (
                     <option key={key} value={key}>{label}</option>
                 ))}
             </select>
             
             {/* Restyle Button - only if bg exists */}
             {state.backgroundImage && !state.backgroundImage.startsWith('http') && (
                 <button
                    onClick={onRestyleImage}
                    disabled={isGeneratingImage || state.imageStyle === 'None'}
                    className="w-full flex items-center justify-center gap-2 bg-purple-100 text-purple-700 py-2 rounded-lg text-xs font-medium hover:bg-purple-200 disabled:opacity-50 transition-colors mt-2"
                >
                    <Paintbrush size={14} className={isGeneratingImage ? "animate-spin" : ""} />
                    Biến đổi ảnh hiện tại theo phong cách này
                </button>
             )}
        </div>

        {/* Auto Generate Button */}
        <button
            onClick={onAutoBackground}
            disabled={isGeneratingImage || (!state.hook && !state.caption)}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-500 to-indigo-600 text-white py-3 rounded-lg font-medium shadow-sm hover:from-purple-600 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
            <Sparkles size={18} className={isGeneratingImage ? "animate-spin" : ""} />
            {isGeneratingImage ? "Đang sáng tạo..." : "AI Tạo nền từ nội dung"}
        </button>
        
        {/* Face Actions */}
        <div className="grid grid-cols-2 gap-2">
            {/* Mode 1: Keep Body */}
            <div className="relative">
                <button
                    onClick={() => faceKeepBodyRef.current?.click()}
                    disabled={isGeneratingImage || (!state.hook && !state.caption)}
                    className="w-full flex flex-col items-center justify-center gap-1 bg-white border border-purple-200 text-purple-700 py-3 rounded-lg font-medium shadow-sm hover:bg-purple-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                    <PersonStanding size={18} />
                    <span className="text-xs text-center">Giữ người, Thay nền</span>
                </button>
                <input
                    type="file"
                    ref={faceKeepBodyRef}
                    className="hidden"
                    accept="image/*"
                    onChange={handleFaceKeepBody}
                />
            </div>

            {/* Mode 2: Face Swap */}
            <div className="relative">
                <button
                    onClick={() => faceSwapRef.current?.click()}
                    disabled={isGeneratingImage || (!state.hook && !state.caption)}
                    className="w-full flex flex-col items-center justify-center gap-1 bg-white border border-purple-200 text-purple-700 py-3 rounded-lg font-medium shadow-sm hover:bg-purple-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                    <ScanFace size={18} />
                    <span className="text-xs text-center">Ghép mặt vào NV AI</span>
                </button>
                <input
                    type="file"
                    ref={faceSwapRef}
                    className="hidden"
                    accept="image/*"
                    onChange={handleFaceSwap}
                />
            </div>

            {/* Chibi Button */}
            <div className="relative col-span-2">
                <button
                    onClick={() => chibiInputRef.current?.click()}
                    disabled={isGeneratingImage || (!state.hook && !state.caption)}
                    className="w-full flex items-center justify-center gap-2 bg-white border border-pink-200 text-pink-600 py-3 rounded-lg font-medium shadow-sm hover:bg-pink-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                    <Smile size={18} />
                    <span className="text-xs">Biến hình Chibi (AI)</span>
                </button>
                <input
                    type="file"
                    ref={chibiInputRef}
                    className="hidden"
                    accept="image/*"
                    onChange={handleChibiInput}
                />
            </div>
            
            <p className="col-span-2 text-[10px] text-gray-400 mt-0 text-center">Tải lên ảnh chân dung để AI giữ nét mặt và sáng tạo theo cốt truyện.</p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {/* Manual Upload */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <span className="text-xs text-gray-600 mb-1">Tải ảnh nền</span>
            <ImageIcon size={16} className="text-gray-400" />
          </button>
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={handleFileChange}
          />

          {/* Prompt + Ref Faces Section */}
          <div className="col-span-2 mt-4 space-y-2">
            <label className="block text-xs font-medium text-gray-700">Mô tả cảnh để AI vẽ (Kèm khuôn mặt mẫu)</label>
            
            {/* Ref Faces List */}
            {state.referenceFaces.length > 0 && (
                <div className="flex gap-2 mb-2 overflow-x-auto pb-1">
                    {state.referenceFaces.map((face, idx) => (
                        <div key={idx} className="relative shrink-0 w-12 h-12 rounded overflow-hidden border border-purple-300 group">
                            <img src={face} className="w-full h-full object-cover" alt={`Ref ${idx}`} />
                            <button 
                                onClick={() => removeReferenceFace(idx)}
                                className="absolute top-0 right-0 bg-red-500 text-white p-0.5 rounded-bl opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                <X size={10} />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <div className="flex gap-2">
                 <button
                    onClick={() => referenceFaceRef.current?.click()}
                    disabled={state.referenceFaces.length >= 3}
                    className="px-3 py-2 bg-gray-100 text-gray-600 rounded-l-lg hover:bg-gray-200 disabled:opacity-50 border border-r-0 border-gray-300 flex items-center justify-center"
                    title="Thêm khuôn mặt mẫu (Max 3)"
                >
                    <Plus size={16} />
                    <UserRound size={16} className="ml-1"/>
                </button>
                <input
                    type="file"
                    ref={referenceFaceRef}
                    className="hidden"
                    accept="image/*"
                    onChange={handleReferenceFaceUpload}
                />

                <input 
                    type="text" 
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Mô tả cảnh (Vd: Cặp đôi đứng dưới mưa...)"
                    className="flex-1 p-2 border border-gray-300 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                />
                <button
                    onClick={() => onGenerateImage(prompt)}
                    disabled={isGeneratingImage || !prompt}
                    className="bg-purple-600 text-white px-3 rounded-r-lg hover:bg-purple-700 disabled:opacity-50"
                >
                    <Wand2 size={16} className={isGeneratingImage ? "animate-spin" : ""} />
                </button>
            </div>
             <p className="text-[10px] text-gray-500">
                {state.referenceFaces.length > 0 
                    ? `Đã chọn ${state.referenceFaces.length}/3 khuôn mặt. AI sẽ dùng mặt này cho nhân vật trong cảnh.` 
                    : "Nhấn dấu (+) để thêm mặt nhân vật mẫu (nếu cần)."}
            </p>
          </div>
        </div>

        <div className="space-y-2">
            <label className="block text-xs font-medium text-gray-700">Độ mờ lớp phủ nền</label>
            <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.1" 
                value={state.overlayOpacity}
                onChange={(e) => setState(s => ({...s, overlayOpacity: parseFloat(e.target.value)}))}
                className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-gray-500"
            />
        </div>
      </section>

      <button
        onClick={onDownload}
        className="mt-auto w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-4 rounded-xl font-semibold hover:bg-blue-700 transition-transform active:scale-95 shadow-lg"
      >
        <Download size={20} /> Tải ảnh về
      </button>
    </div>
  );
};