// app/page.tsx
'use client'

import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { MindMap } from '@/components/mind-map'
import { TokenJourney } from '@/components/token-journey'
import { MCPAnalysisRequest, MCPAnalysisResponse, MCPJourneyRequest, MCPJourneyResponse, ViewMode } from '@/lib/types'

const EXAMPLE_PROMPTS = [
    'Show token activity for wallet 0xFF2DB18C766C1b1d7790ab1c5148231E171b1969',
    'Analyze ERC20 interactions for 0x6709383e211AB08a6e3270532E756220400424a6',
    'Create mind map of token flows for 0x557e17a790C85D867813Fd9446A5263307A44Ca7',
]

export default function Home() {
    const [prompt, setPrompt] = useState('')
    const [viewMode, setViewMode] = useState<ViewMode>('overview')
    const [selectedToken, setSelectedToken] = useState<string | null>(null)
    const [selectedWallet, setSelectedWallet] = useState<string | null>(null)

    const analysisMutation = useMutation({
        mutationFn: async (request: MCPAnalysisRequest): Promise<MCPAnalysisResponse> => {
            const response = await fetch('/api/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(request),
            })

            if (!response.ok) {
                const error = await response.json()
                throw new Error(error.error || 'Analysis failed')
            }

            return response.json()
        },
    })

    const journeyMutation = useMutation({
        mutationFn: async (request: MCPJourneyRequest): Promise<MCPJourneyResponse> => {
            const response = await fetch('/api/journey', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(request),
            })

            if (!response.ok) {
                const error = await response.json()
                throw new Error(error.error || 'Journey fetch failed')
            }

            return response.json()
        },
    })

    const handleAnalyze = () => {
        if (!prompt.trim()) return
        analysisMutation.mutate({ prompt })
        setViewMode('overview')
    }

    const handleTokenClick = (tokenAddress: string, walletAddress: string) => {
        const [symbol, address] = tokenAddress.split(':');
        setSelectedToken(symbol);
        setSelectedWallet(walletAddress)
        journeyMutation.mutate({
            walletAddress,
            tokenAddress: address
        })
        setViewMode('journey')
    }

    const handleBackToOverview = () => {
        setViewMode('overview')
        setSelectedToken(null)
        setSelectedWallet(null)
        journeyMutation.reset()
    }

    const handleExampleClick = (examplePrompt: string) => {
        setPrompt(examplePrompt)
    }

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleAnalyze()
        }
    }

    return (
        <div className="min-h-screen p-6">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
                        🧠 Wallet Mind Map Analyzer
                    </h1>
                    <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto leading-relaxed">
                        Visualize wallet token activity through AI-powered blockchain analysis using{' '}
                        <span className="font-semibold bg-white/20 px-2 py-1 rounded">Tatum MCP</span>
                    </p>
                    <div className="mt-4 inline-flex items-center space-x-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2">
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                        <span className="text-white/80 text-sm">Live Demo Ready</span>
                    </div>
                </div>

                {/* Input Section - Hide in journey mode */}
                {viewMode === 'overview' && (
                    <div className="glass-card rounded-2xl p-6 md:p-8 mb-8">
                        <div className="mb-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <span className="mr-2">💡</span>
                                Try these example prompts:
                            </h3>
                            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3">
                                {EXAMPLE_PROMPTS.map((example, index) => (
                                    <button
                                        key={index}
                                        onClick={() => handleExampleClick(example)}
                                        className="p-3 text-sm text-left bg-white border-2 border-gray-200 rounded-lg hover:border-indigo-400 hover:shadow-md transition-all duration-200 hover:-translate-y-1 group"
                                    >
                                        <div className="flex items-start">
                                            <span className="text-indigo-500 mr-2 group-hover:animate-bounce-soft">→</span>
                                            <span className="flex-1">{example}</span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-col md:flex-row gap-4 items-end">
                            <div className="flex-1 w-full">
                                <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 mb-2">
                                    Enter your analysis prompt:
                                </label>
                                <textarea
                                    id="prompt"
                                    value={prompt}
                                    onChange={(e) => setPrompt(e.target.value)}
                                    onKeyPress={handleKeyPress}
                                    placeholder="e.g., Show token activity for wallet 0x123...abc"
                                    rows={3}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none resize-none transition-colors"
                                />
                            </div>
                            <button
                                onClick={handleAnalyze}
                                disabled={!prompt.trim() || analysisMutation.isPending}
                                className="w-full md:w-auto px-8 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 hover:shadow-lg hover:-translate-y-1 min-w-[140px]"
                            >
                                {analysisMutation.isPending ? (
                                    <div className="flex items-center justify-center">
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                                        Analyzing...
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-center">
                                        <span className="mr-2">🔍</span>
                                        Analyze
                                    </div>
                                )}
                            </button>
                        </div>
                    </div>
                )}

                {/* Results Section */}
                {viewMode === 'overview' && analysisMutation.isPending && (
                    <div className="glass-card rounded-2xl p-12 text-center">
                        <div className="inline-block w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4" />
                        <p className="text-gray-600 text-lg">Processing wallet data with MCP...</p>
                        <p className="text-gray-500 text-sm mt-2">Analyzing blockchain transactions and token interactions</p>
                    </div>
                )}

                {viewMode === 'overview' && analysisMutation.isError && (
                    <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-lg shadow-sm">
                        <div className="flex items-center">
                            <div className="mr-3">
                                <span className="text-red-400 text-xl">⚠️</span>
                            </div>
                            <div>
                                <h3 className="text-red-800 font-medium">Analysis Error</h3>
                                <p className="text-red-700 text-sm mt-1">{analysisMutation.error?.message}</p>
                            </div>
                        </div>
                    </div>
                )}

                {viewMode === 'overview' && analysisMutation.data && (
                    <div className="space-y-6">
                        <MindMap
                            data={analysisMutation.data.data}
                            onTokenClick={handleTokenClick}
                        />
                        <div className="text-center">
                            <div className="inline-flex items-center space-x-4 bg-white/10 backdrop-blur-sm rounded-full px-6 py-3">
                                <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                                    <span className="text-white/90 text-sm">Analysis completed</span>
                                </div>
                                <div className="text-white/70 text-sm">
                                    {analysisMutation.data.processingTime}ms
                                </div>
                                <div className="text-white/70 text-sm">
                                    {analysisMutation.data.data.nodes.length} tokens found
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Journey View */}
                {viewMode === 'journey' && journeyMutation.isPending && (
                    <div className="glass-card rounded-2xl p-12 text-center">
                        <div className="inline-block w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4" />
                        <p className="text-gray-600 text-lg">Loading {selectedToken} transaction journey...</p>
                        <p className="text-gray-500 text-sm mt-2">Fetching detailed transaction history</p>
                    </div>
                )}

                {viewMode === 'journey' && journeyMutation.isError && (
                    <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-lg shadow-sm">
                        <div className="flex items-center">
                            <div className="mr-3">
                                <span className="text-red-400 text-xl">⚠️</span>
                            </div>
                            <div>
                                <h3 className="text-red-800 font-medium">Journey Error</h3>
                                <p className="text-red-700 text-sm mt-1">{journeyMutation.error?.message}</p>
                                <button
                                    onClick={handleBackToOverview}
                                    className="text-red-600 hover:text-red-800 text-sm underline mt-2"
                                >
                                    Back to overview
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {viewMode === 'journey' && journeyMutation.data && (
                    <div className="space-y-6">
                        <TokenJourney
                            data={journeyMutation.data.data}
                            onBack={handleBackToOverview}
                        />
                        <div className="text-center">
                            <div className="inline-flex items-center space-x-4 bg-white/10 backdrop-blur-sm rounded-full px-6 py-3">
                                <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                                    <span className="text-white/90 text-sm">Journey loaded</span>
                                </div>
                                <div className="text-white/70 text-sm">
                                    {journeyMutation.data.processingTime}ms
                                </div>
                                <div className="text-white/70 text-sm">
                                    {journeyMutation.data.data.transactions.length} transactions
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Footer */}
                <div className="mt-16 text-center">
                    <div className="inline-flex items-center space-x-6 text-white/60 text-sm">
                        <span>Built with Next.js & Tatum MCP</span>
                        <span>•</span>
                        <span>Powered by D3.js visualization</span>
                        <span>•</span>
                        <span>Ready for hackathon demo</span>
                    </div>
                </div>
            </div>
        </div>
    )
}