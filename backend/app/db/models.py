from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func
from .database import Base

class Blog(Base):
    """
    Database model for storing generated blog posts
    """
    __tablename__ = "blogs"
    
    id = Column(Integer, primary_key=True, index=True)
    topic = Column(String(255), nullable=False)
    tone = Column(String(100), nullable=False)
    title = Column(String(500), nullable=True)  # Generated title
    content = Column(Text, nullable=False)      # Full blog content
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class Caption(Base):
    """
    Database model for storing generated social media captions
    """
    __tablename__ = "captions"
    
    id = Column(Integer, primary_key=True, index=True)
    topic = Column(String(255), nullable=False)
    platform = Column(String(50), nullable=False)  # instagram, twitter, linkedin, etc.
    content = Column(Text, nullable=False)          # Caption text
    hashtags = Column(Text, nullable=True)          # Generated hashtags
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class ImagePrompt(Base):
    """
    Database model for storing generated image prompts
    """
    __tablename__ = "image_prompts"
    
    id = Column(Integer, primary_key=True, index=True)
    topic = Column(String(255), nullable=False)
    style = Column(String(100), nullable=True)      # realistic, cartoon, abstract, etc.
    prompt = Column(Text, nullable=False)           # Full image prompt
    negative_prompt = Column(Text, nullable=True)   # What to avoid in image
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class Summary(Base):
    """
    Database model for storing text summaries
    """
    __tablename__ = "summaries"
    
    id = Column(Integer, primary_key=True, index=True)
    original_text = Column(Text, nullable=False)    # Original text to summarize
    summary_type = Column(String(50), nullable=False)  # brief, detailed, bullet_points
    summary = Column(Text, nullable=False)          # Generated summary
    word_count_original = Column(Integer, nullable=True)
    word_count_summary = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class SEOKeywords(Base):
    """
    Database model for storing SEO keyword suggestions
    """
    __tablename__ = "seo_keywords"
    
    id = Column(Integer, primary_key=True, index=True)
    topic = Column(String(255), nullable=False)
    content = Column(Text, nullable=True)           # Optional content for analysis
    primary_keywords = Column(Text, nullable=False) # Main keywords (JSON string)
    long_tail_keywords = Column(Text, nullable=True) # Long-tail keywords (JSON string)
    search_volume_tier = Column(String(20), nullable=True)  # high, medium, low
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())