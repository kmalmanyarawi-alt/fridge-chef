import React, { useState, useEffect } from 'react';
import { Clock, ChefHat, Info, Save, Check, Loader2, Utensils, Heart, ArrowRight } from 'lucide-react';
import { Recipe } from '../services/gemini';
import { motion } from 'motion/react';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { User } from 'firebase/auth';

interface RecipeCardProps {
  recipe: Recipe;
  user: User | null;
  onBack?: () => void;
}

export default function RecipeCard({ recipe, user, onBack }: RecipeCardProps) {
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    // Check if recipe is in favorites
    const favorites = JSON.parse(localStorage.getItem('fridge_chef_favorites') || '[]');
    const exists = favorites.some((f: Recipe) => f.title === recipe.title);
    setIsFavorite(exists);
  }, [recipe.title]);

  const toggleFavorite = () => {
    const favorites = JSON.parse(localStorage.getItem('fridge_chef_favorites') || '[]');
    let newFavorites;
    if (isFavorite) {
      newFavorites = favorites.filter((f: Recipe) => f.title !== recipe.title);
    } else {
      newFavorites = [...favorites, recipe];
    }
    localStorage.setItem('fridge_chef_favorites', JSON.stringify(newFavorites));
    setIsFavorite(!isFavorite);
    
    // Dispatch custom event to notify other components (like App)
    window.dispatchEvent(new Event('favoritesChanged'));
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await addDoc(collection(db, 'recipes'), {
        ...recipe,
        userId: user.uid,
        createdAt: serverTimestamp()
      });
      setSaved(true);
    } catch (err) {
      console.error('Error saving recipe:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      id="recipe-card"
      className="bg-white rounded-[32px] md:rounded-[40px] shadow-[0_40px_80px_rgba(0,0,0,0.06)] overflow-hidden border border-gray-50 p-5 md:p-8 w-[95%] md:w-full max-w-3xl mx-auto print:shadow-none print:border-0 print:p-0"
    >
      {onBack && (
        <button
          onClick={onBack}
          className="mb-8 flex items-center gap-2 text-gray-400 hover:text-orange-500 font-black uppercase tracking-widest text-[10px] transition-colors group print:hidden"
        >
          <ArrowRight className="rotate-180 group-hover:-translate-x-1 transition-transform" size={14} />
          Back to Kitchen
        </button>
      )}
      <div className="flex flex-col md:flex-row gap-6 md:gap-8 mb-8">
        {/* Recipe Image - Perfect Square */}
        <div className="flex-shrink-0 rounded-[16px] overflow-hidden aspect-square w-full max-w-[220px] shadow-2xl shadow-black/10 transition-transform hover:scale-[1.02] duration-500 bg-gray-50 flex items-center justify-center">
          <img 
            src={`https://image.pollinations.ai/prompt/${encodeURIComponent((recipe.imagePrompt || recipe.title) + ", square food photography, gourmet, professional lighting")}?width=512&height=512&nologo=true&seed=${recipe.title.length}`}
            alt={recipe.title}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
            loading="lazy"
          />
        </div>

        {/* Recipe Header */}
        <div className="flex-1 text-left py-1">
          <div className="flex items-start justify-between gap-3 mb-3">
            <h2 id="recipe-title" className="text-xl md:text-4xl font-serif font-black text-gray-900 leading-[1.1]">
              {recipe.title}
            </h2>
            <button
              onClick={toggleFavorite}
              className={`p-2.5 rounded-xl transition-all shadow-lg active:scale-95 flex-shrink-0 ${
                isFavorite 
                  ? 'bg-red-500 text-white shadow-red-200' 
                  : 'bg-white text-gray-400 hover:text-red-500 border border-gray-100 font-black'
              }`}
              title={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
            >
              <Heart size={20} fill={isFavorite ? "currentColor" : "none"} strokeWidth={2.5} />
            </button>
          </div>
          
          <div className="flex items-center justify-start gap-4 text-gray-400 font-bold uppercase tracking-widest text-[9px] mb-4">
            <div className="flex items-center gap-1.5">
              <Clock size={12} className="text-orange-500" />
              <span>{recipe.timeToCook}</span>
            </div>
            <div className="w-1 h-1 bg-gray-200 rounded-full" />
            <div className="flex items-center gap-1.5">
              <Utensils size={12} className="text-orange-500" />
              <span>{recipe.ingredients.length} Ingredients</span>
            </div>
          </div>

          {/* Chef's Note / Quote Box - Smaller */}
          <div className="bg-[#FFF4E6] border-l-[4px] border-orange-500 p-4 rounded-r-xl">
            <p className="text-base text-orange-900 font-serif italic leading-relaxed">
              "{recipe.chefNotes}"
            </p>
            <span className="block mt-1 text-orange-600 font-black uppercase tracking-widest text-[9px]">
              — Chef Flambé
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Ingredients */}
        <div className="md:col-span-4 space-y-4">
          <h3 className="text-[10px] font-black text-gray-900 uppercase tracking-[0.2em] mb-4">
            Ingredients
          </h3>
          <ul className="space-y-2">
            {recipe.ingredients.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-gray-600 text-sm font-medium pb-2 border-b border-gray-50">
                <span className="text-orange-500 font-bold">•</span>
                {item}
              </li>
            ))}
          </ul>
          
          <div className="pt-6 print:hidden">
            {user && (
              <button
                id="save-recipe-btn"
                onClick={handleSave}
                disabled={saving || saved}
                className={`w-full py-3 rounded-xl font-bold text-sm transition-all border-2 ${
                  saved 
                    ? 'bg-green-500 border-green-500 text-white' 
                    : 'bg-white border-orange-500 text-orange-500 hover:bg-orange-50'
                }`}
              >
                {saving ? <Loader2 className="animate-spin" size={16} /> : saved ? <Check size={16} /> : <Save size={16} />}
                <span>{saved ? 'Added to History' : 'Save Recipe'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Instructions */}
        <div className="md:col-span-8 space-y-6">
          <h3 className="text-[10px] font-black text-gray-900 uppercase tracking-[0.2em] mb-4">
            Preparation
          </h3>
          <div className="space-y-6">
            {recipe.instructions.map((step, i) => (
              <div key={i} className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-orange-500 text-white flex items-center justify-center rounded-full font-black text-sm shadow-lg shadow-orange-500/20">
                  {i + 1}
                </div>
                <p className="text-base text-gray-700 leading-relaxed font-medium pt-1">
                  {step}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
