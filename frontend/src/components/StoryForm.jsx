import React, { useState } from 'react';
import CharacterLibrary from './CharacterLibrary';
import { useCharacters } from '../hooks/useCharacters';

const StoryForm = ({ formData, onFormChange, onSubmit, loading }) => {
  const [showCharacterSelector, setShowCharacterSelector] = useState(false);
  const { characters, loading: charactersLoading, error: charactersError, createCharacter, updateCharacter, deleteCharacter } = useCharacters();
  const handleInputChange = (field, value) => {
    onFormChange({ ...formData, [field]: value });
  };

  const handleCharacterSelect = (character) => {
    onFormChange({ ...formData, selectedCharacter: character });
    setShowCharacterSelector(false);
  };

  const handleRemoveCharacter = () => {
    onFormChange({ ...formData, selectedCharacter: null });
  };

  if (showCharacterSelector) {
    return (
      <div className="bg-white p-6 rounded-2xl shadow-xl border-t-4 border-indigo-500">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-indigo-900">Choose Your Character</h3>
          <button 
            onClick={() => setShowCharacterSelector(false)}
            className="text-indigo-600 hover:text-indigo-800 font-semibold"
          >
            ← Back to Story Options
          </button>
        </div>
        
        <CharacterLibrary
          characters={characters}
          loading={charactersLoading}
          error={charactersError}
          onCreateCharacter={createCharacter}
          onUpdateCharacter={updateCharacter}
          onDeleteCharacter={deleteCharacter}
          onSelectCharacter={handleCharacterSelect}
          selectedCharacter={formData.selectedCharacter}
          selectionMode={true}
        />
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="bg-white p-6 rounded-2xl shadow-xl border-t-4 border-indigo-500">
      <div className="mb-4">
        <label className="block font-bold mb-2 text-indigo-900">
          What should the story be about?
        </label>
        <input 
          required
          className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
          placeholder="e.g. A tiny elephant who wants to fly..."
          value={formData.theme}
          onChange={(e) => handleInputChange('theme', e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block font-bold mb-2 text-indigo-900">Child's Age</label>
          <select 
            className="w-full p-3 border rounded-lg" 
            value={formData.age}
            onChange={(e) => handleInputChange('age', e.target.value)}
          >
            <option value="2-4">Preschoolers (Ages 2-4)</option>
            <option value="4-7">Early School-Age Kids (Ages 4-7)</option>
            <option value="8-12">The Independent Readers (Ages 8-12)</option>
          </select>
        </div>
        
        <div>
          <label className="block font-bold mb-2 text-indigo-900">Length</label>
          <select 
            className="w-full p-3 border rounded-lg" 
            value={formData.length}
            onChange={(e) => handleInputChange('length', e.target.value)}
          >
            <option value="short">Short (2 mins)</option>
            <option value="medium">Medium (5 mins)</option>
            <option value="long">Long (10 mins)</option>
          </select>
        </div>
      </div>

      <div className="mb-6">
        <label className="block font-bold mb-2 text-indigo-900">Story Tone</label>
        <select 
          className="w-full p-3 border rounded-lg bg-white"
          value={formData.tone}
          onChange={(e) => handleInputChange('tone', e.target.value)}
        >
          <option value="Whimsical">✨ Whimsical</option>
          <option value="Funny">😂 Funny</option>
          <option value="Educational">🧠 Educational</option>
          <option value="Calming">🌙 Calming</option>
          <option value="Spooky">👻 Spooky (Mild)</option>
        </select>
      </div>

      {/* Character Selection Section */}
      <div className="mb-6">
        <label className="block font-bold mb-2 text-indigo-900">Main Character (Optional)</label>
        
        {formData.selectedCharacter ? (
          <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h4 className="font-bold text-purple-800">{formData.selectedCharacter.name}</h4>
                <p className="text-sm text-purple-600 mt-1">{formData.selectedCharacter.description}</p>
              </div>
              <button
                type="button"
                onClick={handleRemoveCharacter}
                className="text-purple-500 hover:text-red-500 transition-colors ml-3"
                title="Remove character"
              >
                ✕
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowCharacterSelector(true)}
            className="w-full p-4 border-2 border-dashed border-purple-300 rounded-lg text-purple-600 hover:border-purple-400 hover:bg-purple-50 transition-all"
          >
            + Choose a Character (or create a new one)
          </button>
        )}
      </div>

      <button 
        type="submit" 
        disabled={loading} 
        className="w-full bg-indigo-600 text-white font-bold py-4 rounded-xl hover:bg-indigo-700 transition-all shadow-lg active:scale-95 disabled:bg-gray-400"
      >
        {loading ? "✨ Weaving the magic..." : "Generate Story"}
      </button>
    </form>
  );
};

export default StoryForm;