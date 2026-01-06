import React from 'react';

const ReadingControls = ({ 
    isSupported,
    isPlaying, 
    isPaused, 
    speechRate, 
    voices, 
    selectedVoice,
    onPlay,
    onPause,
    onResume,
    onStop,
    onSpeedChange,
    onVoiceChange
}) => {
    if (!isSupported) {
        return (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                <p className="text-yellow-700 text-sm">
                    🔊 Text-to-Speech is not supported in your browser. Try using Chrome, Safari, or Edge for the best reading experience.
                </p>
            </div>
        );
    }

    return (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between mb-4">
                <h4 className="font-bold text-blue-900 flex items-center gap-2">
                    📖 Reading Assistant
                </h4>
                
                {/* Main Controls */}
                <div className="flex items-center gap-2">
                    {!isPlaying ? (
                        <button
                            onClick={onPlay}
                            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2"
                            title="Start reading the story aloud"
                        >
                            ▶️ Read Story
                        </button>
                    ) : (
                        <div className="flex gap-2">
                            {isPaused ? (
                                <button
                                    onClick={onResume}
                                    className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 rounded-lg font-semibold transition-colors"
                                    title="Resume reading"
                                >
                                    ▶️ Resume
                                </button>
                            ) : (
                                <button
                                    onClick={onPause}
                                    className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-2 rounded-lg font-semibold transition-colors"
                                    title="Pause reading"
                                >
                                    ⏸️ Pause
                                </button>
                            )}
                            
                            <button
                                onClick={onStop}
                                className="bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-lg font-semibold transition-colors"
                                title="Stop reading"
                            >
                                ⏹️ Stop
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Advanced Controls */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Speed Control */}
                <div>
                    <label className="block text-sm font-medium text-blue-700 mb-2">
                        Reading Speed: {speechRate.toFixed(1)}x
                    </label>
                    <input
                        type="range"
                        min="0.5"
                        max="2.0"
                        step="0.1"
                        value={speechRate}
                        onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
                        className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer slider"
                    />
                    <div className="flex justify-between text-xs text-blue-600 mt-1">
                        <span>Slow 🐢</span>
                        <span>Fast 🐰</span>
                    </div>
                </div>

                {/* Voice Selection */}
                <div>
                    <label className="block text-sm font-medium text-blue-700 mb-2">
                        Voice
                    </label>
                    <select
                        value={selectedVoice?.name || ''}
                        onChange={(e) => {
                            const voice = voices.find(v => v.name === e.target.value);
                            onVoiceChange(voice);
                        }}
                        className="w-full p-2 border border-blue-300 rounded-lg bg-white text-sm"
                    >
                        <option value="">Default Voice</option>
                        {voices
                            .filter(voice => voice.lang.startsWith('en'))
                            .map(voice => (
                                <option key={voice.name} value={voice.name}>
                                    {voice.name} ({voice.lang})
                                </option>
                            ))
                        }
                    </select>
                </div>
            </div>

            {/* Reading Status */}
            {isPlaying && (
                <div className="mt-4 flex items-center gap-2 text-sm text-blue-600">
                    <div className="animate-pulse">🔊</div>
                    <span>
                        {isPaused ? 'Reading paused...' : 'Reading story aloud...'}
                    </span>
                </div>
            )}
        </div>
    );
};

export default ReadingControls;