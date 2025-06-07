"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { FileText, TrendingUp, Clock, Zap } from "lucide-react"

interface SimpleStats {
  totalGenerated: number
  todayGenerated: number
  avgTime: string
  popularType: string
}

export default function StatsCards() {
  const [stats, setStats] = useState<SimpleStats>({
    totalGenerated: 0,
    todayGenerated: 0,
    avgTime: "2.3s",
    popularType: "Blog"
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('http://localhost:8000/stats')
        if (response.ok) {
          const data = await response.json()
          if (data.success && data.data) {
            const totalItems = data.data.summary?.total_items || 0
            const mostActiveType = data.data.summary?.most_active_content_type || "Blog"
            
            setStats({
              totalGenerated: totalItems,
              todayGenerated: 0, // Backend doesn't track daily yet
              avgTime: "2.3s", // Fixed for now
              popularType: mostActiveType === "none" ? "Blog" : mostActiveType
            })
          } else {
            console.log('API response not successful:', data)
          }
        } else {
          console.log('API response not ok:', response.status)
        }
      } catch (error) {
        console.log('API call failed:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchStats()
    
    // Refresh every 30 seconds to show updates
    const interval = setInterval(fetchStats, 30000)
    return () => clearInterval(interval)
  }, [])

  const statsData = [
    {
      title: "Total Generated",
      value: stats.totalGenerated.toString(),
      icon: FileText,
      gradient: "from-blue-500 to-cyan-500",
      description: "All content created"
    },
    {
      title: "Today",
      value: stats.todayGenerated.toString(),
      icon: TrendingUp,
      gradient: "from-green-500 to-teal-500",
      description: "Content generated today"
    },
    {
      title: "Avg Time",
      value: stats.avgTime,
      icon: Clock,
      gradient: "from-orange-500 to-red-500",
      description: "Average generation time"
    },
    {
      title: "Popular Type",
      value: stats.popularType,
      icon: Zap,
      gradient: "from-purple-500 to-pink-500",
      description: "Most generated content"
    }
  ]

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="backdrop-blur-xl bg-white/10 border-white/20">
            <CardContent className="p-6">
              <div className="animate-pulse space-y-3">
                <div className="h-4 bg-white/20 rounded w-3/4"></div>
                <div className="h-8 bg-white/10 rounded w-1/2"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {statsData.map((stat, index) => {
        const Icon = stat.icon
        return (
          <Card key={index} className="backdrop-blur-xl bg-white/10 border-white/20 hover:bg-white/15 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-300 mb-1">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold text-white">
                    {stat.value}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {stat.description}
                  </p>
                </div>
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${stat.gradient} flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}