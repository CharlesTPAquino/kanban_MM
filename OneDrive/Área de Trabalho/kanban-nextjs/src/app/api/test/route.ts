import { NextResponse } from 'next/server'

// Test endpoint to verify API is working
export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      message: 'API is working',
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('API Test error:', error)
    return NextResponse.json({
      success: false,
      error: 'API test failed'
    }, { status: 500 })
  }
}
