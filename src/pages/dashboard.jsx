import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/authContext';
import Navbar from '../components/navbar';
import BookForm from '../components/bookForm';
import BookList from '../components/bookList';

export default function Dashboard() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const { currentUser } = useAuth();

  useEffect(() => {
    if (!currentUser) return;

    const booksRef = collection(db, `users/${currentUser.uid}/books`);
    const q = query(booksRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const booksData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setBooks(booksData);
      setLoading(false);
    }, (error) => {
      console.error('Error fetching books:', error);
      setLoading(false);
    });

    return unsubscribe;
  }, [currentUser]);

  const handleEdit = (book) => {
    setEditingBook(book);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingBook(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">My Books</h1>
          <p className="text-gray-600">Track your reading journey</p>
        </div>

        <div className="mb-6">
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition font-semibold shadow-md"
          >
            {showForm ? '✕ Cancel' : '+ Add New Book'}
          </button>
        </div>

        {showForm && (
          <div className="mb-8">
            <BookForm 
              editingBook={editingBook} 
              onClose={handleCloseForm}
            />
          </div>
        )}

        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading your books...</p>
          </div>
        )}

        {!loading && books.length === 0 && (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <span className="text-6xl">📚</span>
            <h3 className="mt-4 text-xl font-semibold text-gray-800">No books yet</h3>
            <p className="mt-2 text-gray-600">Start by adding your first book!</p>
          </div>
        )}

        {!loading && books.length > 0 && (
          <BookList books={books} onEdit={handleEdit} />
        )}
      </div>
    </div>
  );
}