'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import {
  Play,
  Pause,
  AlertTriangle,
  Trash2,
  ChevronRight,
  Package
} from 'lucide-react'
import type { Product, ProductStage, HourlyControl } from '@/lib/types'
import { STAGE_LABELS, STAGE_COLORS, STAGE_ORDER, EFFICIENCY_STATUS_COLORS, EFFICIENCY_STATUS_LABELS } from '@/lib/types'

interface ProductTableProps {
  products: Product[]
  onAdvanceStage: (id: string, nextStage: ProductStage, mod: number) => void
  onPauseProduction: (id: string) => void
  onResumeProduction: (id: string) => void
  onBlockProduction: (id: string, reason: string) => void
  onDeleteProduct: (id: string) => void
}

export function ProductTable({
  products,
  onAdvanceStage,
  onPauseProduction,
  onResumeProduction,
  onBlockProduction,
  onDeleteProduct
}: ProductTableProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getDuration = (start: string, end: string | null) => {
    if (!start) return '-'
    if (!end) return 'Em andamento'

    const startDate = new Date(start)
    const endDate = new Date(end)
    const diffMs = endDate.getTime() - startDate.getTime()

    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))

    if (days > 0) return `${days}d ${hours}h`
    if (hours > 0) return `${hours}h ${minutes}m`
    return `${minutes}m`
  }

  const getNextStage = (currentStage: ProductStage): ProductStage | null => {
    const currentIndex = STAGE_ORDER.indexOf(currentStage)
    return STAGE_ORDER[currentIndex + 1] || null
  }

  const handleAdvanceStage = (product: Product) => {
    const nextStage = getNextStage(product.currentStage)
    if (!nextStage) return

    const mod = prompt('Quantas pessoas trabalharam neste estágio?', '1')
    if (mod && !isNaN(Number(mod)) && Number(mod) > 0) {
      onAdvanceStage(product.id, nextStage, Number(mod))
    } else if (mod !== null) {
      alert('Por favor, insira um número válido de pessoas.')
    }
  }

  const handleBlockProduction = (product: Product) => {
    const reason = prompt('Motivo do bloqueio:', '')
    if (reason) {
      onBlockProduction(product.id, reason)
    }
  }

  const handleDeleteProduct = (product: Product) => {
    if (confirm(`Tem certeza que deseja remover o produto ${product.name}?`)) {
      onDeleteProduct(product.id)
    }
  }

  const getLatestHourlyControl = (product: Product): HourlyControl | null => {
    return product.hourlyControls && product.hourlyControls.length > 0
      ? product.hourlyControls[0]
      : null
  }

  if (products.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Package className="h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Nenhum produto cadastrado
          </h3>
          <p className="text-gray-500 text-center">
            Adicione um novo produto para começar a acompanhar a produção.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="h-5 w-5" />
          Controle de Produção
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Produto</TableHead>
                <TableHead>OP / Lote</TableHead>
                <TableHead>Qtd (kg)</TableHead>
                <TableHead>Estágio Atual</TableHead>
                <TableHead>Tempo no Estágio</TableHead>
                <TableHead>Controle Hora a Hora</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => {
                const currentStageInfo = product.stagesHistory?.find(
                  sh => sh.stage === product.currentStage
                ) || {
                  stage: product.currentStage,
                  startTime: new Date().toISOString(),
                  endTime: null,
                  mod: 1
                }

                const nextStage = getNextStage(product.currentStage)
                const isLastStage = !nextStage
                const latestHourlyControl = getLatestHourlyControl(product)

                return (
                  <TableRow key={product.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium text-gray-900">{product.name}</div>
                        <div className="text-sm text-gray-500">
                          Criado em {formatDate(product.createdAt)}
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="text-sm text-gray-900">OP: {product.op}</div>
                      <div className="text-sm text-gray-500">Lote: {product.batch}</div>
                    </TableCell>

                    <TableCell className="font-medium">
                      {product.quantity.toFixed(2)} kg
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-col space-y-1">
                        <Badge className={`${STAGE_COLORS[product.currentStage]} w-fit`}>
                          {STAGE_LABELS[product.currentStage]}
                        </Badge>
                        {currentStageInfo?.startTime && (
                          <span className="text-xs text-gray-500">
                            Início: {formatDate(currentStageInfo.startTime)}
                          </span>
                        )}
                        {currentStageInfo?.mod > 1 && (
                          <span className="text-xs text-gray-500">
                            MOD: {currentStageInfo.mod} pessoas
                          </span>
                        )}
                      </div>
                    </TableCell>

                    <TableCell>
                      <div>
                        <div className="text-sm text-gray-900">
                          {getDuration(currentStageInfo.startTime, currentStageInfo.endTime)}
                        </div>
                        {currentStageInfo.endTime && (
                          <div className="text-xs text-gray-500">
                            Finalizado: {formatDate(currentStageInfo.endTime)}
                          </div>
                        )}
                      </div>
                    </TableCell>

                    <TableCell>
                      {latestHourlyControl ? (
                        <div className="flex flex-col space-y-2">
                          <div className="flex items-center gap-2">
                            <Badge className={`${EFFICIENCY_STATUS_COLORS[latestHourlyControl.status]} w-fit`}>
                              {EFFICIENCY_STATUS_LABELS[latestHourlyControl.status]}
                            </Badge>
                            <span className="text-xs text-gray-500">
                              {latestHourlyControl.efficiency}%
                            </span>
                          </div>
                          <div className="text-xs text-gray-500">
                            Meta: {latestHourlyControl.targetQuantity} | Real: {latestHourlyControl.actualQuantity}
                          </div>
                          <div className="text-xs text-gray-500">
                            Operador: {latestHourlyControl.operator}
                          </div>
                        </div>
                      ) : (
                        <div className="text-sm text-gray-400">
                          Nenhum controle registrado
                        </div>
                      )}
                    </TableCell>

                    <TableCell>
                      <Badge className={`w-fit ${product.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                        product.status === 'paused' ? 'bg-yellow-100 text-yellow-800' :
                        product.status === 'completed' ? 'bg-green-100 text-green-800' :
                        'bg-red-100 text-red-800'}`}>
                        {product.status === 'in_progress' ? 'Em Andamento' :
                         product.status === 'paused' ? 'Pausado' :
                         product.status === 'completed' ? 'Concluído' :
                         'Bloqueado'}
                      </Badge>
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex flex-col gap-2">
                        {!isLastStage && product.status === 'in_progress' && (
                          <Button
                            size="sm"
                            onClick={() => handleAdvanceStage(product)}
                            className="text-xs"
                          >
                            <ChevronRight className="h-3 w-3 mr-1" />
                            Avançar
                          </Button>
                        )}

                        {product.status === 'in_progress' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onPauseProduction(product.id)}
                            className="text-xs"
                          >
                            <Pause className="h-3 w-3 mr-1" />
                            Pausar
                          </Button>
                        )}

                        {product.status === 'paused' && (
                          <Button
                            size="sm"
                            onClick={() => onResumeProduction(product.id)}
                            className="text-xs"
                          >
                            <Play className="h-3 w-3 mr-1" />
                            Retomar
                          </Button>
                        )}

                        {product.status !== 'blocked' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleBlockProduction(product)}
                            className="text-xs text-red-600 hover:text-red-700"
                          >
                            <AlertTriangle className="h-3 w-3 mr-1" />
                            Bloquear
                          </Button>
                        )}

                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteProduct(product)}
                          className="text-xs"
                        >
                          <Trash2 className="h-3 w-3 mr-1" />
                          Remover
                        </Button>

                        {isLastStage && product.status === 'in_progress' && (
                          <div className="text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded text-center">
                            🏆 Produto no último estágio
                          </div>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
