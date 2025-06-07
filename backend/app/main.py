from fastapi import FastAPI, Depends, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from typing import List, Optional
import json

# Import our modules
from .db.database import get_db, create_tables
from .db import crud, models
from .generator import get_generator

# Initialize FastAPI app
app = FastAPI(
    title="GenAI ContentCrafter API",
    description="Local AI-powered content generation API using GPT4All with structured prompts",
    version="1.0.0"
)

# Add CORS middleware for frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific domains
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create database tables on startup
@app.on_event("startup")
async def startup_event():
    create_tables()
    print("✅ Database tables created successfully!")
    print("✅ GenAI ContentCrafter API is ready!")

# ==================== ENHANCED PYDANTIC MODELS ====================

class BlogRequest(BaseModel):
    topic: str = Field(..., min_length=1, max_length=255, description="Blog topic")
    tone: str = Field(..., description="Writing tone: professional, casual, inspirational, educational, humorous, technical, storytelling")

class CaptionRequest(BaseModel):
    topic: str = Field(..., min_length=1, max_length=255, description="Caption topic")
    platform: str = Field(..., description="Social media platform: instagram, twitter, linkedin, facebook, tiktok, youtube")

class ImagePromptRequest(BaseModel):
    topic: str = Field(..., min_length=1, max_length=255, description="Image topic")
    style: Optional[str] = Field("realistic", description="Image style: realistic, cartoon, abstract, artistic, minimalist, vintage, futuristic")

class SummaryRequest(BaseModel):
    text: str = Field(..., min_length=10, description="Text to summarize")
    summary_type: Optional[str] = Field("brief", description="Summary type: brief, detailed, bullet_points, executive, technical")

class TitleRequest(BaseModel):
    topic: str = Field(..., min_length=1, max_length=255, description="Content topic")
    content_type: Optional[str] = Field("blog", description="Content type: blog, article, video, social_post, newsletter, podcast")

class SEORequest(BaseModel):
    topic: str = Field(..., min_length=1, max_length=255, description="SEO topic")
    content: Optional[str] = Field("", description="Optional content for keyword analysis")

class RegenerateRequest(BaseModel):
    blog_id: int = Field(..., description="ID of blog to regenerate")
    tone: Optional[str] = Field(None, description="New tone (optional, uses original if not provided)")

# ==================== GENERATION ENDPOINTS ====================

@app.post("/generate/blog", summary="Generate Blog Post")
async def generate_blog(request: BlogRequest, db: Session = Depends(get_db)):
    """
    Generate a comprehensive blog post with structured prompts.
    
    **Supported tones:** professional, casual, inspirational, educational, humorous, technical, storytelling
    """
    try:
        generator = get_generator()
        result = generator.generate_blog(request.topic, request.tone)
        
        # Save to database
        db_blog = crud.create_blog(
            db=db,
            topic=request.topic,
            tone=request.tone,
            title=result["title"],
            content=result["content"]
        )
        
        return {
            "success": True,
            "message": "Blog post generated successfully",
            "data": {
                "id": db_blog.id,
                "topic": db_blog.topic,
                "tone": db_blog.tone,
                "title": db_blog.title,
                "content": db_blog.content,
                "word_count": len(db_blog.content.split()),
                "created_at": db_blog.created_at
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating blog: {str(e)}")

@app.post("/generate/caption", summary="Generate Social Media Caption")
async def generate_caption(request: CaptionRequest, db: Session = Depends(get_db)):
    """
    Generate platform-specific social media captions with hashtags.
    
    **Supported platforms:** instagram, twitter, linkedin, facebook, tiktok, youtube
    """
    try:
        generator = get_generator()
        result = generator.generate_caption(request.topic, request.platform)
        
        # Save to database
        db_caption = crud.create_caption(
            db=db,
            topic=request.topic,
            platform=request.platform,
            content=result["content"],
            hashtags=result["hashtags"]
        )
        
        return {
            "success": True,
            "message": "Caption generated successfully",
            "data": {
                "id": db_caption.id,
                "topic": db_caption.topic,
                "platform": db_caption.platform,
                "content": db_caption.content,
                "hashtags": db_caption.hashtags,
                "character_count": len(db_caption.content),
                "created_at": db_caption.created_at
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating caption: {str(e)}")

@app.post("/generate/image", summary="Generate AI Image Prompt")
async def generate_image_prompt(request: ImagePromptRequest, db: Session = Depends(get_db)):
    """
    Generate detailed AI image prompts for tools like DALL-E, Midjourney, Stable Diffusion.
    
    **Supported styles:** realistic, cartoon, abstract, artistic, minimalist, vintage, futuristic
    """
    try:
        generator = get_generator()
        result = generator.generate_image_prompt(request.topic, request.style)
        
        # Save to database
        db_prompt = crud.create_image_prompt(
            db=db,
            topic=request.topic,
            style=request.style,
            prompt=result["prompt"],
            negative_prompt=result["negative_prompt"]
        )
        
        return {
            "success": True,
            "message": "Image prompt generated successfully",
            "data": {
                "id": db_prompt.id,
                "topic": db_prompt.topic,
                "style": db_prompt.style,
                "prompt": db_prompt.prompt,
                "negative_prompt": db_prompt.negative_prompt,
                "created_at": db_prompt.created_at
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating image prompt: {str(e)}")

@app.post("/generate/summary", summary="Generate Text Summary")
async def generate_summary(request: SummaryRequest, db: Session = Depends(get_db)):
    """
    Generate intelligent text summaries with word count tracking.
    
    **Summary types:** brief, detailed, bullet_points, executive, technical
    """
    try:
        generator = get_generator()
        result = generator.generate_summary(request.text, request.summary_type)
        
        # Save to database
        db_summary = crud.create_summary(
            db=db,
            original_text=request.text,
            summary_type=request.summary_type,
            summary=result["summary"],
            word_count_original=result["word_count_original"],
            word_count_summary=result["word_count_summary"]
        )
        
        compression_ratio = round((result["word_count_summary"] / result["word_count_original"]) * 100, 1)
        
        return {
            "success": True,
            "message": "Summary generated successfully",
            "data": {
                "id": db_summary.id,
                "summary": db_summary.summary,
                "summary_type": db_summary.summary_type,
                "word_count_original": db_summary.word_count_original,
                "word_count_summary": db_summary.word_count_summary,
                "compression_ratio": f"{compression_ratio}%",
                "created_at": db_summary.created_at
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating summary: {str(e)}")

@app.post("/generate/title", summary="Generate Title Suggestions")
async def generate_title(request: TitleRequest):
    """
    Generate multiple catchy title suggestions (not saved to database).
    
    **Content types:** blog, article, video, social_post, newsletter, podcast
    """
    try:
        generator = get_generator()
        titles = generator.generate_title(request.topic, request.content_type)
        
        return {
            "success": True,
            "message": "Titles generated successfully",
            "data": {
                "topic": request.topic,
                "content_type": request.content_type,
                "titles": titles,
                "count": len(titles)
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating titles: {str(e)}")

@app.post("/generate/seo", summary="Generate SEO Keywords")
async def generate_seo_keywords(request: SEORequest, db: Session = Depends(get_db)):
    """
    Generate SEO-optimized keywords with primary and long-tail suggestions.
    """
    try:
        generator = get_generator()
        result = generator.generate_seo_keywords(request.topic, request.content)
        
        # Save to database
        db_seo = crud.create_seo_keywords(
            db=db,
            topic=request.topic,
            content=request.content,
            primary_keywords=result["primary_keywords"],
            long_tail_keywords=result["long_tail_keywords"]
        )
        
        return {
            "success": True,
            "message": "SEO keywords generated successfully",
            "data": {
                "id": db_seo.id,
                "topic": db_seo.topic,
                "primary_keywords": json.loads(db_seo.primary_keywords),
                "long_tail_keywords": json.loads(db_seo.long_tail_keywords) if db_seo.long_tail_keywords else [],
                "total_keywords": len(result["primary_keywords"]) + len(result["long_tail_keywords"]),
                "created_at": db_seo.created_at
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating SEO keywords: {str(e)}")

# ==================== HISTORY ENDPOINTS ====================

@app.get("/history/blogs", summary="Get Blog History")
async def get_blog_history(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    """Get all saved blogs with pagination and preview"""
    try:
        blogs = crud.get_all_blogs(db, skip=skip, limit=limit)
        total_blogs = crud.count_total_content(db)["blogs"]
        
        return {
            "success": True,
            "data": [
                {
                    "id": blog.id,
                    "topic": blog.topic,
                    "tone": blog.tone,
                    "title": blog.title,
                    "content_preview": blog.content[:200] + "..." if len(blog.content) > 200 else blog.content,
                    "word_count": len(blog.content.split()),
                    "created_at": blog.created_at
                }
                for blog in blogs
            ],
            "pagination": {
                "skip": skip,
                "limit": limit,
                "total": total_blogs,
                "has_more": skip + limit < total_blogs
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching blog history: {str(e)}")

@app.get("/history/captions", summary="Get Caption History")
async def get_caption_history(skip: int = 0, limit: int = 50, platform: Optional[str] = None, db: Session = Depends(get_db)):
    """Get all saved captions with optional platform filtering"""
    try:
        if platform:
            captions = crud.get_captions_by_platform(db, platform)
        else:
            captions = crud.get_all_captions(db, skip=skip, limit=limit)
        
        total_captions = crud.count_total_content(db)["captions"]
        
        return {
            "success": True,
            "data": [
                {
                    "id": caption.id,
                    "topic": caption.topic,
                    "platform": caption.platform,
                    "content": caption.content,
                    "hashtags": caption.hashtags,
                    "character_count": len(caption.content),
                    "created_at": caption.created_at
                }
                for caption in captions
            ],
            "filter": {"platform": platform} if platform else None,
            "pagination": {
                "skip": skip,
                "limit": limit,
                "total": total_captions
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching caption history: {str(e)}")

@app.get("/history/summaries", summary="Get Summary History")
async def get_summary_history(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    """Get all saved summaries with compression metrics"""
    try:
        summaries = crud.get_all_summaries(db, skip=skip, limit=limit)
        total_summaries = crud.count_total_content(db)["summaries"]
        
        return {
            "success": True,
            "data": [
                {
                    "id": summary.id,
                    "summary": summary.summary,
                    "summary_type": summary.summary_type,
                    "word_count_original": summary.word_count_original,
                    "word_count_summary": summary.word_count_summary,
                    "compression_ratio": f"{round((summary.word_count_summary / summary.word_count_original) * 100, 1)}%" if summary.word_count_original else "N/A",
                    "created_at": summary.created_at
                }
                for summary in summaries
            ],
            "pagination": {
                "skip": skip,
                "limit": limit,
                "total": total_summaries
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching summary history: {str(e)}")

# ==================== MANAGEMENT ENDPOINTS ====================

@app.get("/blog/{blog_id}", summary="Get Specific Blog")
async def get_specific_blog(blog_id: int, db: Session = Depends(get_db)):
    """Get a specific blog by ID with full content"""
    try:
        blog = crud.get_blog(db, blog_id)
        if not blog:
            raise HTTPException(status_code=404, detail="Blog not found")
        
        return {
            "success": True,
            "data": {
                "id": blog.id,
                "topic": blog.topic,
                "tone": blog.tone,
                "title": blog.title,
                "content": blog.content,
                "word_count": len(blog.content.split()),
                "created_at": blog.created_at,
                "updated_at": blog.updated_at
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching blog: {str(e)}")

@app.delete("/delete/blog/{blog_id}", summary="Delete Blog")
async def delete_blog(blog_id: int, db: Session = Depends(get_db)):
    """Delete a specific blog"""
    try:
        success = crud.delete_blog(db, blog_id)
        if not success:
            raise HTTPException(status_code=404, detail="Blog not found")
        
        return {
            "success": True,
            "message": f"Blog {blog_id} deleted successfully"
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting blog: {str(e)}")

@app.post("/regenerate/blog", summary="Regenerate Blog Post")
async def regenerate_blog(request: RegenerateRequest, db: Session = Depends(get_db)):
    """Regenerate a blog post with same topic but potentially different tone"""
    try:
        # Get original blog
        original_blog = crud.get_blog(db, request.blog_id)
        if not original_blog:
            raise HTTPException(status_code=404, detail="Original blog not found")
        
        generator = get_generator()
        tone = request.tone if request.tone else original_blog.tone
        result = generator.generate_blog(original_blog.topic, tone)
        
        # Save as new blog
        db_blog = crud.create_blog(
            db=db,
            topic=original_blog.topic,
            tone=tone,
            title=result["title"],
            content=result["content"]
        )
        
        return {
            "success": True,
            "message": "Blog regenerated successfully",
            "data": {
                "id": db_blog.id,
                "original_id": request.blog_id,
                "topic": db_blog.topic,
                "tone": db_blog.tone,
                "title": db_blog.title,
                "content": db_blog.content,
                "word_count": len(db_blog.content.split()),
                "created_at": db_blog.created_at
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error regenerating blog: {str(e)}")

@app.get("/export/blog/{blog_id}", summary="Export Blog")
async def export_blog(blog_id: int, format: str = "md", db: Session = Depends(get_db)):
    """Export blog as downloadable file (markdown or text)"""
    try:
        blog = crud.get_blog(db, blog_id)
        if not blog:
            raise HTTPException(status_code=404, detail="Blog not found")
        
        # Clean filename
        safe_title = "".join(c for c in blog.title if c.isalnum() or c in (' ', '-', '_')).rstrip()
        safe_title = safe_title.replace(' ', '_')[:50]  # Limit length
        
        if format.lower() == "md":
            content = f"# {blog.title}\n\n**Topic:** {blog.topic}\n**Tone:** {blog.tone}\n**Created:** {blog.created_at}\n\n---\n\n{blog.content}"
            media_type = "text/markdown"
            filename = f"{safe_title}.md"
        else:  # txt format
            content = f"{blog.title}\n\nTopic: {blog.topic}\nTone: {blog.tone}\nCreated: {blog.created_at}\n\n{'-' * 50}\n\n{blog.content}"
            media_type = "text/plain"
            filename = f"{safe_title}.txt"
        
        return Response(
            content=content,
            media_type=media_type,
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error exporting blog: {str(e)}")

@app.get("/stats", summary="Get Content Statistics")
async def get_stats(db: Session = Depends(get_db)):
    """Get comprehensive content generation statistics"""
    try:
        stats = crud.count_total_content(db)
        
        # Get recent activity
        recent_blogs = crud.get_recent_blogs(db, limit=5)
        recent_captions = crud.get_recent_captions(db, limit=5)
        
        return {
            "success": True,
            "data": {
                "total_content": stats,
                "recent_activity": {
                    "recent_blogs": [
                        {
                            "id": blog.id,
                            "title": blog.title,
                            "topic": blog.topic,
                            "created_at": blog.created_at
                        }
                        for blog in recent_blogs
                    ],
                    "recent_captions": [
                        {
                            "id": caption.id,
                            "topic": caption.topic,
                            "platform": caption.platform,
                            "created_at": caption.created_at
                        }
                        for caption in recent_captions
                    ]
                },
                "summary": {
                    "total_items": sum(stats.values()),
                    "most_active_content_type": max(stats, key=stats.get) if stats else "none"
                }
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching statistics: {str(e)}")

# ==================== SEARCH ENDPOINTS ====================

@app.get("/search/blogs", summary="Search Blogs")
async def search_blogs(topic: str, db: Session = Depends(get_db)):
    """Search blogs by topic keyword"""
    try:
        blogs = crud.search_blogs_by_topic(db, topic)
        
        return {
            "success": True,
            "data": [
                {
                    "id": blog.id,
                    "topic": blog.topic,
                    "tone": blog.tone,
                    "title": blog.title,
                    "content_preview": blog.content[:150] + "..." if len(blog.content) > 150 else blog.content,
                    "created_at": blog.created_at
                }
                for blog in blogs
            ],
            "search_term": topic,
            "results_count": len(blogs)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error searching blogs: {str(e)}")

# ==================== UTILITY ENDPOINTS ====================

@app.get("/platforms", summary="Get Supported Platforms")
async def get_supported_platforms():
    """Get list of supported social media platforms"""
    return {
        "success": True,
        "data": {
            "platforms": [
                {"name": "instagram", "description": "Visual-focused, engaging content with emojis"},
                {"name": "twitter", "description": "Concise, under 280 characters, trending topics"},
                {"name": "linkedin", "description": "Professional, thought-provoking content"},
                {"name": "facebook", "description": "Conversational, storytelling approach"},
                {"name": "tiktok", "description": "Trendy, fun, viral content"},
                {"name": "youtube", "description": "Descriptive, SEO-friendly descriptions"}
            ]
        }
    }

@app.get("/tones", summary="Get Supported Tones")
async def get_supported_tones():
    """Get list of supported writing tones"""
    return {
        "success": True,
        "data": {
            "tones": [
                {"name": "professional", "description": "Formal, authoritative, business-focused"},
                {"name": "casual", "description": "Conversational, friendly, approachable"},
                {"name": "inspirational", "description": "Motivational, uplifting, encouraging"},
                {"name": "educational", "description": "Informative, teaching-focused, clear"},
                {"name": "humorous", "description": "Light, entertaining, engaging"},
                {"name": "technical", "description": "Precise, detailed, expert-level"},
                {"name": "storytelling", "description": "Narrative, personal, emotional"}
            ]
        }
    }

@app.get("/styles", summary="Get Image Styles")
async def get_image_styles():
    """Get list of supported image generation styles"""
    return {
        "success": True,
        "data": {
            "styles": [
                {"name": "realistic", "description": "Photorealistic, high-resolution images"},
                {"name": "cartoon", "description": "Animated, colorful, stylized artwork"},
                {"name": "abstract", "description": "Non-representational, artistic concepts"},
                {"name": "artistic", "description": "Fine art, painterly, classical styles"},
                {"name": "minimalist", "description": "Clean, simple, uncluttered designs"},
                {"name": "vintage", "description": "Retro, nostalgic, aged aesthetics"},
                {"name": "futuristic", "description": "Sci-fi, high-tech, cyberpunk themes"}
            ]
        }
    }

# ==================== HEALTH CHECK ENDPOINTS ====================

@app.get("/", summary="API Root")
async def root():
    """Health check endpoint with API information"""
    return {
        "message": "GenAI ContentCrafter API is running!",
        "version": "1.0.0",
        "status": "healthy",
        "features": [
            "Blog generation with 7 tones",
            "Social media captions for 6 platforms", 
            "AI image prompts with 7 styles",
            "Text summarization with 5 types",
            "SEO keyword generation",
            "Title suggestions",
            "Content history and management",
            "Export functionality"
        ],
        "endpoints": {
            "generation": ["/generate/blog", "/generate/caption", "/generate/image", "/generate/summary", "/generate/title", "/generate/seo"],
            "history": ["/history/blogs", "/history/captions", "/history/summaries"],
            "management": ["/blog/{id}", "/delete/blog/{id}", "/regenerate/blog", "/export/blog/{id}"],
            "utility": ["/stats", "/search/blogs", "/platforms", "/tones", "/styles"]
        }
    }

@app.get("/health", summary="Detailed Health Check")
async def health_check():
    """Detailed health check with model and database status"""
    try:
        # Check model
        generator = get_generator()
        model_status = generator.model is not None
        
        # Check database
        db = next(get_db())
        db_test = crud.count_total_content(db)
        db_status = True
        
        return {
            "status": "healthy",
            "timestamp": "2025-06-07T00:00:00Z",  # This would be dynamic in real implementation
            "components": {
                "model": {
                    "status": "healthy" if model_status else "unhealthy",
                    "loaded": model_status
                },
                "database": {
                    "status": "healthy" if db_status else "unhealthy",
                    "connected": db_status,
                    "total_records": sum(db_test.values()) if db_status else 0
                }
            }
        }
    except Exception as e:
        return {
            "status": "unhealthy",
            "error": str(e),
            "timestamp": "2025-06-07T00:00:00Z"
        }