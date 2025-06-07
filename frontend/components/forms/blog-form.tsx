"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Sparkles } from "lucide-react"
import { toast } from "sonner"
import { generateBlog } from "@/lib/api"
import ContentDisplay from "@/components/content/content-display"

interface BlogFormData {
  topic: string
  tone: string
}

interface BlogResult {
  id: number
  topic: string
  tone: string
  title: string
  content: string
  word_count: number
  created_at: string
}

const tones = [
  { value: "professional", label: "Professional" },
  { value: "casual", label: "Casual" },
  { value: "inspirational", label: "Inspirational" },
  { value: "educational", label: "Educational" },
  { value: "humorous", label: "Humorous" },
  { value: "technical", label: "Technical" },
  { value: "storytelling", label: "Storytelling" },
]

export default function BlogForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<BlogResult | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BlogFormData>({
    defaultValues: {
      tone: "professional",
    },
  })

  const onSubmit = async (data: BlogFormData) => {
    setIsLoading(true)
    try {
      const response = await generateBlog({ topic: data.topic, tone: data.tone })
      setResult(response.data)
      toast.success("Blog generated successfully!")
    } catch (error) {
      toast.error("Failed to generate blog. Please try again.")
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegenerate = async () => {
    if (!result) return
    setIsLoading(true)
    try {
      const response = await generateBlog({topic: result.topic, tone: result.tone})
      setResult(response.data)
      toast.success("Blog regenerated successfully!")
    } catch (error) {
      toast.error("Failed to regenerate blog. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="topic" className="text-white">
              Blog Topic
            </Label>
            <Input
              id="topic"
              placeholder="Enter your blog topic..."
              className="bg-white/5 border-white/20 text-white placeholder:text-gray-400"
              {...register("topic", { required: "Topic is required" })}
            />
            {errors.topic && <p className="text-sm text-red-400">{errors.topic.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="tone" className="text-white">
              Writing Tone
            </Label>
            <Select onValueChange={(value) => setValue("tone", value)} defaultValue="professional">
              <SelectTrigger className="bg-white/5 border-white/20 text-white">
                <SelectValue placeholder="Select tone" />
              </SelectTrigger>
              <SelectContent>
                {tones.map((tone) => (
                  <SelectItem key={tone.value} value={tone.value}>
                    {tone.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Generating Blog...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Generate Blog
            </>
          )}
        </Button>
      </form>

      {result && (
        <ContentDisplay
          title={result.title}
          content={result.content}
          wordCount={result.word_count}
          type="blog"
          onRegenerate={handleRegenerate}
          isLoading={isLoading}
        />
      )}
    </div>
  )
}
