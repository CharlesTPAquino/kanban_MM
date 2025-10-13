import { NextRequest, NextResponse } from 'next/server'
import { ProductService } from '@/lib/product-service'

// GET /api/products - Listar todos os produtos
export async function GET() {
  try {
    const products = await ProductService.getAllProducts()
    const stats = await ProductService.getStats()

    return NextResponse.json({
      success: true,
      data: {
        items: products,
        total: products.length,
        page: 1,
        limit: products.length,
        totalPages: 1,
        stats
      }
    })
  } catch (error) {
    console.error('Erro ao buscar produtos:', error)
    return NextResponse.json({
      success: false,
      error: 'Erro interno do servidor'
    }, { status: 500 })
  }
}

// POST /api/products - Criar novo produto
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, op, batch, quantity } = body

    // Validação básica
    if (!name || !op || !batch || !quantity) {
      return NextResponse.json({
        success: false,
        error: 'Campos obrigatórios: name, op, batch, quantity'
      }, { status: 400 })
    }

    if (quantity <= 0) {
      return NextResponse.json({
        success: false,
        error: 'Quantidade deve ser maior que zero'
      }, { status: 400 })
    }

    const product = await ProductService.createProduct({
      name,
      op,
      batch,
      quantity
    })

    return NextResponse.json({
      success: true,
      data: product
    }, { status: 201 })
  } catch (error) {
    console.error('Erro ao criar produto:', error)
    return NextResponse.json({
      success: false,
      error: 'Erro interno do servidor'
    }, { status: 500 })
  }
}
