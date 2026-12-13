import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { activeApi } from '../../services/api'
import type { AIInsight } from '../../types/api'

export function AdminAIInsightsPage() {
  const { data: insights, isLoading, refetch } = useQuery({
    queryKey: ['adminAIInsights'],
    queryFn: () => activeApi.getAIInsights(),
  })

  if (isLoading) return <AdminAIInsightsSkeleton />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-title text-2xl text-text">Consultor IA</h1>
          <p className="text-text/60">Insights automáticos baseados nos dados da loja</p>
        </div>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 border border-surface rounded-lg text-text hover:bg-surface focus-visible-ring flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Atualizar
        </button>
      </div>

      {insights && insights.length === 0 ? (
        <div className="bg-white rounded-xl border border-surface p-12 text-center">
          <svg className="w-16 h-16 mx-auto text-surface mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          <h3 className="font-title text-lg text-text mb-1">Nenhum insight no momento</h3>
          <p className="text-text/60">A IA analisará os dados e gerará recomendações em breve</p>
        </div>
      ) : (
        <div className="space-y-4">
          {insights?.map((insight, i) => (
            <AIInsightCard key={i} insight={insight} />
          ))}
        </div>
      )}

      {/* AI Chat Section */}
      <div className="bg-white rounded-xl border border-surface p-6">
        <h2 className="font-title text-lg text-text mb-4">Pergunte à IA</h2>
        <p className="text-text/60 mb-4">Faça perguntas sobre vendas, produtos, clientes ou operações</p>
        <AIChat />
      </div>
    </div>
  )
}

function AIInsightCard({ insight }: { insight: AIInsight }) {
  const priorityColors: Record<string, { bg: string; text: string; icon: string }> = {
    high: { bg: 'bg-red-100', text: 'text-red-800', icon: '🔴' },
    medium: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: '🟡' },
    low: { bg: 'bg-green-100', text: 'text-green-800', icon: '🟢' },
  }

  const colors = priorityColors[insight.priority] || priorityColors.medium

  return (
    <div className="bg-white rounded-xl border border-surface overflow-hidden">
      <div className="p-4 border-b border-surface bg-surface/30 flex items-start gap-3">
        <span className="text-2xl" aria-hidden="true">{colors.icon}</span>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-title text-lg text-text">{insight.title}</h3>
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${colors.bg} ${colors.text}`}>
              Prioridade {priorityColors[insight.priority] ? priorityColors[insight.priority].text.replace('text-', '').replace('-800', '') : 'Média'}
            </span>
          </div>
          <p className="text-text/70 mt-1">{insight.description}</p>
        </div>
      </div>
      <div className="p-4 bg-surface/30 border-t border-surface">
        <div className="flex items-center justify-between">
          <p className="font-medium text-text">Ação sugerida:</p>
          <button
            className="px-3 py-1.5 bg-brand-orange text-white text-sm font-medium rounded-lg hover:bg-brand-orange-dark transition-colors focus-visible-ring"
          >
            Aplicar
          </button>
        </div>
        <p className="text-text/70 mt-2">{insight.action}</p>
      </div>
    </div>
  )
}

function AIChat() {
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage = input
    setMessages((prev: Array<{ role: 'user' | 'assistant'; content: string }>) => [...prev, { role: 'user', content: userMessage }])
    setInput('')
    setIsLoading(true)

    // Simulate AI response
    await new Promise(resolve => setTimeout(resolve, 1500))

    const responses: Record<string, string> = {
      'vendas': 'Nas últimas 2 semanas, as vendas cresceram 12%. O melhor dia foi sábado com 47 pedidos.',
      'produto': 'O X-Burger Clássico representa 35% das vendas. O X-Veggie está esgotado há 3 dias e teve 47 visualizações.',
      'cliente': 'Clientes recorrentes representam 28% dos pedidos. O ticket médio deles é 15% maior.',
      'estoque': 'Batata Frita e Refrigerante Lata estão com estoque baixo. Recomendo repor até amanhã.',
      'entrega': 'A zona Vila Madalena tem maior taxa de abandono (23%). Considere reduzir a taxa de entrega.',
      'padrão': 'Posso ajudar com análises de vendas, produtos, clientes, estoque ou entregas. O que gostaria de saber?',
    }

    let response = responses.padrão
    const lowerInput = userMessage.toLowerCase()
    if (lowerInput.includes('venda') || lowerInput.includes('faturamento')) response = responses.vendas
    else if (lowerInput.includes('produto') || lowerInput.includes('cardápio')) response = responses.produto
    else if (lowerInput.includes('cliente') || lowerInput.includes('consumidor')) response = responses.cliente
    else if (lowerInput.includes('estoque') || lowerInput.includes('produto')) response = responses.estoque
    else if (lowerInput.includes('entrega') || lowerInput.includes('zona')) response = responses.entrega

    setMessages((prev: Array<{ role: 'user' | 'assistant'; content: string }>) => [...prev, { role: 'assistant', content: response }])
    setIsLoading(false)
  }

  return (
    <div className="space-y-4">
      <div className="h-64 overflow-y-auto border border-surface rounded-lg p-4 space-y-4" role="log" aria-live="polite">
        {messages.length === 0 ? (
          <div className="text-center text-text/50 py-8">
            <p className="font-medium">Como posso ajudar?</p>
            <p className="text-sm mt-1">Ex: "Como estão as vendas?", "Qual produto vende mais?", "Estoque está OK?"</p>
          </div>
        ) : (
          messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] px-4 py-2 rounded-2xl ${msg.role === 'user' ? 'bg-brand-orange text-white rounded-br-sm' : 'bg-surface text-text rounded-bl-sm'}`}>
                <p className="text-sm">{msg.content}</p>
              </div>
            </div>
          ))
        )}
        {isLoading && (
          <div className="flex justify-start">
            <div className="max-w-[80%] px-4 py-2 bg-surface text-text rounded-2xl rounded-bl-sm animate-pulse">
              <span className="text-sm">Digitando...</span>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Digite sua pergunta..."
          disabled={isLoading}
          className="flex-1 px-4 py-2 border border-surface rounded-lg focus-visible-ring"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="px-4 py-2 bg-brand-orange text-white rounded-lg font-medium hover:bg-brand-orange-dark focus-visible-ring disabled:opacity-50"
        >
          Enviar
        </button>
      </form>
    </div>
  )
}

function AdminAIInsightsSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 bg-surface rounded w-1/4" />
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-surface overflow-hidden">
            <div className="p-4 border-b border-surface bg-surface/30">
              <div className="h-6 bg-surface rounded w-1/3" />
              <div className="h-4 bg-surface rounded w-1/2 mt-2" />
            </div>
            <div className="p-4 bg-surface/30">
              <div className="h-4 bg-surface rounded w-1/4 mb-2" />
              <div className="h-4 bg-surface rounded w-3/4" />
            </div>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-xl border border-surface p-6">
        <div className="h-6 bg-surface rounded w-1/4 mb-4" />
        <div className="h-64 border border-surface rounded-lg" />
        <div className="flex gap-2 mt-4">
          <div className="flex-1 h-10 bg-surface rounded-lg" />
          <div className="h-10 bg-surface rounded-lg w-24" />
        </div>
      </div>
    </div>
  )
}