import React, { useState } from 'react';

const CharacterForm = ({ onSubmit, onCancel, initialCharacter = null, loading = false }) => {
  // Initialize form data based on initialCharacter
  const [formData, setFormData] = useState(() => {
    if (initialCharacter) {
      return {
        name: initialCharacter.name || '',
        description: initialCharacter.description || '',
        personality: initialCharacter.personality || '',
        appearance: initialCharacter.appearance || '',
        specialAbilities: initialCharacter.special_abilities || '',
        favoriteThings: initialCharacter.favorite_things || ''
      };
    }
    return {
      name: '',
      description: '',
      personality: '',
      appearance: '',
      specialAbilities: '',
      favoriteThings: ''
    };
  });

  // Reset form when initialCharacter changes
  React.useEffect(() => {
    if (initialCharacter) {
      setFormData({
        name: initialCharacter.name || '',
        description: initialCharacter.description || '',
        personality: initialCharacter.personality || '',
        appearance: initialCharacter.appearance || '',
        specialAbilities: initialCharacter.special_abilities || '',
        favoriteThings: initialCharacter.favorite_things || ''
      });
    } else {
      setFormData({
        name: '',
        description: '',
        personality: '',
        appearance: '',
        specialAbilities: '',
        favoriteThings: ''
      });
    }
  }, [initialCharacter]);

  const handleInputChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.name.trim()) {
      alert('Character name is required!');
      return;
    }
    
    if (!formData.description.trim()) {
      alert('Character description is required!');
      return;
    }
    
    console.log('Submitting character form with data:', formData);
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-xl border-t-4 border-purple-500">
      <h3 className="text-2xl font-bold text-purple-900 mb-6">
        {initialCharacter ? 'Edit Character' : 'Create New Character'} 🎭
      </h3>

      <div className="space-y-4">
        <div>
          <label className="block font-bold mb-2 text-purple-900">
            Character Name *
          </label>
          <input 
            required
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-400 outline-none"
            placeholder="e.g. Luna the Dragon"
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
          />
        </div>

        <div>
          <label className="block font-bold mb-2 text-purple-900">
            Description *
          </label>
          <textarea 
            required
            rows={3}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-400 outline-none resize-none"
            placeholder="e.g. A friendly young dragon who loves to explore magical forests"
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold mb-2 text-purple-900">
              Personality
            </label>
            <textarea 
              rows={2}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-400 outline-none resize-none"
              placeholder="e.g. Curious, brave, kind"
              value={formData.personality}
              onChange={(e) => handleInputChange('personality', e.target.value)}
            />
          </div>

          <div>
            <label className="block font-bold mb-2 text-purple-900">
              Appearance
            </label>
            <textarea 
              rows={2}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-400 outline-none resize-none"
              placeholder="e.g. Purple scales, golden eyes"
              value={formData.appearance}
              onChange={(e) => handleInputChange('appearance', e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold mb-2 text-purple-900">
              Special Abilities
            </label>
            <textarea 
              rows={2}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-400 outline-none resize-none"
              placeholder="e.g. Can breathe sparkles, flies very fast"
              value={formData.specialAbilities}
              onChange={(e) => handleInputChange('specialAbilities', e.target.value)}
            />
          </div>

          <div>
            <label className="block font-bold mb-2 text-purple-900">
              Favorite Things
            </label>
            <textarea 
              rows={2}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-400 outline-none resize-none"
              placeholder="e.g. Rainbow flowers, helping friends"
              value={formData.favoriteThings}
              onChange={(e) => handleInputChange('favoriteThings', e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="flex gap-3 mt-6">
        <button 
          type="submit" 
          disabled={loading} 
          className="flex-1 bg-purple-600 text-white font-bold py-3 rounded-xl hover:bg-purple-700 transition-all shadow-lg active:scale-95 disabled:bg-gray-400"
        >
          {loading ? "Creating Character..." : (initialCharacter ? "Update Character" : "Create Character")}
        </button>
        
        <button 
          type="button"
          onClick={onCancel}
          className="px-6 py-3 bg-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-300 transition-all"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default CharacterForm;