import { NextRequest, NextResponse } from 'next/server'
import { ProductService } from '@/lib/product-service'

// POST /api/products/[id]/advance - Avançar para próximo estágio
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { nextStage, mod, useHourlyControl, hourlyControlData } = body

    if (!nextStage || !mod) {
      return NextResponse.json({
        success: false,
        error: 'Campos obrigatórios: nextStage, mod'
      }, { status: 400 })
    }

    // Se usar controle hora a hora integrado
    if (useHourlyControl && hourlyControlData) {
      const result = await ProductService.advanceStageWithHourlyControl(
        id,
        nextStage,
        mod,
        hourlyControlData
      )

      return NextResponse.json({
        success: true,
        data: result.product,
        hourlyControl: result.hourlyControl
      })
    }

    // Método tradicional sem integração
    const product = await ProductService.advanceStage(id, nextStage, mod)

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
    console.error('Erro ao avançar estágio:', error)
    return NextResponse.json({
      success: false,
      error: 'Erro interno do servidor'
    }, { status: 500 })
  }
}
