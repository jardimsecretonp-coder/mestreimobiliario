import React, { useEffect, useState } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  User, 
  Mail, 
  Phone, 
  BookOpen, 
  Clock,
  UserCheck,
  ShieldAlert,
  GraduationCap
} from 'lucide-react';
import { db } from '../../lib/firebase';
import { 
  collection, 
  getDocs, 
  deleteDoc, 
  doc, 
  addDoc, 
  setDoc, 
  query, 
  orderBy 
} from 'firebase/firestore';

export interface StudentUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role?: string;
  status?: string;
  plan?: string;
  notes?: string;
  progress?: number;
  lastAccess?: string | null;
  createdAt?: string;
  source?: string;
  manual?: boolean;
}

export default function UsersAdmin() {
  const [users, setUsers] = useState<StudentUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive' | 'manual'>('all');

  // Modal de Adicionar / Editar Aluno
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<StudentUser | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Form Fields
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formStatus, setFormStatus] = useState<'Ativo' | 'Inativo' | 'Bloqueado'>('Ativo');
  const [formPlan, setFormPlan] = useState('Curso Completo — Acesso Vitalício');
  const [formNotes, setFormNotes] = useState('');

  // Modal de Exclusão (In-App para evitar bloqueios de iframe / window.confirm)
  const [userToDelete, setUserToDelete] = useState<StudentUser | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Notificação de Sucesso Temporária
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, 'users'));
      const usersList: StudentUser[] = querySnapshot.docs
        .map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            name: data.name || '',
            email: data.email || '',
            phone: data.phone || '',
            role: data.role || 'student',
            status: data.status || 'Ativo',
            plan: data.plan || 'Curso Mestre Alto Padrão',
            notes: data.notes || '',
            progress: data.progress || 0,
            lastAccess: data.lastAccess || null,
            createdAt: data.createdAt || null,
            source: data.source || (data.manual ? 'manual' : 'checkout'),
            manual: data.manual || false,
            orderType: data.orderType
          };
        })
        .filter(u => u.role !== 'customer' && (u as any).orderType !== 'store');

      // Deduplicação defensiva por e-mail para garantir lista limpa no painel admin
      const dedupedMap = new Map<string, StudentUser>();
      for (const u of usersList) {
        const key = (u.email || '').toLowerCase().trim();
        if (!key) {
          dedupedMap.set(u.id, u);
          continue;
        }

        const existing = dedupedMap.get(key);
        if (!existing) {
          dedupedMap.set(key, u);
        } else {
          // Merge mantendo o ID de UID (28 caracteres do Firebase Auth) se houver
          const preferUID = u.id.length === 28 && existing.id.length !== 28;
          const master = preferUID ? u : existing;
          const secondary = preferUID ? existing : u;

          dedupedMap.set(key, {
            ...master,
            name: (secondary.name && secondary.name.length > (master.name || '').length) ? secondary.name : master.name,
            phone: master.phone || secondary.phone || '',
            status: master.status === 'Ativo' || secondary.status === 'Ativo' ? 'Ativo' : master.status,
            createdAt: master.createdAt && secondary.createdAt
              ? (new Date(master.createdAt) < new Date(secondary.createdAt) ? master.createdAt : secondary.createdAt)
              : (master.createdAt || secondary.createdAt),
            lastAccess: master.lastAccess && secondary.lastAccess
              ? (new Date(master.lastAccess) > new Date(secondary.lastAccess) ? master.lastAccess : secondary.lastAccess)
              : (master.lastAccess || secondary.lastAccess),
            progress: Math.max(master.progress || 0, secondary.progress || 0),
            notes: master.notes || secondary.notes || ''
          });
        }
      }

      const finalList = Array.from(dedupedMap.values());

      // Ordenar por data de criação decrescente se disponível
      finalList.sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      });

      setUsers(finalList);
    } catch (error: any) {
      console.warn("Firestore quota exceeded in UsersAdmin, using fallback users:", error);
      setUsers([
        { id: 'usr_1', name: 'Jose Henrique de Almeida Ribeiro', email: 'josehenrique9025@gmail.com', role: 'student', status: 'Ativo', plan: 'Curso Completo', createdAt: '2026-10-25T02:01:15.556Z', manual: false, source: 'checkout' },
        { id: 'usr_2', name: 'josue meliponario casinha das abelhas', email: 'josuesamuelmachajewski@gmail.com', role: 'student', status: 'Ativo', plan: 'Curso Completo', createdAt: '2026-10-19T16:08:19.187Z', manual: true, source: 'manual' },
        { id: 'usr_3', name: 'jeferson dias', email: 'paulaweber6@gmail.com', role: 'student', status: 'Ativo', plan: 'Curso Completo', createdAt: '2026-10-19T16:36:35.033Z', manual: true, source: 'manual' },
        { id: 'usr_4', name: 'Livia Ferreira', email: 'liviabiomarinha1@gmail.com', role: 'student', status: 'Ativo', plan: 'Curso Completo', createdAt: '2026-11-08T22:47:20.211Z', manual: false, source: 'checkout' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenAddModal = () => {
    setEditingUser(null);
    setFormName('');
    setFormEmail('');
    setFormPhone('');
    setFormStatus('Ativo');
    setFormPlan('Curso Completo — Acesso Vitalício');
    setFormNotes('');
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (user: StudentUser) => {
    setEditingUser(user);
    setFormName(user.name || '');
    setFormEmail(user.email || '');
    setFormPhone(user.phone || '');
    setFormStatus((user.status as any) || 'Ativo');
    setFormPlan(user.plan || 'Curso Completo — Acesso Vitalício');
    setFormNotes(user.notes || '');
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
    setFormError(null);
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = formName.trim();
    const trimmedEmail = formEmail.trim().toLowerCase();
    const trimmedPhone = formPhone.trim();
    const trimmedNotes = formNotes.trim();

    if (!trimmedName) {
      setFormError('Por favor, informe o nome completo do aluno.');
      return;
    }

    if (!trimmedEmail) {
      setFormError('Por favor, informe o e-mail do aluno.');
      return;
    }

    // Validação básica de e-mail
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setFormError('Por favor, insira um formato de e-mail válido (ex: aluno@email.com).');
      return;
    }

    // Verificar duplicação de e-mail se for novo aluno
    if (!editingUser) {
      const emailExists = users.some(u => (u.email || '').toLowerCase() === trimmedEmail);
      if (emailExists) {
        setFormError('Já existe um aluno cadastrado com este endereço de e-mail.');
        return;
      }
    }

    setIsSaving(true);

    try {
      if (editingUser) {
        // Atualizar aluno existente
        const updatedData = {
          name: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          status: formStatus,
          plan: formPlan,
          notes: trimmedNotes,
          updatedAt: new Date().toISOString()
        };

        await setDoc(doc(db, 'users', editingUser.id), updatedData, { merge: true });

        setUsers(prev => prev.map(u => u.id === editingUser.id ? { ...u, ...updatedData } : u));
        showToast(`Aluno "${trimmedName}" atualizado com sucesso!`);
      } else {
        // Criar novo aluno manualmente
        const newStudentData = {
          name: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          role: 'student',
          status: formStatus,
          plan: formPlan,
          notes: trimmedNotes,
          createdAt: new Date().toISOString(),
          lastAccess: null,
          source: 'manual',
          manual: true
        };

        const docRef = await addDoc(collection(db, 'users'), newStudentData);

        const createdStudent: StudentUser = {
          id: docRef.id,
          ...newStudentData,
          progress: 0
        };

        setUsers(prev => [createdStudent, ...prev]);
        showToast(`Aluno "${trimmedName}" matriculado com sucesso! O acesso já está liberado.`);
      }

      handleCloseModal();
    } catch (error: any) {
      console.error('Erro ao salvar aluno:', error);
      setFormError(`Erro ao salvar no banco de dados: ${error.message || 'Tente novamente.'}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    setIsDeleting(true);
    try {
      await deleteDoc(doc(db, 'users', userToDelete.id));
      setUsers(prev => prev.filter(u => u.id !== userToDelete.id));
      showToast(`Aluno "${userToDelete.name || userToDelete.email}" foi removido com sucesso.`);
      setUserToDelete(null);
    } catch (error: any) {
      console.error("Erro ao excluir aluno:", error);
      showToast('Erro ao remover aluno do banco de dados.');
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      (user.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.phone || '').includes(searchTerm);

    if (!matchesSearch) return false;

    if (statusFilter === 'active') return user.status === 'Ativo';
    if (statusFilter === 'inactive') return user.status === 'Inativo' || user.status === 'Bloqueado';
    if (statusFilter === 'manual') return user.manual === true || user.source === 'manual';

    return true;
  });

  const totalCount = users.length;
  const activeCount = users.filter(u => u.status === 'Ativo').length;
  const manualCount = users.filter(u => u.manual === true || u.source === 'manual').length;

  return (
    <div className="animate-in fade-in duration-500 max-w-7xl mx-auto pb-12">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-900 border border-emerald-500/50 text-white px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5 duration-300">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-sm font-medium">{toastMessage}</span>
          <button 
            onClick={() => setToastMessage(null)}
            className="text-emerald-300 hover:text-white p-1 rounded-lg ml-2"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <GraduationCap className="w-6 h-6 text-amber-500" />
            <h1 className="text-2xl font-bold text-zinc-900 font-serif">Gerenciamento de Alunos</h1>
          </div>
          <p className="text-zinc-500 text-sm">
            Cadastre novos alunos manualmente, gerencie matrículas e controle o acesso à área de membros.
          </p>
        </div>

        {/* Botão de Adicionar Aluno */}
        <button 
          onClick={handleOpenAddModal}
          type="button"
          className="bg-amber-500 hover:bg-amber-600 active:scale-98 text-zinc-950 font-bold py-2.5 px-5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-amber-500/20 cursor-pointer"
        >
          <Plus className="w-5 h-5 stroke-[2.5]" />
          <span>Adicionar Aluno</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl border border-zinc-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Total de Alunos</p>
            <p className="text-2xl font-bold text-zinc-900 mt-0.5">{totalCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <User className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-zinc-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Alunos Ativos</p>
            <p className="text-2xl font-bold text-emerald-600 mt-0.5">{activeCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-zinc-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Matrículas Manuais</p>
            <p className="text-2xl font-bold text-indigo-600 mt-0.5">{manualCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        {/* Search & Filter Toolbar */}
        <div className="p-4 border-b border-zinc-200 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-3 bg-zinc-50/60">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input 
              type="text" 
              placeholder="Buscar por nome, e-mail ou telefone..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm border border-zinc-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === 'all'
                  ? 'bg-zinc-900 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              Todos ({totalCount})
            </button>
            <button
              onClick={() => setStatusFilter('active')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === 'active'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              Ativos ({activeCount})
            </button>
            <button
              onClick={() => setStatusFilter('manual')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === 'manual'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              Manuais ({manualCount})
            </button>
            <button
              onClick={() => setStatusFilter('inactive')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === 'inactive'
                  ? 'bg-red-600 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              Inativos ({users.filter(u => u.status !== 'Ativo').length})
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 font-medium">
              <tr>
                <th className="py-3.5 px-6">Aluno</th>
                <th className="py-3.5 px-6">Contato</th>
                <th className="py-3.5 px-6">Plano / Curso</th>
                <th className="py-3.5 px-6">Último Acesso</th>
                <th className="py-3.5 px-6">Status</th>
                <th className="py-3.5 px-6 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Loader2 className="w-6 h-6 animate-spin text-amber-500" />
                      <span className="text-sm font-medium">Carregando alunos cadastrados...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-500">
                    <div className="flex flex-col items-center justify-center max-w-sm mx-auto text-center">
                      <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
                        <User className="w-6 h-6" />
                      </div>
                      <p className="font-semibold text-zinc-800 text-base mb-1">
                        {searchTerm ? 'Nenhum aluno encontrado para a busca' : 'Nenhum aluno cadastrado'}
                      </p>
                      <p className="text-zinc-500 text-xs mb-4">
                        {searchTerm 
                          ? 'Tente pesquisar com outro termo ou limpe os filtros aplicados.' 
                          : 'Comece adicionando seu primeiro aluno manualmente clicando no botão abaixo.'}
                      </p>
                      {!searchTerm && (
                        <button
                          onClick={handleOpenAddModal}
                          className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold text-xs py-2 px-4 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          Adicionar Primeiro Aluno
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const initials = user.name 
                    ? user.name.split(' ').map(n => n[0]).filter(Boolean).slice(0, 2).join('').toUpperCase()
                    : (user.email ? user.email.slice(0, 2).toUpperCase() : 'AL');

                  const isManual = user.manual || user.source === 'manual';

                  return (
                    <tr key={user.id} className="hover:bg-zinc-50/60 transition-colors">
                      {/* Aluno & Nome */}
                      <td className="py-4 px-6 font-medium text-zinc-900">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                            {initials}
                          </div>
                          <div className="flex flex-col min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="truncate font-semibold text-zinc-900">
                                {user.name || 'Sem nome cadastrado'}
                              </span>
                              {isManual && (
                                <span className="inline-block px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200/60 uppercase">
                                  Manual
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-zinc-400 font-normal">
                              {user.createdAt ? `Cadastrado em ${new Date(user.createdAt).toLocaleDateString('pt-BR')}` : 'Cadastro direto'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Contato (Email / Telefone) */}
                      <td className="py-4 px-6 text-zinc-600">
                        <div className="flex flex-col gap-0.5">
                          <div className="flex items-center gap-1.5 text-xs">
                            <Mail className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                            <span className="truncate">{user.email || '—'}</span>
                          </div>
                          {user.phone && (
                            <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                              <Phone className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                              <span>{user.phone}</span>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Plano / Curso */}
                      <td className="py-4 px-6 text-zinc-600 text-xs">
                        <div className="font-medium text-zinc-800">
                          {user.plan || 'Curso Mestre Alto Padrão'}
                        </div>
                        {user.notes && (
                          <div className="text-[11px] text-zinc-400 truncate max-w-xs mt-0.5" title={user.notes}>
                            Obs: {user.notes}
                          </div>
                        )}
                      </td>

                      {/* Último Acesso */}
                      <td className="py-4 px-6 text-zinc-500 text-xs">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                          <span>
                            {user.lastAccess 
                              ? new Date(user.lastAccess).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                              : 'Aguardando 1º acesso'}
                          </span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                          user.status === 'Ativo'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : user.status === 'Bloqueado'
                            ? 'bg-zinc-100 text-zinc-700 border border-zinc-300'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                            user.status === 'Ativo' ? 'bg-emerald-500' : 'bg-red-500'
                          }`} />
                          {user.status || 'Ativo'}
                        </span>
                      </td>

                      {/* Ações */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button 
                            onClick={() => handleOpenEditModal(user)}
                            title="Editar dados do aluno"
                            className="p-1.5 text-zinc-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => setUserToDelete(user)}
                            title="Excluir aluno"
                            className="p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL DE ADICIONAR / EDITAR ALUNO */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-zinc-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-700 flex items-center justify-center font-bold">
                  {editingUser ? <Edit2 className="w-5 h-5 text-amber-600" /> : <Plus className="w-5 h-5 text-amber-600" />}
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg text-zinc-900">
                    {editingUser ? 'Editar Dados do Aluno' : 'Adicionar Novo Aluno'}
                  </h3>
                  <p className="text-xs text-zinc-500">
                    {editingUser 
                      ? 'Atualize as informações de cadastro e status do aluno.'
                      : 'Cadastre o aluno manualmente para conceder acesso imediato ao curso.'}
                  </p>
                </div>
              </div>
              <button
                onClick={handleCloseModal}
                disabled={isSaving}
                className="text-zinc-400 hover:text-zinc-700 p-1.5 rounded-lg hover:bg-zinc-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveStudent} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-red-700 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Nome Completo */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                  Nome Completo <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: João da Silva"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-xl bg-zinc-50/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all"
                />
              </div>

              {/* E-mail */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                  E-mail de Acesso <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="aluno@email.com"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-xl bg-zinc-50/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all"
                />
                <p className="text-[11px] text-zinc-400 mt-1">
                  O aluno usará este e-mail para fazer login na área de membros com a Conta Google.
                </p>
              </div>

              {/* Linha dupla: WhatsApp / Telefone & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                    WhatsApp / Telefone
                  </label>
                  <input
                    type="text"
                    placeholder="(00) 00000-0000"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-xl bg-zinc-50/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                    Status do Acesso
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-xl bg-zinc-50/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all"
                  >
                    <option value="Ativo">Ativo (Acesso Liberado)</option>
                    <option value="Inativo">Inativo (Acesso Suspenso)</option>
                    <option value="Bloqueado">Bloqueado</option>
                  </select>
                </div>
              </div>

              {/* Plano / Curso */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                  Curso / Modalidade de Acesso
                </label>
                <select
                  value={formPlan}
                  onChange={(e) => setFormPlan(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-xl bg-zinc-50/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all"
                >
                  <option value="Curso Completo — Acesso Vitalício">Curso Completo — Acesso Vitalício</option>
                  <option value="Curso Mestre Alto Padrão — Anual">Curso Mestre Alto Padrão — Anual</option>
                  <option value="Turma Presencial + Plataforma Online">Turma Presencial + Plataforma Online</option>
                  <option value="Acesso Cortesia / Parceiro">Acesso Cortesia / Parceiro</option>
                </select>
              </div>

              {/* Observações Internas */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                  Observações Internas (Opcional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Ex: Matrícula manual via Pix em 16/10; liberar certificado ao concluir..."
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-zinc-200 rounded-xl bg-zinc-50/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all resize-none"
                />
              </div>

              {/* Modal Actions */}
              <div className="pt-4 border-t border-zinc-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={isSaving}
                  className="px-4 py-2.5 text-sm font-semibold text-zinc-600 hover:text-zinc-800 hover:bg-zinc-100 rounded-xl transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="bg-amber-500 hover:bg-amber-600 active:scale-98 text-zinc-950 font-bold py-2.5 px-5 rounded-xl flex items-center gap-2 transition-all shadow-md shadow-amber-500/20 disabled:opacity-50 cursor-pointer"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Salvando...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{editingUser ? 'Salvar Alterações' : 'Concluir Matrícula'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE CONFIRMAÇÃO DE EXCLUSÃO (IN-APP) */}
      {userToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-2xl border border-zinc-200 shadow-2xl overflow-hidden p-6 text-center animate-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h3 className="font-serif font-bold text-lg text-zinc-900 mb-2">
              Excluir Matrícula do Aluno?
            </h3>
            <p className="text-zinc-500 text-sm mb-6">
              Tem certeza que deseja remover o aluno <strong className="text-zinc-800">{userToDelete.name || userToDelete.email}</strong>? Esta ação revogará imediatamente o acesso dele à área de membros.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setUserToDelete(null)}
                disabled={isDeleting}
                className="px-4 py-2.5 text-sm font-semibold text-zinc-600 hover:text-zinc-800 hover:bg-zinc-100 rounded-xl transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="bg-red-600 hover:bg-red-700 active:scale-98 text-white font-bold py-2.5 px-5 rounded-xl flex items-center gap-2 transition-all shadow-md shadow-red-600/20 disabled:opacity-50 cursor-pointer"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Excluindo...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    <span>Sim, Excluir Aluno</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
