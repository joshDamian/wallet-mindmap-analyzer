// app/api/journey/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { MCPServer } from '@/lib/mcp-server'

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { walletAddress, tokenAddress } = body

        if (!walletAddress || !tokenAddress) {
            return NextResponse.json(
                { error: 'Wallet address and token symbol are required' },
                { status: 400 }
            )
        }

        // Validate wallet address format
        if (!/^0x[a-fA-F0-9]{40}$/.test(walletAddress)) {
            return NextResponse.json(
                { error: 'Invalid Ethereum wallet address format' },
                { status: 400 }
            )
        }

        console.log(`🔍 Fetching ${tokenAddress} journey for wallet: ${walletAddress}`)

        const startTime = Date.now()
        const data = await MCPServer.getTokenJourney(walletAddress, tokenAddress)
        const processingTime = Date.now() - startTime

        console.log(`✅ Journey analysis completed in ${processingTime}ms`)

        return NextResponse.json({
            data,
            processingTime
        })
    } catch (error: any) {
        console.error('Journey API Error:', error)
        return NextResponse.json(
            { error: error.message || 'Failed to fetch token journey' },
            { status: 500 }
        )
    }
}

export async function GET() {
    return NextResponse.json(
        { message: 'Token Journey API - Use POST with walletAddress and tokenSymbol' },
        { status: 200 }
    )
}