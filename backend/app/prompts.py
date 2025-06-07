"""
Prompt templates for different content generation tasks.
This module centralizes all prompts for better maintainability and consistency.
"""

# ==================== BLOG PROMPTS ====================

BLOG_PROMPT_TEMPLATE = """Write a comprehensive blog post about '{topic}' in a {tone} tone.

Structure your response as follows:
1. Start with an engaging title
2. Write an introduction paragraph
3. Include 3-4 main points with explanations
4. End with a conclusion

Make it informative, well-structured, and engaging for readers.

Guidelines for {tone} tone:
{tone_guidelines}

Topic: {topic}
Tone: {tone}

Blog Post:"""

BLOG_TONE_GUIDELINES = {
    "professional": "Use formal language, industry terminology, and authoritative voice. Focus on expertise and credibility.",
    "casual": "Use conversational language, contractions, and friendly tone. Make it approachable and easy to read.",
    "inspirational": "Use motivational language, positive framing, and encourage action. Include uplifting examples.",
    "educational": "Use clear explanations, examples, and step-by-step guidance. Focus on teaching and learning.",
    "humorous": "Include light humor, relatable anecdotes, and entertaining elements while maintaining value.",
    "technical": "Use precise terminology, detailed explanations, and focus on accuracy and depth.",
    "storytelling": "Use narrative structure, personal anecdotes, and emotional connection to engage readers."
}

# ==================== CAPTION PROMPTS ====================

CAPTION_PROMPT_TEMPLATE = """Create a {platform} caption about '{topic}'.

Make it {platform_guidelines}.

Structure your response as:
Caption: [your caption text]
Hashtags: [relevant hashtags]

Platform Guidelines for {platform}:
{detailed_guidelines}

Topic: {topic}
Platform: {platform}

Response:"""

PLATFORM_GUIDELINES = {
    "instagram": {
        "brief": "engaging, visual-focused, use emojis, 5-10 hashtags",
        "detailed": "Create visually engaging content with emojis and storytelling. Use 5-10 relevant hashtags. Encourage engagement through questions or calls-to-action. Keep it authentic and relatable."
    },
    "twitter": {
        "brief": "concise, under 280 characters, 1-3 hashtags, engaging",
        "detailed": "Keep under 280 characters. Use 1-3 strategic hashtags. Create engagement through questions, polls, or conversation starters. Be timely and relevant to current trends."
    },
    "linkedin": {
        "brief": "professional, thought-provoking, minimal hashtags",
        "detailed": "Maintain professional tone while being personable. Share insights, ask thought-provoking questions, or provide industry value. Use 3-5 professional hashtags maximum."
    },
    "facebook": {
        "brief": "conversational, storytelling, encourage engagement",
        "detailed": "Use conversational tone with storytelling elements. Encourage comments and shares. Can be longer than other platforms. Focus on building community."
    },
    "tiktok": {
        "brief": "trendy, fun, call-to-action, relevant hashtags",
        "detailed": "Use trendy language and current slang. Include clear call-to-action for video content. Use trending and niche hashtags. Be authentic and entertaining."
    },
    "youtube": {
        "brief": "descriptive, SEO-friendly, encourage subscriptions",
        "detailed": "Write descriptive content for video descriptions. Include relevant keywords for SEO. Encourage likes, comments, and subscriptions. Add timestamps if applicable."
    }
}

# ==================== IMAGE PROMPT TEMPLATES ====================

IMAGE_PROMPT_TEMPLATE = """Create a detailed image generation prompt for '{topic}' in {style} style.

Provide:
1. A detailed positive prompt (what to include)
2. A negative prompt (what to avoid)

Style Guidelines for {style}:
{style_guidelines}

Make the prompt specific, descriptive, and optimized for AI image generation tools like DALL-E, Midjourney, or Stable Diffusion.

Topic: {topic}
Style: {style}

Positive Prompt:
Negative Prompt:"""

IMAGE_STYLE_GUIDELINES = {
    "realistic": "Use photorealistic, high-resolution, professional photography terms. Include lighting, camera settings, and realistic details.",
    "cartoon": "Use animated, colorful, stylized terms. Reference cartoon styles, bright colors, and exaggerated features.",
    "abstract": "Use non-representational, artistic, conceptual terms. Focus on colors, shapes, textures, and artistic movements.",
    "artistic": "Use fine art, painterly, classical art terms. Reference famous artists, art movements, and traditional mediums.",
    "minimalist": "Use clean, simple, uncluttered terms. Focus on negative space, geometric shapes, and limited color palettes.",
    "vintage": "Use retro, nostalgic, aged terms. Include film grain, sepia tones, and historical references.",
    "futuristic": "Use sci-fi, high-tech, cyberpunk terms. Include neon lights, advanced technology, and modern materials."
}

# ==================== SUMMARY PROMPTS ====================

SUMMARY_PROMPT_TEMPLATE = """{instruction} of the following text:

Summary Guidelines for {summary_type}:
{summary_guidelines}

Text to summarize:
{text}

Summary:"""

SUMMARY_TYPE_INSTRUCTIONS = {
    "brief": "Create a brief 2-3 sentence summary",
    "detailed": "Create a detailed paragraph summary",
    "bullet_points": "Create a bullet-point summary with key points",
    "executive": "Create an executive summary highlighting key decisions and outcomes",
    "technical": "Create a technical summary focusing on methods, results, and conclusions"
}

SUMMARY_GUIDELINES = {
    "brief": "Capture the main idea and key point in 2-3 concise sentences. Focus on the most important information.",
    "detailed": "Provide a comprehensive paragraph that covers all major points while maintaining readability.",
    "bullet_points": "Use clear bullet points for each major idea. Make each point concise but complete.",
    "executive": "Focus on decisions, recommendations, and business impact. Use professional language.",
    "technical": "Include methodology, key findings, and technical details. Maintain accuracy and precision."
}

# ==================== TITLE PROMPTS ====================

TITLE_PROMPT_TEMPLATE = """Generate 5 catchy and engaging titles for a {content_type} about '{topic}'.

Make them:
- Attention-grabbing and clickable
- SEO-friendly with relevant keywords
- Relevant to the topic and content type
- Suitable for {content_type} format
- Different styles (question, how-to, list, benefit-focused, curiosity-driven)

Title Style Guidelines:
{title_guidelines}

Topic: {topic}
Content Type: {content_type}

Titles:
1.
2.
3.
4.
5."""

TITLE_STYLE_GUIDELINES = {
    "blog": "Use How-to, Ultimate Guide, X Ways to, Why/What/When questions, and benefit-focused titles",
    "article": "Use journalistic style, news-worthy angles, and informative approaches",
    "video": "Use action words, numbers, and emotional triggers that work well for thumbnails",
    "social_post": "Use shorter, punchier titles with emotional hooks and curiosity gaps",
    "newsletter": "Use personal, direct titles that speak to subscriber interests and pain points",
    "podcast": "Use conversational, intriguing titles that hint at interesting discussions"
}

# ==================== SEO KEYWORD PROMPTS ====================

SEO_PROMPT_TEMPLATE = """Generate SEO keywords for the topic '{topic}'{content_analysis}

Provide:
1. Primary Keywords (5 main keywords with high search potential)
2. Long-tail Keywords (5 longer, specific phrases with lower competition)

SEO Guidelines:
- Focus on search intent and user queries
- Include variations and synonyms
- Consider commercial and informational intent
- Balance search volume with competition
- Include location-based keywords if relevant

{content_context}

Topic: {topic}

Primary Keywords:
1.
2.
3.
4.
5.

Long-tail Keywords:
1.
2.
3.
4.
5."""

# ==================== HELPER FUNCTIONS ====================

def get_blog_prompt(topic: str, tone: str) -> str:
    """Get formatted blog prompt with tone guidelines"""
    tone_guide = BLOG_TONE_GUIDELINES.get(tone.lower(), "Use appropriate tone for the content")
    return BLOG_PROMPT_TEMPLATE.format(
        topic=topic,
        tone=tone,
        tone_guidelines=tone_guide
    )

def get_caption_prompt(topic: str, platform: str) -> str:
    """Get formatted caption prompt with platform guidelines"""
    platform_info = PLATFORM_GUIDELINES.get(platform.lower(), {
        "brief": "platform-appropriate content",
        "detailed": "Create engaging content suitable for the platform"
    })
    return CAPTION_PROMPT_TEMPLATE.format(
        topic=topic,
        platform=platform,
        platform_guidelines=platform_info["brief"],
        detailed_guidelines=platform_info["detailed"]
    )

def get_image_prompt(topic: str, style: str) -> str:
    """Get formatted image prompt with style guidelines"""
    style_guide = IMAGE_STYLE_GUIDELINES.get(style.lower(), "Use appropriate artistic style")
    return IMAGE_PROMPT_TEMPLATE.format(
        topic=topic,
        style=style,
        style_guidelines=style_guide
    )

def get_summary_prompt(text: str, summary_type: str) -> str:
    """Get formatted summary prompt with type-specific instructions"""
    instruction = SUMMARY_TYPE_INSTRUCTIONS.get(summary_type.lower(), "Create a summary")
    guidelines = SUMMARY_GUIDELINES.get(summary_type.lower(), "Focus on key information")
    return SUMMARY_PROMPT_TEMPLATE.format(
        text=text,
        summary_type=summary_type,
        instruction=instruction,
        summary_guidelines=guidelines
    )

def get_title_prompt(topic: str, content_type: str) -> str:
    """Get formatted title prompt with content type guidelines"""
    guidelines = TITLE_STYLE_GUIDELINES.get(content_type.lower(), "Use engaging and relevant titles")
    return TITLE_PROMPT_TEMPLATE.format(
        topic=topic,
        content_type=content_type,
        title_guidelines=guidelines
    )

def get_seo_prompt(topic: str, content: str = "") -> str:
    """Get formatted SEO prompt with optional content analysis"""
    content_analysis = f"\n\nContent to analyze: {content}" if content else ""
    content_context = "Analyze the provided content for additional keyword opportunities." if content else "Focus on topic-based keyword research."
    
    return SEO_PROMPT_TEMPLATE.format(
        topic=topic,
        content_analysis=content_analysis,
        content_context=content_context
    )