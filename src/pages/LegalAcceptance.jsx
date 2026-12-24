import { useEffect, useState } from "react";
import {
  getCurrentLegalDocuments,
  getMyLegalStatus,
  registerLegalAcceptance,
} from "../services/privacyService";

import LegalContent from "../components/LegalContent";
import { useFloFlo } from "../context/FloFloContext";
import { useNavigate } from "react-router-dom";

const LegalAcceptance = ({ onCompleted }) => {
  const { logout } = useFloFlo();
  const navigate = useNavigate();

  const [documents, setDocuments] = useState([]);
  const [checked, setChecked] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // ======================================================
  // Cerrar sesión sin aceptar
  // ======================================================

  const handleLogout = () => {
    if (saving) return;

    logout();
    navigate("/login", { replace: true });
  };

  // ======================================================
  // Formatear fecha de vigencia
  // ======================================================

  const formatDate = (value) => {
    if (!value) return "Sin fecha de vigencia";

    return new Date(value).toLocaleDateString("es-CL", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "America/Santiago",
    });
  };

  // ======================================================
  // Cargar documentos legales pendientes
  // ======================================================

  const loadDocuments = async () => {
    setLoading(true);
    setError("");

    try {
      const [legalData, legalStatus] = await Promise.all([
        getCurrentLegalDocuments(),
        getMyLegalStatus(),
      ]);

      if (!legalStatus.configuration_ready) {
        throw new Error(
          "Los documentos legales no están disponibles."
        );
      }

      const pending = legalStatus.documents
        .filter((document) => !document.is_completed)
        .map((document) => {
          const fullDocument = legalData.documents.find(
            (item) =>
              String(item.id) === String(document.document_id)
          );

          if (!fullDocument) {
            throw new Error(
              "Los documentos fueron actualizados. Intenta nuevamente."
            );
          }

          return fullDocument;
        });

      setDocuments(pending);
      setChecked({});
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  // ======================================================
  // Registrar aceptaciones legales
  // ======================================================

  const handleAcceptance = async () => {
    if (saving || loading || error) return;

    setSaving(true);
    setError("");

    try {
      for (const document of documents) {
        if (!checked[document.id]) {
          throw new Error(
            "Debes completar los documentos pendientes."
          );
        }

        const action =
          document.document_type === "TERMS_AND_CONDITIONS"
            ? "ACCEPTED"
            : "ACKNOWLEDGED";

        await registerLegalAcceptance(document.id, action);
      }

      const status = await getMyLegalStatus();

      if (!status.all_completed) {
        await loadDocuments();

        throw new Error(
          "Existen documentos pendientes. Revisa las versiones vigentes."
        );
      }

      onCompleted?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const allChecked = documents.every(
    (document) => checked[document.id]
  );

  // ======================================================
  // Interfaz de aceptación legal
  // ======================================================

  return (
    <div className="min-h-screen bg-[#F7F0FF] px-4 py-10">
      <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-lg p-6 md:p-10">

        {/* Encabezado */}

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[#4B367C]">
            Tu privacidad en FloFlo
          </h1>

          <p className="text-gray-600 mt-3">
            Queremos que conozcas cómo funciona FloFlo y cómo
            protegemos tu información.
          </p>
        </div>

        {/* Estado de carga */}

        {loading && (
          <p className="text-center text-[#4B367C]">
            Cargando documentos legales...
          </p>
        )}

        {/* Mensajes de error */}

        {error && (
          <div
            role="alert"
            className="bg-red-50 text-red-700 rounded-xl p-4 mb-5"
          >
            <p>{error}</p>

            <button
              type="button"
              onClick={loadDocuments}
              disabled={saving}
              className="underline mt-2"
            >
              Volver a intentar
            </button>
          </div>
        )}

        {/* Documentos pendientes */}

        {!loading &&
          documents.map((document) => (
            <section
              key={document.id}
              className="border border-[#DDD0F4] rounded-2xl p-5 mb-5"
            >
              <h2 className="text-xl font-bold text-[#4B367C]">
                {document.title}
              </h2>

              {/* Información de versión */}

              <div className="bg-[#F7F0FF] rounded-xl p-3 mt-3 text-sm text-[#4B367C]">
                <p>
                  <strong>Versión:</strong> {document.version}
                </p>

                <p className="mt-1">
                  <strong>Vigencia:</strong>{" "}
                  {formatDate(document.effective_at)}
                </p>
              </div>

              {/* Contenido legal */}

              <div
                tabIndex={0}
                aria-label={`Contenido de ${document.title}`}
                className="max-h-72 overflow-y-auto bg-[#FAF7FF] rounded-xl p-4 my-4 text-gray-700"
              >
                <LegalContent content={document.content} />
              </div>

              {/* Enlace al documento completo */}

              <a
                href={
                  document.document_type === "TERMS_AND_CONDITIONS"
                    ? "/terminos"
                    : "/privacidad"
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mb-5 text-sm font-medium text-purple-700 hover:underline"
              >
                Consultar documento completo ↗
              </a>

              {/* Casilla de aceptación */}

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!checked[document.id]}
                  disabled={saving}
                  onChange={(event) =>
                    setChecked((previous) => ({
                      ...previous,
                      [document.id]: event.target.checked,
                    }))
                  }
                  className="w-5 h-5 mt-1 accent-[#9275D8]"
                />

                <span className="text-gray-700">
                  {document.document_type === "TERMS_AND_CONDITIONS"
                    ? "He leído y acepto los Términos y Condiciones."
                    : "Declaro haber leído la Política de Privacidad."}
                </span>
              </label>
            </section>
          ))}

        {/* Botón de aceptación */}

        {!loading && (
          <button
            type="button"
            disabled={!allChecked || saving || !!error}
            onClick={handleAcceptance}
            className="w-full bg-[#9275D8] hover:bg-[#8063C5] text-white font-bold py-4 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {saving ? "Guardando..." : "Continuar a FloFlo"}
          </button>
        )}

        {/* Botón de cierre de sesión */}

        <button
          type="button"
          onClick={handleLogout}
          disabled={saving}
          className="w-full mt-3 px-5 py-3 rounded-xl border border-purple-200 text-purple-700 font-medium hover:bg-purple-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          Cerrar sesión sin aceptar
        </button>

      </div>
    </div>
  );
};

export default LegalAcceptance;