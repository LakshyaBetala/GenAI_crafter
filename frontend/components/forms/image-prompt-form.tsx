"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Sparkles } from "lucide-react"
import { toast } from "sonner"
import { generateImagePrompt } from "@/lib/api"
import ContentDisplay from "@/components/content/content-display"

interface ImagePromptFormData {
  topic: string
  style: string
}

interface ImagePromptResult {
  id: number
  topic: string
  style: string
  prompt: string
  negative_prompt: string
  created_at: string
}

const styles = [
  { value: "realistic", label: "Realistic" },
  { value: "cartoon", label: "Cartoon" },
  { value: "abstract", label: "Abstract" },
  { value: "artistic", label: "Artistic" },
  { value: "minimalist", label: "Minimalist" },
  { value: "vintage", label: "Vintage" },
  { value: "futuristic", label: "Futuristic" },
]

export default function ImagePromptForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<ImagePromptResult | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ImagePromptFormData>({
    defaultValues: {
      style: "realistic",
    },
  })

  const onSubmit = async (data: ImagePromptFormData) => {
    setIsLoading(true)
    try {
      const response = await generateImagePrompt({topic: data.topic, style: data.style})
      setResult(response.data)
      toast.success("Image prompt generated successfully!")
    } catch (error) {
      toast.error("Failed to generate image prompt. Please try again.")
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegenerate = async () => {
    if (!result) return
    setIsLoading(true)
    try {
      const response = await generateImagePrompt({topic: result.topic, style: result.style})
      setResult(response.data)
      toast.success("Image prompt regenerated successfully!")
    } catch (error) {
      toast.error("Failed to regenerate image prompt. Please try again.")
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
              Image Description
            </Label>
            <Input
              id="topic"
              placeholder="Describe what you want to see..."
              className="bg-white/5 border-white/20 text-white placeholder:text-gray-400"
              {...register("topic", { required: "Description is required" })}
            />
            {errors.topic && <p className="text-sm text-red-400">{errors.topic.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="style" className="text-white">
              Art Style
            </Label>
            <Select onValueChange={(value) => setValue("style", value)} defaultValue="realistic">
              <SelectTrigger className="bg-white/5 border-white/20 text-white">
                <SelectValue placeholder="Select style" />
              </SelectTrigger>
              <SelectContent>
                {styles.map((style) => (
                  <SelectItem key={style.value} value={style.value}>
                    {style.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Generating Prompt...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Generate Image Prompt
            </>
          )}
        </Button>
      </form>

      {result && (
        <ContentDisplay
          title="AI Image Prompt"
          content={result.prompt}
          type="image"
          negativePrompt={result.negative_prompt}
          onRegenerate={handleRegenerate}
          isLoading={isLoading}
        />
      )}
    </div>
  )
}
