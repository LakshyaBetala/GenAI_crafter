"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, Sparkles } from "lucide-react"
import { toast } from "sonner"
import { generateSummary } from "@/lib/api"
import ContentDisplay from "@/components/content/content-display"

interface SummaryFormData {
  text: string
  summary_type: string
}

interface SummaryResult {
  id: number
  original_text: string
  summary_type: string
  summary: string
  word_count: number
  created_at: string
}

const summaryTypes = [
  { value: "brief", label: "Brief Summary" },
  { value: "detailed", label: "Detailed Summary" },
  { value: "bullet_points", label: "Bullet Points" },
  { value: "executive", label: "Executive Summary" },
  { value: "technical", label: "Technical Summary" },
]

export default function SummaryForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<SummaryResult | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<SummaryFormData>({
    defaultValues: {
      summary_type: "brief",
    },
  })

  const onSubmit = async (data: SummaryFormData) => {
    setIsLoading(true)
    try {
      const response = await generateSummary({text:data.text, summary_type:data.summary_type})
      setResult(response.data)
      toast.success("Summary generated successfully!")
    } catch (error) {
      toast.error("Failed to generate summary. Please try again.")
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegenerate = async () => {
    if (!result) return
    setIsLoading(true)
    try {
      const response = await generateSummary({text:result.original_text, summary_type: result.summary_type})
      setResult(response.data)
      toast.success("Summary regenerated successfully!")
    } catch (error) {
      toast.error("Failed to regenerate summary. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="text" className="text-white">
            Text to Summarize
          </Label>
          <Textarea
            id="text"
            placeholder="Paste your text here..."
            rows={6}
            className="bg-white/5 border-white/20 text-white placeholder:text-gray-400 resize-none"
            {...register("text", { required: "Text is required" })}
          />
          {errors.text && <p className="text-sm text-red-400">{errors.text.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="summary_type" className="text-white">
            Summary Type
          </Label>
          <Select onValueChange={(value) => setValue("summary_type", value)} defaultValue="brief">
            <SelectTrigger className="bg-white/5 border-white/20 text-white">
              <SelectValue placeholder="Select summary type" />
            </SelectTrigger>
            <SelectContent>
              {summaryTypes.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Generating Summary...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Generate Summary
            </>
          )}
        </Button>
      </form>

      {result && (
        <ContentDisplay
          title="Text Summary"
          content={result.summary}
          wordCount={result.word_count}
          type="summary"
          onRegenerate={handleRegenerate}
          isLoading={isLoading}
        />
      )}
    </div>
  )
}
