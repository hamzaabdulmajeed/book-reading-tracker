export default function ProgressBar({ progress }) {
  const getColor = () => {
    if (progress >= 75) return 'bg-green-500';
    if (progress >= 50) return 'bg-blue-500';
    if (progress >= 25) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
      <div
        className={`h-full ${getColor()} transition-all duration-500 ease-out rounded-full`}
        style={{ width: `${Math.min(progress, 100)}%` }}
      ></div>
    </div>
  );
}