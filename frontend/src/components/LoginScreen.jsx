import { useMemo, useState } from 'react';
import { apiFetch } from '../lib/api';

const loginInitialState = {
  correo: '',
  contrasena: ''
};

const registerInitialState = {
  nombre_completo: '',
  correo: '',
  contrasena: '',
  rol: 'profesor'
};

export default function LoginScreen({ currentUser, onLogout, onSuccess }) {
  const [mode, setMode] = useState('login');
  const [loginData, setLoginData] = useState(loginInitialState);
  const [registerData, setRegisterData] = useState(registerInitialState);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('error');
  const [loggedUser, setLoggedUser] = useState(null);

  const isLoginMode = mode === 'login';
  const currentData = useMemo(
    () => (isLoginMode ? loginData : registerData),
    [isLoginMode, loginData, registerData]
  );

  const validate = () => {
    const nextErrors = {};

    if (!currentData.correo.trim()) {
      nextErrors.correo = 'El correo es obligatorio.';
    } else if (!/\S+@\S+\.\S+/.test(currentData.correo)) {
      nextErrors.correo = 'Ingresa un correo valido.';
    }

    if (!currentData.contrasena.trim()) {
      nextErrors.contrasena = 'La contrasena es obligatoria.';
    } else if (currentData.contrasena.trim().length < 6) {
      nextErrors.contrasena = 'Usa al menos 6 caracteres.';
    }

    if (!isLoginMode && !currentData.nombre_completo.trim()) {
      nextErrors.nombre_completo = 'El nombre completo es obligatorio.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const updateModeData = (updater) => {
    if (isLoginMode) {
      setLoginData((current) => updater(current));
      return;
    }

    setRegisterData((current) => updater(current));
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    updateModeData((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
    setMessage('');
  };

  const resetMode = (nextMode) => {
    setMode(nextMode);
    setErrors({});
    setMessage('');
  };

  const handleLogout = () => {
    setLoggedUser(null);
    setMessageType('success');
    setMessage('Sesion cerrada correctamente.');
    setLoginData(loginInitialState);
    setErrors({});
    onLogout?.();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      await new Promise((resolve) => setTimeout(resolve, 700));

      const data = await apiFetch(isLoginMode ? '/api/login' : '/api/usuarios', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(currentData)
      });

      if (isLoginMode) {
        setLoggedUser(data.usuario);
        setMessageType('success');
        setMessage(data.mensaje || 'Inicio de sesion exitoso.');
        onSuccess?.(data.usuario);
        setLoginData(loginInitialState);
      } else {
        setMessageType('success');
        setMessage('Cuenta creada correctamente. Ya puedes iniciar sesion.');
        setRegisterData(registerInitialState);
        setMode('login');
      }
    } catch (error) {
      setMessageType('error');
      setMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="overflow-hidden rounded-[28px] bg-white/80 shadow-suave ring-1 ring-white/70 backdrop-blur">
      <div className="grid lg:grid-cols-[1.1fr_0.9fr]">
        <div className="relative overflow-hidden bg-gradient-to-br from-oceano via-sky-700 to-cyan-500 px-6 py-10 text-white sm:px-8 lg:px-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.18),transparent_22%),radial-gradient(circle_at_75%_30%,rgba(255,255,255,0.14),transparent_20%)]" />
          <div className="relative">
            <span className="inline-flex rounded-full bg-white/15 px-4 py-1 text-sm font-medium tracking-wide">
              Sistema SRAC
            </span>
            <h1 className="mt-5 max-w-lg text-3xl font-semibold leading-tight sm:text-4xl">
              Registro de actividades escolares con acceso seguro y rapido.
            </h1>
            <p className="mt-4 max-w-xl text-sm text-sky-50/90 sm:text-base">
              Centraliza el acceso del personal docente y prepara el flujo para capturar clases
              impartidas y evidencias en un solo lugar.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <InfoPill label="Disponibilidad" value="Movil y escritorio" />
              <InfoPill label="Accion principal" value="Registrar clases" />
            </div>
          </div>
        </div>

        <div className="px-6 py-8 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-md">
            <div className="mb-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex rounded-2xl bg-slate-100 p-1">
                  <ModeButton
                    active={isLoginMode}
                    onClick={() => resetMode('login')}
                    label="Iniciar sesion"
                  />
                  <ModeButton
                    active={!isLoginMode}
                    onClick={() => resetMode('register')}
                    label="Crear cuenta"
                  />
                </div>

                {currentUser ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-tinta"
                  >
                    Cerrar sesion
                  </button>
                ) : null}
              </div>

              <h2 className="mt-4 text-2xl font-semibold text-tinta">
                {isLoginMode ? 'Inicio de sesion' : 'Registro de usuario'}
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                {isLoginMode
                  ? 'Ingresa tus credenciales para acceder al registro de actividades.'
                  : 'Crea una cuenta nueva para el personal docente antes de iniciar sesion.'}
              </p>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              {!isLoginMode ? (
                <Field
                  label="Nombre completo"
                  name="nombre_completo"
                  type="text"
                  placeholder="Nombre del docente"
                  value={registerData.nombre_completo}
                  onChange={handleChange}
                  error={errors.nombre_completo}
                />
              ) : null}

              <Field
                label="Correo"
                name="correo"
                type="email"
                placeholder="docente@universidad.edu"
                value={currentData.correo}
                onChange={handleChange}
                error={errors.correo}
              />

              <Field
                label="Contrasena"
                name="contrasena"
                type="password"
                placeholder="Ingresa tu contrasena"
                value={currentData.contrasena}
                onChange={handleChange}
                error={errors.contrasena}
              />

              {!isLoginMode ? (
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-700">Rol</span>
                  <select
                    name="rol"
                    value={registerData.rol}
                    onChange={handleChange}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                  >
                    <option value="profesor">Profesor</option>
                    <option value="admin">Administrador</option>
                  </select>
                </label>
              ) : null}

              <button
                type="submit"
                disabled={isLoading}
                className="flex w-full items-center justify-center gap-3 rounded-2xl bg-tinta px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-900 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                {isLoading ? <Spinner /> : null}
                {isLoading
                  ? isLoginMode
                    ? 'Verificando acceso...'
                    : 'Creando cuenta...'
                  : isLoginMode
                    ? 'Entrar al sistema'
                    : 'Registrar usuario'}
              </button>
            </form>

            {message ? (
              <p
                className={`mt-4 rounded-2xl px-4 py-3 text-sm ${
                  messageType === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                }`}
              >
                {message}
              </p>
            ) : null}

            {currentUser || loggedUser ? (
              <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                Sesion activa:{' '}
                <span className="font-semibold text-tinta">
                  {(currentUser || loggedUser)?.nombre_completo}
                </span>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

function Field({ label, error, ...props }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-700">{label}</span>
      <input
        {...props}
        className={`w-full rounded-2xl border bg-white px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:ring-4 ${
          error
            ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
            : 'border-slate-200 focus:border-sky-400 focus:ring-sky-100'
        }`}
      />
      {error ? <span className="mt-2 block text-xs text-rose-600">{error}</span> : null}
    </label>
  );
}

function InfoPill({ label, value }) {
  return (
    <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm">
      <p className="text-xs uppercase tracking-[0.18em] text-sky-100/80">{label}</p>
      <p className="mt-1 text-sm font-semibold text-white">{value}</p>
    </div>
  );
}

function ModeButton({ active, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
        active ? 'bg-white text-tinta shadow-sm' : 'text-slate-500 hover:text-tinta'
      }`}
    >
      {label}
    </button>
  );
}

function Spinner() {
  return <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />;
}
