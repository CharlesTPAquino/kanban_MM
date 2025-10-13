'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, Package, Loader2 } from 'lucide-react'

interface ProductFormProps {
  onProductCreated: () => void
}

export function ProductForm({ onProductCreated }: ProductFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    op: '',
    batch: '',
    quantity: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.op || !formData.batch || !formData.quantity) {
      alert('Por favor, preencha todos os campos')
      return
    }

    const quantity = parseFloat(formData.quantity)
    if (isNaN(quantity) || quantity <= 0) {
      alert('Por favor, insira uma quantidade válida')
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          op: formData.op,
          batch: formData.batch,
          quantity: quantity
        }),
      })

      const data = await response.json()

      if (data.success) {
        // Limpar formulário
        setFormData({
          name: '',
          op: '',
          batch: '',
          quantity: ''
        })

        // Notificar componente pai
        onProductCreated()

        alert('Produto criado com sucesso!')
      } else {
        alert(`Erro: ${data.error}`)
      }
    } catch (error) {
      console.error('Erro ao criar produto:', error)
      alert('Erro interno do servidor')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  return (
    <Card className="card-modern animate-slide-in-left">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-xl">
          <div className="p-2 bg-gradient-primary rounded-lg">
            <Plus className="h-6 w-6 text-white" />
          </div>
          Novo Produto
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="form-label">
                Nome do Produto
              </Label>
              <Input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Ex: Produto A"
                className="form-input"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="op" className="form-label">
                Ordem de Produção (OP)
              </Label>
              <Input
                id="op"
                type="text"
                value={formData.op}
                onChange={(e) => handleInputChange('op', e.target.value)}
                placeholder="Ex: OP001"
                className="form-input"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="batch" className="form-label">
                Lote
              </Label>
              <Input
                id="batch"
                type="text"
                value={formData.batch}
                onChange={(e) => handleInputChange('batch', e.target.value)}
                placeholder="Ex: L001"
                className="form-input"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="quantity" className="form-label">
                Quantidade (kg)
              </Label>
              <Input
                id="quantity"
                type="number"
                step="0.01"
                min="0"
                value={formData.quantity}
                onChange={(e) => handleInputChange('quantity', e.target.value)}
                placeholder="Ex: 1.50"
                className="form-input"
                required
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full btn-primary animate-scale-in"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                Criando Produto...
              </>
            ) : (
              <>
                <Plus className="h-5 w-5 mr-2" />
                Criar Produto
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
