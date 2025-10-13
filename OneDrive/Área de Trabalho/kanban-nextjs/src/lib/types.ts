import { ProductStage, ProductStatus } from '@prisma/client'

// Tipos principais do sistema Kanban
export type { ProductStage, ProductStatus }

// Interface para histórico de estágios
export interface StageHistory {
  id: string;
  stage: ProductStage;
  startTime: string;
  endTime: string | null;
  mod: number; // Mão de obra disponibilizada
  notes?: string | null;
  productId: string;
}

// Interface para produto
export interface Product {
  id: string;
  name: string;
  op: string; // Ordem de produção
  batch: string; // Lote
  quantity: number; // Quantidade em kg
  currentStage: ProductStage;
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
  stagesHistory: StageHistory[];
  // Novo campo para integração com controle hora a hora
  hourlyControls?: HourlyControl[];
}

// Tipos para controle hora a hora integrado
export type Shift = 'morning' | 'afternoon' | 'night';
export type EfficiencyStatus = 'on_track' | 'behind' | 'ahead' | 'completed';

// Interface para controle hora a hora
export interface HourlyControl {
  id: string;
  date: string;
  shift: Shift;
  operator: string;
  productId: string;
  productName: string;
  targetQuantity: number; // Meta de produção por hora para este estágio
  actualQuantity: number; // Produzido realmente neste estágio
  efficiency: number; // Eficiência (%) neste estágio
  status: EfficiencyStatus;
  notes?: string;
  stage: ProductStage; // Estágio atual sendo monitorado
  createdAt: string;
  updatedAt: string;
}

// Interface para turno
export interface ShiftInfo {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  breakTime?: string;
}

// Constantes para turnos
export const SHIFTS: ShiftInfo[] = [
  { id: 'morning', name: 'Manhã', startTime: '06:00', endTime: '14:00', breakTime: '10:00-10:15' },
  { id: 'afternoon', name: 'Tarde', startTime: '14:00', endTime: '22:00', breakTime: '18:00-18:15' },
  { id: 'night', name: 'Noite', startTime: '22:00', endTime: '06:00', breakTime: '02:00-02:15' }
];

// Rótulos para turnos
export const SHIFT_LABELS = {
  morning: 'Manhã',
  afternoon: 'Tarde',
  night: 'Noite'
} as const;

// Rótulos para status de eficiência
export const EFFICIENCY_STATUS_LABELS = {
  on_track: 'No Prazo',
  behind: 'Atrasado',
  ahead: 'Adiantado',
  completed: 'Concluído'
} as const;

// Cores para status de eficiência
export const EFFICIENCY_STATUS_COLORS = {
  on_track: 'bg-blue-100 text-blue-800',
  behind: 'bg-red-100 text-red-800',
  ahead: 'bg-green-100 text-green-800',
  completed: 'bg-gray-100 text-gray-800'
} as const;

// Rótulos para estágios
export const STAGE_LABELS: Record<ProductStage, string> = {
  producao_1kg: 'Produção de 1,00 kg',
  avaliacao_cor: 'Avaliação de Cor',
  testes_cq: 'Testes do C.Q.',
  producao_reator: 'Produção do Reator',
  avaliacao_cor_reator: 'Avaliação de Cor Reator',
  testes_performance_reator: 'Testes de Performance Reator',
  aprovado: 'Produto Aprovado',
} as const;

// Ordem dos estágios
export const STAGE_ORDER: readonly ProductStage[] = [
  'producao_1kg',
  'avaliacao_cor',
  'testes_cq',
  'producao_reator',
  'avaliacao_cor_reator',
  'testes_performance_reator',
  'aprovado',
] as const;

// Cores para estágios
export const STAGE_COLORS: Record<ProductStage, string> = {
  producao_1kg: 'bg-blue-100 text-blue-800',
  avaliacao_cor: 'bg-yellow-100 text-yellow-800',
  testes_cq: 'bg-purple-100 text-purple-800',
  producao_reator: 'bg-green-100 text-green-800',
  avaliacao_cor_reator: 'bg-yellow-100 text-yellow-800',
  testes_performance_reator: 'bg-purple-100 text-purple-800',
  aprovado: 'bg-green-100 text-green-800',
} as const;

// Rótulos para status de produto
export const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  in_progress: 'Em Andamento',
  paused: 'Pausado',
  completed: 'Concluído',
  blocked: 'Bloqueado',
} as const;

// Tipos para Controle Estatístico de Processos (CEP)
export type ControlChartType = 'x_bar_r' | 'x_bar_s' | 'i_mr' | 'p' | 'np' | 'c' | 'u'
export type AnalysisType = 'basic_stats' | 'trend_analysis' | 'capability' | 'stability' | 'comparison'
export type TrendType = 'increasing' | 'decreasing' | 'stable' | 'cyclic' | 'erratic'

// Interfaces para métricas estatísticas
export interface StatisticalMetrics {
  mean: number
  median: number
  mode?: number
  stdDev: number
  variance: number
  min: number
  max: number
  range: number
  q1: number
  q3: number
  iqr: number
}

export interface CapabilityIndices {
  cp?: number
  cpu?: number
  cpl?: number
  cpk?: number
  pp?: number
  ppu?: number
  ppl?: number
  ppk?: number
  sigmaLevel?: number
  dpmo?: number
  isCapable: boolean
  interpretation?: string
}

export interface ControlLimits {
  xBarBar?: number  // Média das médias
  rBar?: number      // Média das amplitudes
  sBar?: number      // Média dos desvios padrão
  uclX?: number      // LCL X
  lclX?: number      // UCL X
  uclR?: number      // LCL R
  lclR?: number      // UCL R
  uclS?: number      // LCL S
  lclS?: number      // UCL S
}

// Interface para dados de processo
export interface ProcessDataInput {
  controlChartId: string
  measurements: number[]
  subgroup?: number
  operator?: string
  notes?: string
  productId?: string
  productName?: string
  stage?: ProductStage
}

// Interface para criação de carta de controle
export interface ControlChartInput {
  name: string
  productId?: string
  stage?: ProductStage
  chartType: ControlChartType
  characteristic: string
  sampleSize?: number
  frequency?: number
}

// Rótulos para tipos de carta de controle
export const CONTROL_CHART_TYPE_LABELS = {
  x_bar_r: 'X-barra e R (Médias e Amplitudes)',
  x_bar_s: 'X-barra e S (Médias e Desvios Padrão)',
  i_mr: 'Individuais e Amplitude Móvel',
  p: 'Proporção de Defeituosos',
  np: 'Número de Defeitos',
  c: 'Número de Defeitos',
  u: 'Defeitos por Unidade'
} as const

// Rótulos para tipos de análise
export const ANALYSIS_TYPE_LABELS = {
  basic_stats: 'Estatísticas Básicas',
  trend_analysis: 'Análise de Tendência',
  capability: 'Análise de Capacidade',
  stability: 'Análise de Estabilidade',
  comparison: 'Comparação de Períodos'
} as const

// Rótulos para tipos de tendência
export const TREND_TYPE_LABELS = {
  increasing: 'Tendência Crescente',
  decreasing: 'Tendência Decrescente',
  stable: 'Estável',
  cyclic: 'Cíclico',
  erratic: 'Errático'
} as const

// Tipos para Business Process Management (BPM)
export type ProcessStatus = 'draft' | 'active' | 'inactive' | 'deprecated'
export type ActivityType = 'user_task' | 'service_task' | 'script_task' | 'manual_task' | 'decision_task' | 'parallel_gateway' | 'exclusive_gateway' | 'inclusive_gateway'
export type InstanceStatus = 'ready' | 'running' | 'completed' | 'failed' | 'cancelled' | 'suspended' | 'waiting'

// Interfaces para BPM
export interface ProcessDefinition {
  id: string
  name: string
  description?: string
  version: string
  status: ProcessStatus
  productId?: string
  stage?: ProductStage
  isActive: boolean
  priority: number
  slaHours?: number
  totalInstances: number
  completedInstances: number
  avgExecutionTime?: number
  createdAt: string
  updatedAt: string
}

export interface ActivityDefinition {
  id: string
  name: string
  description?: string
  type: ActivityType
  order: number
  requiredSkills: string[]
  estimatedDuration: number
  requiredEquipment: string[]
  qualityGates?: any
  inspectionPoints?: any
  processId: string
}

export interface ProcessInstance {
  id: string
  processId: string
  status: InstanceStatus
  startedAt: string
  completedAt?: string
  dueDate?: string
}

export interface ActivityInstance {
  id: string
  activityId: string
  instanceId: string
  status: InstanceStatus
  startedAt?: string
  completedAt?: string
  assignedTo?: string
  priority: number
  actualDuration?: number
  notes?: string
}

export interface WorkflowTransition {
  id: string
  name: string
  condition?: string
  fromActivityId: string
  toActivityId: string
  processId: string
}

export interface ProcessMetrics {
  id: string
  processId?: string
  instanceId?: string
  cycleTime?: number
  leadTime?: number
  waitingTime?: number
  processingTime?: number
  defectRate?: number
  reworkRate?: number
  firstPassYield?: number
  resourceUtilization?: number
  costPerUnit?: number
  throughput?: number
  bottleneckIndex?: number
  measuredAt: string
}

// Interfaces para entrada de dados BPM
export interface ProcessDefinitionInput {
  name: string
  description?: string
  productId?: string
  stage?: ProductStage
  priority?: number
  slaHours?: number
}

export interface ActivityDefinitionInput {
  name: string
  description?: string
  type: ActivityType
  order: number
  requiredSkills?: string[]
  estimatedDuration: number
  requiredEquipment?: string[]
  qualityGates?: any
  inspectionPoints?: any
  processId: string
}

export interface ProcessInstanceInput {
  processId: string
  dueDate?: string
}

export interface ActivityInstanceInput {
  activityId: string
  instanceId: string
  assignedTo?: string
  priority?: number
}

// Rótulos para tipos BPM
export const PROCESS_STATUS_LABELS = {
  draft: 'Rascunho',
  active: 'Ativo',
  inactive: 'Inativo',
  deprecated: 'Descontinuado'
} as const

export const ACTIVITY_TYPE_LABELS = {
  user_task: 'Tarefa Humana',
  service_task: 'Tarefa Automática',
  script_task: 'Tarefa de Script',
  manual_task: 'Tarefa Manual',
  decision_task: 'Tarefa de Decisão',
  parallel_gateway: 'Gateway Paralelo',
  exclusive_gateway: 'Gateway Exclusivo',
  inclusive_gateway: 'Gateway Inclusivo'
} as const

export const INSTANCE_STATUS_LABELS = {
  ready: 'Pronto',
  running: 'Executando',
  completed: 'Concluído',
  failed: 'Falhou',
  cancelled: 'Cancelado',
  suspended: 'Suspenso',
  waiting: 'Aguardando'
} as const

// Cores para status BPM
export const PROCESS_STATUS_COLORS = {
  draft: 'bg-gray-100 text-gray-800',
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-red-100 text-red-800',
  deprecated: 'bg-yellow-100 text-yellow-800'
} as const

export const INSTANCE_STATUS_COLORS = {
  ready: 'bg-blue-100 text-blue-800',
  running: 'bg-green-100 text-green-800',
  completed: 'bg-gray-100 text-gray-800',
  failed: 'bg-red-100 text-red-800',
  cancelled: 'bg-yellow-100 text-yellow-800',
  suspended: 'bg-orange-100 text-orange-800',
  waiting: 'bg-purple-100 text-purple-800'
} as const
