import { useState, useMemo } from "react";
import {
  Activity,
  Plus,
  DollarSign,
  Utensils,
  TrendingUp,
  AlertCircle,
  Loader2,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const Dashboard = () => {
  const [entry, setEntry] = useState("");
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const dailyGoal = 3200;

  // -- Calculations --
  const totalCalories = useMemo(() => {
    return history.reduce((acc, item) => acc + (item.calories || 0), 0);
  }, [history]);

  const totalSpent = useMemo(() => {
    return history.reduce((acc, item) => acc + (item.cost || 0), 0);
  }, [history]);

  const progressPercentage = useMemo(() => {
    return Math.min((totalCalories / dailyGoal) * 100, 100);
  }, [totalCalories, dailyGoal]);

  const chartData = useMemo(() => {
    return [...history].reverse().map((item) => ({
      time: new Date(item.id).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      calories: item.calories || 0,
      item: item.item,
    }));
  }, [history]);

  // -- Handlers --
  const handleInputChange = (e) => setEntry(e.target.value);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!entry.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("http://localhost:3001/api/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: entry }),
      });

      if (!response.ok)
        throw new Error("Failed to parse entry. Please try again.");

      const data = await response.json();
      setHistory((prev) => [{ ...data, id: Date.now() }, ...prev]); // Add new items to top
      setEntry("");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans p-6 md:p-12">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header Section */}
        <header className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-gray-200">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
              Nutrition & Expense Tracker
            </h1>
            <p className="text-gray-500 mt-1">
              AI-powered tracking for your health and budget.
            </p>
          </div>
          <div className="mt-4 md:mt-0 flex items-center space-x-2 bg-white px-4 py-2 rounded-full border border-gray-200 shadow-sm">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-sm font-medium text-gray-600">
              System Operational
            </span>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Calorie Card */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center space-x-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <Activity size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">
                Calories Today
              </p>
              <h3 className="text-2xl font-bold text-gray-900">
                {totalCalories.toLocaleString()}{" "}
                <span className="text-sm font-normal text-gray-400">
                  / {dailyGoal}
                </span>
              </h3>
            </div>
          </div>

          {/* Spend Card */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center space-x-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
              <DollarSign size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Total Spent</p>
              <h3 className="text-2xl font-bold text-gray-900">
                ${totalSpent.toFixed(2)}
              </h3>
            </div>
          </div>

          {/* Progress Card */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-center space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-500">
                Daily Goal Progress
              </span>
              <span className="text-sm font-bold text-blue-600">
                {progressPercentage.toFixed(0)}%
              </span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2.5">
              <div
                className="bg-blue-600 h-2.5 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Main Interface Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Input Section (Left Column) */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Plus size={20} className="mr-2 text-gray-400" />
                Add New Entry
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="smart-input"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Smart Description
                  </label>
                  <textarea
                    id="smart-input"
                    rows={4}
                    value={entry}
                    onChange={handleInputChange}
                    placeholder="e.g., 'I bought a $12 salad with 400 calories and 30g protein'"
                    className="w-full bg-white text-gray-900 border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none text-sm placeholder:text-gray-400"
                    disabled={isLoading}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading || !entry.trim()}
                  className="w-full bg-gray-900 hover:bg-gray-800 text-white font-medium py-2.5 px-4 rounded-lg transition-colors flex justify-center items-center disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <>
                      <Loader2 size={18} className="animate-spin mr-2" />
                      Processing...
                    </>
                  ) : (
                    "Analyze & Add"
                  )}
                </button>

                {error && (
                  <div className="flex items-start p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                    <AlertCircle
                      size={16}
                      className="mt-0.5 mr-2 flex-shrink-0"
                    />
                    {error}
                  </div>
                )}
              </form>
            </div>

            {/* Helper Tip */}
            <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl">
              <h4 className="text-sm font-semibold text-blue-800 mb-1">
                Pro Tip
              </h4>
              <p className="text-sm text-blue-600">
                Be specific! Try "200g Greek Yogurt for $5" to get the most
                accurate macro and cost breakdown.
              </p>
            </div>
          </div>

          {/* History Section (Right Column - Wider) */}
          <div className="lg:col-span-2 space-y-6">
            {history.length > 0 && (
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <h3 className="text-lg font-semibold mb-4">Calorie Trend</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="item" />
                      <YAxis />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="calories"
                        stroke="#8884d8"
                        strokeWidth={2}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                  <TrendingUp size={20} className="mr-2 text-gray-400" />
                  Recent History
                </h2>
                <span className="text-xs font-medium px-2.5 py-1 bg-gray-100 text-gray-600 rounded-md">
                  {history.length} Items
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500 font-medium">
                      <th className="px-6 py-4">Item Name</th>
                      <th className="px-6 py-4">Category</th>
                      <th className="px-6 py-4 text-right">Cost</th>
                      <th className="px-6 py-4 text-right">Calories</th>
                      <th className="px-6 py-4 text-right">Protein</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {history.length > 0 ? (
                      history.map((item) => (
                        <tr
                          key={item.id}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">
                            {item.item}
                          </td>
                          <td className="px-6 py-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">
                              {item.category || "General"}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 text-right">
                            {item.cost != null
                              ? `$${item.cost.toFixed(2)}`
                              : "-"}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 text-right font-medium">
                            {item.calories != null ? item.calories : "-"}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 text-right">
                            {item.protein != null ? `${item.protein}g` : "-"}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="5"
                          className="px-6 py-12 text-center text-gray-400"
                        >
                          <div className="flex flex-col items-center justify-center">
                            <Utensils
                              size={48}
                              className="text-gray-200 mb-4"
                            />
                            <p className="text-base font-medium text-gray-500">
                              No entries yet
                            </p>
                            <p className="text-sm">
                              Use the smart input to track your first meal.
                            </p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
