const BASE_URL = process.env.REACT_APP_API_BASE_URL ?? 'http://localhost:3010';

export const uploadCV = async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${BASE_URL}/upload`, {
        method: 'POST',
        body: formData,
        // No Content-Type header: browser sets it automatically with boundary for multipart
    });
    if (!response.ok) {
        const text = await response.text().catch(() => response.statusText);
        throw new Error(`Error al subir el archivo: ${text}`);
    }
    return response.json();
};

export const sendCandidateData = async (candidateData) => {
    const response = await fetch(`${BASE_URL}/candidates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(candidateData),
    });
    if (!response.ok) {
        const text = await response.text().catch(() => response.statusText);
        throw new Error(`Error al enviar datos del candidato: ${text}`);
    }
    return response.json();
};