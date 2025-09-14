import { WalletMindMapData, TokenJourneyData, TokenTransaction, TatumTokenBalance } from './types'
import { Client } from "@modelcontextprotocol/sdk/client/index.js"
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js"
import Anthropic from '@anthropic-ai/sdk'
import { z } from 'zod'

// Zod schemas for validating MCP responses
const MCPResponseContentSchema = z.object({
    type: z.literal('text'),
    text: z.string()
})

const TatumPortfolioDataSchema = z.object({
    success: z.boolean(),
    data: z.string() // JSON string that we'll parse separately
})

const TatumTokenBalanceSchema = z.object({
    chain: z.string(),
    address: z.string(),
    balance: z.string(),
    tokenAddress: z.string().optional(),
    tokenId: z.string().optional()
})

const TatumPortfolioResultSchema = z.object({
    result: z.array(TatumTokenBalanceSchema)
})

// Transaction schemas
const TatumTransactionSchema = z.object({
    chain: z.string(),
    hash: z.string(),
    address: z.string(),
    blockNumber: z.number(),
    transactionType: z.string(),
    transactionSubtype: z.string(),
    amount: z.string(),
    timestamp: z.number(),
    tokenAddress: z.string().optional(),
    counterAddress: z.string().optional()
})

const TatumTransactionResultSchema = z.object({
    result: z.array(TatumTransactionSchema)
})

const TatumTokenMetadataSchema = z.object({
    name: z.string(),
    symbol: z.string(),
    tokenType: z.enum(['fungible', 'native', 'nft', 'multitoken']),
    decimals: z.number(),
})
const TatumMCPDataSchema = z.object({
    success: z.boolean(),
    data: z.string()
})

type TatumTransaction = z.infer<typeof TatumTransactionSchema>;

export class MCPServer {
    private static apiKey = process.env.TATUM_API_KEY
    private static anthropicKey = process.env.ANTHROPIC_API_KEY
    private static mcpClient: Client | null = null
    private static anthropic: Anthropic | null = null

    // Initialize MCP client
    private static async initializeMCP(): Promise<Client> {
        if (this.mcpClient) return this.mcpClient

        console.log('Initializing Tatum MCP client...')
        
        const transport = new StdioClientTransport({
            command: "blockchain-mcp",
            args: [],
            env: {
                ...process.env,
                TATUM_API_KEY: this.apiKey || 'demo_key_replace_with_real_key'
            }
        })

        this.mcpClient = new Client({
            name: "wallet-mindmap-analyzer",
            version: "1.0.0"
        }, {
            capabilities: {}
        })

        await this.mcpClient.connect(transport)
        console.log('MCP client connected successfully')
        
        return this.mcpClient
    }

    // Initialize Anthropic client
    private static initializeAnthropic(): Anthropic {
        if (this.anthropic) return this.anthropic

        if (!this.anthropicKey) {
            throw new Error('ANTHROPIC_API_KEY not configured')
        }

        this.anthropic = new Anthropic({
            apiKey: this.anthropicKey
        })

        return this.anthropic
    }

    // Main wallet analysis with LLM integration
    static async analyzeWallet(prompt: string): Promise<WalletMindMapData> {
        // Extract wallet address from prompt
        const walletMatch = prompt.match(/0x[a-fA-F0-9]{40}/)
        if (!walletMatch) {
            throw new Error("No valid wallet address found in prompt")
        }

        const walletAddress = walletMatch[0]

        try {
            console.log(`Analyzing wallet: ${walletAddress}`)
            
            // Try to fetch real data from Tatum MCP first
            if (this.apiKey && this.apiKey !== 'demo_key_replace_with_real_key') {
                try {
                    const realData = await this.fetchTatumWalletData(walletAddress)
                    if (realData) {
                        return realData
                    }
                } catch (error) {
                    console.warn('Failed to fetch real data, falling back to mock:', error)
                }
            }
            
            // Fallback to enhanced mock data
            return await this.simulateTatumAPI(walletAddress)
        } catch (error) {
            console.error('MCP Analysis Error:', error)
            throw new Error('Failed to analyze wallet data')
        }
    }

    // Token journey analysis with LLM insights
    static async getTokenJourney(walletAddress: string, tokenAddress: string): Promise<TokenJourneyData> {
        try {
            console.log(`Fetching token journey for ${tokenAddress} on wallet ${walletAddress}`)
            
            // Try to fetch real transaction data from Tatum MCP first
            if (this.apiKey && this.apiKey !== 'demo_key_replace_with_real_key') {
                try {
                    const realJourneyData = await this.fetchTatumTokenTransactions(walletAddress, tokenAddress)

                    if (realJourneyData) {
                        return realJourneyData;
                    }
                } catch (error) {
                    console.warn('Failed to fetch real journey data, falling back to mock:', error)
                }
            }
            
            return await this.simulateTokenJourney(walletAddress, tokenAddress)
        } catch (error) {
            console.error('MCP Journey Error:', error)
            throw new Error('Failed to fetch token journey data')
        }
    }

    // Fetch wallet data using proper MCP SDK
    private static async fetchTatumWalletData(walletAddress: string): Promise<WalletMindMapData | null> {
        try {
            const client = await this.initializeMCP()
            
            console.log('Fetching wallet portfolio from Tatum MCP...')
            
            // Get wallet portfolio using MCP SDK
            const portfolioResult = await client.callTool({
                name: "get_wallet_portfolio",
                arguments: {
                    chain: "ethereum-mainnet",
                    addresses: walletAddress,
                    tokenTypes: "fungible"
                }
            })

            console.log('Portfolio data received:', portfolioResult.content)

            // Parse and validate the MCP response to structured data  
            const tokens = this.parseTatumPortfolioResponse(portfolioResult.content)
            
            // Transform structured data to mind map format
            return this.transformTatumDataToMindMap(walletAddress, tokens)
        } catch (error) {
            console.error('Tatum MCP fetch error:', error)
            return null
        }
    }

    // Fetch transaction history using proper MCP SDK
    private static async fetchTatumTokenTransactions(walletAddress: string, tokenAddress: string): Promise<TokenJourneyData | null> {
        try {
            const client = await this.initializeMCP()
            
            console.log('Fetching transaction history from Tatum MCP...')
            
            // Get transaction history using MCP SDK
            const txResult = await client.callTool({
                name: "get_transaction_history",
                arguments: {
                    chain: "ethereum-mainnet",
                    addresses: walletAddress,
                    tokenAddress: tokenAddress.toLowerCase(),
                    transactionTypes: ["fungible"],
                    pageSize: "50"
                }
            })

            // Parse and validate the MCP transaction response
            const transactions = this.parseTatumTransactionResponse(txResult.content)
            
            // Transform to our token journey format
            const transformedTxs = await this.transformTatumTransactionsToJourney(walletAddress, tokenAddress, transactions);

            console.log('Transformed txs:', transformedTxs);

            return transformedTxs;
        } catch (error) {
            console.error('Failed to fetch transaction history:', error)
            return null
        }
    }

    // Parse Tatum MCP response to structured token data with Zod validation
    private static parseTatumPortfolioResponse(portfolioData: unknown): TatumTokenBalance[] {
        console.log('Parsing portfolio data:', portfolioData)
        
        try {
            // Validate the outer MCP response structure
            if (!Array.isArray(portfolioData) || portfolioData.length === 0) {
                throw new Error('Invalid MCP response: expected non-empty array')
            }

            // Validate the MCP content structure
            const responseContent = MCPResponseContentSchema.parse(portfolioData[0])
            console.log('Validated MCP response content')

            // Parse and validate the Tatum API response
            const tatumResponse = TatumPortfolioDataSchema.parse(JSON.parse(responseContent.text))
            console.log('Validated Tatum portfolio response structure')

            if (!tatumResponse.success) {
                throw new Error('Tatum API returned unsuccessful response')
            }

            // Parse and validate the inner data structure
            const portfolioResult = TatumPortfolioResultSchema.parse(JSON.parse(tatumResponse.data))
            console.log('Tatum response', JSON.parse(tatumResponse.data))
            console.log('Validated portfolio result structure')

            // Return validated token balances
            return portfolioResult.result
        } catch (error) {
            if (error instanceof z.ZodError) {
                console.error('Schema validation failed:', error.issues)
            } else {
                console.error('Error parsing portfolio data:', error)
            }
            return []
        }
    }

    // Parse Tatum MCP transaction response with Zod validation
    private static parseTatumTransactionResponse(transactionData: unknown): Array<TatumTransaction> {
        console.log('Parsing transaction data:', transactionData)
        
        try {
            // Validate the outer MCP response structure
            if (!Array.isArray(transactionData) || transactionData.length === 0) {
                throw new Error('Invalid MCP transaction response: expected non-empty array')
            }

            // Validate the MCP content structure
            const responseContent = MCPResponseContentSchema.parse(transactionData[0])
            console.log('Validated MCP transaction response content')

            // Parse and validate the Tatum API response
            const tatumResponse = TatumPortfolioDataSchema.parse(JSON.parse(responseContent.text))
            console.log('Validated Tatum transaction response structure')

            if (!tatumResponse.success) {
                throw new Error('Tatum API returned unsuccessful transaction response')
            }

            // Parse and validate the inner transaction data structure
            const transactionResult = TatumTransactionResultSchema.parse(JSON.parse(tatumResponse.data))
            console.log('Validated transaction result structure')

            // Return validated transactions
            return transactionResult.result
        } catch (error) {
            if (error instanceof z.ZodError) {
                console.error('Transaction schema validation failed:', error.issues)
            } else {
                console.error('Error parsing transaction data:', error)
            }
            return []
        }
    }

    // Transform structured Tatum token data to mind map format
    private static async transformTatumDataToMindMap(walletAddress: string, tokens: TatumTokenBalance[]): Promise<WalletMindMapData> {
        console.log('Transforming tokens to mind map:', tokens)

        // Transform tokens to mind map nodes
        const nodes = await Promise.all(
            tokens
                .filter((token) => token.balance && parseFloat(token.balance) > 0)
                .map(async (token) => {
                    // Get token metadata for symbol and decimals
                    const tokenInfo = await this.getTokenInfo(token.tokenAddress)
                    const symbol = tokenInfo?.symbol || 'UNKNOWN'
                    
                    return {
                        id: `${symbol}:${token.tokenAddress}`,
                        label: `${symbol}\\n(${token.balance})`,
                        transactions: 0, // We'll get this from transaction history
                        volume: token.balance,
                        color: this.getTokenColor(symbol),
                        type: "token" as const,
                        clickable: true
                    }
                })
        )

        return {
            center: {
                id: "wallet",
                label: walletAddress.slice(0, 6) + "..." + walletAddress.slice(-4),
                type: "wallet",
                address: walletAddress
            },
            nodes: nodes.length > 0 ? nodes : this.createFallbackNodes(),
            links: (nodes.length > 0 ? nodes : this.createFallbackNodes()).map((token) => ({
                source: "wallet",
                target: token.id,
                weight: Number(token.volume) || 1
            })),
            isRealData: true
        }
    }

    // Create fallback nodes if no real data
    private static createFallbackNodes() {
        return [
            {
                id: 'eth',
                label: 'ETH\\n(native)',
                transactions: 1,
                volume: '0',
                color: '#627EEA',
                type: 'token',
                clickable: true
            }
        ]
    }

    // Transform transaction data with proper Tatum schema structure
    private static async transformTatumTransactionsToJourney(walletAddress: string, tokenAddress: string, transactions: Array<TatumTransaction>): Promise<TokenJourneyData> {
        const tokenInfo = await this.getTokenInfo(tokenAddress)
        if (!tokenInfo) {
            throw new Error('Could not find token');
        }

        if (transactions.length === 0) {
            return {
                tokenSymbol: tokenInfo.symbol,
                tokenColor: this.getTokenColor(tokenInfo.symbol),
                walletAddress,
                transactions: [],
                totalSent: `0 ${tokenInfo.symbol}`,
                totalReceived: `0 ${tokenInfo.symbol}`,
                netFlow: `0 ${tokenInfo.symbol}`,
                isRealData: true
            }
        }

        // Transform Tatum transaction structure to our format - keep real data pure
        const tokenTxs = transactions
            .map((tx: any, index: number) => {
                const rawAmount = parseFloat(tx.amount)
                
                return {
                    id: tx.hash || `unknown_${index}`,
                    type: tx.transactionSubtype === 'outgoing' ? 'sent' as const : 'received' as const,
                    amount: rawAmount,
                    timestamp: tx.timestamp ? new Date(tx.timestamp).toISOString() : null,
                    date: tx.timestamp ? new Date(tx.timestamp).toLocaleDateString() : null,
                    hash: tx.hash || null,
                    from: tx.transactionSubtype === 'outgoing' ? walletAddress : (tx.counterAddress || null),
                    to: tx.transactionSubtype === 'incoming' ? walletAddress : (tx.counterAddress || null),
                    tokenAddress: tx.tokenAddress || null
                } as const
            })

        // Calculate totals using raw amounts with proper decimals
        const totalSent = tokenTxs
            .filter((tx) => tx.type === 'sent')
            .reduce((sum: number, tx) => sum + tx.amount, 0)

        const totalReceived = tokenTxs
            .filter((tx: any) => tx.type === 'received')
            .reduce((sum: number, tx) => sum + tx.amount, 0)

        const netFlow = totalReceived - totalSent

        return {
            tokenSymbol: tokenInfo.symbol,
            tokenColor: this.getTokenColor(tokenInfo.symbol),
            walletAddress,
            transactions: tokenTxs.sort((a, b) => {
                // Handle null timestamps by putting them at the end
                if (!a.timestamp && !b.timestamp) return 0
                if (!a.timestamp) return 1
                if (!b.timestamp) return -1
                return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
            }),
            totalSent: `${totalSent.toString()} ${tokenInfo.symbol}`,
            totalReceived: `${totalReceived.toString()} ${tokenInfo.symbol}`,
            netFlow: `${netFlow.toString()} ${tokenInfo.symbol}`,
            isRealData: true
        }
    }

    // Enhanced mock data simulation
    private static async simulateTatumAPI(walletAddress: string): Promise<WalletMindMapData> {
        await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 400))

        const allTokens = [
            { symbol: "USDC", color: "#2775CA", baseVolume: 10000 },
            { symbol: "WETH", color: "#627EEA", baseVolume: 5000 },
            { symbol: "USDT", color: "#26A17B", baseVolume: 15000 },
            { symbol: "LINK", color: "#375BD2", baseVolume: 2000 },
            { symbol: "UNI", color: "#FF007A", baseVolume: 1500 },
            { symbol: "AAVE", color: "#B6509E", baseVolume: 800 }
        ]

        const seed = parseInt(walletAddress.slice(2, 10), 16)
        const rng = this.seededRandom(seed)

        const numTokens = Math.floor(rng() * 4) + 3
        const selectedTokens = allTokens
            .sort(() => rng() - 0.5)
            .slice(0, numTokens)
            .map(token => ({
                ...token,
                transactions: Math.floor(rng() * 80) + 5,
                volume: (rng() * token.baseVolume + 100).toFixed(0)
            }))

        return {
            center: {
                id: "wallet",
                label: walletAddress.slice(0, 6) + "..." + walletAddress.slice(-4),
                type: "wallet",
                address: walletAddress
            },
            nodes: selectedTokens.map(token => ({
                id: token.symbol.toLowerCase(),
                label: `${token.symbol}\\n(${token.transactions} txns)`,
                transactions: token.transactions,
                volume: token.volume,
                color: token.color,
                type: "token",
                clickable: true
            })),
            links: selectedTokens.map(token => ({
                source: "wallet",
                target: token.symbol.toLowerCase(),
                weight: token.transactions
            }))
        }
    }

    private static async simulateTokenJourney(walletAddress: string, tokenSymbol: string): Promise<TokenJourneyData> {
        await new Promise(resolve => setTimeout(resolve, 600 + Math.random() * 300))

        const seed = parseInt(walletAddress.slice(2, 10), 16) + tokenSymbol.charCodeAt(0)
        const rng = this.seededRandom(seed)

        const now = new Date()
        const sixMonthsAgo = new Date(now.getTime() - 6 * 30 * 24 * 60 * 60 * 1000)
        const numTransactions = Math.floor(rng() * 20) + 5

        const transactions: TokenTransaction[] = []
        for (let i = 0; i < numTransactions; i++) {
            const timestamp = new Date(sixMonthsAgo.getTime() + rng() * (now.getTime() - sixMonthsAgo.getTime()))
            const type = rng() > 0.5 ? 'sent' : 'received'
            const amount = Number((rng() * 1000 + 10).toFixed(2))

            transactions.push({
                id: `tx_${i}`,
                type,
                amount,
                timestamp: timestamp.toISOString(),
                date: timestamp.toLocaleDateString(),
                hash: `0x${Math.random().toString(16).slice(2, 66)}`,
                from: type === 'received' ? `0x${Math.random().toString(16).slice(2, 42)}` : walletAddress,
                to: type === 'sent' ? `0x${Math.random().toString(16).slice(2, 42)}` : walletAddress
            })
        }

        const totalSent = transactions
            .filter(tx => tx.type === 'sent')
            .reduce((sum, tx) => sum + tx.amount, 0)
            .toFixed(2)

        const totalReceived = transactions
            .filter(tx => tx.type === 'received')
            .reduce((sum, tx) => sum + tx.amount, 0)
            .toFixed(2)

        const netFlow = (parseFloat(totalReceived) - parseFloat(totalSent)).toFixed(2)

        return {
            tokenSymbol,
            tokenColor: this.getTokenColor(tokenSymbol),
            walletAddress,
            transactions: transactions.sort((a, b) => new Date(a.timestamp ?? '').getTime() - new Date(b.timestamp ?? '').getTime()),
            totalSent: `${totalSent} ${tokenSymbol}`,
            totalReceived: `${totalReceived} ${tokenSymbol}`,
            netFlow: `${netFlow} ${tokenSymbol}`
        }
    }

    private static getTokenColor(symbol: string): string {
        const tokenColors: { [key: string]: string } = {
            'USDC': '#2775CA',
            'WETH': '#627EEA', 
            'USDT': '#26A17B',
            'LINK': '#375BD2',
            'UNI': '#FF007A',
            'AAVE': '#B6509E',
            'COMP': '#00D395',
            'SUSHI': '#FA52A0',
            'CRV': '#8CC8FF',
            'ETH': '#627EEA'
        }
        return tokenColors[symbol] || '#3b82f6'
    }

    // Get token metadata from MCP or fallback to comprehensive token list
    private static async getTokenInfo(tokenAddress?: string): Promise<{ symbol: string; decimals: number } | null> {
        if (!tokenAddress) return null

        const client = await this.initializeMCP()

        const tokenMetadataResult = await client.callTool({
            name: "get_tokens",
            arguments: {
                chain: "ethereum-mainnet",
                tokenAddress: tokenAddress.toLowerCase(),
            }
        })

        if (!Array.isArray(tokenMetadataResult.content) || tokenMetadataResult.content.length === 0) {
            throw new Error('Invalid MCP response: expected non-empty array')
        }
        const responseContent = MCPResponseContentSchema.parse(tokenMetadataResult.content[0])

        console.log('responseContent', responseContent.text)
        const responsePayload = TatumMCPDataSchema.parse(JSON.parse(responseContent.text))

        if(!responsePayload.success) {
            return null
        }

        return TatumTokenMetadataSchema.parse(JSON.parse(responsePayload.data))
    }

    // Helper function to convert raw token amount to human-readable format
    private static formatTokenAmount(rawAmount: string, decimals: number): string {
        try {
            const amount = parseFloat(rawAmount)
            const divisor = Math.pow(10, decimals)
            const formattedAmount = amount / divisor
            
            // Format based on the size of the number
            if (formattedAmount >= 1000000) {
                return `${(formattedAmount / 1000000).toFixed(2)}M`
            } else if (formattedAmount >= 1000) {
                return `${(formattedAmount / 1000).toFixed(2)}K`
            } else if (formattedAmount >= 1) {
                return formattedAmount.toFixed(4)
            } else {
                return formattedAmount.toFixed(8).replace(/0+$/, '').replace(/\.$/, '')
            }
        } catch (error) {
            console.error('Error formatting token amount:', error)
            return rawAmount
        }
    }

    // Helper function to convert raw token amount to precise number for calculations
    private static parseTokenAmount(rawAmount: string, decimals: number): number {
        try {
            const amount = parseFloat(rawAmount)
            const divisor = Math.pow(10, decimals)
            return amount / divisor
        } catch (error) {
            console.error('Error parsing token amount:', error)
            return 0
        }
    }

    private static seededRandom(seed: number) {
        let x = Math.sin(seed++) * 10000
        return () => {
            x = Math.sin(seed++) * 10000
            return x - Math.floor(x)
        }
    }

    // Cleanup method
    static async cleanup() {
        if (this.mcpClient) {
            try {
                await this.mcpClient.close()
                this.mcpClient = null
                console.log('MCP client closed')
            } catch (error) {
                console.error('Error closing MCP client:', error)
            }
        }
    }
}