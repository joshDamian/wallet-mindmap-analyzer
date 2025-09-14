// lib/types.ts
export interface WalletMindMapData {
    center: {
        id: string
        label: string
        type: string
        address: string
    }
    nodes: Array<{
        id: string
        label: string
        transactions: number
        volume: string
        color: string
        type: string
        clickable?: boolean // New: indicates if node can be clicked for journey
    }>
    links: Array<{
        source: string
        target: string
        weight: number
    }>
    isRealData?: boolean // Flag to indicate if this is real or mock data
}

export interface TokenTransaction {
    id: string
    type: 'sent' | 'received'
    amount: number
    timestamp: string | null
    date: string | null
    hash: string | null
    from?: string | null
    to?: string | null
    tokenAddress?: string | null
}

export interface TokenJourneyData {
    tokenSymbol: string
    tokenColor: string
    walletAddress: string
    transactions: TokenTransaction[]
    totalSent: string
    totalReceived: string
    netFlow: string
    isRealData?: boolean // Flag to indicate if this is real or mock data
}

export interface MCPAnalysisRequest {
    prompt: string
}

export interface MCPAnalysisResponse {
    data: WalletMindMapData
    processingTime: number
}

export interface MCPJourneyRequest {
    walletAddress: string
    tokenAddress: string
}

export interface MCPJourneyResponse {
    data: TokenJourneyData
    processingTime: number
}

export interface TokenData {
    symbol: string
    color: string
    baseVolume: number
    transactions: number
    volume: string
}

export interface WalletAnalysis {
    address: string
    tokens: TokenData[]
    totalTransactions: number
    lastActivity: string
}

export type ViewMode = 'overview' | 'journey'

// Tatum API response types
export interface TatumTokenBalance {
    chain: string
    address: string
    balance: string
    tokenAddress?: string
    tokenId?: string
}

export interface TatumPortfolioResponse {
    success: boolean
    data: string // JSON string containing the actual result
}

export interface TatumPortfolioResult {
    result: TatumTokenBalance[]
}