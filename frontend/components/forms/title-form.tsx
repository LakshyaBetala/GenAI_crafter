"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Sparkles } from "lucide-react"
import { toast } from "sonner"
import { generateTitle } from "@/lib/api"
import ContentDisplay from "@/components/content/content-display"

interface TitleFormData {
  topic: string
  content_type: string
}

interface TitleResult {
  id: number
  topic: string
  content_type: string
  titles: string[]
  created_at: string
}

const contentTypes = [
  { value: "blog", label: "Blog Post" },
  { value: "article", label: "Article" },
  { value: "video", label: "Video" },
  { value: "social_post", label: "Social Media Post" },
  { value: "newsletter", label: "Newsletter" },
  { value: "podcast", label: "Podcast" },
]

export default function TitleForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<TitleResult | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<TitleFormData>({
    defaultValues: {
      content_type: "blog",
    },
  })

  const onSubmit = async (data: TitleFormData) => {
    setIsLoading(true)
    try {
      const response = await generateTitle({topic: data.topic, content_type: data.content_type})
      setResult(response.data)
      toast.success("Titles generated successfully!")
    } catch (error) {
      toast.error("Failed to generate titles. Please try again.")
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegenerate = async () => {
    if (!result) return
    setIsLoading(true)
    try {
      const response = await generateTitle({topic: result.topic, content_type: result.content_type})
      setResult(response.data)
      toast.success("Titles regenerated successfully!")
    } catch (error) {
      toast.error("Failed to regenerate titles. Please try again.")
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
              Content Topic
            </Label>
            <Input
              id="topic"
              placeholder="What's your content about?"
              className="bg-white/5 border-white/20 text-white placeholder:text-gray-400"
              {...register("topic", { required: "Topic is required" })}
            />
            {errors.topic && <p className="text-sm text-red-400">{errors.topic.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="content_type" className="text-white">
              Content Type
            </Label>
            <Select onValueChange={(value) => setValue("content_type", value)} defaultValue="blog">
              <SelectTrigger className="bg-white/5 border-white/20 text-white">
                <SelectValue placeholder="Select content type" />
              </SelectTrigger>
              <SelectContent>
                {contentTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Generating Titles...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Generate Titles
            </>
          )}
        </Button>
      </form>

      {result && (
        <ContentDisplay
          title="Generated Titles"
          content={result.titles.join("\n")}
          type="title"
          titles={result.titles}
          onRegenerate={handleRegenerate}
          isLoading={isLoading}
        />
      )}
    </div>
  )
}
