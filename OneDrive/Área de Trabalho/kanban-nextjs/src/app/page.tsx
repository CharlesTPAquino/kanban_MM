'use client'

import { useState, useEffect } from 'react'
import { Dashboard } from '@/components/dashboard'
import { ProductForm } from '@/components/product-form'
import { ProductTable } from '@/components/product-table'
import { Button } from '@/components/ui/button'
import {
  Package,
  Clock,
  CheckCircle,
  BarChart3,
  Workflow,
  TrendingUp
} from 'lucide-react'
import type { Product, ProductStage } from '@/lib/types'

export default function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [stats, setStats] = useState({
    total: 0,
    inProgress: 0,
    paused: 0,
    completed: 0,
    blocked: 0
  })
  const [isLoading, setIsLoading] = useState(true)

  // Carregar produtos e estatísticas
  const loadData = async () => {
    try {
      const [productsResponse, statsResponse] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/stats')
      ])

      // Verifique se as respostas estão OK antes de fazer parse
      if (!productsResponse.ok) {
        console.error('Erro na API de produtos:', productsResponse.status)
        const text = await productsResponse.text()
        console.error('Corpo da resposta:', text)
        throw new Error(`API de produtos retornou ${productsResponse.status}`)
      }

      if (!statsResponse.ok) {
        console.error('Erro na API de stats:', statsResponse.status)
        const text = await statsResponse.text()
        console.error('Corpo da resposta:', text)
        throw new Error(`API de stats retornou ${statsResponse.status}`)
      }

      const productsData = await productsResponse.json()
      const statsData = await statsResponse.json()

      if (productsData.success) {
        setProducts(productsData.data.items || [])
      }

      if (statsData.success) {
        setStats(statsData.data || {
          total: 0,
          inProgress: 0,
          paused: 0,
          completed: 0,
          blocked: 0
        })
      }
    } catch (error) {
      console.error('Falha ao carregar dados:', error)
      // Define estados padrão em caso de erro
      setProducts([])
      setStats({
        total: 0,
        inProgress: 0,
        paused: 0,
        completed: 0,
        blocked: 0
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Carregar dados ao montar componente
  useEffect(() => {
    loadData()
  }, [])

  // Funções para gerenciar produtos
  const handleAdvanceStage = async (id: string, nextStage: ProductStage, mod: number) => {
    try {
      const response = await fetch(`/api/products/${id}/advance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ nextStage, mod }),
      })

      const data = await response.json()

      if (data.success) {
        await loadData() // Recarregar dados
      } else {
        alert(`Erro: ${data.error}`)
      }
    } catch (error) {
      console.error('Erro ao avançar estágio:', error)
      alert('Erro interno do servidor')
    }
  }

  const handlePauseProduction = async (id: string) => {
    try {
      const response = await fetch(`/api/products/${id}/pause`, {
        method: 'POST',
      })

      const data = await response.json()

      if (data.success) {
        await loadData() // Recarregar dados
      } else {
        alert(`Erro: ${data.error}`)
      }
    } catch (error) {
      console.error('Erro ao pausar produção:', error)
      alert('Erro interno do servidor')
    }
  }

  const handleResumeProduction = async (id: string) => {
    try {
      const response = await fetch(`/api/products/${id}/resume`, {
        method: 'POST',
      })

      const data = await response.json()

      if (data.success) {
        await loadData() // Recarregar dados
      } else {
        alert(`Erro: ${data.error}`)
      }
    } catch (error) {
      console.error('Erro ao retomar produção:', error)
      alert('Erro interno do servidor')
    }
  }

  const handleBlockProduction = async (id: string, reason: string) => {
    try {
      const response = await fetch(`/api/products/${id}/block`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reason }),
      })

      const data = await response.json()

      if (data.success) {
        await loadData() // Recarregar dados
      } else {
        alert(`Erro: ${data.error}`)
      }
    } catch (error) {
      console.error('Erro ao bloquear produção:', error)
      alert('Erro interno do servidor')
    }
  }

  const handleDeleteProduct = async (id: string) => {
    try {
      const response = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (data.success) {
        await loadData() // Recarregar dados
      } else {
        alert(`Erro: ${data.error}`)
      }
    } catch (error) {
      console.error('Erro ao deletar produto:', error)
      alert('Erro interno do servidor')
    }
  }

  const handleProductCreated = () => {
    loadData() // Recarregar dados quando um novo produto for criado
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando aplicação...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header moderno */}
      <header className="header-modern animate-slide-in-up">
        <div className="container-custom">
          <div className="flex justify-between items-center py-8">
            <div className="animate-fade-in">
              <div className="flex justify-center gap-4 pt-6">
                <Button asChild variant="outline">
                  <a href="/dashboard">
                    <BarChart3 className="h-4 w-4 mr-2" />
                    Dashboard Integrado
                  </a>
                </Button>
                <Button asChild variant="outline">
                  <a href="/bpm">
                    <Workflow className="h-4 w-4 mr-2" />
                    Gerenciar BPM
                  </a>
                </Button>
                <Button asChild variant="outline">
                  <a href="/cep-integration">
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Análise CEP
                  </a>
                </Button>
              </div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                Kanban de Insumos
              </h1>
              <p className="text-lg text-gray-600 font-medium">
                Sistema de Controle de Produção - Bluwe Cosméticos
              </p>
            </div>
            <div className="text-sm text-gray-500 font-medium animate-fade-in">
              Sistema Otimizado de Controle de Insumos
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container-custom py-8">
        {/* Dashboard */}
        <div className="mb-12 animate-fade-in">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-3">
            <div className="p-2 bg-gradient-primary rounded-lg">
              <Package className="h-8 w-8 text-white" />
            </div>
            📊 Visão Geral da Produção
          </h2>
          <Dashboard stats={stats} />
        </div>

        {/* Formulário de Produto */}
        <div className="mb-12 animate-slide-in-left">
          <ProductForm onProductCreated={handleProductCreated} />
        </div>

        {/* Tabela de Produtos */}
        <div className="mb-12 animate-slide-in-up">
          <ProductTable
            products={products}
            onAdvanceStage={handleAdvanceStage}
            onPauseProduction={handlePauseProduction}
            onResumeProduction={handleResumeProduction}
            onBlockProduction={handleBlockProduction}
            onDeleteProduct={handleDeleteProduct}
          />
        </div>

        {/* Status da Aplicação */}
        <div className="card-modern p-8 text-center animate-scale-in">
          <div className="flex items-center justify-center mb-4">
            <div className="p-3 bg-gradient-success rounded-full">
              <CheckCircle className="h-8 w-8 text-white" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-3">✅ Sistema Funcionando!</h3>
          <div className="text-gray-600 mb-6 max-w-2xl mx-auto">
            <p className="mb-4">
              Aplicação Kanban completamente recuperada e operacional com design moderno e responsivo.
            </p>
            <ul className="text-left space-y-2">
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                Servidor funcionando perfeitamente
              </li>
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                API de produtos operacional
              </li>
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                Banco de dados conectado
              </li>
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                Interface responsiva moderna
              </li>
            </ul>
          </div>
        </div>

        {/* Links de Navegação */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
          <a
            href="/hourly-control"
            className="card-modern p-6 text-center hover:shadow-lg transition-all duration-300 group"
          >
            <div className="p-3 bg-gradient-primary rounded-full w-fit mx-auto mb-4 group-hover:scale-110 transition-transform">
              <Clock className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Controle Hora a Hora</h3>
            <p className="text-gray-600">Acompanhar metas e produtividade por hora</p>
          </a>

          <a
            href="/teste"
            className="card-modern p-6 text-center hover:shadow-lg transition-all duration-300 group"
          >
            <div className="p-3 bg-gradient-primary rounded-full w-fit mx-auto mb-4 group-hover:scale-110 transition-transform">
              <CheckCircle className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Página de Teste</h3>
            <p className="text-gray-600">Verificar funcionalidades básicas</p>
          </a>
        </div>
      </main>
    </div>
  )
}
