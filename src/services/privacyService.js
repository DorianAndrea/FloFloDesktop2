const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5001"
).replace(/\/+$/, "");

const PRIVACY_URL = `${API_URL.replace(/\/api$/, "")}/api/privacy`;

const privacyRequest = async (
  endpoint,
  { method = "GET", body, authenticated = true } = {}
) => {
  const headers = {
    "Content-Type": "application/json",
  };

  if (authenticated) {
    const token = localStorage.getItem("token");

    if (!token) {
      throw new Error("No existe una sesión activa.");
    }

    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${PRIVACY_URL}${endpoint}`, {
    method,
    headers,
    cache: "no-store",
    ...(body !== undefined
      ? { body: JSON.stringify(body) }
      : {}),
  });

  const data = await response.json();

  if (!response.ok) {
    const error = new Error(
      data.message || "Error en el servicio de privacidad."
    );

    error.status = response.status;
    throw error;
  }

  return data;
};

// Obtener documentos legales vigentes.
export const getCurrentLegalDocuments = () => {
  return privacyRequest("/documents", {
    authenticated: false,
  });
};

// Consultar el estado legal del usuario.
export const getMyLegalStatus = () => {
  return privacyRequest("/status");
};

// Registrar una aceptación legal.
export const registerLegalAcceptance = (
  documentId,
  actionType
) => {
  return privacyRequest("/acceptance", {
    method: "POST",
    body: {
      document_id: documentId,
      action_type: actionType,
    },
  });
};

export const getDraftLegalDocuments = async () => {
  if (!import.meta.env.DEV) {
    throw new Error("Vista previa no disponible.");
  }

  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Debes iniciar sesión.");
  }

  const response = await fetch(
    `${PRIVACY_URL}/documents/preview`,
    {
      method: "GET",
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(
      "No se pudo cargar la vista previa legal."
    );
  }

  const data = await response.json();

  return data.documents;
};