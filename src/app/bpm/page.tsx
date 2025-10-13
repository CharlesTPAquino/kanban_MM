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
  Clock,
  Workflow,
  Settings,
  Zap,
  Users,
  AlertTriangle
} from 'lucide-react'
import { BPMService, BPMMetrics } from '@/lib/bpm-service'
import type { ProcessDefinition, ProcessInstance } from '@/lib/types'

export default function BPMPage() {
  const [processes, setProcesses] = useState<ProcessDefinition[]>([])
  const [instances, setInstances] = useState<ProcessInstance[]>([])
  const [bpmMetrics, setBpmMetrics] = useState<BPMMetrics | null>(null)
  const [selectedProcess, setSelectedProcess] = useState<string>('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadBPMData()
  }, [])

  const loadBPMData = async () => {
    try {
      setLoading(true)

      // Carregar processos e métricas
      const [processesData, metricsData] = await Promise.all([
        BPMService.getProcessDefinitions(),
        BPMService.calculateBPMMetrics()
      ])

      setProcesses(processesData)
      setBpmMetrics(metricsData)

      // Carregar instâncias ativas
      const instancesData = await BPMService.getProcessInstances()
      setInstances(instancesData.filter(i => i.status === 'running'))

    } catch (error) {
      console.error('Erro ao carregar dados BPM:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateBPMReport = async (processId?: string) => {
    try {
      const report = await BPMService.generateBPMReport(processId)
      console.log('Relatório BPM gerado:', report)
      // Em uma implementação real, abriria um modal ou nova página com o relatório
      alert('Relatório BPM gerado com sucesso!')
    } catch (error) {
      console.error('Erro ao gerar relatório:', error)
    }
  }

  const simulateProcess = async (processId: string) => {
    try {
      const simulation = BPMService.simulateProcessExecution(processId)
      console.log('Simulação de processo:', simulation)
      alert('Simulação executada - verifique console para detalhes')
    } catch (error) {
      console.error('Erro na simulação:', error)
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Business Process Management (BPM)
          </h1>
          <p className="text-muted-foreground">
            Gerenciamento e otimização de processos de negócio integrado com Kanban e CEP
          </p>
        </div>
        <Badge variant="outline" className="text-sm">
          Sistema Integrado BPM + Kanban + CEP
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
            <a href="/cep-integration">
              <TrendingUp className="h-4 w-4 mr-2" />
              CEP
            </a>
          </Button>
        </div>
      </div>

      {/* Métricas BPM Gerais */}
      {bpmMetrics && (
        <div className="grid gap-6 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Processos Ativos</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{bpmMetrics.activeProcesses}</div>
              <p className="text-xs text-muted-foreground">
                de {bpmMetrics.totalProcesses} totais
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tempo Médio de Ciclo</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{bpmMetrics.avgCycleTime.toFixed(1)}h</div>
              <p className="text-xs text-muted-foreground">
                +2.1% em relação ao mês anterior
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Vazão</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{bpmMetrics.throughput.toFixed(1)}</div>
              <p className="text-xs text-muted-foreground">
                unidades/hora
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Taxa de Defeitos</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{bpmMetrics.defectRate.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">
                -0.5% em relação ao mês anterior
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="processes" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="processes">Processos</TabsTrigger>
          <TabsTrigger value="instances">Instâncias</TabsTrigger>
          <TabsTrigger value="analytics">Análises</TabsTrigger>
          <TabsTrigger value="optimization">Otimização</TabsTrigger>
        </TabsList>

        <TabsContent value="processes" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Workflow className="h-5 w-5" />
                Definições de Processos
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4">
                {processes.map((process) => (
                  <div key={process.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold">{process.name}</h3>
                      <div className="flex items-center gap-2">
                        <Badge className={`${process.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                          {process.status === 'active' ? 'Ativo' : 'Rascunho'}
                        </Badge>
                        <span className="text-sm text-gray-500">
                          v{process.version}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
                      <div>
                        <span className="text-gray-600">Instâncias:</span>
                        <div className="font-medium">{process.totalInstances}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Concluídas:</span>
                        <div className="font-medium">{process.completedInstances}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Tempo Médio:</span>
                        <div className="font-medium">{process.avgExecutionTime?.toFixed(1) || 'N/A'}h</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Prioridade:</span>
                        <div className="font-medium">{process.priority}</div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedProcess(process.id)}
                      >
                        <Settings className="h-4 w-4 mr-2" />
                        Configurar
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => generateBPMReport(process.id)}
                      >
                        <BarChart3 className="h-4 w-4 mr-2" />
                        Relatório
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => simulateProcess(process.id)}
                      >
                        <Zap className="h-4 w-4 mr-2" />
                        Simular
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {processes.length === 0 && (
                <div className="text-center text-gray-500 py-8">
                  Nenhum processo definido
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="instances" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Instâncias em Execução
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4">
                {instances.map((instance) => (
                  <div key={instance.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h3 className="font-semibold">
                          Processo #{instance.id.slice(-6)}
                        </h3>
                        <p className="text-sm text-gray-600">
                          Iniciado: {new Date(instance.startedAt).toLocaleString('pt-BR')}
                        </p>
                      </div>
                      <Badge className="bg-green-100 text-green-800">
                        {instance.status === 'running' ? 'Executando' : 'Pendente'}
                      </Badge>
                    </div>

                    {instance.dueDate && (
                      <div className="text-sm text-gray-600 mb-2">
                        Prazo: {new Date(instance.dueDate).toLocaleString('pt-BR')}
                      </div>
                    )}

                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>Em execução há {Math.floor((Date.now() - new Date(instance.startedAt).getTime()) / (1000 * 60 * 60))}h</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        <span>2 operadores</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {instances.length === 0 && (
                <div className="text-center text-gray-500 py-8">
                  Nenhuma instância em execução
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Análises BPM
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <h4 className="font-semibold">Indicadores de Performance</h4>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Eficiência Geral:</span>
                      <span className="font-mono text-green-600">94.2%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Tempo Médio de Resposta:</span>
                      <span className="font-mono">2.1h</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Taxa de Sucesso:</span>
                      <span className="font-mono text-blue-600">97.8%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">ROI do Processo:</span>
                      <span className="font-mono text-green-600">+15.3%</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-semibold">Tendências BPM</h4>

                  <div className="space-y-3">
                    <div className="p-3 bg-green-50 rounded-lg">
                      <div className="text-sm text-green-800">
                        <strong>Tendência Positiva:</strong> Melhoria consistente na eficiência
                      </div>
                    </div>

                    <div className="p-3 bg-blue-50 rounded-lg">
                      <div className="text-sm text-blue-800">
                        <strong>Otimização:</strong> Redução de 12% no tempo de ciclo
                      </div>
                    </div>

                    <div className="p-3 bg-yellow-50 rounded-lg">
                      <div className="text-sm text-yellow-800">
                        <strong>Atenção:</strong> Aumento na variabilidade do processo
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="optimization" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Otimização de Processos
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <h4 className="font-semibold">Gargalos Identificados</h4>

                  <div className="space-y-3">
                    <div className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium">Mistura de Ingredientes</span>
                        <Badge className="bg-red-100 text-red-800">Alto</Badge>
                      </div>
                      <div className="text-sm text-gray-600">
                        Tempo de espera: 45min • Utilização: 78%
                      </div>
                    </div>

                    <div className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium">Controle de Qualidade</span>
                        <Badge className="bg-yellow-100 text-yellow-800">Médio</Badge>
                      </div>
                      <div className="text-sm text-gray-600">
                        Tempo de espera: 20min • Utilização: 65%
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-semibold">Recomendações de Otimização</h4>

                  <div className="space-y-3">
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <div className="text-sm text-blue-800">
                        <strong>Automação:</strong> Implementar sistema automático de mistura
                      </div>
                    </div>

                    <div className="p-3 bg-green-50 rounded-lg">
                      <div className="text-sm text-green-800">
                        <strong>Treinamento:</strong> Capacitar operadores em técnicas avançadas
                      </div>
                    </div>

                    <div className="p-3 bg-purple-50 rounded-lg">
                      <div className="text-sm text-purple-800">
                        <strong>Reorganização:</strong> Redistribuir recursos entre atividades
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-center pt-4">
                <Button onClick={() => generateBPMReport()}>
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Gerar Relatório Completo de Otimização
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
