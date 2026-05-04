import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, where, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { Recipe } from '../services/gemini';
import { Trash2, ExternalLink, ChefHat, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SavedRecipesProps {
  user: User;
  onSelect: (recipe: Recipe) => void;
}

interface SavedRecipeDoc extends Recipe {
  id: string;
  createdAt: any;
}

export default function SavedRecipes({ user, onSelect }: SavedRecipesProps) {
  const [recipes, setRecipes] = useState<SavedRecipeDoc[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'recipes'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as SavedRecipeDoc[];
      setRecipes(docs);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user.uid]);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteDoc(doc(db, 'recipes', id));
    } catch (err) {
      console.error('Error deleting recipe:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <ChefHat className="animate-bounce text-orange-400" size={48} />
      </div>
    );
  }

  if (recipes.length === 0) {
    return (
      <div className="text-center py-12 border-2 border-dashed border-orange-200 rounded-3xl bg-orange-50/30">
        <p className="text-gray-500 font-medium">No saved recipes yet. Start cooking, Chef!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <AnimatePresence>
        {recipes.map((recipe) => (
          <motion.div
            key={recipe.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onClick={() => onSelect(recipe)}
            className="group bg-white p-5 rounded-2xl border border-orange-100 hover:border-orange-300 hover:shadow-lg transition-all cursor-pointer relative"
          >
            <div className="flex justify-between items-start mb-3">
              <h4 className="font-black text-gray-800 text-lg leading-tight group-hover:text-orange-600 transition-colors">
                {recipe.title}
              </h4>
              <button
                onClick={(e) => handleDelete(recipe.id, e)}
                className="text-gray-300 hover:text-red-500 transition-colors p-1"
                title="Delete Recipe"
              >
                <Trash2 size={16} />
              </button>
            </div>
            
            <div className="flex items-center gap-3 text-xs font-bold text-gray-400">
              <div className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded-md">
                <Calendar size={12} />
                <span>{recipe.createdAt?.toDate ? recipe.createdAt.toDate().toLocaleDateString() : 'Just now'}</span>
              </div>
              <div className="flex items-center gap-1">
                <ChefHat size={12} className="text-orange-400" />
                <span>{recipe.ingredients.length} items</span>
              </div>
            </div>

            <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
              <ExternalLink size={18} className="text-orange-500" />
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
