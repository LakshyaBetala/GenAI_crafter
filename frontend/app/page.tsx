"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PenTool, MessageSquare, ImageIcon, FileText, Heading, Search, History, Sparkles } from "lucide-react"
import BlogForm from "@/components/forms/blog-form"
import CaptionForm from "@/components/forms/caption-form"
import ImagePromptForm from "@/components/forms/image-prompt-form"
import SummaryForm from "@/components/forms/summary-form"
import TitleForm from "@/components/forms/title-form"
import SEOForm from "@/components/forms/seo-form"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import Link from "next/link"

// Dynamic imports with error handling for stats components
import dynamic from 'next/dynamic'

const StatsCards = dynamic(() => import('@/components/content/stats-cards'), {
  loading: () => (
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
  ),
  ssr: false
})

const RecentActivity = dynamic(() => import('@/components/content/recent-activity'), {
  loading: () => (
    <Card className="backdrop-blur-xl bg-white/10 border-white/20 h-fit">
      <CardContent className="p-6">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-white/20 rounded w-3/4"></div>
          <div className="h-3 bg-white/10 rounded w-1/2"></div>
          <div className="h-16 bg-white/5 rounded"></div>
        </div>
      </CardContent>
    </Card>
  ),
  ssr: false
})

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("blog")

  const contentTypes = [
    {
      id: "blog",
      label: "Blog",
      icon: PenTool,
      description: "Generate engaging blog posts",
      gradient: "from-purple-500 to-pink-500"
    },
    {
      id: "caption",
      label: "Caption",
      icon: MessageSquare,
      description: "Create social media captions",
      gradient: "from-blue-500 to-cyan-500"
    },
    {
      id: "image",
      label: "Image Prompt",
      icon: ImageIcon,
      description: "Generate AI image prompts",
      gradient: "from-green-500 to-teal-500"
    },
    {
      id: "summary",
      label: "Summary",
      icon: FileText,
      description: "Summarize long content",
      gradient: "from-orange-500 to-red-500"
    },
    {
      id: "title",
      label: "Title",
      icon: Heading,
      description: "Create compelling titles",
      gradient: "from-indigo-500 to-purple-500"
    },
    {
      id: "seo",
      label: "SEO Keywords",
      icon: Search,
      description: "Generate SEO keywords",
      gradient: "from-pink-500 to-rose-500"
    }
  ];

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
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white">GenAI ContentCrafter</h1>
                  <p className="text-sm text-gray-400">AI-Powered Content Generation</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <Button variant="ghost" size="sm" asChild className="text-gray-300 hover:text-white">
                  <Link href="/history">
                    <History className="w-4 h-4 mr-2" />
                    History
                  </Link>
                </Button>
                <ThemeToggle />
              </div>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-3">
              {/* Hero Section */}
              <div className="text-center mb-8">
                <h2 className="text-4xl font-bold text-white mb-4">
                  Create Amazing Content with{" "}
                  <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                    AI Power
                  </span>
                </h2>
                <p className="text-xl text-gray-300 max-w-2xl mx-auto">
                  Generate blogs, captions, summaries, and more using our local GPT4All model. 
                  Fast, private, and powerful.
                </p>
              </div>

              {/* Stats Cards */}
              <StatsCards />

              {/* Content Generation Tabs */}
              <Card className="backdrop-blur-xl bg-white/10 border-white/20 shadow-2xl">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Sparkles className="w-5 h-5 mr-2 text-purple-400" />
                    Content Generator
                  </CardTitle>
                  <CardDescription className="text-gray-300">
                    Choose your content type and let AI do the magic
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6 bg-white/5 border border-white/10">
                      {contentTypes.map((type) => {
                        const Icon = type.icon
                        return (
                          <TabsTrigger
                            key={type.id}
                            value={type.id}
                            className="flex flex-col items-center p-3 data-[state=active]:bg-white/10 data-[state=active]:text-white text-gray-400"
                          >
                            <Icon className="w-4 h-4 mb-1" />
                            <span className="text-xs">{type.label}</span>
                          </TabsTrigger>
                        )
                      })}
                    </TabsList>

                    <div className="mt-6">
                      {contentTypes.map((type) => (
                        <TabsContent key={type.id} value={type.id} className="space-y-4">
                          <div className="flex items-center space-x-3 mb-4">
                            <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${type.gradient} flex items-center justify-center`}>
                              <type.icon className="w-4 h-4 text-white" />
                            </div>
                            <div>
                              <h3 className="text-lg font-semibold text-white">{type.label} Generator</h3>
                              <p className="text-sm text-gray-400">{type.description}</p>
                            </div>
                          </div>

                          {type.id === "blog" && <BlogForm />}
                          {type.id === "caption" && <CaptionForm />}
                          {type.id === "image" && <ImagePromptForm />}
                          {type.id === "summary" && <SummaryForm />}
                          {type.id === "title" && <TitleForm />}
                          {type.id === "seo" && <SEOForm />}
                        </TabsContent>
                      ))}
                    </div>
                  </Tabs>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <RecentActivity />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}