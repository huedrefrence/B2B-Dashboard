'use client'

import { useState, useEffect } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts'
import {
  Search,
  TrendingUp,
  Clock,
  ThumbsUp,
  Eye,
  Download,
  RefreshCw,
} from 'lucide-react'

interface ContentData {
  Category: string
  URL: string
  Source: string
  Time_Spent_Minutes: number
  Upvotes: number
  Views: number
  Engagement_Score: number
  Content_Type: string
  Difficulty_Level: string
  Trending_Score: number
}

const SOURCE_COLORS: Record<string, string> = {
  Substack: '#E67E67', // salmon
  TikTok: '#F1B34A', // gold
  Instagram: '#77CBB8', // teal
}

const fmtPct = (p: number) => {
  const val = p * 100
  const rounded = Math.round(val)
  return Math.abs(val - rounded) < 0.05 ? `${rounded}%` : `${val.toFixed(1)}%`
}

const renderInsideLabel = ({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  percent,
}: any) => {
  const RADIAN = Math.PI / 180
  const r = innerRadius + (outerRadius - innerRadius) * 0.58
  const x = cx + r * Math.cos(-midAngle * RADIAN)
  const y = cy + r * Math.sin(-midAngle * RADIAN)

  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      dominantBaseline="central"
      fill="#fff"
      fontWeight={700}
      fontSize={18}
    >
      {fmtPct(percent)}
    </text>
  )
}

export default function Dashboard() {
  const [data, setData] = useState<ContentData[]>([])
  const [filteredData, setFilteredData] = useState<ContentData[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedSource, setSelectedSource] = useState('All')
  const [isLoading, setIsLoading] = useState(true)
  const [categories, setCategories] = useState<string[]>([])
  const [sources, setSources] = useState<string[]>([])

  // Function to fetch metadata (categories and sources)
  const fetchMetadata = async () => {
    try {
      const response = await fetch('/api/stats')
      if (response.ok) {
        const metadata = await response.json()
        setCategories(metadata.categories || [])
        setSources(metadata.sources || [])
      }
    } catch (error) {
      console.error('Error loading metadata:', error)
    }
  }

  // Function to fetch data with filters
  const fetchData = async (search = '', category = 'All', source = 'All') => {
    try {
      setIsLoading(true)

      const params = new URLSearchParams()
      if (search.trim()) params.append('search', search.trim())
      if (category !== 'All') params.append('category', category)
      if (source !== 'All') params.append('source', source)

      const url = `/api/data${params.toString() ? '?' + params.toString() : ''}`
      const response = await fetch(url)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const newData = await response.json()
      setData(newData)
      setFilteredData(newData)
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // Load initial data and metadata
  useEffect(() => {
    fetchMetadata()
    fetchData()
  }, [])

  // Handle search and filter changes
  useEffect(() => {
    fetchData(searchTerm, selectedCategory, selectedSource)
  }, [searchTerm, selectedCategory, selectedSource])

  // Calculate aggregated data for charts
  const categoryStats = categories.map((category) => {
    const categoryData = filteredData.filter((item) => item.Category === category)
    return {
      category,
      avgTimeSpent:
        categoryData.length > 0
          ? categoryData.reduce((sum, item) => sum + item.Time_Spent_Minutes, 0) /
            categoryData.length
          : 0,
      totalUpvotes: categoryData.reduce((sum, item) => sum + item.Upvotes, 0),
      totalViews: categoryData.reduce((sum, item) => sum + item.Views, 0),
      avgEngagement:
        categoryData.length > 0
          ? categoryData.reduce((sum, item) => sum + item.Engagement_Score, 0) /
            categoryData.length
          : 0,
      count: categoryData.length,
    }
  })

  // total minutes across all content
  const totalTimeAll = filteredData.reduce(
    (sum, item) => sum + item.Time_Spent_Minutes,
    0
  )

  // top topics (categories) by total time spent
  const topTopicsByTime = [...categoryStats]
    .map((c) => {
      const totalMinutes = filteredData
        .filter((x) => x.Category === c.category)
        .reduce((sum, x) => sum + x.Time_Spent_Minutes, 0)

      const pct = totalTimeAll > 0 ? (totalMinutes / totalTimeAll) * 100 : 0

      return {
        topic: c.category,
        totalMinutes,
        pct,
      }
    })
    .sort((a, b) => b.totalMinutes - a.totalMinutes)
    .slice(0, 4)

  const topUpvoted = [...filteredData]
    .sort((a, b) => b.Upvotes - a.Upvotes)
    .slice(0, 10)

  const sourceDistribution = sources.map((source) => {
    const sourceData = filteredData.filter((item) => item.Source === source)
    return {
      source,
      count: sourceData.length,
      percentage:
        filteredData.length > 0
          ? (sourceData.length / filteredData.length) * 100
          : 0,
    }
  })

  // ✅ Order slices to match your target screenshot:
  // Instagram at top-right, TikTok bottom, Substack left
  const PIE_ORDER = ['Instagram', 'TikTok', 'Substack']
  const pieData = PIE_ORDER.map((name) => sourceDistribution.find((d) => d.source === name))
    .filter(Boolean) as typeof sourceDistribution

  // ✅ Legend order to match your target screenshot
  const LEGEND_ORDER = ['Substack', 'TikTok', 'Instagram']
  const legendData = LEGEND_ORDER.map((name) => sourceDistribution.find((d) => d.source === name))
    .filter(Boolean) as typeof sourceDistribution

  const totalMetrics = {
    totalContent: filteredData.length,
    avgTimeSpent:
      filteredData.length > 0
        ? filteredData.reduce((sum, item) => sum + item.Time_Spent_Minutes, 0) /
          filteredData.length
        : 0,
    totalUpvotes: filteredData.reduce((sum, item) => sum + item.Upvotes, 0),
    totalViews: filteredData.reduce((sum, item) => sum + item.Views, 0),
  }

  // Engagement trend sample data (swap later with real data)
  const engagementTrendData = [
    { day: 'Mon', timeSpent: 220, upvotes: 35 },
    { day: 'Tue', timeSpent: 310, upvotes: 55 },
    { day: 'Wed', timeSpent: 280, upvotes: 45 },
    { day: 'Thu', timeSpent: 360, upvotes: 70 },
    { day: 'Fri', timeSpent: 520, upvotes: 95 },
    { day: 'Sat', timeSpent: 480, upvotes: 80 },
    { day: 'Sun', timeSpent: 330, upvotes: 60 },
  ]

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-primary-600" />
          <p className="text-gray-600">Loading dashboard data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#FDF9F0]">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Fashion Dashboard</h1>
              <p className="text-gray-600 mt-1">
                Business Intelligence for Fashion Content Analytics
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <button className="btn-secondary flex items-center">
                <Download className="h-4 w-4 mr-2" />
                Export Data
              </button>
              <button className="btn-primary flex items-center">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filters */}
        <div className="mb-8">
          <div className="card">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search categories, sources, or content types..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="input-field pl-10"
                  />
                </div>
              </div>
              <div className="flex gap-4">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="input-field"
                >
                  <option value="All">All Categories</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <select
                  value={selectedSource}
                  onChange={(e) => setSelectedSource(e.target.value)}
                  className="input-field"
                >
                  <option value="All">All Sources</option>
                  {sources.map((source) => (
                    <option key={source} value={source}>
                      {source}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="metric-card">
            <div className="flex items-center">
              <div className="p-2 bg-primary-100 rounded-lg">
                <Clock className="h-6 w-6 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg. Time Spent</p>
                <p className="text-2xl font-bold text-gray-900">
                  {totalMetrics.avgTimeSpent.toFixed(1)}m
                </p>
              </div>
            </div>
          </div>

          <div className="metric-card">
            <div className="flex items-center">
              <div className="p-2 bg-secondary-100 rounded-lg">
                <ThumbsUp className="h-6 w-6 text-secondary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Upvotes</p>
                <p className="text-2xl font-bold text-gray-900">
                  {totalMetrics.totalUpvotes.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          <div className="metric-card">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <Eye className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Views</p>
                <p className="text-2xl font-bold text-gray-900">
                  {totalMetrics.totalViews.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          <div className="metric-card">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Content</p>
                <p className="text-2xl font-bold text-gray-900">
                  {totalMetrics.totalContent}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Category Performance */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Category Performance
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryStats}>
                  <defs>
                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F9AA31" />
                      <stop offset="100%" stopColor="#F27A5D" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="category"
                    angle={-45}
                    textAnchor="end"
                    height={100}
                    fontSize={12}
                  />
                  <YAxis />
                  <Tooltip />
                  <Bar
                    dataKey="avgTimeSpent"
                    fill="url(#barGradient)"
                    name="Avg Time (min)"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* ✅ Source Distribution (updated to match target screenshot) */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Content Source Distribution
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="45%"
                    outerRadius={110}
                    dataKey="count"
                    labelLine={false}
                    label={renderInsideLabel}
                    stroke="none"
                    isAnimationActive={false}
                  >
                    {pieData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={SOURCE_COLORS[entry.source] ?? '#CBD5E1'}
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={(_, __, props: any) => [
                      `${props?.payload?.percentage?.toFixed?.(1) ?? ''}%`,
                      'Share',
                    ]}
                    contentStyle={{
                      backgroundColor: '#fff',
                      borderRadius: '12px',
                      border: '1px solid #F1F5F9',
                      boxShadow: '0 10px 30px rgba(0,0,0,0.10)',
                    }}
                  />

                  <Legend
                    verticalAlign="bottom"
                    align="left"
                    iconType="square"
                    payload={legendData.map((d) => ({
                      value: d.source,
                      type: 'square',
                      color: SOURCE_COLORS[d.source] ?? '#CBD5E1',
                    }))}
                    wrapperStyle={{ paddingLeft: 8, paddingBottom: 6 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Top Content Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Most Time Spent on Topics */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">
              Most Time Spent on Topics
            </h3>

            <div className="space-y-6">
              {topTopicsByTime.map((t) => (
                <div key={t.topic} className="flex items-start gap-6">
                  <div className="w-60">
                    <p className="text-gray-900 font-semibold">{t.topic}</p>
                  </div>

                  <div className="flex-1 pt-2">
                    <div className="h-3 w-full rounded-full bg-gray-100 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(2, t.pct)}%`,
                          background: 'linear-gradient(90deg, #F9AA31 0%, #F27A5D 100%)',
                        }}
                      />
                    </div>
                  </div>

                  <div className="w-28 text-right">
                    <p className="text-[#F27A5D] font-semibold text-lg">
                      {t.pct.toFixed(0)}%
                    </p>
                    <p className="text-gray-700">
                      {Math.round(t.totalMinutes).toLocaleString()}m
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Most Upvoted */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Most Upvoted Fashion Discussions
            </h3>

            <div className="flex flex-col gap-4">
              {topUpvoted.slice(0, 6).map((item, index) => (
                <div
                  key={index}
                  className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-[#FFFDF8] rounded-xl shadow-sm p-4 hover:shadow-md transition-all duration-200"
                >
                  <div className="text-gray-900 font-medium mb-2 sm:mb-0">
                    {item.Category}
                  </div>

                  <div className="flex gap-6 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <span>{item.Upvotes} upvotes</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span>{item.Views} interactions</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button className="mt-6 w-full bg-black text-white py-3 rounded-xl font-medium hover:bg-gray-900 transition-all">
              View All Discussions
            </button>
          </div>
        </div>

        {/* Engagement Trends */}
        <div className="mt-8">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Engagement Trends
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={engagementTrendData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />

                  <XAxis
                    dataKey="day"
                    tick={{ fill: '#6B7280' }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    tick={{ fill: '#6B7280' }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFCF7',
                      borderRadius: '12px',
                      border: 'none',
                      boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
                    }}
                    labelStyle={{ fontWeight: 600, color: '#111827' }}
                  />

                  <Line
                    type="monotone"
                    dataKey="timeSpent"
                    name="Time Spent (min)"
                    stroke="#6BC7B2"
                    strokeWidth={3}
                    dot={{ r: 7, fill: '#6BC7B2' }}
                    activeDot={{ r: 9 }}
                  />

                  <Line
                    type="monotone"
                    dataKey="upvotes"
                    name="Upvotes"
                    stroke="#F3A43B"
                    strokeWidth={3}
                    dot={{ r: 7, fill: '#F3A43B' }}
                    activeDot={{ r: 9 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
