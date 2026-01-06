import React from 'react';
import StoryDisplay from '../components/StoryDisplay';
import { useStories } from '../hooks/useStories';

const StoryViewPage = ({ story, formData, onBackToOptions }) => {
  const { saveStory } = useStories();

  const handleSaveStory = async (title) => {
    const storyData = {
      title,
      theme: formData?.theme || 'Untitled',
      age: formData?.age || 5,
      content: story,
      characterId: formData?.selectedCharacter?.id || null
    };
    
    const result = await saveStory(storyData);
    if (result.success) {
      alert(result.message);
    } else {
      alert(result.error);
    }
  };

  return (
    <div className="min-h-screen bg-amber-50 font-sans text-gray-900">
      {/* Header with Navigation */}
      <header className="bg-white border-b border-indigo-100 sticky top-0 z-40 shadow-sm">
        <div className="max-w-4xl mx-auto p-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button 
              onClick={onBackToOptions}
              className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800 font-semibold transition-colors"
            >
              ← Back to Options
            </button>
            <div className="hidden md:block text-gray-400">|</div>
            <div className="hidden md:block text-sm text-gray-600">
              <span className="font-medium">Theme:</span> {formData?.theme || 'N/A'} • 
              <span className="font-medium ml-2">Age:</span> {formData?.age || 'N/A'} • 
              <span className="font-medium ml-2">Tone:</span> {formData?.tone || 'N/A'}
            </div>
          </div>
        </div>
      </header>

      {/* Story Content */}
      <main className="pt-4">
        <div className="max-w-4xl mx-auto p-4 md:p-8">
          <StoryDisplay 
            story={story}
            onSave={handleSaveStory}
          />
        </div>
      </main>
    </div>
  );
};

export default StoryViewPage;