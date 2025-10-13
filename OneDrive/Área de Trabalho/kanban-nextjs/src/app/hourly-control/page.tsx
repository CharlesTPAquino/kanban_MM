'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Clock,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  AlertCircle,
  Plus,
  Target,
  Activity
} from 'lucide-react'
import type { HourlyControl } from '@/lib/hourly-control'
import { SHIFTS, SHIFT_LABELS, STATUS_LABELS, STATUS_COLORS } from '@/lib/hourly-control'

export default function HourlyControlPage() {
  const [controls, setControls] = useState<HourlyControl[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [formData, setFormData] = useState({
    productId: '',
    productName: '',
    targetQuantity: '',
    actualQuantity: '',
    operator: '',
    shift: 'morning' as 'morning' | 'afternoon' | 'night',
    notes: ''
  })

  // Carregar controles hora a hora
  const loadControls = async () => {
    try {
      // Por enquanto, usando dados mockados
      // Em produção, isso seria uma chamada para /api/hourly-controls
      const mockData: HourlyControl[] = [
        {
          id: '1',
          date: new Date().toISOString().split('T')[0],
          shift: 'morning',
          operator: 'João Silva',
          productId: 'prod-1',
          productName: 'Produto A',
          targetQuantity: 100,
          actualQuantity: 95,
          efficiency: 95,
          status: 'behind',
          notes: 'Problema na máquina durante 30 minutos',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: '2',
          date: new Date().toISOString().split('T')[0],
          shift: 'morning',
          operator: 'Maria Santos',
          productId: 'prod-2',
          productName: 'Produto B',
          targetQuantity: 80,
          actualQuantity: 85,
          efficiency: 106,
          status: 'ahead',
          notes: 'Produção acima da meta',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ]
      setControls(mockData)
    } catch (error) {
      console.error('Erro ao carregar controles:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadControls()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const target = parseInt(formData.targetQuantity)
    const actual = parseInt(formData.actualQuantity)

    if (!formData.productId || !formData.productName || !target || !actual) {
      alert('Por favor, preencha todos os campos obrigatórios')
      return
    }

    const efficiency = Math.round((actual / target) * 100)

    const newControl: HourlyControl = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      shift: formData.shift,
      operator: formData.operator,
      productId: formData.productId,
      productName: formData.productName,
      targetQuantity: target,
      actualQuantity: actual,
      efficiency,
      status: efficiency >= 100 ? 'ahead' : efficiency >= 90 ? 'on_track' : 'behind',
      notes: formData.notes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    setControls(prev => [newControl, ...prev])

    // Limpar formulário
    setFormData({
      productId: '',
      productName: '',
      targetQuantity: '',
      actualQuantity: '',
      operator: '',
      shift: 'morning',
      notes: ''
    })
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando controle hora a hora...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Controle Hora a Hora
              </h1>
              <p className="text-gray-600">
                Acompanhamento de Metas e Produtividade - Bluwe Cosméticos
              </p>
            </div>
            <div className="text-sm text-gray-500">
              Sistema de Controle de Produção
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Cards de Resumo */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Registros</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{controls.length}</div>
              <p className="text-xs text-muted-foreground">
                Hoje
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Eficiência Média</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {controls.length > 0
                  ? Math.round(controls.reduce((acc, c) => acc + c.efficiency, 0) / controls.length)
                  : 0}%
              </div>
              <p className="text-xs text-muted-foreground">
                Meta de produção
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">No Prazo</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {controls.filter(c => c.status === 'on_track' || c.status === 'ahead').length}
              </div>
              <p className="text-xs text-muted-foreground">
                Produtos no prazo
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Atrasados</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {controls.filter(c => c.status === 'behind').length}
              </div>
              <p className="text-xs text-muted-foreground">
                Produtos atrasados
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Formulário de Novo Controle */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Novo Registro Hora a Hora
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="productId">ID do Produto</Label>
                  <Input
                    id="productId"
                    type="text"
                    value={formData.productId}
                    onChange={(e) => handleInputChange('productId', e.target.value)}
                    placeholder="Ex: PROD001"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="productName">Nome do Produto</Label>
                  <Input
                    id="productName"
                    type="text"
                    value={formData.productName}
                    onChange={(e) => handleInputChange('productName', e.target.value)}
                    placeholder="Ex: Produto A"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="operator">Operador</Label>
                  <Input
                    id="operator"
                    type="text"
                    value={formData.operator}
                    onChange={(e) => handleInputChange('operator', e.target.value)}
                    placeholder="Ex: João Silva"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="shift">Turno</Label>
                  <Select value={formData.shift} onValueChange={(value) => handleInputChange('shift', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecionar turno" />
                    </SelectTrigger>
                    <SelectContent>
                      {SHIFTS.map(shift => (
                        <SelectItem key={shift.id} value={shift.id}>
                          {shift.name} ({shift.startTime} - {shift.endTime})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="targetQuantity">Meta (unidades/hora)</Label>
                  <Input
                    id="targetQuantity"
                    type="number"
                    min="1"
                    value={formData.targetQuantity}
                    onChange={(e) => handleInputChange('targetQuantity', e.target.value)}
                    placeholder="Ex: 100"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="actualQuantity">Produzido (unidades/hora)</Label>
                  <Input
                    id="actualQuantity"
                    type="number"
                    min="0"
                    value={formData.actualQuantity}
                    onChange={(e) => handleInputChange('actualQuantity', e.target.value)}
                    placeholder="Ex: 95"
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="notes">Observações</Label>
                <Input
                  id="notes"
                  type="text"
                  value={formData.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  placeholder="Observações sobre a produção..."
                />
              </div>

              <Button type="submit" className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Registrar Controle
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Tabela de Controles */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Registros de Controle Hora a Hora
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data/Hora</TableHead>
                    <TableHead>Produto</TableHead>
                    <TableHead>Operador</TableHead>
                    <TableHead>Turno</TableHead>
                    <TableHead>Meta</TableHead>
                    <TableHead>Produzido</TableHead>
                    <TableHead>Eficiência</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Observações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {controls.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                        Nenhum registro encontrado. Adicione o primeiro controle acima.
                      </TableCell>
                    </TableRow>
                  ) : (
                    controls.map((control) => (
                      <TableRow key={control.id}>
                        <TableCell className="font-medium">
                          {new Date(control.createdAt).toLocaleString('pt-BR')}
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{control.productName}</div>
                            <div className="text-sm text-gray-500">{control.productId}</div>
                          </div>
                        </TableCell>
                        <TableCell>{control.operator}</TableCell>
                        <TableCell>{SHIFT_LABELS[control.shift]}</TableCell>
                        <TableCell className="font-medium">{control.targetQuantity}</TableCell>
                        <TableCell className="font-medium">{control.actualQuantity}</TableCell>
                        <TableCell>
                          <span className={`font-medium ${
                            control.efficiency >= 100 ? 'text-green-600' :
                            control.efficiency >= 90 ? 'text-blue-600' : 'text-red-600'
                          }`}>
                            {control.efficiency}%
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge className={STATUS_COLORS[control.status]}>
                            {STATUS_LABELS[control.status]}
                          </Badge>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">
                          {control.notes || '-'}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
