import React, { useState } from 'react';
import { auth } from '../lib/firebase';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signOut,
  User
} from 'firebase/auth';
import { LogIn, UserPlus, LogOut, Loader2, ChefHat } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AuthProps {
  user: User | null;
  onAuthChange: (user: User | null) => void;
}

export default function Auth({ user, onAuthChange }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);

  const googleProvider = new GoogleAuthProvider();

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      const result = await signInWithPopup(auth, googleProvider);
      onAuthChange(result.user);
      setShowModal(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isLogin) {
        const result = await signInWithEmailAndPassword(auth, email, password);
        onAuthChange(result.user);
      } else {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        onAuthChange(result.user);
      }
      setShowModal(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    onAuthChange(null);
  };

  if (user) {
    return (
      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-full border border-white/20">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          <span className="text-sm font-medium text-white truncate max-w-[150px]">
            {user.email}
          </span>
        </div>
        <button
          id="sign-out-btn"
          onClick={handleSignOut}
          className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl transition-all font-bold text-sm shadow-lg shadow-red-500/20"
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    );
  }

  return (
    <>
      <button
        id="open-auth-btn"
        onClick={() => setShowModal(true)}
        className="flex items-center gap-2 bg-white text-orange-600 border-2 border-orange-500 hover:bg-orange-50 px-6 py-1.5 rounded-full transition-all font-bold text-sm"
      >
        <LogIn size={18} />
        <span>Sign In</span>
      </button>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              id="auth-modal"
              className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="bg-orange-500 p-8 text-white text-center relative overflow-hidden">
                <div className="absolute top-0 left-0 p-4 opacity-10">
                  <ChefHat size={80} />
                </div>
                <h2 className="text-2xl font-black relative z-10">
                  {isLogin ? 'Welcome Back!' : 'Join the Brigade'}
                </h2>
                <p className="text-orange-100 text-sm mt-2 relative z-10">
                  {isLogin 
                    ? 'Log in to save your favorite fridge concoctions.' 
                    : 'Create an account and start cooking like a pro.'}
                </p>
              </div>

              <div className="p-8">
                {error && (
                  <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm rounded-r-lg">
                    {error}
                  </div>
                )}

                <form onSubmit={handleEmailAuth} className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="chef@kitchen.com"
                      className="w-full px-4 py-2 border-2 border-orange-100 rounded-xl focus:border-orange-500 outline-none transition-colors"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Password</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-4 py-2 border-2 border-orange-100 rounded-xl focus:border-orange-500 outline-none transition-colors"
                      required
                    />
                  </div>
                  <button
                    id="submit-auth-btn"
                    disabled={loading}
                    className="w-full bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-xl font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-orange-600/20"
                  >
                    {loading ? <Loader2 className="animate-spin" size={20} /> : (isLogin ? <LogIn size={20} /> : <UserPlus size={20} />)}
                    {isLogin ? 'Sign In' : 'Create Account'}
                  </button>
                </form>

                <div className="relative my-8">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-400">or continue with</span>
                  </div>
                </div>

                <button
                  id="google-signin-btn"
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-3 px-4 py-3 border-2 border-gray-100 hover:bg-gray-50 rounded-xl font-bold text-gray-700 transition-all"
                >
                  <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
                  Google Account
                </button>

                <p className="text-center mt-6 text-sm text-gray-500">
                  {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
                  <button
                    id="toggle-auth-btn"
                    onClick={() => setIsLogin(!isLogin)}
                    className="text-orange-600 font-bold hover:underline"
                  >
                    {isLogin ? 'Sign Up' : 'Log In'}
                  </button>
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
