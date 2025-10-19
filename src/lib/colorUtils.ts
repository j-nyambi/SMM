
// A list of predefined, vibrant Tailwind CSS color classes with dark mode support.
const colorPairs = [
  { background: '', text: 'text-red-600 dark:text-red-400', border: 'border-red-400 dark:border-red-600' },
  { background: '', text: 'text-yellow-600 dark:text-yellow-400', border: 'border-yellow-400 dark:border-yellow-600' },
  { background: '', text: 'text-green-600 dark:text-green-400', border: 'border-green-400 dark:border-green-600' },
  { background: '', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-400 dark:border-blue-600' },
  { background: '', text: 'text-indigo-600 dark:text-indigo-400', border: 'border-indigo-400 dark:border-indigo-600' },
  { background: '', text: 'text-purple-600 dark:text-purple-400', border: 'border-purple-400 dark:border-purple-600' },
  { background: '', text: 'text-pink-600 dark:text-pink-400', border: 'border-pink-400 dark:border-pink-600' },
  { background: '', text: 'text-orange-600 dark:text-orange-400', border: 'border-orange-400 dark:border-orange-600' },
  { background: '', text: 'text-teal-600 dark:text-teal-400', border: 'border-teal-400 dark:border-teal-600' },
  { background: '', text: 'text-cyan-600 dark:text-cyan-400', border: 'border-cyan-400 dark:border-cyan-600' },
  { background: '', text: 'text-rose-600 dark:text-rose-400', border: 'border-rose-400 dark:border-rose-600' },
  { background: '', text: 'text-fuchsia-600 dark:text-fuchsia-400', border: 'border-fuchsia-400 dark:border-fuchsia-600' },
  { background: '', text: 'text-violet-600 dark:text-violet-400', border: 'border-violet-400 dark:border-violet-600' },
  { background: '', text: 'text-sky-600 dark:text-sky-400', border: 'border-sky-400 dark:border-sky-600' },
  { background: '', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-400 dark:border-emerald-600' },
  { background: '', text: 'text-lime-600 dark:text-lime-400', border: 'border-lime-400 dark:border-lime-600' },
];

/**
 * Generates a consistent color class pair from a string.
 * @param str The input string (e.g., event name).
 * @returns A consistent color pair object from the predefined list.
 */
export function getEventColor(str: string): { background: string; text: string; border: string; } {
  if (!str) {
    // Return a default color if the string is empty
    return { background: '', text: 'text-gray-600 dark:text-gray-400', border: 'border-gray-300 dark:border-gray-600' };
  }

  // Simple hash function to get a number from the string
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }

  // Get a positive index
  const index = Math.abs(hash % colorPairs.length);
  
  return colorPairs[index];
}
