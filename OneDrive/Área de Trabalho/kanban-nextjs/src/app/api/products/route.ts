import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma' // ou onde estiver seu cliente Prisma

export async function GET() {
  try {
    console.log('=== Iniciando busca de produtos ===')
    console.log('DATABASE_URL existe?', !!process.env.DATABASE_URL)
    console.log('DATABASE_URL:', process.env.DATABASE_URL?.substring(0, 20) + '...')

    console.log('Tentando buscar produtos...')
    const products = await prisma.product.findMany()

    console.log('Produtos encontrados:', products?.length || 0)
    console.log('Produtos:', JSON.stringify(products, null, 2))

    return NextResponse.json({
      success: true,
      data: products
    })
  } catch (error) {
    console.error('=== ERRO na rota /api/products ===')
    console.error('Tipo do erro:', typeof error)
    console.error('Nome do erro:', error instanceof Error ? error.name : 'Desconhecido')
    console.error('Mensagem:', error instanceof Error ? error.message : 'Erro desconhecido')
    console.error('Stack completo:', error instanceof Error ? error.stack : 'N/A')
    console.error('Erro completo:', error)

    return NextResponse.json(
      {
        success: false,
        error: 'Falha ao buscar produtos',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}

// POST /api/products - Criar novo produto
export async function POST(request: NextRequest) {
  try {
    console.log('=== Iniciando criação de produto ===')
    const body = await request.json()
    const { name, op, batch, quantity } = body

    console.log('Dados recebidos:', { name, op, batch, quantity })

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

    // Criar produto diretamente com Prisma
    const product = await prisma.product.create({
      data: {
        name,
        op,
        batch,
        quantity
      }
    })

    console.log('Produto criado:', product)

    return NextResponse.json({
      success: true,
      data: product
    }, { status: 201 })
  } catch (error) {
    console.error('=== ERRO ao criar produto ===')
    console.error('Tipo do erro:', typeof error)
    console.error('Mensagem:', error instanceof Error ? error.message : 'Erro desconhecido')
    console.error('Stack:', error instanceof Error ? error.stack : 'N/A')
    console.error('Erro completo:', error)

    return NextResponse.json({
      success: false,
      error: 'Erro interno do servidor',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 })
  }
}
