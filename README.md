# 🧠 Wallet Mind Map Analyzer

> AI-powered blockchain visualization that transforms wallet data into interactive mind maps using Tatum MCP and Claude AI integration.

## ✨ Features

### 🎯 **Intelligent Analysis**
- **MCP Integration**: Leverages Tatum MCP server for real-time blockchain data
- **AI Enhancement**: Claude AI provides intelligent transaction analysis and insights
- **Natural Language Processing**: Enter prompts like "Show token activity for wallet 0x..."
- **Smart Token Detection**: Automatic token metadata fetching with proper decimal handling

### 🗺️ **Interactive Visualizations**
- **Mind Map Overview**: D3.js-powered force-directed graphs showing token relationships
- **Transaction Journey**: Linear chronological view of token transaction history
- **Real-time Updates**: Dynamic nodes that scale with transaction volume
- **Hover Details**: Rich tooltips with transaction counts and volumes

### ⚡ **Modern Architecture**
- **Next.js 14**: App Router with server-side rendering and API routes
- **TypeScript**: Full type safety with Zod schema validation
- **TanStack Query**: Optimized data fetching with automatic caching

### 🔐 **Data Integrity** 
- **Schema Validation**: Zod-powered runtime validation of MCP responses
- **Type Safety**: Strict TypeScript interfaces for all data structures
- **Error Handling**: Graceful fallbacks with detailed error reporting
- **Clean Data Separation**: Pure real data vs clearly marked mock data

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and pnpm
- Tatum API key from [tatum.io](https://tatum.io)
- Anthropic API key for AI features (optional)

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd wallet-mindmap-analyzer

# Install dependencies
pnpm install

# Set up environment variables
cp .env.local.example .env.local
# Edit .env.local with your API keys

# Start development server
pnpm dev

# Open http://localhost:3000
```

### Environment Setup

Create `.env.local` with your API keys:

```env
# Tatum API Configuration
TATUM_API_KEY=your_tatum_api_key_here

# Anthropic API Configuration (for AI features)
ANTHROPIC_API_KEY=your_anthropic_api_key_here
```

## 🛠️ Tech Stack

### Core Framework
- **Next.js 14** - React framework with App Router
- **TypeScript 5.3** - Static type checking
- **Tailwind CSS 3.3** - Utility-first CSS framework

### Data & APIs
- **@modelcontextprotocol/sdk** - MCP integration for Tatum
- **@anthropic-ai/sdk** - Claude AI integration
- **Zod 4.1** - Runtime schema validation
- **TanStack Query 5.8** - Data fetching and caching

### Visualization
- **D3.js 7.8** - Interactive data visualization
- **Force-directed graphs** - Mind map layouts
- **SVG animations** - Smooth transitions and interactions

### Development
- **ESLint** - Code linting
- **pnpm** - Fast package manager
- **PostCSS & Autoprefixer** - CSS processing

## 📖 Usage Guide

### 1. Basic Analysis
```
Enter: "Show token activity for wallet 0xFF2DB18C766C1b1d7790ab1c5148231E171b1969"
Result: Interactive mind map with token nodes connected to wallet center
```

### 2. Token Journey
```
1. Click any token node in the mind map
2. View chronological transaction history
3. Analyze trading patterns and volumes
```

### 3. Advanced Features
- **Drag & Drop**: Move nodes to explore relationships
- **Hover Details**: Rich tooltips with transaction data
- **Real-time Processing**: Live blockchain data fetching
- **AI Insights**: Intelligent analysis of trading patterns

## 🏗️ Project Architecture

```
wallet-mindmap-analyzer/
├── app/                          # Next.js App Router
│   ├── api/
│   │   ├── analyze/route.ts      # Wallet analysis endpoint
│   │   └── journey/route.ts      # Token journey endpoint
│   ├── globals.css               # Global styles & animations
│   ├── layout.tsx                # Root layout with providers
│   ├── page.tsx                  # Main application page
│   └── providers.tsx             # React Query setup
├── components/
│   ├── mind-map.tsx             # D3.js mind map visualization
│   └── token-journey.tsx        # Transaction timeline component
├── lib/
│   ├── mcp-server.ts            # Tatum MCP integration layer
│   └── types.ts                 # TypeScript interfaces
├── .env.local.example           # Environment template
└── README.md                    # This file
```

### Key Components

#### `lib/mcp-server.ts`
- **MCP Integration**: Connects to Tatum MCP server using proper SDK
- **AI Enhancement**: Claude AI integration for transaction analysis
- **Data Transformation**: Converts Tatum responses to mind map format
- **Schema Validation**: Zod-powered type safety and validation
- **Error Handling**: Graceful fallbacks and detailed logging

#### `components/mind-map.tsx`
- **D3.js Visualization**: Force-directed graph layout
- **Interactive Nodes**: Drag, hover, and click interactions
- **Dynamic Sizing**: Node sizes scale with transaction volume
- **Real-time Updates**: Smooth animations and transitions

#### `components/token-journey.tsx`
- **Linear Timeline**: Chronological transaction visualization
- **Horizontal Flow**: Clean progression from left to right
- **Transaction Details**: Rich metadata display
- **Navigation**: Back to overview functionality

## 🎯 Hackathon Demo Features

Perfect for the **Tatum MCP Hackathon**:

### ✅ **MCP Integration Excellence**
- Uses official `@modelcontextprotocol/sdk`
- Implements proper `get_wallet_portfolio` and `get_transaction_history` calls
- Real-time blockchain data processing via Tatum MCP

### ✅ **Innovation & Uniqueness**
- **Mind Map Visualization**: Novel approach vs traditional tables/lists
- **AI-Powered Analysis**: Claude integration for intelligent insights
- **Dual View System**: Overview mind maps + detailed transaction journeys

### ✅ **Technical Excellence**
- **Type Safety**: Full TypeScript with Zod schema validation
- **Performance**: TanStack Query caching + optimized D3.js rendering
- **Error Handling**: Graceful fallbacks and user-friendly error messages
- **Code Quality**: Clean architecture with separation of concerns

### ✅ **Demo-Ready**
- **Example Prompts**: Pre-loaded wallet addresses for quick demos
- **Real Data**: Actual blockchain transactions from Tatum
- **Responsive UI**: Works on laptops, tablets, and mobile devices
- **Fast Loading**: Optimized for live demonstrations

## 📦 Available Scripts

```bash
# Development
pnpm dev              # Start development server
pnpm build            # Build for production
pnpm start            # Start production server

# Quality Assurance  
pnpm lint             # Run ESLint linting
pnpm type-check       # Run TypeScript type checking

# Package Management
pnpm install          # Install dependencies
pnpm update           # Update dependencies
```

## 🔍 API Endpoints

### `POST /api/analyze`
Analyzes wallet token activity and returns mind map data.

**Request Body:**
```json
{
  "prompt": "Show token activity for wallet 0x..."
}
```

**Response:**
```json
{
  "data": {
    "center": { "id": "wallet", "address": "0x...", ... },
    "nodes": [{ "id": "usdc", "label": "USDC\n(1.2K)", ... }],
    "links": [{ "source": "wallet", "target": "usdc", ... }],
    "isRealData": true
  },
  "processingTime": 1234
}
```

### `POST /api/journey`
Fetches detailed transaction history for a specific token.

**Request Body:**
```json
{
  "walletAddress": "0x...",
  "tokenAddress": "0x..."
}
```

**Response:**
```json
{
  "data": {
    "tokenSymbol": "USDC",
    "transactions": [...],
    "totalSent": "1000.00 USDC",
    "totalReceived": "1200.00 USDC",
    "netFlow": "200.00 USDC",
    "isRealData": true
  },
  "processingTime": 856
}
```

## 🎨 UI/UX Features

### 🌈 **Modern Design**
- **Glassmorphism**: Frosted glass effects with backdrop blur
- **Gradient Backgrounds**: Beautiful color transitions
- **Smooth Animations**: CSS transitions and D3.js animations
- **Responsive Layout**: Mobile-first responsive design

### 🎯 **User Experience**
- **Example Prompts**: Click-to-use example wallet addresses
- **Loading States**: Beautiful spinners and progress indicators
- **Error Handling**: User-friendly error messages and recovery
- **Keyboard Shortcuts**: Enter to submit, intuitive navigation

### ⚡ **Performance**
- **Optimized Rendering**: Efficient D3.js updates and React reconciliation
- **Data Caching**: TanStack Query prevents redundant API calls
- **Lazy Loading**: Components load only when needed
- **Bundle Optimization**: Code splitting and tree shaking

## 🔧 Development Notes

### MCP Integration
The project uses the official MCP SDK with proper error handling and schema validation. All blockchain data comes from Tatum's MCP server, ensuring reliability and accuracy.

### Type Safety
Every data structure is properly typed with TypeScript interfaces and validated at runtime using Zod schemas. This prevents runtime errors and provides excellent developer experience.

### Data Flow
1. User enters wallet address
2. Frontend sends request to `/api/analyze`
3. Backend calls Tatum MCP for portfolio data
4. Data is validated and transformed
5. Claude AI enhances with insights
6. Frontend renders interactive mind map
7. User clicks tokens for detailed journey view

### Performance Optimizations
- **React Query**: Automatic background refetching and caching
- **D3.js Optimization**: Efficient DOM updates and smooth animations
- **Next.js**: Server-side rendering and automatic code splitting
- **Tailwind CSS**: Utility-first approach reduces bundle size

## 🚀 Deployment

### Vercel (Recommended)
```bash
# Connect to Vercel
npx vercel

# Add environment variables in Vercel dashboard
# Deploy automatically on git push
```

### Docker
```bash
# Build image
docker build -t wallet-mindmap-analyzer .

# Run container
docker run -p 3000:3000 wallet-mindmap-analyzer
```

### Manual Deployment
```bash
# Build for production
pnpm build

# Start production server
pnpm start
```

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Development Guidelines
- Use TypeScript for all new code
- Add appropriate error handling
- Include type definitions
- Test with real Tatum MCP data
- Follow existing code style

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- **Tatum** for providing excellent MCP blockchain infrastructure
- **Anthropic** for Claude AI integration capabilities
- **Next.js** team for the amazing React framework
- **D3.js** community for powerful visualization tools

---

**Built with ❤️ for the Tatum MCP Hackathon**

*Ready to revolutionize how we visualize blockchain data!* 🚀
