from gpt4all import GPT4All
import os
import re
from typing import List, Dict, Optional

# Import prompt templates
from .prompts import (
    get_blog_prompt, get_caption_prompt, get_image_prompt,
    get_summary_prompt, get_title_prompt, get_seo_prompt
)

class ContentGenerator:
    """
    Main class for generating content using GPT4All local model with structured prompts
    """
    
    def __init__(self, model_path: str = None):
        """
        Initialize the GPT4All model
        
        Args:
            model_path: Path to the .gguf model file
        """
        # Default model path - adjust based on your model location
        if model_path is None:
            model_path = os.path.join(os.path.dirname(__file__), "..", "..", "model")
        
        self.model_path = model_path
        self.model = None
        self._load_model()
    
    def _load_model(self):
        """Load the GPT4All model"""
        try:
            # Look for .gguf files in the model directory
            model_files = [f for f in os.listdir(self.model_path) if f.endswith('.gguf')]
            
            if not model_files:
                raise FileNotFoundError("No .gguf model files found in model directory")
            
            # Use the first available model file
            model_file = model_files[0]
            full_model_path = os.path.join(self.model_path, model_file)
            
            print(f"Loading model: {model_file}")
            self.model = GPT4All(full_model_path)
            print("Model loaded successfully!")
            
        except Exception as e:
            print(f"Error loading model: {e}")
            raise
    
    def _chat(self, prompt: str, max_tokens: int = 500) -> str:
        """
        Helper method to chat with the model
        
        Args:
            prompt: Input prompt for the model
            max_tokens: Maximum tokens to generate
            
        Returns:
            Generated text response
        """
        try:
            with self.model.chat_session():
                response = self.model.generate(
                    prompt=prompt,
                    max_tokens=max_tokens,
                    temp=0.7,
                    top_p=0.9,
                    top_k=40
                )
                return response.strip()
        except Exception as e:
            print(f"Error generating content: {e}")
            return "Error: Unable to generate content"
    
    def generate_blog(self, topic: str, tone: str) -> Dict[str, str]:
        """
        Generate a blog post using structured prompts
        
        Args:
            topic: Blog topic
            tone: Writing tone (professional, casual, inspirational, etc.)
            
        Returns:
            Dictionary with title and content
        """
        # Use structured prompt from prompts.py
        prompt = get_blog_prompt(topic, tone)
        response = self._chat(prompt, max_tokens=800)
        
        # Try to extract title and content
        lines = response.split('\n')
        title = lines[0].strip() if lines else f"Blog Post: {topic}"
        content = '\n'.join(lines[1:]).strip() if len(lines) > 1 else response
        
        # Clean up title (remove common prefixes)
        title = re.sub(r'^(Title:|Blog Post:|Article:)\s*', '', title, flags=re.IGNORECASE)
        
        return {
            "title": title,
            "content": content
        }
    
    def generate_caption(self, topic: str, platform: str) -> Dict[str, str]:
        """
        Generate social media caption using platform-specific prompts
        
        Args:
            topic: Caption topic
            platform: Social media platform (instagram, twitter, linkedin, facebook, tiktok, youtube)
            
        Returns:
            Dictionary with content and hashtags
        """
        # Use structured prompt from prompts.py
        prompt = get_caption_prompt(topic, platform)
        response = self._chat(prompt, max_tokens=300)
        
        # Parse response to extract caption and hashtags
        caption_match = re.search(r'Caption:\s*(.*?)(?=Hashtags:|$)', response, re.DOTALL)
        hashtags_match = re.search(r'Hashtags:\s*(.*?)$', response, re.DOTALL)
        
        caption = caption_match.group(1).strip() if caption_match else response
        hashtags = hashtags_match.group(1).strip() if hashtags_match else ""
        
        # Clean up caption and hashtags
        caption = caption.replace('\n', ' ').strip()
        
        return {
            "content": caption,
            "hashtags": hashtags
        }
    
    def generate_image_prompt(self, topic: str, style: str = "realistic") -> Dict[str, str]:
        """
        Generate AI image prompt using style-specific templates
        
        Args:
            topic: Image topic
            style: Image style (realistic, cartoon, abstract, artistic, minimalist, vintage, futuristic)
            
        Returns:
            Dictionary with prompt and negative_prompt
        """
        # Use structured prompt from prompts.py
        prompt = get_image_prompt(topic, style)
        response = self._chat(prompt, max_tokens=400)
        
        # Parse response
        positive_match = re.search(r'Positive Prompt:\s*(.*?)(?=Negative Prompt:|$)', response, re.DOTALL)
        negative_match = re.search(r'Negative Prompt:\s*(.*?)$', response, re.DOTALL)
        
        positive_prompt = positive_match.group(1).strip() if positive_match else response
        negative_prompt = negative_match.group(1).strip() if negative_match else ""
        
        # Clean up prompts
        positive_prompt = positive_prompt.replace('\n', ' ').strip()
        negative_prompt = negative_prompt.replace('\n', ' ').strip()
        
        return {
            "prompt": positive_prompt,
            "negative_prompt": negative_prompt
        }
    
    def generate_summary(self, text: str, summary_type: str = "brief") -> Dict[str, any]:
        """
        Generate text summary using type-specific prompts
        
        Args:
            text: Text to summarize
            summary_type: Type of summary (brief, detailed, bullet_points, executive, technical)
            
        Returns:
            Dictionary with summary and word counts
        """
        # Use structured prompt from prompts.py
        prompt = get_summary_prompt(text, summary_type)
        response = self._chat(prompt, max_tokens=400)
        
        # Count words
        original_word_count = len(text.split())
        summary_word_count = len(response.split())
        
        return {
            "summary": response,
            "word_count_original": original_word_count,
            "word_count_summary": summary_word_count
        }
    
    def generate_title(self, topic: str, content_type: str = "blog") -> List[str]:
        """
        Generate catchy titles using content-type specific prompts
        
        Args:
            topic: Content topic
            content_type: Type of content (blog, article, video, social_post, newsletter, podcast)
            
        Returns:
            List of title suggestions
        """
        # Use structured prompt from prompts.py
        prompt = get_title_prompt(topic, content_type)
        response = self._chat(prompt, max_tokens=300)
        
        # Extract numbered titles
        titles = re.findall(r'\d+\.\s*(.*)', response)
        
        # If regex fails, split by lines and clean
        if not titles:
            lines = [line.strip() for line in response.split('\n') if line.strip()]
            # Filter out lines that look like titles (avoid instruction text)
            titles = [line for line in lines if not line.lower().startswith(('title', 'here', 'generate', 'create'))]
        
        # Clean up titles
        cleaned_titles = []
        for title in titles[:5]:  # Max 5 titles
            # Remove common prefixes and clean
            cleaned = re.sub(r'^(Title:|Article:|\d+\.)\s*', '', title, flags=re.IGNORECASE)
            cleaned = cleaned.strip(' "\'')
            if cleaned and len(cleaned) > 10:  # Ensure it's a substantial title
                cleaned_titles.append(cleaned)
        
        return cleaned_titles
    
    def generate_seo_keywords(self, topic: str, content: str = "") -> Dict[str, List[str]]:
        """
        Generate SEO keywords using structured prompts
        
        Args:
            topic: Main topic
            content: Optional content for analysis
            
        Returns:
            Dictionary with primary and long-tail keywords
        """
        # Use structured prompt from prompts.py
        prompt = get_seo_prompt(topic, content)
        response = self._chat(prompt, max_tokens=400)
        
        # Extract keywords
        primary_match = re.search(r'Primary Keywords:(.*?)(?=Long-tail Keywords:|$)', response, re.DOTALL)
        longtail_match = re.search(r'Long-tail Keywords:(.*?)$', response, re.DOTALL)
        
        primary_keywords = []
        longtail_keywords = []
        
        if primary_match:
            primary_keywords = re.findall(r'\d+\.\s*(.*)', primary_match.group(1))
        
        if longtail_match:
            longtail_keywords = re.findall(r'\d+\.\s*(.*)', longtail_match.group(1))
        
        # Clean up keywords
        primary_keywords = [kw.strip(' "\'') for kw in primary_keywords if kw.strip()]
        longtail_keywords = [kw.strip(' "\'') for kw in longtail_keywords if kw.strip()]
        
        # Fallback if extraction failed
        if not primary_keywords and not longtail_keywords:
            # Try alternative parsing
            lines = [line.strip() for line in response.split('\n') if line.strip()]
            keywords = [line for line in lines if not line.lower().startswith(('primary', 'long-tail', 'keywords', 'seo'))]
            
            # Split roughly in half
            mid = len(keywords) // 2
            primary_keywords = keywords[:mid] if keywords else [topic]
            longtail_keywords = keywords[mid:] if len(keywords) > mid else [f"how to {topic}", f"best {topic}"]
        
        return {
            "primary_keywords": primary_keywords[:5],  # Limit to 5
            "long_tail_keywords": longtail_keywords[:5]  # Limit to 5
        }

# Global instance
generator = None

def get_generator():
    """Get or create the global generator instance"""
    global generator
    if generator is None:
        generator = ContentGenerator()
    return generator