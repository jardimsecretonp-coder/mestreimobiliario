import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, MoreVertical, Layers } from 'lucide-react';
import { mockCourses } from '../../data/mock';

export default function CoursesAdmin() {
  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Gerenciamento de Cursos</h1>
          <p className="text-zinc-500">Crie e edite cursos, módulos e estrutura de conteúdo.</p>
        </div>
        <button className="bg-amber-500 hover:bg-amber-600 text-white font-bold py-2.5 px-4 rounded-lg flex items-center gap-2 transition-colors">
          <Plus className="w-4 h-4" />
          Novo Curso
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {mockCourses.map(course => (
          <div key={course.id} className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden flex flex-col md:flex-row">
            <div className="w-full md:w-64 h-48 md:h-auto shrink-0 bg-zinc-100">
              <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-center">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-xl font-bold text-zinc-900">{course.title}</h3>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  Publicado
                </span>
              </div>
              <p className="text-zinc-500 mb-6 text-sm line-clamp-2">{course.description}</p>
              
              <div className="flex items-center gap-6 mt-auto">
                <div className="flex items-center gap-2 text-sm text-zinc-600">
                  <Layers className="w-4 h-4 text-zinc-400" />
                  <strong>12</strong> Módulos
                </div>
                <div className="flex items-center gap-2 text-sm text-zinc-600">
                  <strong>{course.totalLessons}</strong> Aulas
                </div>
                <div className="flex items-center gap-2 text-sm text-zinc-600">
                  <strong>{course.durationHours}h</strong> Duração
                </div>
                
                <div className="ml-auto flex gap-2">
                  <Link
                    to="/admin/modulos"
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold rounded-lg text-sm transition-colors"
                  >
                    Gerenciar Módulos e Aulas
                  </Link>
                  <Link
                    to="/admin/modulos?tab=modulos"
                    className="px-4 py-2 border border-zinc-200 rounded-lg text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors"
                  >
                    Editar Módulos
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
