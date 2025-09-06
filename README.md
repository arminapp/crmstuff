# Voice CRM Builder

A powerful voice-powered application that uses GPT-4 to understand your business needs and automatically generates a custom CRM system with tables, graphs, and voice interaction capabilities.

## 🌟 Features

### Phase 1: Voice Assessment
- **Real-time Voice Recognition**: Speak naturally about your business needs
- **Dynamic Requirements Tracking**: See your requirements being captured and categorized in real-time
- **Progress Visualization**: Track completion percentage as you provide more information
- **Intelligent Questioning**: AI asks follow-up questions to gather comprehensive requirements

### Phase 2: CRM Generation
- **AI-Powered Schema Creation**: Automatically generates database tables and relationships
- **Custom Field Types**: Support for text, numbers, dates, emails, phone, select options, and booleans
- **Sample Data Generation**: Creates realistic sample data based on your business context
- **Industry-Specific Customization**: Tailors CRM structure to your specific industry and workflow

### Phase 3: Interactive CRM
- **Data Tables**: Full CRUD operations with search, sort, and filter capabilities
- **Interactive Charts**: Bar charts, pie charts, and line graphs with customizable data views
- **Voice Commands**: Ask questions about your data using natural language
- **Real-time Analytics**: Quick stats and insights about your CRM data

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- OpenAI API key (supports GPT-4)
- Modern browser with speech recognition support (Chrome, Edge, Safari)

### Installation

1. **Install dependencies**:
```bash
npm install
```

2. **Set up environment variables**:
```bash
cp .env.example .env.local
```

Edit `.env.local` and add your OpenAI API key:
```
NEXT_PUBLIC_OPENAI_API_KEY=your-openai-api-key-here
```

3. **Run the development server**:
```bash
npm run dev
```

4. **Open your browser**:
Navigate to `http://localhost:3000`

## 🎙️ How to Use

### 1. Start Voice Assessment
- Click "Start Building My CRM" on the landing page
- Grant microphone permissions when prompted
- Begin speaking about your business needs

### 2. Describe Your Business
Tell the AI about:
- **Industry & Business Type**: "I run a real estate agency..."
- **Key Features Needed**: "I need to track contacts, deals, and properties..."
- **Data Requirements**: "I want to store client information, property details..."
- **Workflow Preferences**: "My sales process involves lead qualification..."
- **Integration Needs**: "I need to connect with email marketing..."

### 3. Generate Your CRM
- Watch as requirements are captured and categorized
- When you have enough information (3+ requirements), click "Generate My CRM"
- Wait 30-60 seconds for AI to create your custom CRM

### 4. Interact with Your CRM
- **Tables View**: Browse, search, and manage your data
- **Charts View**: Visualize your data with interactive graphs
- **Voice Commands**: Ask questions like:
  - "Show me all contacts"
  - "How many deals do we have?"
  - "Create a sales chart"
  - "What's our revenue this month?"

## 🛠️ Technical Architecture

### Frontend
- **Next.js 15**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **Recharts**: Data visualization library
- **Lucide React**: Icon library

### Voice & AI Integration
- **Web Speech API**: Browser-native speech recognition
- **Speech Synthesis API**: Text-to-speech for responses
- **OpenAI GPT-4**: Natural language processing and CRM generation
- **React Speech Recognition**: Speech recognition hooks

### State Management
- **Zustand**: Lightweight state management
- **Real-time Updates**: Live requirement tracking and progress updates

## 🎯 Example Use Cases

### Real Estate Agency
- **Tables**: Contacts, Properties, Deals, Showings
- **Voice Commands**: "Show me properties under $500K", "How many showings this week?"

### Consulting Firm
- **Tables**: Clients, Projects, Tasks, Invoices
- **Voice Commands**: "What projects are overdue?", "Show revenue by client"

### E-commerce Store
- **Tables**: Customers, Products, Orders, Reviews
- **Voice Commands**: "Top selling products this month", "Show customer satisfaction"

## 🔧 Browser Compatibility

- **Chrome**: Full support (recommended)
- **Edge**: Full support
- **Safari**: Full support
- **Firefox**: Limited speech recognition support

## 🆘 Troubleshooting

### Speech Recognition Not Working
- Ensure you're using a supported browser
- Check microphone permissions
- Try refreshing the page and granting permissions again

### OpenAI API Issues
- Verify your API key is correct in `.env.local`
- Check your OpenAI account has sufficient credits
- Ensure you're using GPT-4 for best results

### Build Errors
- Run `npm install` to ensure all dependencies are installed
- Check that you have Node.js 18+ installed
- Clear the Next.js cache: `rm -rf .next`

---

**Built with ❤️ using Next.js, OpenAI GPT-4, and modern web technologies.**
