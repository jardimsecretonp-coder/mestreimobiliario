import React from 'react';
import { Users, Calendar, MousePointerClick, TrendingUp } from 'lucide-react';
import { AffiliateStats } from '../types';

interface AffiliateStatsCardsProps {
  stats: AffiliateStats;
  loading?: boolean;
}

export function AffiliateStatsCards({ stats, loading }: AffiliateStatsCardsProps) {
  const cards = [
    {
      title: 'Total de Pré-cadastros',
      value: loading ? '—' : stats.totalLeads.toString(),
      description: 'Leads gerados através do seu link',
      icon: Users,
      color: 'text-amber-500',
      bgColor: 'bg-amber-500/10',
      borderColor: 'border-amber-500/20'
    },
    {
      title: 'Último Pré-cadastro',
      value: loading ? '—' : stats.lastLeadDate || 'Nenhum ainda',
      description: 'Data da indicação mais recente',
      icon: Calendar,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10',
      borderColor: 'border-emerald-500/20'
    },
    {
      title: 'Acessos no seu Link',
      value: loading ? '—' : stats.totalClicks.toString(),
      description: 'Visitantes únicos atraídos',
      icon: MousePointerClick,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/20'
    },
    {
      title: 'Taxa de Conversão',
      value: loading ? '—' : stats.conversionRate,
      description: 'Visitas convertidas em cadastros',
      icon: TrendingUp,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10',
      borderColor: 'border-purple-500/20'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, idx) => (
        <div
          key={idx}
          className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">{card.title}</span>
            <div className={`w-9 h-9 rounded-xl ${card.bgColor} ${card.borderColor} border flex items-center justify-center ${card.color}`}>
              <card.icon className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight font-sans">
              {card.value}
            </div>
            <p className="text-xs text-zinc-500 mt-1">{card.description}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
