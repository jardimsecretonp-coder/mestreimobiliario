import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import Login from './pages/public/Login';
import SuccessSignup from './pages/public/SuccessSignup';
import BlogList from './pages/public/BlogList';
import BlogPost from './pages/public/BlogPost';

// Member Area
import { MemberLayout } from './pages/members/MemberLayout';
import { MemberHome } from './pages/members/Home';
import { LessonView } from './pages/members/LessonView';
import { MemberProgress } from './pages/members/Progress';
import { MemberSearch } from './pages/members/Search';
import { MemberProfile } from './pages/members/Profile';
import { CourseView } from './pages/members/CourseView';

// Admin Area
import AdminLayout from './pages/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import OrdersAdmin from './pages/admin/OrdersAdmin';
import LeadsAdmin from './pages/admin/LeadsAdmin';
import LandingPageAdmin from './pages/admin/LandingPageAdmin';
import SettingsAdmin from './pages/admin/SettingsAdmin';
import CoursesAdmin from './pages/admin/CoursesAdmin';
import SpeciesAdmin from './pages/admin/SpeciesAdmin';
import UsersAdmin from './pages/admin/UsersAdmin';
import { ModulesAdmin } from './pages/admin/ModulesAdmin';
import { LessonsAdmin } from './pages/admin/LessonsAdmin';
import LabelsAdmin from './pages/admin/LabelsAdmin';
import PlaceholderAdmin from './pages/admin/PlaceholderAdmin';
import { MessageSquare } from 'lucide-react';

import { ScrollToTop } from './components/ScrollToTop';
import { fetchSeoConfig } from './lib/seoStore';

// Affiliates Module
import { processAffiliateReferral } from './modules/affiliates/affiliateTracker';
import { AffiliateDashboard, AffiliateLogin, AdminAffiliatesPage } from './modules/affiliates';

export const App: React.FC = () => {
  React.useEffect(() => {
    fetchSeoConfig();
    processAffiliateReferral();
  }, []);

  return (
    <>
      {/* Scroll restoration to top on page navigation */}
      <ScrollToTop />

      <Routes>
        {/* Public Landing Page & Blog */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro-sucesso" element={<SuccessSignup />} />

        {/* Affiliate Program Routes */}
        <Route path="/afiliado" element={<AffiliateLogin />} />
        <Route path="/afiliado/login" element={<AffiliateLogin />} />
        <Route path="/afiliado/dashboard" element={<AffiliateDashboard />} />

        {/* Member Area Routes */}
        <Route path="/members" element={<MemberLayout />}>
          <Route index element={<MemberHome />} />
          <Route path="lesson/:lessonId" element={<LessonView />} />
          <Route path="progress" element={<MemberProgress />} />
          <Route path="search" element={<MemberSearch />} />
          <Route path="profile" element={<MemberProfile />} />
          <Route path="course/:courseId" element={<CourseView />} />
        </Route>

        {/* Portuguese Member Aliases */}
        <Route path="/membros" element={<MemberLayout />}>
          <Route index element={<MemberHome />} />
          <Route path="inicio" element={<MemberHome />} />
          <Route path="curso/:courseId/aula/:lessonId" element={<LessonView />} />
          <Route path="aula/:lessonId" element={<LessonView />} />
          <Route path="progresso" element={<MemberProgress />} />
          <Route path="busca" element={<MemberSearch />} />
          <Route path="perfil" element={<MemberProfile />} />
          <Route path="curso/:courseId" element={<CourseView />} />
        </Route>

        {/* Admin Area Routes */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="pedidos" element={<OrdersAdmin />} />
          <Route path="orders" element={<OrdersAdmin />} />
          <Route path="etiquetas" element={<LabelsAdmin />} />
          <Route path="leads" element={<LeadsAdmin />} />
          <Route path="afiliados" element={<AdminAffiliatesPage />} />
          <Route path="landing-page" element={<LandingPageAdmin />} />
          <Route path="configuracoes" element={<SettingsAdmin />} />
          <Route path="cursos" element={<CoursesAdmin />} />
          <Route path="modulos" element={<ModulesAdmin />} />
          <Route path="aulas" element={<LessonsAdmin />} />
          <Route path="lessons" element={<LessonsAdmin />} />
          <Route path="modules" element={<ModulesAdmin />} />
          <Route path="especies" element={<SpeciesAdmin />} />
          <Route path="alunos" element={<UsersAdmin />} />
          <Route 
            path="depoimentos" 
            element={
              <PlaceholderAdmin 
                title="Depoimentos" 
                description="Gerencie depoimentos de alunos que aparecem na Landing Page." 
                icon={MessageSquare} 
              />
            } 
          />
        </Route>

        {/* Legacy Admin Aliases */}
        <Route path="/admin/lessons" element={<Navigate to="/admin/aulas" replace />} />
        <Route path="/admin/modules" element={<Navigate to="/admin/modulos" replace />} />

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
};
