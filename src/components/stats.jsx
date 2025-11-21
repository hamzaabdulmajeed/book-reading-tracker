import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { format, parseISO, eachDayOfInterval } from 'date-fns';

export default function Stats({ books, readingLogs }) {
  const totalBooks = books.length;
  const completedBooks = books.filter(b => b.status === 'completed').length;
  const readingBooks = books.filter(b => b.status === 'reading').length;
  const totalPagesRead = books.reduce((sum, book) => sum + (book.currentPages || 0), 0);
  
  const daysWithLogs = new Set(readingLogs.map(log => log.date)).size;
  const avgPagesPerDay = daysWithLogs > 0 ? Math.round(totalPagesRead / daysWithLogs) : 0;

  const statusData = [
    { name: 'To Read', value: books.filter(b => b.status === 'to-read').length },
    { name: 'Reading', value: readingBooks },
    { name: 'Completed', value: completedBooks }
  ].filter(item => item.value > 0);

  const COLORS = ['#94a3b8', '#3b82f6', '#10b981'];

  const prepareLineChartData = () => {
    const today = new Date();
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(today.getDate() - 30);

    const dateRange = eachDayOfInterval({ start: thirtyDaysAgo, end: today });
    
    const dataMap = {};
    dateRange.forEach(date => {
      const dateKey = format(date, 'yyyy-MM-dd');
      dataMap[dateKey] = { date: format(date, 'MMM dd'), pages: 0 };
    });

    readingLogs.forEach(log => {
      if (dataMap[log.date]) {
        dataMap[log.date].pages += log.pagesRead;
      }
    });

    return Object.values(dataMap);
  };

  const prepareMonthlyData = () => {
    const monthlyMap = {};

    readingLogs.forEach(log => {
      try {
        const date = parseISO(log.date);
        const monthKey = format(date, 'MMM yyyy');
        
        if (!monthlyMap[monthKey]) {
          monthlyMap[monthKey] = { month: monthKey, pages: 0, count: 0 };
        }
        monthlyMap[monthKey].pages += log.pagesRead;
        monthlyMap[monthKey].count += 1;
      } catch (error) {
        console.error('Error parsing date:', log.date);
      }
    });

    return Object.values(monthlyMap).sort((a, b) => {
      return new Date(a.month) - new Date(b.month);
    });
  };

  const lineChartData = prepareLineChartData();
  const monthlyData = prepareMonthlyData();

  return (
    <div className="space-y-6">      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="text-3xl mb-2">📚</div>
          <div className="text-2xl font-bold text-gray-800">{totalBooks}</div>
          <div className="text-sm text-gray-600">Total Books</div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="text-3xl mb-2">✅</div>
          <div className="text-2xl font-bold text-green-600">{completedBooks}</div>
          <div className="text-sm text-gray-600">Books Completed</div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="text-3xl mb-2">📖</div>
          <div className="text-2xl font-bold text-blue-600">{totalPagesRead}</div>
          <div className="text-sm text-gray-600">Pages Read</div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="text-3xl mb-2">📊</div>
          <div className="text-2xl font-bold text-purple-600">{avgPagesPerDay}</div>
          <div className="text-sm text-gray-600">Avg Pages/Day</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {lineChartData.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              Daily Reading (Last 30 Days)
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={lineChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 12 }}
                  interval="preserveStartEnd"
                />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="pages" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  name="Pages Read"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {statusData.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              Books by Status
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {monthlyData.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">
            Monthly Reading Progress
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="pages" fill="#10b981" name="Pages Read" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {readingLogs.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {readingLogs
              .sort((a, b) => new Date(b.date) - new Date(a.date))
              .slice(0, 5)
              .map((log, index) => (
                <div key={index} className="flex justify-between items-center border-b pb-2">
                  <div>
                    <div className="font-semibold text-gray-800">{log.bookTitle}</div>
                    <div className="text-sm text-gray-600">{log.date}</div>
                  </div>
                  <div className="text-blue-600 font-bold">{log.pagesRead} pages</div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}