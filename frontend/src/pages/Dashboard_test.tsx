export default function Dashboard() {
  console.log('Dashboard component rendering...');

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
      <p className="text-gray-600 mt-4">Dashboard is loading successfully!</p>
      <div className="mt-8 p-4 bg-white rounded-lg shadow">
        <h2 className="text-lg font-semibold">Test Dashboard</h2>
        <p>If you can see this, the app is working!</p>
      </div>
    </div>
  );
}
