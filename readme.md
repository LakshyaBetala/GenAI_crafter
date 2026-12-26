# 🚀 GenAI ContentCrafter

> **AI-Powered Content Generation Platform** - Create blogs, captions, summaries, and more using local GPT4All models. 100% offline, private, and powerful.


**On this page** · [Features](#-features) · [Architecture](#️-architecture) · [Quick Start](#-quick-start) · [Usage Guide](#-usage-guide) · [API Endpoints](#-api-endpoints)

## ✨ Features

### 🎯 **Content Generation**
- **📝 Blog Posts** - Professional, casual, inspirational, and more tones
- **📱 Social Media Captions** - Instagram, Twitter, LinkedIn, Facebook, TikTok, YouTube
- **🖼️ AI Image Prompts** - Realistic, cartoon, abstract, artistic styles
- **📄 Text Summaries** - Brief, detailed, bullet points, executive summaries
- **🏷️ Title Generation** - Catchy titles for blogs, videos, podcasts
- **🔍 SEO Keywords** - Primary and long-tail keyword suggestions

### 💾 **Data Management**
- **📊 Real-time Statistics** - Track your content generation
- **📚 Content History** - View, search, and filter all generated content
- **💾 Export Functionality** - Download content as Markdown or text files
- **🗑️ Content Management** - Delete, regenerate, and organize content

### 🛡️ **Privacy & Performance**
- **🔒 100% Local** - No data sent to external APIs
- **⚡ Fast Generation** - Local GPT4All model processing
- **💾 Persistent Storage** - SQLite database for content history
- **🌙 Beautiful UI** - Modern design with dark mode

## 🏗️ Architecture

```
genai-contentcrafter/
├── backend/                 # FastAPI + GPT4All backend
│   ├── app/
│   │   ├── main.py         # API routes and endpoints
│   │   ├── generator.py    # GPT4All content generation
│   │   ├── prompts.py      # Structured prompt templates
│   │   └── db/             # Database layer
│   │       ├── database.py # SQLAlchemy configuration
│   │       ├── models.py   # Database models
│   │       └── crud.py     # Database operations
│   └── requirements.txt    # Python dependencies
├── frontend/               # Next.js + Tailwind frontend
│   ├── app/
│   │   ├── page.tsx       # Main dashboard
│   │   └── history/       # Content history page
│   ├── components/        # Reusable UI components
│   │   ├── forms/         # Content generation forms
│   │   ├── content/       # Content display components
│   │   └── ui/            # Base UI components
│   └── lib/
│       └── api.ts         # API client
├── model/                 # GPT4All model files (.gguf)
└── .env.local            # Environment configuration
```

## 🚀 Quick Start

### 📋 Prerequisites

- **Python 3.8+**
- **Node.js 18+**
- **4GB+ RAM** (for GPT4All models)
- **3GB+ free disk space** (for model files)

### 📥 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/LakshyaBetala/GenAI_crafter.git
   cd GenAI_crafter
   ```

2. **Download GPT4All Model**
   ```bash
   # Create model directory
   mkdir model

   # Download recommended model (2GB)
   cd model
   wget https://gpt4all.io/models/gguf/llama-3.2-3b-instruct-q4_0.gguf
   ```

3. **Setup Backend**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

4. **Setup Frontend**
   ```bash
   cd frontend
   npm install --legacy-peer-deps
   echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local
   ```

### 🎯 Running the Application

1. **Start Backend Server**
   ```bash
   cd backend
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

2. **Start Frontend Server** (new terminal)
   ```bash
   cd frontend
   npm run dev
   ```

3. **Open Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000

## 📖 Usage Guide

### 🎨 Content Generation

1. **Select Content Type** - Choose from 6 different content types
2. **Fill Parameters** - Enter topic, tone, platform, or style
3. **Generate Content** - AI creates content using local GPT4All model
4. **Review & Edit** - Copy, download, or regenerate content
5. **Access History** - All content is automatically saved

### 📊 Dashboard Features

- **Real-time Stats** - Total generated, popular content types
- **Recent Activity** - Latest 5 generated items
- **Quick Access** - Jump between content types easily

### 📚 Content Management

- **Search & Filter** - Find content by type or keyword
- **Export Options** - Download as .md or .txt files
- **Bulk Actions** - Export all content at once
- **Content History** - View all generated content with timestamps

## 🔧 API Endpoints

### Generation Endpoints
```
POST /generate/blog       - Generate blog posts
POST /generate/caption    - Generate social media captions
POST /generate/image      - Generate AI image prompts
POST /generate/summary    - Generate text summaries
POST /generate/title      - Generate title suggestions
POST /generate/seo        - Generate SEO keywords
```

### Management Endpoints
```
GET  /history/blogs       - Get blog history
GET  /history/captions    - Get caption history
GET  /history/summaries   - Get summary history
GET  /stats              - Get generation statistics
DELETE /delete/blog/{id}  - Delete specific blog
GET  /export/blog/{id}    - Export blog as file
```

### Utility Endpoints
```
GET /platforms           - Get supported social platforms
GET /tones              - Get supported writing tones
GET /styles             - Get supported image styles
GET /health             - Health check
```

## 🛠️ Configuration

### Environment Variables

**Frontend (.env.local)**
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

**Backend (optional .env)**
```env
MODEL_PATH=../model
DATABASE_URL=sqlite:///./contentcrafter.db
```

### Model Configuration

**Supported Models:**
- **Llama 3.2 3B** (Recommended) - 2GB, fast & quality balanced
- **Llama 3.2 1B** - 1GB, faster but lower quality
- **Mistral 7B** - 4GB, highest quality but slower

**Model Requirements:**
- Format: `.gguf` files
- Place in: `model/` directory
- Memory: 4GB+ RAM recommended

## 🔍 Troubleshooting

### Common Issues

**422 Unprocessable Entity**
```bash
# Check if backend is running
curl http://localhost:8000/health

# Verify API format
curl -X POST http://localhost:8000/generate/blog \
  -H "Content-Type: application/json" \
  -d '{"topic":"test","tone":"professional"}'
```

**Model Loading Issues**
```bash
# Check model file exists
ls -la model/*.gguf

# Check model file size (should be 1GB+)
du -h model/*.gguf

# Check available memory
free -h
```

**Frontend Connection Issues**
```bash
# Verify environment variable
cat frontend/.env.local

# Check if ports are free
netstat -tulpn | grep :3000
netstat -tulpn | grep :8000
```

### Performance Optimization

**For Better Speed:**
- Use smaller models (Llama 3.2 1B)
- Reduce max_tokens in generator.py
- Ensure sufficient RAM (4GB+)

**For Better Quality:**
- Use larger models (Mistral 7B)
- Increase temperature in generator.py
- Use more detailed prompts

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 Development

### Backend Development
```bash
# Install development dependencies
pip install pytest black flake8

# Run tests
pytest

# Format code
black app/

# Lint code
flake8 app/
```

### Frontend Development
```bash
# Install development dependencies
npm install --save-dev @types/node typescript

# Type checking
npm run type-check

# Linting
npm run lint
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **GPT4All** - Local LLM inference
- **FastAPI** - High-performance Python API framework
- **Next.js** - React framework for production
- **Tailwind CSS** - Utility-first CSS framework
- **Shadcn/ui** - Beautiful UI components

## 📞 Support

If you encounter any issues:

1. Check the [Troubleshooting](#-troubleshooting) section
2. Review [GitHub Issues](link-to-issues)
3. Create a new issue with:
   - Error messages
   - Steps to reproduce
   - System information (OS, Python version, Node version)

## 🌟 Features Roadmap

- [ ] **Multi-language Support** - Support for multiple languages
- [ ] **Batch Processing** - Generate multiple content pieces at once
- [ ] **Template System** - Save and reuse custom prompts
- [ ] **Content Scheduling** - Schedule content generation
- [ ] **Analytics Dashboard** - Advanced content performance metrics
- [ ] **Plugin System** - Extend functionality with plugins

---

**Built with ❤️ for content creators who value privacy and local AI processing.**
