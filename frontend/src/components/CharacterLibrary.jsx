import React, { useState } from 'react';
import CharacterForm from './CharacterForm';

const CharacterCard = ({ character, onEdit, onDelete, onSelect, isSelected = false }) => (
  <div className={`bg-white p-5 rounded-xl shadow border transition-all hover:shadow-md relative group ${
    isSelected ? 'ring-2 ring-purple-500 border-purple-300' : 'border-purple-50'
  }`}>
    {onSelect && (
      <div className="absolute top-3 left-3">
        <input
          type="radio"
          checked={isSelected}
          onChange={() => onSelect(character)}
          className="w-4 h-4 text-purple-600"
        />
      </div>
    )}
    
    <button 
      onClick={() => onDelete(character.id)} 
      className="absolute top-2 right-2 text-gray-300 hover:text-red-500 transition-colors p-1"
      title="Delete character"
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
      </svg>
    </button>

    <div className={`${onSelect ? 'mt-6' : 'mt-2'}`}>
      <h3 className="font-bold text-lg text-purple-800 mb-2 truncate">
        {character.name}
      </h3>
      
      <p className="text-gray-600 text-sm mb-3 line-clamp-2">
        {character.description}
      </p>

      {character.personality && (
        <p className="text-xs text-purple-600 mb-2">
          <span className="font-semibold">Personality:</span> {character.personality}
        </p>
      )}

      <div className="flex gap-2 mt-3">
        <button 
          onClick={() => onEdit(character)} 
          className="text-purple-600 text-sm font-semibold hover:underline"
        >
          Edit →
        </button>
        
        {onSelect && (
          <button 
            onClick={() => onSelect(character)}
            className="text-purple-600 text-sm font-semibold hover:underline"
          >
            {isSelected ? 'Selected ✓' : 'Select →'}
          </button>
        )}
      </div>
    </div>
  </div>
);

const CharacterLibrary = ({ 
  characters, 
  loading, 
  error, 
  onCreateCharacter, 
  onUpdateCharacter, 
  onDeleteCharacter,
  onSelectCharacter = null,
  selectedCharacter = null,
  selectionMode = false
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingCharacter, setEditingCharacter] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this character?")) return;
    
    const result = await onDeleteCharacter(id);
    if (!result.success) {
      alert(result.error || "Could not delete the character.");
    }
  };

  const handleEdit = (character) => {
    setEditingCharacter(character);
    setShowForm(true);
  };

  const handleFormSubmit = async (formData) => {
    setFormLoading(true);
    
    let result;
    if (editingCharacter) {
      result = await onUpdateCharacter(editingCharacter.id, formData);
    } else {
      result = await onCreateCharacter(formData);
    }

    setFormLoading(false);

    if (result.success) {
      alert(result.message);
      setShowForm(false);
      setEditingCharacter(null);
    } else {
      alert(result.error);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingCharacter(null);
  };

  if (showForm) {
    return (
      <CharacterForm
        onSubmit={handleFormSubmit}
        onCancel={handleCancel}
        initialCharacter={editingCharacter}
        loading={formLoading}
      />
    );
  }

  if (loading) {
    return (
      <div className="text-center p-10">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
        <p className="mt-4 text-gray-500">Loading your characters...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-10 border-2 border-dashed border-red-300 rounded-xl text-red-500 bg-red-50">
        <h3 className="font-bold mb-2">Character Loading Error</h3>
        <p className="text-sm mb-4">{error}</p>
        <p className="text-xs text-gray-600">
          Check the browser console for more details. Make sure the backend server is running on port 5000.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-purple-900 border-b-2 border-purple-200 pb-2 flex items-center gap-2">
          🎭 {selectionMode ? 'Select a Character' : 'Your Characters'}
        </h2>
        
        <button 
          onClick={() => setShowForm(true)}
          className="bg-purple-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-purple-700 transition-all shadow-lg"
        >
          + New Character
        </button>
      </div>

      {selectionMode && selectedCharacter && (
        <div className="mb-4 p-3 bg-purple-50 rounded-lg border border-purple-200">
          <p className="text-sm text-purple-700">
            <span className="font-semibold">Selected:</span> {selectedCharacter.name}
          </p>
        </div>
      )}

      {characters.length === 0 ? (
        <div className="text-center p-10 border-2 border-dashed border-gray-300 rounded-xl text-gray-400">
          No characters created yet. Create your first character to bring stories to life!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {characters.map((character) => (
            <CharacterCard
              key={character.id}
              character={character}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onSelect={onSelectCharacter}
              isSelected={selectedCharacter?.id === character.id}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CharacterLibrary;