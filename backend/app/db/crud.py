from sqlalchemy.orm import Session
from . import models
from typing import List, Optional
import json

# ==================== BLOG CRUD OPERATIONS ====================

def create_blog(db: Session, topic: str, tone: str, title: str, content: str):
    """Create a new blog post in database"""
    db_blog = models.Blog(
        topic=topic,
        tone=tone,
        title=title,
        content=content
    )
    db.add(db_blog)
    db.commit()
    db.refresh(db_blog)
    return db_blog

def get_blog(db: Session, blog_id: int):
    """Get a specific blog by ID"""
    return db.query(models.Blog).filter(models.Blog.id == blog_id).first()

def get_all_blogs(db: Session, skip: int = 0, limit: int = 100):
    """Get all blogs with pagination"""
    return db.query(models.Blog).offset(skip).limit(limit).all()

def delete_blog(db: Session, blog_id: int):
    """Delete a blog by ID"""
    db_blog = db.query(models.Blog).filter(models.Blog.id == blog_id).first()
    if db_blog:
        db.delete(db_blog)
        db.commit()
        return True
    return False

# ==================== CAPTION CRUD OPERATIONS ====================

def create_caption(db: Session, topic: str, platform: str, content: str, hashtags: str = None):
    """Create a new caption in database"""
    db_caption = models.Caption(
        topic=topic,
        platform=platform,
        content=content,
        hashtags=hashtags
    )
    db.add(db_caption)
    db.commit()
    db.refresh(db_caption)
    return db_caption

def get_caption(db: Session, caption_id: int):
    """Get a specific caption by ID"""
    return db.query(models.Caption).filter(models.Caption.id == caption_id).first()

def get_all_captions(db: Session, skip: int = 0, limit: int = 100):
    """Get all captions with pagination"""
    return db.query(models.Caption).offset(skip).limit(limit).all()

def delete_caption(db: Session, caption_id: int):
    """Delete a caption by ID"""
    db_caption = db.query(models.Caption).filter(models.Caption.id == caption_id).first()
    if db_caption:
        db.delete(db_caption)
        db.commit()
        return True
    return False

# ==================== IMAGE PROMPT CRUD OPERATIONS ====================

def create_image_prompt(db: Session, topic: str, style: str, prompt: str, negative_prompt: str = None):
    """Create a new image prompt in database"""
    db_prompt = models.ImagePrompt(
        topic=topic,
        style=style,
        prompt=prompt,
        negative_prompt=negative_prompt
    )
    db.add(db_prompt)
    db.commit()
    db.refresh(db_prompt)
    return db_prompt

def get_image_prompt(db: Session, prompt_id: int):
    """Get a specific image prompt by ID"""
    return db.query(models.ImagePrompt).filter(models.ImagePrompt.id == prompt_id).first()

def get_all_image_prompts(db: Session, skip: int = 0, limit: int = 100):
    """Get all image prompts with pagination"""
    return db.query(models.ImagePrompt).offset(skip).limit(limit).all()

# ==================== SUMMARY CRUD OPERATIONS ====================

def create_summary(db: Session, original_text: str, summary_type: str, summary: str, 
                  word_count_original: int = None, word_count_summary: int = None):
    """Create a new summary in database"""
    db_summary = models.Summary(
        original_text=original_text,
        summary_type=summary_type,
        summary=summary,
        word_count_original=word_count_original,
        word_count_summary=word_count_summary
    )
    db.add(db_summary)
    db.commit()
    db.refresh(db_summary)
    return db_summary

def get_summary(db: Session, summary_id: int):
    """Get a specific summary by ID"""
    return db.query(models.Summary).filter(models.Summary.id == summary_id).first()

def get_all_summaries(db: Session, skip: int = 0, limit: int = 100):
    """Get all summaries with pagination"""
    return db.query(models.Summary).offset(skip).limit(limit).all()

# ==================== SEO KEYWORDS CRUD OPERATIONS ====================

def create_seo_keywords(db: Session, topic: str, content: str, primary_keywords: List[str], 
                       long_tail_keywords: List[str] = None, search_volume_tier: str = None):
    """Create new SEO keywords in database"""
    db_seo = models.SEOKeywords(
        topic=topic,
        content=content,
        primary_keywords=json.dumps(primary_keywords),  # Convert list to JSON string
        long_tail_keywords=json.dumps(long_tail_keywords) if long_tail_keywords else None,
        search_volume_tier=search_volume_tier
    )
    db.add(db_seo)
    db.commit()
    db.refresh(db_seo)
    return db_seo

def get_seo_keywords(db: Session, seo_id: int):
    """Get specific SEO keywords by ID"""
    return db.query(models.SEOKeywords).filter(models.SEOKeywords.id == seo_id).first()

def get_all_seo_keywords(db: Session, skip: int = 0, limit: int = 100):
    """Get all SEO keyword records with pagination"""
    return db.query(models.SEOKeywords).offset(skip).limit(limit).all()

# ==================== UTILITY FUNCTIONS ====================

def get_recent_blogs(db: Session, limit: int = 10):
    """Get most recent blogs"""
    return db.query(models.Blog).order_by(models.Blog.created_at.desc()).limit(limit).all()

def get_recent_captions(db: Session, limit: int = 10):
    """Get most recent captions"""
    return db.query(models.Caption).order_by(models.Caption.created_at.desc()).limit(limit).all()

def search_blogs_by_topic(db: Session, topic_keyword: str):
    """Search blogs by topic keyword"""
    return db.query(models.Blog).filter(models.Blog.topic.contains(topic_keyword)).all()

def get_captions_by_platform(db: Session, platform: str):
    """Get all captions for a specific platform"""
    return db.query(models.Caption).filter(models.Caption.platform == platform).all()

def count_total_content(db: Session):
    """Get total count of all content types"""
    return {
        "blogs": db.query(models.Blog).count(),
        "captions": db.query(models.Caption).count(),
        "image_prompts": db.query(models.ImagePrompt).count(),
        "summaries": db.query(models.Summary).count(),
        "seo_keywords": db.query(models.SEOKeywords).count()
    }