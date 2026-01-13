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
  Bell,
  Settings,
  LogOut,
  LayoutGrid,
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

interface TrendItem {
  name: string
  delta: number
  discussions: number
  status: 'Trending' | 'Stable'
}

const FALLBACK_TRENDS: TrendItem[] = [
  {
    name: 'Sustainable Fabrics',
    delta: 34,
    discussions: 1240,
    status: 'Trending',
  },
  {
    name: 'Oversized Silhouettes',
    delta: 28,
    discussions: 890,
    status: 'Trending',
  },
  {
    name: 'Minimalist Design',
    delta: 19,
    discussions: 750,
    status: 'Stable',
  },
  {
    name: 'Quiet Luxury',
    delta: 15,
    discussions: 620,
    status: 'Trending',
  },
]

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
  const [trendItems, setTrendItems] = useState<TrendItem[]>(FALLBACK_TRENDS)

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

  // Load trend ticker data
  useEffect(() => {
    const fetchTrends = async () => {
      try {
        const response = await fetch('/api/trends')
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        const trendData = await response.json()
        const mapped = (Array.isArray(trendData) ? trendData : []).map((item) => ({
          name: item.term,
          delta: Math.round(Number(item.momentum_pct) || 0),
          discussions: Math.round(Number(item.current_volume) || 0),
          status: item.state === 'TRENDING' ? 'Trending' : 'Stable',
        }))
        if (mapped.length > 0) {
          setTrendItems(mapped)
        }
      } catch (error) {
        console.error('Error loading trend data:', error)
      }
    }

    fetchTrends()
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
    <div className="min-h-screen bg-[#F4E8D8]">
      <div className="flex min-h-screen flex-col lg:flex-row">
        <aside className="hidden w-44 flex-col rounded-r-2xl border border-gray-200 bg-[#1F1F1F] px-3 py-4 text-white shadow-sm lg:flex">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#2C2C2C]">
              <LayoutGrid className="h-5 w-5 text-[#F1B34A]" />
            </div>
            <span className="text-sm font-semibold">Hued</span>
          </div>

          <div className="mt-10 space-y-2 text-xs font-semibold text-white/70">
            <button className="flex w-full items-center gap-2 rounded-xl bg-[#2C2C2C] px-3 py-2 text-white">
              <TrendingUp className="h-4 w-4 text-[#F1B34A]" />
              Dashboard
            </button>
            <button className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-white/60 hover:text-white">
              <Clock className="h-4 w-4" />
              Analytics
            </button>
          </div>

          <div className="mt-auto space-y-2 text-xs font-semibold text-white/60">
            <button className="flex w-full items-center gap-2 rounded-xl px-3 py-2 hover:text-white">
              <Settings className="h-4 w-4" />
              Settings
            </button>
            <button className="flex w-full items-center gap-2 rounded-xl px-3 py-2 hover:text-white">
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </aside>

        <main className="flex-1 px-2 py-2 lg:px-3 lg:py-2 text-[11px]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-8 w-full rounded-full border border-gray-200 bg-white/90 pl-8 pr-3 text-[11px] font-semibold text-gray-700 shadow-sm outline-none transition focus:border-gray-300"
              />
            </div>

            <div className="flex items-center gap-2">
              <button className="grid h-7 w-7 place-items-center rounded-full bg-white/90 text-gray-600 shadow-sm">
                <Bell className="h-3 w-3" />
              </button>
              <button className="grid h-7 w-7 place-items-center rounded-full bg-white/90 text-gray-600 shadow-sm">
                <RefreshCw className="h-3 w-3" />
              </button>
              <button className="grid h-7 w-7 place-items-center rounded-full bg-white/90 text-gray-600 shadow-sm">
                <Download className="h-3 w-3" />
              </button>
              <div className="h-7 w-7 rounded-full border border-gray-200 bg-[#E9B9A0]" />
            </div>
          </div>

          <div className="mt-2 flex flex-wrap gap-2">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="h-7 rounded-full border border-gray-200 bg-white/90 px-3 text-[10px] font-semibold text-gray-700 shadow-sm"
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
              className="h-7 rounded-full border border-gray-200 bg-white/90 px-3 text-[10px] font-semibold text-gray-700 shadow-sm"
            >
              <option value="All">All Sources</option>
              {sources.map((source) => (
                <option key={source} value={source}>
                  {source}
                </option>
              ))}
            </select>
          </div>

          {/* Trend Ticker */}
          <section className="mt-2 rounded-2xl border border-gray-200 bg-[#2C2C2C] px-4 py-3 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-white">
                <TrendingUp className="h-4 w-4 text-[#F1B34A]" />
                <h2 className="text-sm font-semibold">Fashion Trend Ticker</h2>
              </div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#F1B34A]">
                Live
              </span>
            </div>
            <div className="mt-2 grid grid-flow-col auto-cols-[80%] gap-2 overflow-x-auto pb-2 sm:auto-cols-[calc((100%-8px)/2)] lg:auto-cols-[calc((100%-16px)/3)]">
              {trendItems.map((item) => (
                <div
                  key={item.name}
                  className="min-w-0 rounded-xl bg-[#3A3A3A] px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                >
                  <p className="text-[10px] font-semibold text-white">{item.name}</p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="whitespace-nowrap text-[9px] font-semibold text-white/70">
                      <span className="text-[#6EE7B7]">+{item.delta}%</span>
                      <span className="mx-2 text-white/30">|</span>
                      {item.discussions.toLocaleString()} discussions
                    </div>
                    <span
                      className={[
                        'rounded-full px-2 py-0.5 text-[10px] font-bold',
                        item.status === 'Trending'
                          ? 'bg-[#F1B34A] text-[#2B2B2B]'
                          : 'bg-[#60A5FA] text-[#0F172A]',
                      ].join(' ')}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Key Metrics */}
          <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-4">
            <div className="card !p-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold text-gray-500">Total Time Spent</p>
                  <p className="text-base font-bold text-gray-900">
                    {totalMetrics.avgTimeSpent.toFixed(1)}m
                  </p>
                </div>
                <div className="grid h-8 w-8 place-items-center rounded-xl bg-[#F1B34A]/20">
                  <Clock className="h-3.5 w-3.5 text-[#C97D1A]" />
                </div>
              </div>
            </div>

            <div className="card !p-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold text-gray-500">Total Upvotes</p>
                  <p className="text-base font-bold text-gray-900">
                    {totalMetrics.totalUpvotes.toLocaleString()}
                  </p>
                </div>
                <div className="grid h-8 w-8 place-items-center rounded-xl bg-[#F1B34A]/20">
                  <ThumbsUp className="h-3.5 w-3.5 text-[#C97D1A]" />
                </div>
              </div>
            </div>

            <div className="card !p-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold text-gray-500">Trending Issues</p>
                  <p className="text-base font-bold text-gray-900">{topTopicsByTime.length}</p>
                </div>
                <div className="grid h-8 w-8 place-items-center rounded-xl bg-[#F1B34A]/20">
                  <TrendingUp className="h-3.5 w-3.5 text-[#C97D1A]" />
                </div>
              </div>
            </div>

            <div className="card !p-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold text-gray-500">Active Topics</p>
                  <p className="text-base font-bold text-gray-900">
                    {totalMetrics.totalContent}
                  </p>
                </div>
                <div className="grid h-8 w-8 place-items-center rounded-xl bg-[#F1B34A]/20">
                  <Eye className="h-3.5 w-3.5 text-[#C97D1A]" />
                </div>
              </div>
            </div>
          </div>

          {/* Engagement Trends + Category Performance */}
          <div className="mt-2 grid grid-cols-1 gap-2 lg:grid-cols-2">
            <div className="card">
              <h3 className="text-[11px] font-semibold text-gray-900 mb-2">
                Engagement Trends
              </h3>
              <div className="h-36">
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
                      dot={{ r: 5, fill: '#6BC7B2' }}
                      activeDot={{ r: 7 }}
                    />

                    <Line
                      type="monotone"
                      dataKey="upvotes"
                      name="Upvotes"
                      stroke="#F3A43B"
                      strokeWidth={3}
                      dot={{ r: 5, fill: '#F3A43B' }}
                      activeDot={{ r: 7 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <h3 className="text-[11px] font-semibold text-gray-900 mb-2">
                Category Performance
              </h3>
              <div className="h-36">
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
                      height={90}
                      fontSize={11}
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
          </div>

          {/* Most Time Spent */}
          <div className="mt-2 card !p-3">
            <h3 className="text-[11px] font-semibold text-gray-900 mb-2">
              Most Time Spent on Topics
            </h3>

            <div className="space-y-2">
              {topTopicsByTime.map((t) => (
                <div key={t.topic} className="flex items-start gap-4">
                  <div className="w-40">
                    <p className="text-[11px] font-semibold text-gray-900">{t.topic}</p>
                  </div>

                  <div className="flex-1 pt-1.5">
                    <div className="h-2 w-full rounded-full bg-gray-100 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(2, t.pct)}%`,
                          background: 'linear-gradient(90deg, #F9AA31 0%, #F27A5D 100%)',
                        }}
                      />
                    </div>
                  </div>

                  <div className="w-20 text-right">
                    <p className="text-[#F27A5D] font-semibold text-sm">
                      {t.pct.toFixed(0)}%
                    </p>
                    <p className="text-[10px] text-gray-700">
                      {Math.round(t.totalMinutes).toLocaleString()}m
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Most Upvoted + Source Distribution */}
          <div className="mt-2 grid grid-cols-1 gap-2 lg:grid-cols-2">
            <div className="card">
              <h3 className="text-[11px] font-semibold text-gray-900 mb-2">
                Most Upvoted Fashion Discussions
              </h3>

              <div className="flex flex-col gap-2">
                {topUpvoted.slice(0, 4).map((item, index) => (
                  <div
                    key={index}
                    className="flex flex-col sm:flex-row justify-between items-start sm:items-center rounded-xl bg-white/80 p-2 shadow-sm transition-all duration-200 hover:shadow-md"
                  >
                    <div className="text-[11px] font-medium text-gray-900 mb-2 sm:mb-0">
                      {item.Category}
                    </div>

                    <div className="flex gap-3 text-[10px] text-gray-600">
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

              <button className="mt-3 w-full rounded-xl bg-[#1E1E1E] py-1.5 text-[11px] font-semibold text-white transition-all hover:bg-black">
                View All Discussions
              </button>
            </div>

            <div className="card">
              <h3 className="text-[11px] font-semibold text-gray-900 mb-2">
                Content Source Distribution
              </h3>
              <div className="h-36">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="45%"
                      outerRadius={75}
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
        </main>
      </div>
    </div>
  )
}
