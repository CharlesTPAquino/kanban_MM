import { NextResponse } from 'next/server'
import { ProductService } from '@/lib/product-service'

// GET /api/stats - Buscar estatísticas gerais
export async function GET() {
  try {
    const stats = await ProductService.getStats()

    return NextResponse.json({
      success: true,
      data: stats
    })
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error)
    return NextResponse.json({
      success: false,
      error: 'Erro interno do servidor'
    }, { status: 500 })
  }
}
