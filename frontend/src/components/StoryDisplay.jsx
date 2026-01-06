import React, { useState } from 'react';
import { useTextToSpeech } from '../hooks/useTextToSpeech';
import ReadingControls from './ReadingControls';

const StoryDisplay = ({ story, onSave }) => {
  const [storyTitle, setStoryTitle] = useState("");
  const [readingMode, setReadingMode] = useState(false);
  
  // Text-to-Speech functionality
  const {
    isSupported,
    isPlaying,
    isPaused,
    currentWordIndex,
    speechRate,
    voices,
    selectedVoice,
    words,
    startReading,
    pauseReading,
    resumeReading,
    stopReading,
    changeSpeed,
    changeVoice
  } = useTextToSpeech();

  const handleSave = () => {
    if (!story) {
      alert("Generate a story first!");
      return;
    }
    onSave(storyTitle || "Untitled Tale");
    setStoryTitle(""); // Clear after saving
  };

  // Handle reading the story
  const handleStartReading = () => {
    startReading(story);
  };

  // Render story with word highlighting for TTS
  const renderHighlightedStory = () => {
    if (!story) return null;
    
    if (words.length === 0 || !isPlaying) {
      // Normal story display when not reading
      return story.split('\n').map((para, i) => 
        para && <p key={i} className="mb-4">{para}</p>
      );
    }

    // Highlighted story for TTS
    return (
      <div className="space-y-4">
        {story.split('\n').map((paragraph, pIndex) => {
          if (!paragraph.trim()) return null;
          
          const paragraphWords = paragraph.trim().split(/(\s+)/);
          let wordCount = 0;
          
          // Count words before this paragraph
          const wordsBeforeParagraph = story.split('\n')
            .slice(0, pIndex)
            .join(' ')
            .split(/\s+/)
            .filter(w => w.trim()).length;

          return (
            <p key={pIndex} className="mb-4 leading-relaxed">
              {paragraphWords.map((word, wIndex) => {
                if (!word.trim()) return <span key={wIndex}>{word}</span>;
                
                const isCurrentWord = wordsBeforeParagraph + wordCount === currentWordIndex;
                wordCount++;
                
                return (
                  <span
                    key={wIndex}
                    className={`transition-all duration-200 ${
                      isCurrentWord 
                        ? 'bg-yellow-300 text-yellow-900 px-1 rounded font-semibold shadow-sm' 
                        : ''
                    }`}
                  >
                    {word}
                  </span>
                );
              })}
            </p>
          );
        })}
      </div>
    );
  };

  if (!story) return null;

  return (
    <div className={`mt-10 transition-all duration-500 ${
      readingMode 
        ? 'fixed inset-0 z-50 bg-amber-50 p-6 md:p-20 overflow-y-auto' 
        : 'p-8 bg-white rounded-2xl shadow-2xl border-l-8 border-yellow-400'
    }`}>
      {/* Reading Controls */}
      <ReadingControls
        isSupported={isSupported}
        isPlaying={isPlaying}
        isPaused={isPaused}
        speechRate={speechRate}
        voices={voices}
        selectedVoice={selectedVoice}
        onPlay={handleStartReading}
        onPause={pauseReading}
        onResume={resumeReading}
        onStop={stopReading}
        onSpeedChange={changeSpeed}
        onVoiceChange={changeVoice}
      />

      <div className="flex justify-between items-center mb-6">
        <button 
          onClick={() => setReadingMode(!readingMode)}
          className="flex items-center gap-2 bg-indigo-100 text-indigo-700 px-4 py-2 rounded-full font-bold hover:bg-indigo-200 transition-colors"
        >
          {readingMode ? "🔙 Exit Reading Mode" : "📖 Enter Reading Mode"}
        </button>

        {!readingMode && (
          <div className="flex gap-2">
            <input 
              type="text" 
              value={storyTitle} 
              placeholder="Name story..."
              className="p-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-400"
              onChange={(e) => setStoryTitle(e.target.value)}
            />
            <button 
              onClick={handleSave} 
              className="bg-green-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-green-700 text-sm"
            >
              Save
            </button>
          </div>
        )}
      </div>

      <div className={`mx-auto transition-all ${readingMode ? 'max-w-3xl' : ''}`}>
        {readingMode && (
          <h2 className="text-4xl font-bold text-indigo-900 mb-8 font-serif border-b pb-4">
            {storyTitle || "Your Magic Tale"}
          </h2>
        )}
        
        <div className={`prose prose-indigo leading-relaxed font-serif text-gray-900 transition-all ${
          readingMode ? 'text-3xl space-y-8' : 'text-xl'
        }`}>
          {renderHighlightedStory()}
        </div>

        {readingMode && (
          <div className="mt-20 text-center pb-20">
            <p className="text-gray-400 italic">The End ✨</p>
            <button 
              onClick={() => setReadingMode(false)}
              className="mt-4 text-indigo-500 underline"
            >
              Go back to home
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default StoryDisplay;