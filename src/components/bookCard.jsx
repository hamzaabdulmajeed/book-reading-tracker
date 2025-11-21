import { useState } from 'react';
import { doc, deleteDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/authContext';
import ReadingLogForm from './ReadingLogForm';
import ProgressBar from "./progressBar"

export default function BookCard({ book, onEdit }) {
  const [showLogForm, setShowLogForm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { currentUser } = useAuth();

  const statusColors = {
    'to-read': 'bg-gray-200 text-gray-800',
    'reading': 'bg-blue-200 text-blue-800',
    'completed': 'bg-green-200 text-green-800'
  };

  const statusLabels = {
    'to-read': 'To Read',
    'reading': 'Reading',
    'completed': 'Completed'
  };

  async function handleDelete() {
    if (!window.confirm('Are you sure you want to delete this book?')) {
      return;
    }

    setDeleting(true);
    try {
      const bookRef = doc(db, `users/${currentUser.uid}/books`, book.id);
      await deleteDoc(bookRef);
    } catch (error) {
      console.error('Error deleting book:', error);
      alert('Failed to delete book');
    }
    setDeleting(false);
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-800 mb-1">{book.title}</h3>
          <p className="text-gray-600">by {book.author}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[book.status]}`}>
          {statusLabels[book.status]}
        </span>
      </div>

      <div className="mb-4">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>{book.currentPages || 0} / {book.totalPages} pages</span>
          <span>{book.progressPercent || 0}%</span>
        </div>
        <ProgressBar progress={book.progressPercent || 0} />
      </div>

      <div className="flex space-x-2 mb-4">
        <button
          onClick={() => setShowLogForm(!showLogForm)}
          className="flex-1 bg-green-500 text-white py-2 px-4 rounded-lg hover:bg-green-600 transition text-sm font-medium"
        >
          {showLogForm ? 'Close' : '+ Log Progress'}
        </button>
        <button
          onClick={() => onEdit(book)}
          className="flex-1 bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition text-sm font-medium"
        >
          Edit
        </button>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="flex-1 bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 transition text-sm font-medium disabled:opacity-50"
        >
          {deleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>

      {showLogForm && (
        <div className="border-t pt-4">
          <ReadingLogForm 
            book={book} 
            onClose={() => setShowLogForm(false)}
          />
        </div>
      )}
    </div>
  );
}