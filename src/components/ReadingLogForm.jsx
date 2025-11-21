import { useState } from 'react';
import { collection, addDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/authContext';
import { format } from 'date-fns';

export default function ReadingLogForm({ book, onClose }) {
  const [pagesRead, setPagesRead] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { currentUser } = useAuth();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const pages = parseInt(pagesRead);
      
      if (pages <= 0) {
        setError('Please enter a valid number of pages');
        setLoading(false);
        return;
      }

      const newCurrentPages = (book.currentPages || 0) + pages;
      
      if (newCurrentPages > book.totalPages) {
        setError(`Cannot exceed total pages (${book.totalPages})`);
        setLoading(false);
        return;
      }

      const newProgress = Math.round((newCurrentPages / book.totalPages) * 100);
      
      let newStatus = book.status;
      if (newProgress >= 100) {
        newStatus = 'completed';
      } else if (newProgress > 0 && book.status === 'to-read') {
        newStatus = 'reading';
      }

      const logsRef = collection(db, `users/${currentUser.uid}/books/${book.id}/readingLogs`);
      await addDoc(logsRef, {
        date: format(new Date(), 'yyyy-MM-dd'),
        pagesRead: pages,
        notes: notes || '',
        createdAt: serverTimestamp()
      });

      const bookRef = doc(db, `users/${currentUser.uid}/books`, book.id);
      await updateDoc(bookRef, {
        currentPages: newCurrentPages,
        progressPercent: newProgress,
        status: newStatus,
        updatedAt: serverTimestamp()
      });

      setPagesRead('');
      setNotes('');
      onClose();
    } catch (error) {
      setError('Failed to log reading progress');
      console.error('Error logging progress:', error);
    }

    setLoading(false);
  }

  const remainingPages = book.totalPages - (book.currentPages || 0);

  return (
    <div className="bg-gray-50 rounded-lg p-4">
      <h4 className="font-semibold text-gray-800 mb-3">Log Reading Progress</h4>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded mb-3 text-sm">
          {error}
        </div>
      )}

      <p className="text-sm text-gray-600 mb-3">
        Remaining: <span className="font-semibold">{remainingPages} pages</span>
      </p>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-gray-700 text-sm font-bold mb-1">
            Pages Read Today *
          </label>
          <input
            type="number"
            value={pagesRead}
            onChange={(e) => setPagesRead(e.target.value)}
            required
            min="1"
            max={remainingPages}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
            placeholder={`Max: ${remainingPages}`}
          />
        </div>

        <div>
          <label className="block text-gray-700 text-sm font-bold mb-1">
            Notes (Optional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows="2"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
            placeholder="Your thoughts about today's reading..."
          />
        </div>

        <div className="flex space-x-2">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition text-sm font-semibold disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save Progress'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 transition text-sm font-semibold"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}