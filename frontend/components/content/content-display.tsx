"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Copy, Download, RefreshCw, Check, Hash, Eye } from "lucide-react"
import { toast } from "sonner"

interface ContentDisplayProps {
  title: string
  content: string
  type: string
  wordCount?: number
  hashtags?: string[]
  keywords?: string[]
  titles?: string[]
  titleSuggestions?: string[]
  negativePrompt?: string
  onRegenerate: () => void
  isLoading: boolean
}

export default function ContentDisplay({
  title,
  content,
  type,
  wordCount,
  hashtags,
  keywords,
  titles,
  titleSuggestions,
  negativePrompt,
  onRegenerate,
  isLoading,
}: ContentDisplayProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    let textToCopy = content

    if (hashtags) {
      textToCopy += "\n\n" + hashtags.map((tag) => `#${tag}`).join(" ")
    }

    if (negativePrompt) {
      textToCopy += "\n\nNegative Prompt: " + negativePrompt
    }

    await navigator.clipboard.writeText(textToCopy)
    setCopied(true)
    toast.success("Content copied to clipboard!")
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    let textToDownload = `${title}\n\n${content}`

    if (hashtags) {
      textToDownload += "\n\nHashtags:\n" + hashtags.map((tag) => `#${tag}`).join(" ")
    }

    if (keywords) {
      textToDownload += "\n\nKeywords:\n" + keywords.join(", ")
    }

    if (negativePrompt) {
      textToDownload += "\n\nNegative Prompt:\n" + negativePrompt
    }

    const blob = new Blob([textToDownload], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${title.toLowerCase().replace(/\s+/g, "-")}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success("Content downloaded!")
  }

  return (
    <Card className="backdrop-blur-xl bg-white/5 border-white/20">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-white flex items-center">
            <Eye className="w-5 h-5 mr-2 text-purple-400" />
            {title}
          </CardTitle>
          <div className="flex items-center space-x-2">
            {wordCount && (
              <Badge variant="secondary" className="bg-white/10 text-white">
                {wordCount} words
              </Badge>
            )}
            <Button variant="ghost" size="sm" onClick={handleCopy} className="text-gray-300 hover:text-white">
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </Button>
            <Button variant="ghost" size="sm" onClick={handleDownload} className="text-gray-300 hover:text-white">
              <Download className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onRegenerate}
              disabled={isLoading}
              className="text-gray-300 hover:text-white"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-white/5 rounded-lg p-4 border border-white/10">
          <pre className="whitespace-pre-wrap text-gray-100 font-sans leading-relaxed">{content}</pre>
        </div>

        {titles && titles.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-white flex items-center">
              <Hash className="w-4 h-4 mr-1" />
              Title Options
            </h4>
            <div className="space-y-2">
              {titles.map((title, index) => (
                <div key={index} className="bg-white/5 rounded p-3 border border-white/10">
                  <p className="text-gray-100">{title}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {hashtags && hashtags.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-white flex items-center">
              <Hash className="w-4 h-4 mr-1" />
              Hashtags
            </h4>
            <div className="flex flex-wrap gap-2">
              {hashtags.map((tag, index) => (
                <Badge key={index} variant="outline" className="border-purple-400 text-purple-300">
                  #{tag}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {keywords && keywords.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-white flex items-center">
              <Hash className="w-4 h-4 mr-1" />
              SEO Keywords
            </h4>
            <div className="flex flex-wrap gap-2">
              {keywords.map((keyword, index) => (
                <Badge key={index} variant="outline" className="border-blue-400 text-blue-300">
                  {keyword}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {titleSuggestions && titleSuggestions.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-white flex items-center">
              <Hash className="w-4 h-4 mr-1" />
              SEO Title Suggestions
            </h4>
            <div className="space-y-2">
              {titleSuggestions.map((title, index) => (
                <div key={index} className="bg-white/5 rounded p-3 border border-white/10">
                  <p className="text-gray-100">{title}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {negativePrompt && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-white">Negative Prompt</h4>
            <div className="bg-red-500/10 rounded-lg p-3 border border-red-500/20">
              <p className="text-red-200 text-sm">{negativePrompt}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
