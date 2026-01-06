import React from 'react';

const StoryCard = ({ story, onDelete, onRead }) => (
  <div className="bg-white p-5 rounded-xl shadow border border-indigo-50 hover:shadow-md transition-shadow relative group">
    <button 
      onClick={() => onDelete(story.id)} 
      className="absolute top-2 right-2 text-gray-300 hover:text-red-500 transition-colors p-1"
      title="Delete story"
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
      </svg>
    </button>
    
    <div className="flex justify-between items-center mb-2">
      <span className="text-xs font-bold uppercase tracking-wider text-indigo-500 bg-indigo-50 px-2 py-1 rounded">
        Age {story.age}
      </span>
    </div>
    
    <h3 className="font-bold text-lg text-gray-800 mb-1 truncate capitalize">
      {story.title || story.theme}
    </h3>
    
    <button 
      onClick={() => onRead(story.content)} 
      className="text-indigo-600 text-sm font-semibold hover:underline"
    >
      Read Story Again →
    </button>
  </div>
);

const StoryLibrary = ({ library, loading, error, onDeleteStory, onReadStory }) => {
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this story?")) return;
    
    const result = await onDeleteStory(id);
    if (result.success) {
      // Optional: Show success message
      if (result.message) {
        alert(result.message);
      }
    } else {
      alert(result.error || "Could not delete the story.");
    }
  };

  const handleRead = (content) => {
    onReadStory(content);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <section className="mt-20">
        <h2 className="text-2xl font-bold text-indigo-900 mb-6 border-b-2 border-indigo-200 pb-2 flex items-center gap-2">
          📚 Your Saved Library
        </h2>
        <div className="text-center p-10">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-500">Loading your stories...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="mt-20">
        <h2 className="text-2xl font-bold text-indigo-900 mb-6 border-b-2 border-indigo-200 pb-2 flex items-center gap-2">
          📚 Your Saved Library
        </h2>
        <div className="text-center p-10 border-2 border-dashed border-red-300 rounded-xl text-red-500 bg-red-50">
          {error}
        </div>
      </section>
    );
  }

  return (
    <section className="mt-20">
      <h2 className="text-2xl font-bold text-indigo-900 mb-6 border-b-2 border-indigo-200 pb-2 flex items-center gap-2">
        📚 Your Saved Library
      </h2>
      
      {library.length === 0 ? (
        <div className="text-center p-10 border-2 border-dashed border-gray-300 rounded-xl text-gray-400">
          Your library is empty. Generate and save your first story!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {library.map((story) => (
            <StoryCard
              key={story.id}
              story={story}
              onDelete={handleDelete}
              onRead={handleRead}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default StoryLibrary;