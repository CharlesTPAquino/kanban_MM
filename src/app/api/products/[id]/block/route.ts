import { NextRequest, NextResponse } from 'next/server'
import { ProductService } from '@/lib/product-service'

// POST /api/products/[id]/block - Bloquear produção
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { reason } = body

    if (!reason) {
      return NextResponse.json({
        success: false,
        error: 'Campo obrigatório: reason'
      }, { status: 400 })
    }

    const product = await ProductService.blockProduction(id, reason)

    if (!product) {
      return NextResponse.json({
        success: false,
        error: 'Produto não encontrado'
      }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: product
    })
  } catch (error) {
    console.error('Erro ao bloquear produção:', error)
    return NextResponse.json({
      success: false,
      error: 'Erro interno do servidor'
    }, { status: 500 })
  }
}
