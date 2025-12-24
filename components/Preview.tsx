import React, { forwardRef } from 'react';
import { AspectRatio, DesignState } from '../types';

interface PreviewProps {
  state: DesignState;
}

export const Preview = forwardRef<HTMLDivElement, PreviewProps>(({ state }, ref) => {
  // Calculate dynamic heights/widths based on ratio for display
  const getContainerStyle = () => {
    switch (state.aspectRatio) {
      case AspectRatio.SQUARE:
        return { aspectRatio: '1/1' };
      case AspectRatio.PORTRAIT:
        return { aspectRatio: '4/5' };
      case AspectRatio.LANDSCAPE:
        return { aspectRatio: '1.91/1' };
      default:
        return { aspectRatio: '1/1' };
    }
  };

  const hasHook = state.hook && state.hook.trim().length > 0;
  const hasCaption = state.caption && state.caption.trim().length > 0;

  return (
    <div className="flex items-center justify-center w-full h-full p-8 bg-gray-100 overflow-auto">
      <div 
        id="story-canvas"
        ref={ref}
        style={{
          ...getContainerStyle(),
          backgroundColor: '#000',
          backgroundImage: state.backgroundImage ? `url(${state.backgroundImage})` : 'none',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
        className={`relative w-full max-w-[750px] shadow-2xl flex flex-col justify-between overflow-hidden group transition-all duration-300 ease-in-out`}
      >
        {/* Overlay */}
        <div 
            className="absolute inset-0 z-0 pointer-events-none"
            style={{ backgroundColor: state.overlayColor, opacity: state.overlayOpacity }}
        />

        {/* Content Container */}
        <div className={`relative z-10 flex flex-col h-full p-8 ${state.fontStyle} ${state.textAlign} ${state.verticalAlign}`}>
            
          {/* Hook - Only render if not empty */}
          {hasHook && (
            <h1 
              style={{ 
                color: state.accentColor,
                fontSize: `${2.5 * state.hookFontSize}rem`,
                lineHeight: state.lineHeight,
                whiteSpace: 'pre-wrap'
              }}
              className="font-extrabold mb-6 drop-shadow-md tracking-tight"
            >
              {state.hook}
            </h1>
          )}

          {/* Divider - Only render if BOTH hook and caption are present */}
          {hasHook && hasCaption && (
            <div className={`w-16 h-1 bg-white/50 rounded-full mb-6 ${state.textAlign === 'text-center' ? 'mx-auto' : state.textAlign === 'text-right' ? 'ml-auto' : ''}`}></div>
          )}

          {/* Caption - Only render if not empty */}
          {hasCaption && (
            <p 
              style={{ 
                color: state.textColor,
                fontSize: `${1.125 * state.captionFontSize}rem`,
                lineHeight: state.lineHeight
              }}
              className="font-medium drop-shadow-sm whitespace-pre-wrap opacity-95"
            >
              {state.caption}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="relative z-10 p-6 flex justify-between items-end bg-gradient-to-t from-black/80 to-transparent">
            {/* CTA with Frame */}
            <span className="text-white text-sm font-semibold uppercase tracking-widest bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-md border border-white/20">
                {state.ctaText || "Đọc Truyện Full"}
            </span>
            <span style={{ color: state.accentColor }} className="font-bold text-lg">
                {state.authorName || "Tác giả"}
            </span>
        </div>
      </div>
    </div>
  );
});

Preview.displayName = 'Preview';