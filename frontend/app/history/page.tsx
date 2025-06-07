"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Search, Filter, Download, Trash2, Eye, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { getBlogHistory, getCaptionHistory, getSummaryHistory, deleteBlog, exportBlog } from "@/lib/api"

interface HistoryItem {
  id: number
  type: string
  title: string
  content: string
  created_at: string
  word_count?: number
  platform?: string
  tone?: string
}

export default function HistoryPage() {
  const [items, setItems] = useState<HistoryItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [isExporting, setIsExporting] = useState<{ [key: number]: boolean }>({})
  const [isDeleting, setIsDeleting] = useState<{ [key: number]: boolean }>({})
  const itemsPerPage = 10

  useEffect(() => {
    const fetchHistory = async () => {
      setIsLoading(true)
      try {
        let allItems: HistoryItem[] = []

        // Fetch blogs
        if (filterType === "blog" || filterType === "all") {
          try {
            const blogResponse = await getBlogHistory(0, 50)
            if (blogResponse.success) {
              const blogItems = blogResponse.data.map((blog: any) => ({
                id: blog.id,
                type: "blog",
                title: blog.title,
                content: blog.content_preview || blog.content,
                created_at: blog.created_at,
                word_count: blog.word_count,
                tone: blog.tone
              }))
              allItems = [...allItems, ...blogItems]
            }
          } catch (error) {
            console.log('Blog API not available')
          }
        }

        // Fetch captions
        if (filterType === "caption" || filterType === "all") {
          try {
            const captionResponse = await getCaptionHistory(0, 50)
            if (captionResponse.success) {
              const captionItems = captionResponse.data.map((caption: any) => ({
                id: caption.id,
                type: "caption",
                title: `${caption.platform} post about ${caption.topic}`,
                content: caption.content,
                created_at: caption.created_at,
                platform: caption.platform
              }))
              allItems = [...allItems, ...captionItems]
            }
          } catch (error) {
            console.log('Caption API not available')
          }
        }

        // Fetch summaries
        if (filterType === "summary" || filterType === "all") {
          try {
            const summaryResponse = await getSummaryHistory(0, 50)
            if (summaryResponse.success) {
              const summaryItems = summaryResponse.data.map((summary: any) => ({
                id: summary.id,
                type: "summary",
                title: "Text Summary",
                content: summary.summary,
                created_at: summary.created_at,
                word_count: summary.word_count_summary
              }))
              allItems = [...allItems, ...summaryItems]
            }
          } catch (error) {
            console.log('Summary API not available')
          }
        }

        // If no real data, use mock data
        if (allItems.length === 0) {
          const mockData: HistoryItem[] = [
            {
              id: 1,
              type: "blog",
              title: "The Future of AI in Content Creation",
              content: "Artificial intelligence is revolutionizing how we create and consume content...",
              created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
              word_count: 1250,
              tone: "professional"
            },
            {
              id: 2,
              type: "caption",
              title: "Instagram post about productivity",
              content: "🚀 Boost your productivity with these simple tips! #productivity #motivation",
              created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
              platform: "instagram"
            },
            {
              id: 3,
              type: "seo",
              title: "SEO keywords for tech blog",
              content: "artificial intelligence, machine learning, content creation, automation",
              created_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString()
            },
            {
              id: 4,
              type: "summary",
              title: "Research paper summary",
              content: "This paper explores the impact of AI on modern content creation workflows...",
              created_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
              word_count: 150
            }
          ]
          allItems = mockData
        }
        
        // Sort by creation date
        allItems.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        setItems(allItems)
      } catch (error) {
        console.error("Failed to fetch history:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchHistory()
  }, [filterType])

  const filteredItems = items.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.content.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filterType === "all" || item.type === filterType
    return matchesSearch && matchesType
  })

  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const totalPages = Math.ceil(filteredItems.length / itemsPerPage)

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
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

  // Handle individual export
  const handleExport = async (item: HistoryItem, format: string = 'md') => {
    if (item.type !== 'blog') {
      // For non-blog items, create a simple text download
      const content = `${item.title}\n\nCreated: ${formatDate(item.created_at)}\n${item.platform ? `Platform: ${item.platform}\n` : ''}${item.tone ? `Tone: ${item.tone}\n` : ''}\n\n${item.content}`
      const blob = new Blob([content], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${item.title.replace(/[^a-zA-Z0-9]/g, '_')}.txt`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      return
    }

    setIsExporting(prev => ({ ...prev, [item.id]: true }))
    try {
      const blob = await exportBlog(item.id, format)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${item.title.replace(/[^a-zA-Z0-9]/g, '_')}.${format}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Export failed:', error)
      // Fallback to simple text export
      const content = `${item.title}\n\nCreated: ${formatDate(item.created_at)}\nTone: ${item.tone}\n\n${item.content}`
      const blob = new Blob([content], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${item.title.replace(/[^a-zA-Z0-9]/g, '_')}.txt`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } finally {
      setIsExporting(prev => ({ ...prev, [item.id]: false }))
    }
  }

  // Handle delete
  const handleDelete = async (item: HistoryItem) => {
    if (!confirm(`Are you sure you want to delete "${item.title}"?`)) {
      return
    }

    setIsDeleting(prev => ({ ...prev, [item.id]: true }))
    try {
      if (item.type === 'blog') {
        await deleteBlog(item.id)
      }
      // Remove from local state
      setItems(prev => prev.filter(i => i.id !== item.id))
    } catch (error) {
      console.error('Delete failed:', error)
      alert('Failed to delete item. Please try again.')
    } finally {
      setIsDeleting(prev => ({ ...prev, [item.id]: false }))
    }
  }

  // Handle export all
  const handleExportAll = async () => {
    const filteredBlogs = filteredItems.filter(item => item.type === 'blog')
    
    if (filteredBlogs.length === 0) {
      // Export all as text file
      const allContent = filteredItems.map(item => 
        `${item.title}\nType: ${item.type}\nCreated: ${formatDate(item.created_at)}\n${item.platform ? `Platform: ${item.platform}\n` : ''}${item.tone ? `Tone: ${item.tone}\n` : ''}\n${item.content}\n\n${'='.repeat(50)}\n\n`
      ).join('')
      
      const blob = new Blob([allContent], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `all_content_${new Date().toISOString().split('T')[0]}.txt`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      return
    }

    // Export blogs one by one
    for (const item of filteredBlogs) {
      await handleExport(item, 'md')
      // Small delay to prevent overwhelming the browser
      await new Promise(resolve => setTimeout(resolve, 100))
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-20" 
           style={{
             backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%239C92AC' fillOpacity='0.05'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
           }} 
      />
      
      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-white/10 backdrop-blur-xl bg-white/5">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Button variant="ghost" size="sm" asChild className="text-gray-300 hover:text-white">
                  <Link href="/">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Generator
                  </Link>
                </Button>
                <div>
                  <h1 className="text-2xl font-bold text-white">Content History</h1>
                  <p className="text-sm text-gray-400">View and manage your generated content</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8">
          {/* Search and Filter */}
          <Card className="backdrop-blur-xl bg-white/10 border-white/20 mb-6">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="Search content..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 bg-white/5 border-white/20 text-white placeholder:text-gray-400"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Select value={filterType} onValueChange={setFilterType}>
                    <SelectTrigger className="w-40 bg-white/5 border-white/20 text-white">
                      <Filter className="w-4 h-4 mr-2" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="blog">Blogs</SelectItem>
                      <SelectItem value="caption">Captions</SelectItem>
                      <SelectItem value="image">Image Prompts</SelectItem>
                      <SelectItem value="summary">Summaries</SelectItem>
                      <SelectItem value="title">Titles</SelectItem>
                      <SelectItem value="seo">SEO Keywords</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button 
                    variant="outline" 
                    className="border-white/20 text-white hover:bg-white/10"
                    onClick={handleExportAll}
                    disabled={filteredItems.length === 0}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export All
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Content Grid */}
          {isLoading ? (
            <div className="grid gap-4">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="backdrop-blur-xl bg-white/10 border-white/20">
                  <CardContent className="p-6">
                    <div className="animate-pulse space-y-3">
                      <div className="h-4 bg-white/20 rounded w-3/4"></div>
                      <div className="h-3 bg-white/10 rounded w-1/2"></div>
                      <div className="h-16 bg-white/5 rounded"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : paginatedItems.length > 0 ? (
            <>
              <div className="grid gap-4">
                {paginatedItems.map((item) => (
                  <Card key={item.id} className="backdrop-blur-xl bg-white/10 border-white/20 hover:bg-white/15 transition-colors">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <Badge className={getTypeColor(item.type)}>
                              {item.type}
                            </Badge>
                            {item.word_count && (
                              <Badge variant="outline" className="border-white/20 text-gray-300">
                                {item.word_count} words
                              </Badge>
                            )}
                            {item.platform && (
                              <Badge variant="outline" className="border-white/20 text-gray-300">
                                {item.platform}
                              </Badge>
                            )}
                            {item.tone && (
                              <Badge variant="outline" className="border-white/20 text-gray-300">
                                {item.tone}
                              </Badge>
                            )}
                          </div>
                          <h3 className="text-lg font-semibold text-white mb-2">{item.title}</h3>
                          <p className="text-gray-300 text-sm mb-3 line-clamp-2">
                            {item.content}
                          </p>
                          <p className="text-xs text-gray-400">
                            Created {formatDate(item.created_at)}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2 ml-4">
                          <Button variant="ghost" size="sm" className="text-gray-300 hover:text-white">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-gray-300 hover:text-white"
                            onClick={() => handleExport(item)}
                            disabled={isExporting[item.id]}
                          >
                            {isExporting[item.id] ? (
                              <div className="w-4 h-4 animate-spin border-2 border-current border-t-transparent rounded-full" />
                            ) : (
                              <Download className="w-4 h-4" />
                            )}
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-gray-300 hover:text-red-400"
                            onClick={() => handleDelete(item)}
                            disabled={isDeleting[item.id]}
                          >
                            {isDeleting[item.id] ? (
                              <div className="w-4 h-4 animate-spin border-2 border-current border-t-transparent rounded-full" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center mt-8">
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      className="border-white/20 text-white hover:bg-white/10"
                    >
                      Previous
                    </Button>
                    {[...Array(totalPages)].map((_, i) => (
                      <Button
                        key={i}
                        variant={currentPage === i + 1 ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentPage(i + 1)}
                        className={currentPage === i + 1 
                          ? "bg-purple-500 hover:bg-purple-600" 
                          : "border-white/20 text-white hover:bg-white/10"
                        }
                      >
                        {i + 1}
                      </Button>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      className="border-white/20 text-white hover:bg-white/10"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <Card className="backdrop-blur-xl bg-white/10 border-white/20">
              <CardContent className="p-12 text-center">
                <Eye className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">No content found</h3>
                <p className="text-gray-400 mb-6">
                  {searchTerm || filterType !== "all" 
                    ? "Try adjusting your search or filter criteria"
                    : "Start generating content to see your history here"
                  }
                </p>
                <Button asChild className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                  <Link href="/">
                    Start Creating Content
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}