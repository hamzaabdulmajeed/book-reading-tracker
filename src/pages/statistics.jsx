import { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/authContext';
import Navbar from '../components/navbar';
import Stats from '../components/stats';

export default function Statistics() {
  const [books, setBooks] = useState([]);
  const [readingLogs, setReadingLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();

  useEffect(() => {
    async function fetchData() {
      if (!currentUser) return;

      try {
        const booksRef = collection(db, `users/${currentUser.uid}/books`);
        const booksSnapshot = await getDocs(booksRef);
        const booksData = booksSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setBooks(booksData);


        const allLogs = [];
        for (const book of booksData) {
          const logsRef = collection(db, `users/${currentUser.uid}/books/${book.id}/readingLogs`);
          const logsSnapshot = await getDocs(logsRef);
          const logs = logsSnapshot.docs.map(doc => ({
            id: doc.id,
            bookId: book.id,
            bookTitle: book.title,
            ...doc.data()
          }));
          allLogs.push(...logs);
        }
        setReadingLogs(allLogs);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setLoading(false);
      }
    }

    fetchData();
  }, [currentUser]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading statistics...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Reading Statistics</h1>
          <p className="text-gray-600">Visualize your reading journey</p>
        </div>

        {books.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <span className="text-6xl">📊</span>
            <h3 className="mt-4 text-xl font-semibold text-gray-800">No data yet</h3>
            <p className="mt-2 text-gray-600">Add some books and log your progress to see statistics</p>
          </div>
        ) : (
          <Stats books={books} readingLogs={readingLogs} />
        )}
      </div>
    </div>
  );
}