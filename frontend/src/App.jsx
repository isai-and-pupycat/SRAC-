import { useState } from 'react';
import LoginScreen from './components/LoginScreen';
import ActivityForm from './components/ActivityForm';
import EvidenceUploader from './components/EvidenceUploader';
import DashboardPanel from './components/DashboardPanel';

export default function App() {
  const [session, setSession] = useState(null);
  const [lastRecordId, setLastRecordId] = useState('');
  const [dashboardRefresh, setDashboardRefresh] = useState(0);

  const isTeacher = session?.rol === 'docente' || session?.rol === 'profesor';

  const refreshDashboard = () => setDashboardRefresh((current) => current + 1);
  const handleLogout = () => {
    setSession(null);
    setLastRecordId('');
    setDashboardRefresh(0);
  };

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-10">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <LoginScreen currentUser={session} onLogout={handleLogout} onSuccess={setSession} />

        <DashboardPanel currentUser={session} refreshKey={dashboardRefresh} />

        {isTeacher ? (
          <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
            <ActivityForm
              currentUser={session}
              disabled={!isTeacher}
              onRecordCreated={(record) => {
                setLastRecordId(String(record?.id_registro ?? ''));
                refreshDashboard();
              }}
            />
            <EvidenceUploader
              idRegistro={lastRecordId}
              disabled={!isTeacher}
              onUploaded={() => refreshDashboard()}
            />
          </section>
        ) : session ? (
          <section className="rounded-[28px] bg-[#102033] p-6 text-white shadow-suave sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-sky-200">
              Acceso por rol
            </p>
            <h2 className="mt-2 text-2xl font-semibold">Espacio de administrador activo</h2>
            <p className="mt-3 max-w-2xl text-sm text-slate-300">
              Como administrador, tu acceso principal esta en el panel superior para consultar lo
              que han subido los docentes. El formulario de captura y la subida de evidencias se
              mantienen solo para el rol de profesor.
            </p>
          </section>
        ) : (
          <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
            <ActivityForm currentUser={session} disabled />
            <EvidenceUploader idRegistro={lastRecordId} disabled />
          </section>
        )}
      </div>
    </main>
  );
}
