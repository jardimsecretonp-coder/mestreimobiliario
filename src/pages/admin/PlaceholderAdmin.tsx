import React from 'react';
import { Settings, MessageSquare, PlaySquare, Layers, Construction } from 'lucide-react';

export default function PlaceholderAdmin({ title, description, icon: Icon }: { title: string, description: string, icon: any }) {
  return (
    <div className="animate-in fade-in duration-500 h-[70vh] flex flex-col items-center justify-center text-center">
      <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mb-6">
        <Icon className="w-8 h-8 text-amber-600" />
      </div>
      <h1 className="text-2xl font-bold text-zinc-900 mb-2">{title}</h1>
      <p className="text-zinc-500 max-w-md mb-8">{description}</p>
      
      <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 inline-flex items-center gap-3 text-sm text-zinc-600 font-medium">
        <Construction className="w-5 h-5 text-zinc-400" />
        Esta página está em desenvolvimento no protótipo.
      </div>
    </div>
  );
}
