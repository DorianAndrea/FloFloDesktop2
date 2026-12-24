import { useEffect, useState } from "react";
import {
  getCurrentLegalDocuments,
  getDraftLegalDocuments,
} from "../services/privacyService";

export default function LegalDocument({
  documentType,
  title,
  contactEmail = "contacto@floflo.cl",
}) {
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    const loadDocument = async () => {
      setLoading(true);
      setError("");
      setDocument(null);

      try {
        const isPreview =
          import.meta.env.DEV &&
          new URLSearchParams(window.location.search).get("preview") === "true";

        const documents = isPreview
          ? await getDraftLegalDocuments()
          : await getCurrentLegalDocuments();

        const matches = documents.filter(
          (item) => item.document_type === documentType,
        );

        if (matches.length !== 1) {
          throw new Error("El documento legal no está disponible.");
        }

        if (active) {
          setDocument(matches[0]);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "No se pudo cargar el documento.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadDocument();

    return () => {
      active = false;
    };
  }, [documentType, attempt]);

  const formatDate = (value) => {
    if (!value) return "Sin fecha de vigencia";

    return new Date(value).toLocaleDateString("es-CL", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "America/Santiago",
    });
  };

  return (
    <section className="max-w-4xl mx-auto px-4 py-10">
      <article className="bg-white rounded-3xl shadow-sm border border-purple-100 p-6 md:p-10">
        <h1 className="text-3xl font-bold text-purple-800 mb-6">
          {document?.title || title}
        </h1>

        {loading && (
          <p className="text-gray-500">Cargando documento legal...</p>
        )}

        {error && (
          <div className="bg-red-50 rounded-xl p-4">
            <p className="text-red-700">{error}</p>

            <button
              onClick={() => setAttempt((prev) => prev + 1)}
              className="mt-4 px-4 py-2 rounded-xl bg-purple-600 text-white"
            >
              Reintentar
            </button>
          </div>
        )}

        {!loading && !error && document && (
          <>
            {document.status === "DRAFT" && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 text-amber-800">
                <strong>Vista previa — Documento borrador</strong>
                <p className="text-sm mt-1">
                  Este documento todavía no se encuentra vigente.
                </p>
              </div>
            )}
            <div className="bg-purple-50 rounded-xl p-4 mb-8 text-sm text-purple-800">
              <p>
                <strong>Versión:</strong> {document.version}
              </p>

              <p>
                <strong>Vigencia:</strong> {formatDate(document.effective_at)}
              </p>
            </div>

            <LegalContent content={document.content} />
          </>
        )}

        <div className="mt-10 pt-6 border-t border-purple-100">
          <p className="text-sm text-gray-600">
            Para consultas relacionadas con este documento:
          </p>

          <a
            href={`mailto:${contactEmail}`}
            className="text-purple-700 font-medium hover:underline"
          >
            {contactEmail}
          </a>
        </div>
      </article>
    </section>
  );
}

