"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, Sparkles } from "lucide-react"
import { toast } from "sonner"
import { generateSEO } from "@/lib/api"
import ContentDisplay from "@/components/content/content-display"

interface SEOFormData {
  topic: string
  content?: string
}

interface SEOResult {
  id: number
  topic: string
  primary_keywords: string[]
  long_tail_keywords: string[]
  total_keywords: number
  created_at: string
}

export default function SEOForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<SEOResult | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SEOFormData>()

  const onSubmit = async (data: SEOFormData) => {
    setIsLoading(true)
    try {
      const response = await generateSEO({topic: data.topic, content: data.content})
      console.log('SEO Response:', response)
      console.log('SEO Data:', response.data)
      setResult(response.data)
      toast.success("SEO keywords generated successfully!")
    } catch (error) {
      toast.error("Failed to generate SEO keywords. Please try again.")
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegenerate = async () => {
    if (!result) return
    setIsLoading(true)
    try {
      const response = await generateSEO({topic: result.topic})
      console.log('SEO Regenerate Response:', response)
      setResult(response.data)
      toast.success("SEO keywords regenerated successfully!")
    } catch (error) {
      toast.error("Failed to regenerate SEO keywords. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="topic" className="text-white">
            Main Topic/Keyword
          </Label>
          <Input
            id="topic"
            placeholder="Enter your main topic or keyword..."
            className="bg-white/5 border-white/20 text-white placeholder:text-gray-400"
            {...register("topic", { required: "Topic is required" })}
          />
          {errors.topic && <p className="text-sm text-red-400">{errors.topic.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="content" className="text-white">
            Content (Optional)
          </Label>
          <Textarea
            id="content"
            placeholder="Paste your content here for better keyword analysis..."
            rows={4}
            className="bg-white/5 border-white/20 text-white placeholder:text-gray-400 resize-none"
            {...register("content")}
          />
          <p className="text-xs text-gray-400">Adding content helps generate more relevant keywords</p>
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Generating SEO Keywords...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Generate SEO Keywords
            </>
          )}
        </Button>
      </form>

      {result && (
        <ContentDisplay
          title="SEO Analysis"
          content={`Primary Keywords: ${result.primary_keywords.join(', ')}\n\nLong-tail Keywords: ${result.long_tail_keywords.join(', ')}`}
          type="seo"
          keywords={[...result.primary_keywords, ...result.long_tail_keywords]}
          onRegenerate={handleRegenerate}
          isLoading={isLoading}
        />
      )}
    </div>
  )
}