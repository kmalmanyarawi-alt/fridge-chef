import React, { useState, KeyboardEvent } from 'react';
import { X, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface IngredientInputProps {
  ingredients: string[];
  setIngredients: (ingredients: string[]) => void;
  mode?: 'savory' | 'sweet';
}

export default function IngredientInput({ ingredients, setIngredients, mode = 'savory' }: IngredientInputProps) {
  const [inputValue, setInputValue] = useState('');

  const addIngredient = () => {
    const trimmedValue = inputValue.trim();
    if (trimmedValue && !ingredients.includes(trimmedValue)) {
      setIngredients([...ingredients, trimmedValue]);
      setInputValue('');
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addIngredient();
    }
  };

  const removeIngredient = (index: number) => {
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  return (
    <div className="w-full">
      <div className="flex gap-4 mb-8 items-center">
        <div className="flex-1">
          <input
            id="ingredient-input"
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g. leftovers, secret spices..."
            className="w-full px-5 py-5 sm:py-4 bg-gray-50/50 border-2 border-transparent focus:bg-white focus:border-orange-500 focus:outline-none transition-all text-lg font-medium text-gray-800 placeholder:text-gray-300 rounded-2xl"
          />
        </div>
        <motion.button
          id="add-ingredient-btn"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={addIngredient}
          className={`w-16 h-16 sm:w-14 sm:h-14 rounded-2xl transition-all shadow-lg flex items-center justify-center flex-shrink-0 relative overflow-hidden ${
            mode === 'sweet'
              ? 'bg-pink-300 text-pink-900 shadow-pink-300/20 hover:bg-pink-400'
              : 'bg-[#FF6B00] text-white shadow-orange-500/20 hover:bg-orange-600'
          }`}
          aria-label="Add ingredient"
        >
          {/* Decorative Corner Light */}
          <div className={`absolute -top-4 -right-4 w-12 h-12 rounded-full blur-xl opacity-60 transition-all ${
            mode === 'sweet' ? 'bg-pink-200' : 'bg-orange-300'
          }`} />
          
          <Plus size={32} className="sm:size-[28px] relative z-10" strokeWidth={3} />
        </motion.button>
      </div>

      <div className="flex flex-wrap gap-4 min-h-[60px] p-6 bg-gray-50/30 rounded-3xl border border-dashed border-gray-100">
        <AnimatePresence>
          {ingredients.length === 0 ? (
            <span className="text-gray-300 text-lg font-bold flex items-center ml-2">No ingredients added yet...</span>
          ) : (
            ingredients.map((ingredient, index) => (
              <motion.div
                key={`${ingredient}-${index}`}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                id={`tag-${index}`}
                className={`px-6 py-3 rounded-2xl flex items-center gap-3 font-black text-lg shadow-md transition-colors ${
                  mode === 'sweet' ? 'bg-pink-300 text-pink-900' : 'bg-[#FF6B00] text-white'
                }`}
              >
                <span>{ingredient}</span>
                <button
                  id={`remove-${index}`}
                  onClick={() => removeIngredient(index)}
                  className="hover:rotate-90 transition-transform p-1"
                >
                  <X size={20} strokeWidth={3} />
                </button>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
