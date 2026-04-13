import { useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';

const emptyForm = {
  id_materia: '',
  id_grupo: '',
  tema_clase: '',
  descripcion: '',
  espacio_fisico: ''
};

export default function ActivityForm({ currentUser, onRecordCreated, disabled = false }) {
  const [form, setForm] = useState(emptyForm);
  const [materias, setMaterias] = useState([]);
  const [grupos, setGrupos] = useState([]);
  const [isLoadingOptions, setIsLoadingOptions] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    const loadOptions = async () => {
      setIsLoadingOptions(true);

      try {
        const [materiasData, gruposData] = await Promise.all([
          apiFetch('/api/materias'),
          apiFetch('/api/grupos')
        ]);

        setMaterias(materiasData);
        setGrupos(gruposData);
      } catch (error) {
        setFeedback(error.message);
      } finally {
        setIsLoadingOptions(false);
      }
    };

    loadOptions();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setFeedback('');
  };

  const isDisabled =
    disabled ||
    !form.id_materia ||
    !form.id_grupo ||
    !form.tema_clase.trim() ||
    !form.descripcion.trim() ||
    !form.espacio_fisico.trim() ||
    isSubmitting ||
    isLoadingOptions;

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isDisabled) {
      return;
    }

    setIsSubmitting(true);
    setFeedback('');

    try {
      const payload = {
        ...form,
        id_usuario: currentUser?.id_usuario ?? 1
      };

      const data = await apiFetch('/api/registros', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      setFeedback(data.mensaje || 'Registro guardado correctamente.');
      onRecordCreated?.(data.registro);
      setForm(emptyForm);
    } catch (error) {
      setFeedback(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="rounded-[28px] bg-white/85 p-6 shadow-suave ring-1 ring-white/70 backdrop-blur sm:p-8">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-oceano">Registro de clase</p>
          <h2 className="mt-2 text-2xl font-semibold text-tinta">Formulario de actividades</h2>
          <p className="mt-2 text-sm text-slate-500">
            Captura la clase impartida con el contexto academico necesario para el backend.
          </p>
        </div>
        <div className="rounded-2xl bg-celeste px-4 py-3 text-sm text-oceano">
          Usuario: <span className="font-semibold">{currentUser?.nombre_completo || 'Pendiente de login'}</span>
        </div>
      </div>

      <form className="grid gap-4" onSubmit={handleSubmit}>
        <div className="grid gap-4 md:grid-cols-2">
          <SelectField
            label="Materia"
            name="id_materia"
            value={form.id_materia}
            onChange={handleChange}
            disabled={isLoadingOptions}
            options={materias.map((materia) => ({
              value: materia.id_materia,
              label: materia.nombre_materia
            }))}
          />

          <SelectField
            label="Grupo"
            name="id_grupo"
            value={form.id_grupo}
            onChange={handleChange}
            disabled={isLoadingOptions}
            options={grupos.map((grupo) => ({
              value: grupo.id_grupo,
              label: grupo.nombre_grupo
            }))}
          />
        </div>

        <TextField
          label="Tema de la clase"
          name="tema_clase"
          placeholder="Ej. Introduccion a estructuras de datos"
          value={form.tema_clase}
          onChange={handleChange}
        />

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Descripcion</span>
          <textarea
            name="descripcion"
            rows="5"
            placeholder="Describe brevemente los contenidos impartidos, dinamica y resultados."
            value={form.descripcion}
            onChange={handleChange}
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
          />
        </label>

        <TextField
          label="Espacio fisico"
          name="espacio_fisico"
          placeholder="Ej. Laboratorio 2, Aula B-204"
          value={form.espacio_fisico}
          onChange={handleChange}
        />

        <button
          type="submit"
          disabled={isDisabled}
          className="mt-2 rounded-2xl bg-coral px-5 py-3 text-sm font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {isSubmitting ? 'Guardando registro...' : 'Enviar registro'}
        </button>
      </form>

      {disabled ? (
        <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
          Inicia sesion como docente para registrar clases.
        </p>
      ) : null}

      {feedback ? (
        <p className="mt-4 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">{feedback}</p>
      ) : null}
    </section>
  );
}

function TextField({ label, ...props }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-700">{label}</span>
      <input
        {...props}
        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
      />
    </label>
  );
}

function SelectField({ label, options, ...props }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-700">{label}</span>
      <select
        {...props}
        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
      >
        <option value="">Selecciona una opcion</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
