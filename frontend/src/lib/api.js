export const API_BASE = 'http://127.0.0.1:3000';

export async function apiFetch(path, options = {}) {
  try {
    const response = await fetch(`${API_BASE}${path}`, options);
    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    const data = isJson ? await response.json() : await response.text();

    if (!response.ok) {
      const errorMessage =
        (isJson && data?.error) || (typeof data === 'string' && data) || 'La solicitud no pudo completarse.';
      throw new Error(errorMessage);
    }

    return data;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        'No se pudo conectar con el backend SRAC. Verifica que el servidor este encendido en http://127.0.0.1:3000.'
      );
    }

    throw error;
  }
}
