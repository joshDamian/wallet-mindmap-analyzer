import { NextRequest, NextResponse } from 'next/server'
import { MCPServer } from '@/lib/mcp-server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { prompt } = body

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json(
        { error: 'Valid prompt is required' },
        { status: 400 }
      )
    }

    // Validate wallet address exists in prompt
    const walletMatch = prompt.match(/0x[a-fA-F0-9]{40}/)
    if (!walletMatch) {
      return NextResponse.json(
        { error: 'No valid Ethereum wallet address found in prompt' },
        { status: 400 }
      )
    }

    console.log(`🔍 Analyzing wallet: ${walletMatch[0]}`)
    
    const startTime = Date.now()
    const data = await MCPServer.analyzeWallet(prompt)
    const processingTime = Date.now() - startTime

    console.log(`✅ Analysis completed in ${processingTime}ms`)

    return NextResponse.json({
      data,
      processingTime
    })
  } catch (error: any) {
    console.error('API Error:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json(
    { message: 'Wallet Mind Map Analyzer API - Use POST to analyze wallets' },
    { status: 200 }
  )
}
