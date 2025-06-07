"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Sparkles } from "lucide-react"
import { toast } from "sonner"
import { generateCaption } from "@/lib/api"
import ContentDisplay from "@/components/content/content-display"

interface CaptionFormData {
  topic: string
  platform: string
}

interface CaptionResult {
  id: number
  topic: string
  platform: string
  content: string
  hashtags: string[]
  created_at: string
}

const platforms = [
  { value: "instagram", label: "Instagram" },
  { value: "twitter", label: "Twitter/X" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "facebook", label: "Facebook" },
  { value: "tiktok", label: "TikTok" },
  { value: "youtube", label: "YouTube" },
]

export default function CaptionForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<CaptionResult | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CaptionFormData>({
    defaultValues: {
      platform: "instagram",
    },
  })

  const onSubmit = async (data: CaptionFormData) => {
    setIsLoading(true)
    try {
      const response = await generateCaption({topic: data.topic, platform: data.platform})
      setResult(response.data)
      toast.success("Caption generated successfully!")
    } catch (error) {
      toast.error("Failed to generate caption. Please try again.")
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegenerate = async () => {
    if (!result) return
    setIsLoading(true)
    try {
      const response = await generateCaption({topic: result.topic, platform: result.platform})
      setResult(response.data)
      toast.success("Caption regenerated successfully!")
    } catch (error) {
      toast.error("Failed to regenerate caption. Please try again.")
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
              Caption Topic
            </Label>
            <Input
              id="topic"
              placeholder="What's your post about?"
              className="bg-white/5 border-white/20 text-white placeholder:text-gray-400"
              {...register("topic", { required: "Topic is required" })}
            />
            {errors.topic && <p className="text-sm text-red-400">{errors.topic.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="platform" className="text-white">
              Platform
            </Label>
            <Select onValueChange={(value) => setValue("platform", value)} defaultValue="instagram">
              <SelectTrigger className="bg-white/5 border-white/20 text-white">
                <SelectValue placeholder="Select platform" />
              </SelectTrigger>
              <SelectContent>
                {platforms.map((platform) => (
                  <SelectItem key={platform.value} value={platform.value}>
                    {platform.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Generating Caption...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Generate Caption
            </>
          )}
        </Button>
      </form>

      {result && (
        <ContentDisplay
          title={`${result.platform.charAt(0).toUpperCase() + result.platform.slice(1)} Caption`}
          content={result.content}
          type="caption"
          hashtags={result.hashtags}
          onRegenerate={handleRegenerate}
          isLoading={isLoading}
        />
      )}
    </div>
  )
}
