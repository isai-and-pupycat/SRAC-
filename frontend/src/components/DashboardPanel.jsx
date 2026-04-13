import { useEffect, useMemo, useState } from 'react';
import { API_BASE, apiFetch } from '../lib/api';

export default function DashboardPanel({ currentUser, refreshKey = 0 }) {
  const [records, setRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!currentUser) {
      setRecords([]);
      setError('');
      return;
    }

    const controller = new AbortController();

    const loadRecords = async () => {
      setIsLoading(true);
      setError('');

      try {
        const searchParams = new URLSearchParams({
          rol: currentUser.rol
        });

        if (currentUser.rol !== 'admin') {
          searchParams.set('id_usuario', String(currentUser.id_usuario));
        }

        const data = await apiFetch(`/api/registros-detalle?${searchParams}`, {
          signal: controller.signal
        });

        setRecords(data);
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    loadRecords();

    return () => controller.abort();
  }, [currentUser, refreshKey]);

  const stats = useMemo(() => {
    const totalEvidence = records.reduce((sum, record) => sum + record.evidencias.length, 0);
    return {
      records: records.length,
      evidences: totalEvidence
    };
  }, [records]);

  if (!currentUser) {
    return (
      <section className="rounded-[28px] bg-white/85 p-6 shadow-suave ring-1 ring-white/70 backdrop-blur sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-oceano">Panel de acceso</p>
        <h2 className="mt-2 text-2xl font-semibold text-tinta">Tu espacio aparece al iniciar sesion</h2>
        <p className="mt-3 text-sm text-slate-500">
          El profesor vera sus registros y evidencias. El administrador podra revisar todo lo que el personal docente ha subido.
        </p>
      </section>
    );
  }

  const isAdmin = currentUser.rol === 'admin';

  return (
    <section className="rounded-[28px] bg-white/85 p-6 shadow-suave ring-1 ring-white/70 backdrop-blur sm:p-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-oceano">
            {isAdmin ? 'Panel administrador' : 'Panel del profesor'}
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-tinta">
            {isAdmin ? 'Acceso a evidencias del personal docente' : 'Tus registros y evidencias'}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            {isAdmin
              ? 'Consulta los registros subidos por los docentes y revisa sus evidencias desde un solo lugar.'
              : 'Aqui puedes revisar lo que has registrado y las evidencias que has subido despues de iniciar sesion.'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Registros" value={stats.records} />
          <StatCard label="Evidencias" value={stats.evidences} />
        </div>
      </div>

      {isLoading ? (
        <p className="mt-6 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">Cargando historial...</p>
      ) : null}

      {error ? (
        <p className="mt-6 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
      ) : null}

      {!isLoading && !error && records.length === 0 ? (
        <p className="mt-6 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
          Aun no hay registros disponibles para este usuario.
        </p>
      ) : null}

      <div className="mt-6 grid gap-4">
        {records.map((record) => (
          <article key={record.id_registro} className="rounded-[24px] border border-slate-200 bg-white p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-celeste px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-oceano">
                    {record.nombre_materia}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">
                    {record.nombre_grupo}
                  </span>
                </div>
                <h3 className="mt-3 text-xl font-semibold text-tinta">{record.tema_clase}</h3>
                <p className="mt-2 text-sm text-slate-500">{record.descripcion}</p>
              </div>

              <div className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                <p>
                  <span className="font-semibold text-tinta">Docente:</span> {record.nombre_completo}
                </p>
                <p className="mt-1">
                  <span className="font-semibold text-tinta">Fecha:</span> {formatDate(record.fecha_hora)}
                </p>
                <p className="mt-1">
                  <span className="font-semibold text-tinta">Espacio:</span> {record.espacio_fisico}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
              Evidencias asociadas: <span className="font-semibold text-tinta">{record.evidencias.length}</span>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {record.evidencias.length ? (
                record.evidencias.map((evidence) => (
                  <a
                    key={evidence.id_evidencia}
                    href={`${API_BASE}${evidence.ruta_archivo}`}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 transition hover:border-sky-300 hover:bg-sky-50"
                  >
                    <p className="font-semibold text-tinta">Evidencia #{evidence.id_evidencia}</p>
                    <p className="mt-1 break-all text-xs text-slate-500">{evidence.ruta_archivo}</p>
                    <p className="mt-2 text-xs text-slate-500">Subida: {formatDate(evidence.fecha_subida)}</p>
                  </a>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-200 px-4 py-4 text-sm text-slate-500">
                  Este registro todavia no tiene evidencias asociadas.
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="rounded-2xl bg-[#102033] px-4 py-3 text-white">
      <p className="text-xs uppercase tracking-[0.18em] text-sky-200">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </div>
  );
}

function formatDate(value) {
  if (!value) {
    return 'Sin fecha';
  }

  return new Date(value).toLocaleString('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });
}
