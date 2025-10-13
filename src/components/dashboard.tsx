'use client'

import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Package, Clock, CheckCircle, AlertTriangle, Pause, Play, TrendingUp } from 'lucide-react'

interface StatsCardProps {
  title: string
  value: string | number
  icon: React.ReactNode
  trend?: 'up' | 'down' | 'none'
  color?: 'blue' | 'green' | 'yellow' | 'red'
}

export function StatsCard({ title, value, icon, trend = 'none', color = 'blue' }: StatsCardProps) {
  const colorClasses = {
    blue: 'dashboard-card-primary',
    green: 'dashboard-card-success',
    yellow: 'dashboard-card-warning',
    red: 'dashboard-card-danger'
  }

  return (
    <Card className={`dashboard-card ${colorClasses[color]} animate-slide-in-up`}>
      <CardHeader className="dashboard-card-header">
        <div className="dashboard-card-icon">
          {icon}
        </div>
        {trend !== 'none' && (
          <div className={`text-sm font-medium ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
            {trend === 'up' ? '↗' : '↘'}
          </div>
        )}
      </CardHeader>
      <CardContent className="pb-4">
        <div className="text-3xl font-bold text-gray-900 mb-1">{value}</div>
        <p className="text-sm text-gray-600 font-medium">{title}</p>
      </CardContent>
    </Card>
  )
}

interface DashboardStats {
  total: number
  inProgress: number
  paused: number
  completed: number
  blocked: number
}

interface DashboardProps {
  stats: DashboardStats
}

export function Dashboard({ stats }: DashboardProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5 animate-fade-in">
      <StatsCard
        title="Total de Produtos"
        value={stats.total}
        icon={<Package className="h-6 w-6" />}
        color="blue"
      />
      <StatsCard
        title="Em Andamento"
        value={stats.inProgress}
        icon={<Play className="h-6 w-6" />}
        trend={stats.inProgress > 0 ? 'up' : 'none'}
        color="blue"
      />
      <StatsCard
        title="Pausados"
        value={stats.paused}
        icon={<Pause className="h-6 w-6" />}
        trend={stats.paused > 0 ? 'down' : 'none'}
        color="yellow"
      />
      <StatsCard
        title="Bloqueados"
        value={stats.blocked}
        icon={<AlertTriangle className="h-6 w-6" />}
        trend={stats.blocked > 0 ? 'down' : 'none'}
        color="red"
      />
      <StatsCard
        title="Concluídos"
        value={stats.completed}
        icon={<CheckCircle className="h-6 w-6" />}
        trend="up"
        color="green"
      />
    </div>
  )
}
