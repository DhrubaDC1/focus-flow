import React, { useState, useEffect } from 'react';
import { Quote, RefreshCw } from 'lucide-react';

const QUOTES = [
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
  { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
  { text: "Success is not final, failure is not fatal: It is the courage to continue that counts.", author: "Winston Churchill" },
  { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
  { text: "Quality is not an act, it is a habit.", author: "Aristotle" },
  { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
  { text: "Simplicity is the ultimate sophistication.", author: "Leonardo da Vinci" },
  { text: "What we think, we become.", author: "Buddha" },
  { text: "All our dreams can come true, if we have the courage to pursue them.", author: "Walt Disney" },
  { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
  { text: "Everything you've ever wanted is on the other side of fear.", author: "George Addair" },
  { text: "Success usually comes to those who are too busy to be looking for it.", author: "Henry David Thoreau" },
  { text: "Don't be pushed around by the fears in your mind. Be led by the dreams in your heart.", author: "Roy T. Bennett" }
];

const QuoteWidget = () => {
  const [quote, setQuote] = useState(QUOTES[0]);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    // Random quote on mount
    setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
  }, []);

  const getNewQuote = () => {
    setIsAnimating(true);
    setTimeout(() => {
      let newQuote;
      do {
        newQuote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
      } while (newQuote === quote);
      setQuote(newQuote);
      setIsAnimating(false);
    }, 300); // Match transition duration
  };

  return (
    <div className="bg-white/50 dark:bg-gray-800/50 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 backdrop-blur-sm shadow-sm dark:shadow-none transition-colors">
      <div className="flex items-center justify-between mb-4 text-emerald-500 dark:text-emerald-400">
        <div className="flex items-center gap-2">
          <Quote size={20} className="transform scale-x-[-1]" />
          <h2 className="font-medium uppercase tracking-wider text-sm">Daily Inspiration</h2>
        </div>
        <button 
          onClick={getNewQuote}
          className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-gray-600 dark:hover:text-white"
          title="New Quote"
        >
          <RefreshCw size={16} className={isAnimating ? 'animate-spin' : ''} />
        </button>
      </div>

      <div className={`transition-opacity duration-300 ${isAnimating ? 'opacity-0' : 'opacity-100'}`}>
        <p className="text-lg text-gray-700 dark:text-gray-200 font-serif italic leading-relaxed mb-3">
          "{quote.text}"
        </p>
        <p className="text-sm text-gray-500 font-medium text-right">
          — {quote.author}
        </p>
      </div>
    </div>
  );
};

export default QuoteWidget;
