/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from './lib/firebase';
import { generateRecipe, Recipe } from './services/gemini';
import IngredientInput from './components/IngredientInput';
import RecipeCard from './components/RecipeCard';
import SavedRecipes from './components/SavedRecipes';
import Auth from './components/Auth';
import { ChefHat, Loader2, Sparkles, Utensils, ArrowRight, Bookmark, Settings, Heart, History, X, Sun, Moon, Clock, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SAVORY_PANTRY, SWEET_PANTRY } from './constants';

type AppMode = 'savory' | 'sweet';
type AppTheme = 'modern' | 'iridescent';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSaved, setShowSaved] = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);
  const [appMode, setAppMode] = useState<AppMode>('savory');
  const [favorites, setFavorites] = useState<Recipe[]>([]);
  const [quickHistory, setQuickHistory] = useState<Recipe[]>([]);
  const [pantryFilter, setPantryFilter] = useState('');

  const savoryParticles = React.useMemo(() => {
    return [...Array(45)].map((_, i) => ({
      left: `${Math.random() * 100}%`,
      size: `${Math.random() * 60 + 15}px`,
      duration: `${Math.random() * 15 + 10}s`,
      delay: `-${Math.random() * 15}s`,
      opacity: Math.random() * 0.2 + 0.1
    }));
  }, []);

  const sweetParticles = React.useMemo(() => {
    return [...Array(35)].map((_, i) => ({
      left: `${Math.random() * 100}%`,
      size: `${Math.random() * 40 + 15}px`,
      duration: `${Math.random() * 15 + 10}s`,
      delay: `-${Math.random() * 15}s`,
      opacity: Math.random() * 0.2 + 0.15
    }));
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
    });

    // Load initial data
    setFavorites(JSON.parse(localStorage.getItem('fridge_chef_favorites') || '[]'));
    setQuickHistory(JSON.parse(localStorage.getItem('fridge_chef_history') || '[]'));

    // Listen for favorite changes
    const handleFavChange = () => {
      setFavorites(JSON.parse(localStorage.getItem('fridge_chef_favorites') || '[]'));
    };
    window.addEventListener('favoritesChanged', handleFavChange);

    return () => {
      unsubscribe();
      window.removeEventListener('favoritesChanged', handleFavChange);
    };
  }, []);

  // Reset ingredients and recipe when switching modes
  useEffect(() => {
    setIngredients([]);
    setRecipe(null);
    setPantryFilter('');
    setError('');
  }, [appMode]);

  const handleGenerate = async () => {
    if (ingredients.length === 0) {
      setError('Add some items first, Chef!');
      return;
    }
    
    setLoading(true);
    setError('');
    setShowSaved(false);
    setShowFavorites(false);
    try {
      const result = await generateRecipe(ingredients, appMode);
      setRecipe(result);
      
      // Update quick history (last 5)
      const currentHistory = JSON.parse(localStorage.getItem('fridge_chef_history') || '[]');
      const newHistory = [result, ...currentHistory.filter((r: Recipe) => r.title !== result.title)].slice(0, 5);
      setQuickHistory(newHistory);
      localStorage.setItem('fridge_chef_history', JSON.stringify(newHistory));

    } catch (err: any) {
      console.error(err);
      setError('The souffle collapsed! (Something went wrong, please try again)');
    } finally {
      setLoading(false);
    }
  };

  const selectSavedRecipe = (saved: Recipe) => {
    setRecipe(saved);
    setShowSaved(false);
    setShowFavorites(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={`min-h-screen font-sans selection:bg-orange-200 selection:text-orange-900 relative overflow-x-hidden transition-colors duration-1000`}>
      {/* Background Layers for smooth transition */}
      <motion.div 
        initial={false}
        animate={{ opacity: appMode === 'savory' ? 1 : 0 }}
        transition={{ duration: 1.2, ease: "easeInOut" }}
        className="fixed inset-0 z-[-1] bg-savory-mist"
      />
      <motion.div 
        initial={false}
        animate={{ opacity: appMode === 'sweet' ? 1 : 0 }}
        transition={{ duration: 1.2, ease: "easeInOut" }}
        className="fixed inset-0 z-[-1] bg-sweet-pink"
      />

      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <motion.div 
          initial={false}
          animate={{ opacity: appMode === 'savory' ? 1 : 0 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          {savoryParticles.map((particle, i) => (
            <div 
              key={`savory-${i}`}
              className="savory-bubble"
              style={{
                left: particle.left,
                width: particle.size,
                height: particle.size,
                animation: `float ${particle.duration} linear infinite`,
                animationDelay: particle.delay,
                opacity: particle.opacity
              }}
            />
          ))}
        </motion.div>
        <motion.div 
          initial={false}
          animate={{ opacity: appMode === 'sweet' ? 1 : 0 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          {sweetParticles.map((particle, i) => (
            <div 
              key={`sweet-${i}`}
              className="sugar-bubble"
              style={{
                left: particle.left,
                width: particle.size,
                height: particle.size,
                animation: `float ${particle.duration} linear infinite`,
                animationDelay: particle.delay,
                opacity: particle.opacity
              }}
            />
          ))}
        </motion.div>
      </div>

      {/* Header */}
      <header className={`sticky top-0 z-40 px-8 py-4 border-b transition-all duration-500 bg-white/80 backdrop-blur-md border-gray-100 shadow-sm shadow-black/5`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button 
            onClick={() => {
              setRecipe(null);
              setShowSaved(false);
              setShowFavorites(false);
            }}
            className="flex items-center gap-3 group"
          >
            <div className={`p-2.5 rounded-2xl border-2 border-white shadow-md flex items-center justify-center group-hover:scale-110 transition-transform relative overflow-hidden ${
              appMode === 'sweet' ? 'bg-pink-300' : 'bg-[#FF6B00]'
            }`}>
              {/* Decorative Corner Light */}
              <div className={`absolute -top-3 -right-3 w-8 h-8 rounded-full blur-lg opacity-80 transition-colors duration-500 ${
                appMode === 'sweet' ? 'bg-pink-100' : 'bg-orange-200'
              }`} />
              <ChefHat className={`relative z-10 transition-colors duration-500 ${appMode === 'sweet' ? 'text-pink-900' : 'text-white'}`} size={24} />
            </div>
            <h1 className="text-xl md:text-2xl font-black text-gray-900 tracking-tight hidden sm:block">
              Fridge Chef
            </h1>
          </button>
          
          <div className="flex items-center gap-3 sm:gap-6">
            <button
              onClick={() => setShowFavorites(!showFavorites)}
              className={`p-2 rounded-xl transition-all ${
                showFavorites ? 'bg-red-50 text-red-500 ring-2 ring-red-100' : 'text-gray-400 hover:bg-gray-50'
              }`}
              title="Favorites"
            >
              <Heart size={22} fill={showFavorites ? 'currentColor' : 'none'} />
            </button>

            <button
              onClick={() => setShowSaved(!showSaved)}
              className={`p-2 rounded-xl transition-all ${
                showSaved ? 'bg-orange-50 text-orange-600 ring-2 ring-orange-100' : 'text-gray-400 hover:bg-gray-50'
              }`}
              title="History"
            >
              <History size={22} />
            </button>

            <div className="w-[1px] h-6 bg-gray-100 mx-1 hidden sm:block" />

            <Auth user={user} onAuthChange={setUser} />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12 md:py-16 space-y-20">
        <AnimatePresence mode="wait">
          {showSaved ? (
            <motion.section
              key="history"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8 max-w-5xl mx-auto"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-black text-gray-900 leading-tight">Your Recipe History</h2>
                  <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest mt-1">Stored securely in the cloud</p>
                </div>
                <button 
                  onClick={() => setShowSaved(false)}
                  className="bg-white px-6 py-2 rounded-xl border-2 border-orange-500 text-orange-500 font-black text-sm hover:bg-orange-50 transition-all"
                >
                  Back to Kitchen
                </button>
              </div>
              {user ? (
                <SavedRecipes user={user} onSelect={selectSavedRecipe} />
              ) : (
                <div className="text-center py-20 bg-white rounded-[2rem] border-2 border-dashed border-gray-100">
                  <p className="text-gray-400 font-bold mb-4">Please sign in to see your cloud history</p>
                  <Auth user={user} onAuthChange={setUser} />
                </div>
              )}
            </motion.section>
          ) : showFavorites ? (
            <motion.section
              key="favorites"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8 max-w-5xl mx-auto"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-black text-gray-900 leading-tight">Your Favorites</h2>
                  <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest mt-1">Saved on this device</p>
                </div>
                <button 
                  onClick={() => setShowFavorites(false)}
                  className="bg-white px-6 py-2 rounded-xl border-2 border-red-500 text-red-500 font-black text-sm hover:bg-red-50 transition-all"
                >
                  Back to Kitchen
                </button>
              </div>
              
              {favorites.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {favorites.map((fav, i) => (
                    <motion.div
                      key={fav.title + i}
                      onClick={() => selectSavedRecipe(fav)}
                      className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <h3 className="font-serif font-black text-2xl text-gray-900 leading-tight group-hover:text-red-500 transition-colors">{fav.title}</h3>
                        <Heart size={20} className="text-red-500" fill="currentColor" />
                      </div>
                      <div className="flex items-center gap-4 text-xs font-black text-gray-400 uppercase tracking-widest">
                        <div className="flex items-center gap-1.5 bg-gray-50 px-2 py-1 rounded-lg">
                          <Clock size={12} className="text-orange-500" />
                          <span>{fav.timeToCook}</span>
                        </div>
                        <div className="flex items-center gap-1.5 bg-gray-50 px-2 py-1 rounded-lg">
                          <Utensils size={12} className="text-orange-500" />
                          <span>{fav.ingredients.length} items</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 bg-white rounded-[2rem] border-2 border-dashed border-red-100">
                  <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Heart size={32} />
                  </div>
                  <p className="text-gray-400 font-bold">No favorites yet. Click the heart on any recipe to save it here!</p>
                </div>
              )}
            </motion.section>
          ) : recipe ? (
            <motion.section
              key="recipe-view"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="pb-24"
            >
              <RecipeCard 
                recipe={recipe} 
                user={user} 
                onBack={() => setRecipe(null)}
              />
              
              <div className="mt-12 text-center">
                <button
                  id="view-other-ingredients"
                  onClick={() => {
                    setRecipe(null);
                  }}
                  className="text-orange-600 font-bold hover:text-orange-700 underline underline-offset-4"
                >
                  Change Ingredients
                </button>
              </div>
            </motion.section>
          ) : (
            <motion.div
              key={`kitchen-${appMode}`}
              initial={{ opacity: 0, x: appMode === 'sweet' ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: appMode === 'sweet' ? -20 : 20 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              className="space-y-16"
            >
              {/* Mode Switcher - Middle Top */}
              <div className="flex justify-center mb-4">
                <div className="bg-white/80 backdrop-blur-md p-1.5 rounded-[20px] shadow-xl shadow-black/5 border border-white flex items-center gap-1 relative">
                  <button
                    onClick={() => setAppMode('savory')}
                    className={`px-8 py-2.5 rounded-[14px] text-xs font-black uppercase tracking-widest transition-all relative z-10 ${
                      appMode === 'savory' 
                        ? 'text-white shadow-sm' 
                        : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    Savory
                    {appMode === 'savory' && (
                      <motion.div
                        layoutId="active-pill"
                        className="absolute inset-0 bg-[#FF6B00] rounded-[14px] z-[-1]"
                        transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                      />
                    )}
                  </button>
                  <button
                    onClick={() => setAppMode('sweet')}
                    className={`px-8 py-2.5 rounded-[14px] text-xs font-black uppercase tracking-widest transition-all relative z-10 ${
                      appMode === 'sweet' 
                        ? 'text-white shadow-sm' 
                        : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    Sweet
                    {appMode === 'sweet' && (
                      <motion.div
                        layoutId="active-pill"
                        className="absolute inset-0 bg-pink-400 rounded-[14px] z-[-1]"
                        transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                      />
                    )}
                  </button>
                </div>
              </div>

              {/* Hero Section */}
              <section className="text-center space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/50 border border-white rounded-full mb-4">
                  <Sparkles size={14} className={appMode === 'sweet' ? 'text-pink-500' : 'text-orange-500'} />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                    {appMode === 'sweet' ? 'The Sweet Side of Life' : 'Professional Savory Meals'}
                  </span>
                </div>
                <h2 className="text-4xl md:text-6xl font-black text-gray-900 leading-[1.1] tracking-tighter">
                  {appMode === 'sweet' ? "What's for" : "What's in your"} <br />
                  <span className={`${appMode === 'sweet' ? 'text-pink-200' : 'text-orange-500'} font-black`}>
                    {appMode === 'sweet' ? 'Dessert' : 'Fridge'}
                  </span> today?
                </h2>
                
                <p className="text-sm text-gray-400 font-bold uppercase tracking-[0.4em] max-w-md mx-auto leading-relaxed">
                  {appMode === 'sweet' ? 'Transform pantry staples into magic treats!' : 'Add your ingredients and let the Chef work his magic!'}
                </p>
              </section>

              {/* Quick Add Pantry Section */}
              <section className="space-y-6">
                <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] text-center">
                  Quick Add Pantry
                </h3>
                
                {/* Pantry Filter Search Bar */}
                <div className="max-w-md mx-auto mb-8">
                  <div className="relative group">
                    <Search 
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-orange-500 transition-colors" 
                      size={18} 
                    />
                    <input
                      type="text"
                      placeholder="Filter ingredients..."
                      value={pantryFilter}
                      onChange={(e) => setPantryFilter(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-2xl py-4 sm:py-3 pl-12 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-sm placeholder:text-gray-300"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:flex sm:flex-wrap justify-center gap-3 max-w-4xl mx-auto">
                  {(appMode === 'sweet' ? SWEET_PANTRY : SAVORY_PANTRY)
                    .filter(item => item.name.toLowerCase().includes(pantryFilter.toLowerCase()))
                    .map((item) => (
                      <motion.button
                        key={item.name}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        initial={false}
                        animate={{
                          scale: ingredients.includes(item.name) ? 1.05 : 1,
                        }}
                        onClick={() => {
                          if (ingredients.includes(item.name)) {
                            setIngredients(ingredients.filter(i => i !== item.name));
                          } else {
                            setIngredients([...ingredients, item.name]);
                          }
                        }}
                        className={`flex items-center gap-3 px-4 py-3.5 sm:px-5 sm:py-2.5 rounded-2xl font-bold text-sm transition-all border-2 relative overflow-hidden ${
                          ingredients.includes(item.name)
                            ? appMode === 'sweet'
                              ? 'bg-pink-300 border-pink-300 text-pink-900 shadow-lg shadow-pink-300/20'
                              : 'bg-[#FF6B00] border-[#FF6B00] text-white shadow-lg shadow-orange-500/20'
                            : 'bg-white border-gray-100 text-gray-600 hover:border-gray-200 shadow-sm'
                        }`}
                      >
                        {/* Decorative Corner Light */}
                        <div className={`absolute -top-4 -right-4 w-12 h-12 rounded-full blur-xl opacity-40 transition-all ${
                          appMode === 'sweet' ? 'bg-pink-400' : 'bg-orange-400'
                        }`} />
                        
                        <span className={`text-xl sm:text-lg transition-all relative z-10 ${ingredients.includes(item.name) ? 'brightness-[10] scale-110' : ''}`}>{item.icon}</span>
                        <span className="truncate relative z-10">{item.name}</span>
                      </motion.button>
                    ))}
                </div>
            </section>


              {/* Input Section */}
              <section className="w-full max-w-2xl mx-auto">
              <div className="bg-white p-8 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.04)] border border-gray-50/50">
                <IngredientInput 
                  ingredients={ingredients} 
                  setIngredients={setIngredients}
                  mode={appMode}
                />

                {error && (
                  <p className="mt-4 text-red-500 font-bold text-center text-sm px-4 py-2 bg-red-50 rounded-xl">
                    {error}
                  </p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10">
                {/* Sticky Mobile Button Container */}
                <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur-lg border-t border-gray-100 sm:relative sm:bottom-auto sm:bg-transparent sm:border-0 sm:p-0 z-50">
                  <button
                    id="generate-recipe-btn"
                    onClick={handleGenerate}
                    disabled={loading || ingredients.length === 0}
                    className={`px-10 py-5 rounded-3xl font-black text-xl flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed w-full shadow-xl ${
                      appMode === 'sweet'
                        ? 'bg-pink-400 text-white shadow-pink-400/20'
                        : 'bg-[#FF6B00] text-white shadow-orange-500/20 hover:bg-orange-600'
                    }`}
                  >
                    {loading ? (
                      <Loader2 className="animate-spin" size={24} />
                    ) : (
                      <ChefHat size={24} />
                    )}
                    Generate Recipe
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-4 w-full sm:w-auto pb-24 sm:pb-0">
                  <button
                    onClick={() => {
                      setIngredients([]);
                      setRecipe(null);
                    }}
                    disabled={ingredients.length === 0}
                    className="px-8 py-4 bg-white text-gray-900 rounded-3xl font-black text-lg shadow-xl shadow-black/5 hover:bg-gray-50 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed border border-white/50 w-full sm:w-auto"
                  >
                    Clear Fridge
                  </button>
                </div>
              </div>
            </section>
          </motion.div>
        )}
      </AnimatePresence>
    </main>

      {/* Footer */}
      <footer className="bg-gray-900 py-12 px-6 text-center print:hidden">
        <div className="flex justify-center gap-2 mb-4">
          <ChefHat className="text-orange-500" />
          <span className="font-black text-white text-xl">Fridge Chef</span>
        </div>
        <p className="text-gray-500 font-medium">© 2026 Crafted with ❤️ for your stomach.</p>
      </footer>
    </div>
  );
}
