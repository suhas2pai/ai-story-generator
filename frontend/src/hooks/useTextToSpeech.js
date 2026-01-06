import { useState, useEffect, useRef, useCallback } from 'react';

export const useTextToSpeech = () => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [currentWordIndex, setCurrentWordIndex] = useState(0);
    const [speechRate, setSpeechRate] = useState(0.8); // Slower for children
    const [voices, setVoices] = useState([]);
    const [selectedVoice, setSelectedVoice] = useState(null);
    const [isSupported, setIsSupported] = useState(false);
    
    const utteranceRef = useRef(null);
    const wordsRef = useRef([]);

    // Initialize speech synthesis
    useEffect(() => {
        if ('speechSynthesis' in window) {
            setIsSupported(true);
            
            // Load voices
            const loadVoices = () => {
                const availableVoices = speechSynthesis.getVoices();
                setVoices(availableVoices);
                
                // Try to find a child-friendly voice (higher pitch, clear)
                const preferredVoice = availableVoices.find(voice => 
                    voice.name.toLowerCase().includes('female') ||
                    voice.name.toLowerCase().includes('child') ||
                    voice.name.toLowerCase().includes('zira') ||
                    voice.name.toLowerCase().includes('hazel')
                ) || availableVoices.find(voice => voice.lang.startsWith('en'));
                
                setSelectedVoice(preferredVoice);
            };

            // Voices may not be loaded immediately
            loadVoices();
            speechSynthesis.addEventListener('voiceschanged', loadVoices);

            return () => {
                speechSynthesis.removeEventListener('voiceschanged', loadVoices);
            };
        }
    }, []);

    // Split text into words for highlighting
    const prepareText = useCallback((text) => {
        if (!text) return [];
        
        // Split by sentences first, then words, keeping punctuation
        const sentences = text.split(/([.!?]+)/).filter(Boolean);
        const words = [];
        
        sentences.forEach(sentence => {
            const sentenceWords = sentence.trim().split(/(\s+)/).filter(word => word.trim());
            words.push(...sentenceWords);
        });
        
        return words.filter(word => word.trim().length > 0);
    }, []);

    // Start reading
    const startReading = useCallback((text) => {
        if (!isSupported || !text) return;

        // Stop any current speech
        speechSynthesis.cancel();
        
        // Prepare words for highlighting
        wordsRef.current = prepareText(text);
        setCurrentWordIndex(0);
        
        // Create utterance
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = speechRate;
        utterance.pitch = 1.1; // Slightly higher pitch for children
        utterance.volume = 0.9;
        
        if (selectedVoice) {
            utterance.voice = selectedVoice;
        }

        // Word boundary events for highlighting
        let wordIndex = 0;
        utterance.addEventListener('boundary', (event) => {
            if (event.name === 'word') {
                setCurrentWordIndex(wordIndex);
                wordIndex++;
            }
        });

        utterance.addEventListener('start', () => {
            setIsPlaying(true);
            setIsPaused(false);
        });

        utterance.addEventListener('end', () => {
            setIsPlaying(false);
            setIsPaused(false);
            setCurrentWordIndex(0);
        });

        utterance.addEventListener('error', (event) => {
            console.error('Speech synthesis error:', event);
            setIsPlaying(false);
            setIsPaused(false);
        });

        utteranceRef.current = utterance;
        speechSynthesis.speak(utterance);
    }, [isSupported, selectedVoice, speechRate, prepareText]);

    // Pause reading
    const pauseReading = useCallback(() => {
        if (speechSynthesis.speaking && !speechSynthesis.paused) {
            speechSynthesis.pause();
            setIsPaused(true);
        }
    }, []);

    // Resume reading
    const resumeReading = useCallback(() => {
        if (speechSynthesis.paused) {
            speechSynthesis.resume();
            setIsPaused(false);
        }
    }, []);

    // Stop reading
    const stopReading = useCallback(() => {
        speechSynthesis.cancel();
        setIsPlaying(false);
        setIsPaused(false);
        setCurrentWordIndex(0);
    }, []);

    // Change reading speed
    const changeSpeed = useCallback((newRate) => {
        setSpeechRate(newRate);
        
        // If currently reading, restart with new rate
        if (isPlaying && utteranceRef.current) {
            const currentText = utteranceRef.current.text;
            stopReading();
            setTimeout(() => startReading(currentText), 100);
        }
    }, [isPlaying, startReading, stopReading]);

    // Change voice
    const changeVoice = useCallback((voice) => {
        setSelectedVoice(voice);
        
        // If currently reading, restart with new voice
        if (isPlaying && utteranceRef.current) {
            const currentText = utteranceRef.current.text;
            stopReading();
            setTimeout(() => startReading(currentText), 100);
        }
    }, [isPlaying, startReading, stopReading]);

    return {
        // State
        isSupported,
        isPlaying,
        isPaused,
        currentWordIndex,
        speechRate,
        voices,
        selectedVoice,
        words: wordsRef.current,
        
        // Actions
        startReading,
        pauseReading,
        resumeReading,
        stopReading,
        changeSpeed,
        changeVoice
    };
};