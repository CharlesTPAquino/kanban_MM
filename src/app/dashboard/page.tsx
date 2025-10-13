'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Activity,
  TrendingUp,
  Target,
  BarChart3,
  Calculator,
  RefreshCw,
  Package,
  Workflow,
  Zap,
  AlertTriangle,
  Users
} from 'lucide-react'
import { BPMService, BPMMetrics } from '@/lib/bpm-service'
import { CEPService } from '@/lib/cep-service'
import type { ProcessDefinition, ProcessInstance } from '@/lib/types'

interface IntegratedMetrics {
  bpm: BPMMetrics
  cep: {
    totalCharts: number
    activeAnalyses: number
    avgEfficiency: number
    qualityScore: number
  }
  kanban: {
    totalProducts: number
    inProgress: number
    completed: number
    blocked: number
  }
}

export default function DashboardPage() {
  const [metrics, setMetrics] = useState<IntegratedMetrics | null>(null)
  const [processes, setProcesses] = useState<ProcessDefinition[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadIntegratedData()
  }, [])

  const loadIntegratedData = async () => {
    try {
      setLoading(true)

      // Carregar dados BPM
      const [processesData, bpmMetricsData] = await Promise.all([
        BPMService.getProcessDefinitions(),
        BPMService.calculateBPMMetrics()
      ])

      // Dados simulados para CEP e Kanban
      const cepData = {
        totalCharts: 3,
        activeAnalyses: 2,
        avgEfficiency: 96.2,
        qualityScore: 4.1
      }

      const kanbanData = {
        totalProducts: 12,
        inProgress: 8,
        completed: 3,
        blocked: 1
      }

      setProcesses(processesData)
      setMetrics({
        bpm: bpmMetricsData,
        cep: cepData,
        kanban: kanbanData
      })

    } catch (error) {
      console.error('Erro ao carregar dados integrados:', error)
    } finally {
      setLoading(false)
    }
  }

  const getOverallHealthScore = () => {
    if (!metrics) return 0

    // Cálculo composto: BPM (40%) + CEP (35%) + Kanban (25%)
    const bpmScore = (metrics.bpm.throughput / 10) * 40 // Normalizado para 10
    const cepScore = (metrics.cep.qualityScore / 5) * 35 // Normalizado para 5
    const kanbanScore = ((metrics.kanban.completed / metrics.kanban.totalProducts) * 100 / 100) * 25

    return Math.round(bpmScore + cepScore + kanbanScore)
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
        </div>
      </div>
    )
  }

  const healthScore = getOverallHealthScore()

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Dashboard Integrado - BPM + Kanban + CEP
          </h1>
          <p className="text-muted-foreground">
            Monitoramento completo e integrado de processos de negócio, produção e qualidade
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            className={`${
              healthScore >= 80 ? 'bg-green-100 text-green-800' :
              healthScore >= 60 ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
            }`}
          >
            Saúde: {healthScore}%
          </Badge>
          <Button variant="outline" onClick={loadIntegratedData}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
        </div>
      </div>

      {/* Score Geral de Saúde */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Indicador de Saúde Geral do Sistema
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Saúde do Sistema</span>
              <span className="text-2xl font-bold">{healthScore}%</span>
            </div>
            <Progress value={healthScore} className="w-full" />
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="text-center">
                <div className="font-medium text-green-600">
                  {metrics?.bpm.activeProcesses || 0}
                </div>
                <div className="text-gray-600">Processos Ativos</div>
              </div>
              <div className="text-center">
                <div className="font-medium text-blue-600">
                  {metrics?.cep.avgEfficiency.toFixed(1) || 0}%
                </div>
                <div className="text-gray-600">Eficiência Média</div>
              </div>
              <div className="text-center">
                <div className="font-medium text-purple-600">
                  {metrics?.kanban.completed || 0}
                </div>
                <div className="text-gray-600">Produtos Concluídos</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Métricas Integradas */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* BPM Metrics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-600">
              <Workflow className="h-5 w-5" />
              Business Process Management
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm">Processos Ativos:</span>
              <span className="font-mono">{metrics?.bpm.activeProcesses || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Tempo Médio de Ciclo:</span>
              <span className="font-mono">{metrics?.bpm.avgCycleTime.toFixed(1) || 0}h</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Vazão:</span>
              <span className="font-mono">{metrics?.bpm.throughput.toFixed(1) || 0}/h</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Taxa de Defeitos:</span>
              <span className="font-mono text-red-600">{metrics?.bpm.defectRate.toFixed(1) || 0}%</span>
            </div>
          </CardContent>
        </Card>

        {/* CEP Metrics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-600">
              <BarChart3 className="h-5 w-5" />
              Controle Estatístico de Processos
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm">Cartas Ativas:</span>
              <span className="font-mono">{metrics?.cep.totalCharts || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Análises Ativas:</span>
              <span className="font-mono">{metrics?.cep.activeAnalyses || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Eficiência Média:</span>
              <span className="font-mono text-green-600">{metrics?.cep.avgEfficiency.toFixed(1) || 0}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Qualidade:</span>
              <span className="font-mono">{metrics?.cep.qualityScore.toFixed(1) || 0}/5</span>
            </div>
          </CardContent>
        </Card>

        {/* Kanban Metrics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-purple-600">
              <Package className="h-5 w-5" />
              Sistema Kanban
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm">Produtos Totais:</span>
              <span className="font-mono">{metrics?.kanban.totalProducts || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Em Andamento:</span>
              <span className="font-mono text-blue-600">{metrics?.kanban.inProgress || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Concluídos:</span>
              <span className="font-mono text-green-600">{metrics?.kanban.completed || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Bloqueados:</span>
              <span className="font-mono text-red-600">{metrics?.kanban.blocked || 0}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Processos BPM Ativos */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Processos BPM em Execução
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {processes.filter(p => p.status === 'active').map((process) => (
              <div key={process.id} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-sm">{process.name}</h3>
                  <Badge className="bg-green-100 text-green-800 text-xs">Ativo</Badge>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Instâncias:</span>
                    <span>{process.totalInstances}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Concluídas:</span>
                    <span>{process.completedInstances}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tempo Médio:</span>
                    <span>{process.avgExecutionTime?.toFixed(1) || 'N/A'}h</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {processes.filter(p => p.status === 'active').length === 0 && (
            <div className="text-center text-gray-500 py-8">
              Nenhum processo ativo no momento
            </div>
          )}
        </CardContent>
      </Card>

      {/* Alertas e Recomendações */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              Alertas do Sistema
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="p-3 bg-orange-50 border-l-4 border-orange-400 rounded">
              <div className="text-sm text-orange-800">
                <strong>Gargalo Detectado:</strong> Atividade de mistura apresenta tempo de espera elevado
              </div>
            </div>

            <div className="p-3 bg-blue-50 border-l-4 border-blue-400 rounded">
              <div className="text-sm text-blue-800">
                <strong>Oportunidade:</strong> Eficiência pode ser melhorada com otimização de recursos
              </div>
            </div>

            <div className="p-3 bg-green-50 border-l-4 border-green-400 rounded">
              <div className="text-sm text-green-800">
                <strong>Meta Alcançada:</strong> Taxa de defeitos abaixo da meta estabelecida
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-500" />
              Recomendações de Melhoria
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="p-3 bg-green-50 rounded-lg">
              <div className="text-sm text-green-800">
                <strong>Prioridade Alta:</strong> Implementar automação na atividade de mistura
              </div>
            </div>

            <div className="p-3 bg-blue-50 rounded-lg">
              <div className="text-sm text-blue-800">
                <strong>Otimização:</strong> Redistribuir recursos entre atividades críticas
              </div>
            </div>

            <div className="p-3 bg-purple-50 rounded-lg">
              <div className="text-sm text-purple-800">
                <strong>Treinamento:</strong> Capacitar operadores em técnicas avançadas
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Botões de Ação */}
      <div className="flex justify-center gap-4">
        <Button asChild>
          <a href="/bpm">
            <Workflow className="h-4 w-4 mr-2" />
            Gerenciar BPM
          </a>
        </Button>
        <Button asChild variant="outline">
          <a href="/cep-integration">
            <BarChart3 className="h-4 w-4 mr-2" />
            Análise CEP
          </a>
        </Button>
        <Button asChild variant="outline">
          <a href="/">
            <Package className="h-4 w-4 mr-2" />
            Kanban
          </a>
        </Button>
      </div>
    </div>
  )
}
