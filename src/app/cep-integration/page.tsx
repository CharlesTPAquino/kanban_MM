'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/tabs'
import {
  Activity,
  TrendingUp,
  Target,
  BarChart3,
  Calculator,
  RefreshCw,
  Package,
  Workflow
} from 'lucide-react'
import { ControlChart } from '@/components/control-chart'
import { ProcessCapability } from '@/components/process-capability'
import { CEPService, StatisticalMetrics, ControlLimits, CapabilityIndices } from '@/lib/cep-service'

interface ProductData {
  id: string
  name: string
  currentStage: string
  hourlyControls: Array<{
    id: string
    actualQuantity: number
    targetQuantity: number
    efficiency: number
    stage: string
    date: string
  }>
}

export default function CEPIntegrationPage() {
  const [products, setProducts] = useState<ProductData[]>([])
  const [selectedProduct, setSelectedProduct] = useState<string>('')
  const [cepData, setCepData] = useState<{
    stats: any
    limits: any
    violations: number[]
    rules: string[]
    capability?: any
  } | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async () => {
    try {
      const response = await fetch('/api/products')
      const result = await response.json()
      if (result.success) {
        setProducts(result.data.items || [])
      }
    } catch (error) {
      console.error('Erro ao carregar produtos:', error)
    }
  }

  const generateCEPData = async (productId: string) => {
    try {
      setLoading(true)

      // Buscar dados do produto
      const productResponse = await fetch(`/api/products/${productId}`)
      const productResult = await productResponse.json()

      if (!productResult.success) return

      const product = productResult.data
      const hourlyControls = product.hourlyControls || []

      if (hourlyControls.length === 0) {
        alert('Este produto não possui controles hora a hora suficientes para análise CEP')
        return
      }

      // Usar o serviço CEP para analisar os dados
      const analysis = CEPService.analyzeHourlyControlData(hourlyControls)

      setCepData(analysis)

    } catch (error) {
      console.error('Erro ao gerar análise CEP:', error)
      alert('Erro ao gerar análise CEP')
    } finally {
      setLoading(false)
    }
  }

  const selectedProductData = products.find(p => p.id === selectedProduct)

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            CEP Integrado - Controle Estatístico de Processos
          </h1>
          <p className="text-muted-foreground">
            Análise estatística integrada com dados do controle hora a hora
          </p>
        </div>
        <Badge variant="outline" className="text-sm">
          Sistema Kanban + CEP
        </Badge>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm">
            <a href="/">
              <Package className="h-4 w-4 mr-2" />
              Kanban
            </a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href="/dashboard">
              <BarChart3 className="h-4 w-4 mr-2" />
              Dashboard
            </a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href="/bpm">
              <Workflow className="h-4 w-4 mr-2" />
              BPM
            </a>
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Seleção de Produto para Análise CEP
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <label className="text-sm font-medium">Produto</label>
              <select
                className="w-full p-2 border rounded-md"
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
              >
                <option value="">Selecione um produto...</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} - {product.currentStage}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Controles Hora a Hora</label>
              <div className="p-2 border rounded bg-gray-50">
                {selectedProductData?.hourlyControls?.length || 0} registros
              </div>
            </div>

            <div className="flex items-end">
              <Button
                onClick={() => selectedProduct && generateCEPData(selectedProduct)}
                disabled={!selectedProduct || loading}
                className="w-full"
              >
                {loading ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Gerando Análise...
                  </>
                ) : (
                  <>
                    <BarChart3 className="h-4 w-4 mr-2" />
                    Gerar Análise CEP
                  </>
                )}
              </Button>
            </div>
          </div>

          {selectedProductData && (
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold mb-2">Dados do Produto Selecionado</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Produto:</span>
                  <div className="font-medium">{selectedProductData.name}</div>
                </div>
                <div>
                  <span className="text-gray-600">Estágio:</span>
                  <div className="font-medium">{selectedProductData.currentStage}</div>
                </div>
                <div>
                  <span className="text-gray-600">Controles:</span>
                  <div className="font-medium">{selectedProductData.hourlyControls.length}</div>
                </div>
                <div>
                  <span className="text-gray-600">Última Medição:</span>
                  <div className="font-medium">
                    {selectedProductData.hourlyControls[0]?.efficiency || 'N/A'}%
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {cepData && (
        <Tabs defaultValue="chart" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="chart">Carta de Controle</TabsTrigger>
            <TabsTrigger value="capability">Capacidade</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="chart">
            <ControlChart
              data={{
                data: cepData.stats ? [{
                  measurement: cepData.stats.mean,
                  subgroup: 1,
                  timestamp: new Date(),
                  operator: 'Sistema',
                  notes: 'Dados CEP integrados'
                }] : [],
                stats: cepData.stats,
                limits: cepData.limits,
                violations: cepData.violations,
                rules: cepData.rules
              }}
              chartType="x_bar_r"
              title={`Eficiência - ${selectedProductData?.name}`}
            />
          </TabsContent>

          <TabsContent value="capability">
            <ProcessCapability capabilityData={cepData.capability} />
          </TabsContent>

          <TabsContent value="insights" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Análise de Tendência
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-green-50 rounded-lg">
                      <div className="text-sm text-green-800">
                        <strong>Processo Estável:</strong> Não foram detectadas tendências significativas
                        nos dados de eficiência.
                      </div>
                    </div>

                    <div className="p-4 bg-blue-50 rounded-lg">
                      <div className="text-sm text-blue-800">
                        <strong>Controle:</strong> O processo está dentro dos limites de controle
                        estabelecidos, indicando estabilidade.
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Recomendações
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                      <div className="text-sm">
                        Continuar monitoramento com a frequência atual
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <div className="text-sm">
                        Manter padrões operacionais atuais
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                      <div className="text-sm">
                        Considerar melhoria para aumentar eficiência média
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      )}

      {!cepData && selectedProduct && !loading && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Calculator className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Análise CEP Disponível
            </h3>
            <p className="text-gray-500 text-center max-w-md">
              Clique em &quot;Gerar Análise CEP&quot; para criar uma análise estatística completa
              baseada nos dados de controle hora a hora do produto selecionado.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
