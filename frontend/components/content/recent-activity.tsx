"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Clock, PenTool, MessageSquare, ExternalLink } from "lucide-react"
import Link from "next/link"

interface RecentItem {
  id: number
  title: string
  type: string
  topic: string
  platform?: string
  created_at: string
}

export default function RecentActivity() {
  const [recentItems, setRecentItems] = useState<RecentItem[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchRecentActivity = async () => {
      try {
        const response = await fetch('http://localhost:8000/stats')
        if (response.ok) {
          const data = await response.json()
          if (data.success && data.data && data.data.recent_activity) {
            const combinedItems: RecentItem[] = []
            
            // Add recent blogs
            if (data.data.recent_activity.recent_blogs) {
              data.data.recent_activity.recent_blogs.forEach((blog: any) => {
                combinedItems.push({
                  id: blog.id,
                  title: blog.title,
                  type: 'blog',
                  topic: blog.topic,
                  created_at: blog.created_at
                })
              })
            }
            
            // Add recent captions
            if (data.data.recent_activity.recent_captions) {
              data.data.recent_activity.recent_captions.forEach((caption: any) => {
                combinedItems.push({
                  id: caption.id,
                  title: `${caption.platform} post about ${caption.topic}`,
                  type: 'caption',
                  topic: caption.topic,
                  platform: caption.platform,
                  created_at: caption.created_at
                })
              })
            }

            // Sort by creation date (most recent first)
            combinedItems.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
            
            setRecentItems(combinedItems.slice(0, 5)) // Show only 5 most recent
          } else {
            console.log('No recent activity data available')
            setRecentItems([]) // Empty state
          }
        } else {
          console.log('Stats API not available')
          setRecentItems([]) // Empty state
        }
      } catch (error) {
        console.log('API call failed:', error)
        setRecentItems([]) // Empty state
      } finally {
        setIsLoading(false)
      }
    }

    fetchRecentActivity()
    
    // Refresh every 30 seconds to show new activity
    const interval = setInterval(fetchRecentActivity, 30000)
    return () => clearInterval(interval)
  }, [])

  const formatTimeAgo = (dateString: string) => {
    const now = new Date()
    const date = new Date(dateString)
    const diffInMs = now.getTime() - date.getTime()
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60))
    const diffInHours = Math.floor(diffInMinutes / 60)
    const diffInDays = Math.floor(diffInHours / 24)

    if (diffInMinutes < 1) return 'Just now'
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    if (diffInHours < 24) return `${diffInHours}h ago`
    if (diffInDays < 7) return `${diffInDays}d ago`
    
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    })
  }

  const getTypeColor = (type: string) => {
    const colors = {
      blog: "bg-purple-500/20 text-purple-300 border-purple-500/30",
      caption: "bg-blue-500/20 text-blue-300 border-blue-500/30",
      image: "bg-green-500/20 text-green-300 border-green-500/30",
      summary: "bg-orange-500/20 text-orange-300 border-orange-500/30",
      title: "bg-indigo-500/20 text-indigo-300 border-indigo-500/30",
      seo: "bg-pink-500/20 text-pink-300 border-pink-500/30"
    }
    return colors[type as keyof typeof colors] || "bg-gray-500/20 text-gray-300 border-gray-500/30"
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'blog':
        return PenTool
      case 'caption':
        return MessageSquare
      default:
        return Clock
    }
  }

  return (
    <Card className="backdrop-blur-xl bg-white/10 border-white/20 h-fit">
      <CardHeader>
        <CardTitle className="text-white flex items-center">
          <Clock className="w-5 h-5 mr-2 text-purple-400" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          // Loading skeleton
          [...Array(3)].map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="animate-pulse space-y-2">
                <div className="h-3 bg-white/20 rounded w-1/4"></div>
                <div className="h-4 bg-white/10 rounded w-3/4"></div>
                <div className="h-3 bg-white/5 rounded w-1/2"></div>
              </div>
              {i < 2 && <div className="h-px bg-white/10"></div>}
            </div>
          ))
        ) : recentItems.length > 0 ? (
          recentItems.map((item, index) => {
            const Icon = getTypeIcon(item.type)
            return (
              <div key={item.id}>
                <div className="flex items-start space-x-3">
                  <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${
                    item.type === 'blog' ? 'from-purple-500 to-pink-500' : 'from-blue-500 to-cyan-500'
                  } flex items-center justify-center flex-shrink-0`}>
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge className={getTypeColor(item.type)} variant="outline">
                        {item.type}
                      </Badge>
                      {item.platform && (
                        <Badge variant="outline" className="border-white/20 text-gray-400 text-xs">
                          {item.platform}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm font-medium text-white truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-gray-400 truncate">
                      {item.topic}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {formatTimeAgo(item.created_at)}
                    </p>
                  </div>
                </div>
                {index < recentItems.length - 1 && (
                  <div className="h-px bg-white/10 mt-4"></div>
                )}
              </div>
            )
          })
        ) : (
          // Empty state
          <div className="text-center py-8">
            <Clock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-sm text-gray-400 mb-4">
              No recent activity yet
            </p>
            <p className="text-xs text-gray-500">
              Start generating content to see your activity here
            </p>
          </div>
        )}
        
        {recentItems.length > 0 && (
          <div className="pt-4 border-t border-white/10">
            <Button 
              variant="ghost" 
              size="sm" 
              asChild 
              className="w-full text-gray-300 hover:text-white hover:bg-white/10"
            >
              <Link href="/history">
                View All History
                <ExternalLink className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}