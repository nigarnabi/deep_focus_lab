'use client'

import { useEffect, useState, useCallback } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { format } from 'date-fns'

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899']

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [viewType, setViewType] = useState<'daily' | 'weekly'>('daily')

  const fetchAnalytics = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await fetch(
        `/api/analytics?type=${viewType}&date=${new Date().toISOString()}`
      )
      const data = await response.json()
      setAnalytics(data)
    } catch (error) {
      console.error('Failed to fetch analytics:', error)
    } finally {
      setIsLoading(false)
    }
  }, [viewType])

  useEffect(() => {
    fetchAnalytics()
  }, [viewType, fetchAnalytics])

  if (isLoading) {
    return <div className="p-6">Loading analytics...</div>
  }

  if (!analytics) {
    return <div className="p-6">No analytics data available</div>
  }

  const hours = Math.floor(analytics.totalMinutes / 60)
  const minutes = analytics.totalMinutes % 60

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Analytics</h2>
          <div className="flex gap-2">
            <button
              onClick={() => setViewType('daily')}
              className={`px-4 py-2 rounded-md ${
                viewType === 'daily'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700'
              }`}
            >
              Daily
            </button>
            <button
              onClick={() => setViewType('weekly')}
              className={`px-4 py-2 rounded-md ${
                viewType === 'weekly'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700'
              }`}
            >
              Weekly
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-2">
              Total Focus Time
            </h3>
            <p className="text-3xl font-bold text-gray-900">
              {hours}h {minutes}m
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-2">
              Sessions Completed
            </h3>
            <p className="text-3xl font-bold text-gray-900">
              {analytics.sessionCount}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-2">
              Average Session
            </h3>
            <p className="text-3xl font-bold text-gray-900">
              {analytics.sessionCount > 0
                ? Math.round(analytics.totalMinutes / analytics.sessionCount)
                : 0}
              m
            </p>
          </div>
        </div>

        {viewType === 'weekly' && analytics.dailyBreakdown && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Daily Breakdown
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.dailyBreakdown}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(value) => format(new Date(value), 'EEE')}
                />
                <YAxis />
                <Tooltip
                  labelFormatter={(value) => format(new Date(value), 'PPP')}
                />
                <Legend />
                <Bar dataKey="totalMinutes" fill="#3B82F6" name="Minutes" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {analytics.projectBreakdown && analytics.projectBreakdown.length > 0 && (
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Time by Project
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={analytics.projectBreakdown}
                    dataKey="minutes"
                    nameKey="project.name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label
                  >
                    {analytics.projectBreakdown.map((_: any, index: number) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-3">
                {analytics.projectBreakdown.map((item: any, index: number) => (
                  <div
                    key={item.project.id}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{
                          backgroundColor: COLORS[index % COLORS.length],
                        }}
                      />
                      <span className="text-sm font-medium text-gray-900">
                        {item.project.name}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600">
                      {Math.floor(item.minutes / 60)}h {item.minutes % 60}m
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
