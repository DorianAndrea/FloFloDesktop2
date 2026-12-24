import { useEffect, useState } from "react";
import { useFloFlo } from "../context/FloFloContext";
import { getMyLegalStatus } from "../services/privacyService";
import LegalAcceptance from "../pages/LegalAcceptance";


const LegalAcceptanceGuard = ({ children }) => {
  const { user } = useFloFlo();

  const userId = user?.id;
  const role = user?.role;

  const [verification, setVerification] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    if (!userId || role === "child") {
      return;
    }

    const verifyLegalStatus = async () => {
      setVerification(null);

      try {
        const status = await getMyLegalStatus();

        if (!status.configuration_ready) {
          throw new Error(
            "Los documentos legales no están disponibles."
          );
        }

        if (active) {
          setVerification({
            userId,
            role,
            completed: status.all_completed === true,
            error: "",
          });
        }
      } catch (err) {
        if (active) {
          setVerification({
            userId,
            role,
            completed: false,
            error: err.message,
          });
        }
      }
    };

    verifyLegalStatus();

    return () => {
      active = false;
    };
  }, [userId, role, attempt]);

  const retryVerification = () => {
    setVerification(null);
    setAttempt((previous) => previous + 1);
  };

  // La aceptación contractual infantil requiere
  // un flujo de representación independiente.
  if (role === "child") {
    return children;
  }

  if (
    !userId ||
    !verification ||
    verification.userId !== userId ||
    verification.role !== role
  ) {
    return (
      <div className="min-h-screen bg-[#F7F0FF] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#DDD0F4] border-t-[#9275D8] rounded-full animate-spin mx-auto mb-4" />

          <p className="text-[#4B367C] font-semibold">
            Verificando documentos legales...
          </p>
        </div>
      </div>
    );
  }

  if (verification.error) {
    return (
      <div className="min-h-screen bg-[#F7F0FF] flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl shadow-lg p-8 max-w-md w-full text-center">

          <h2 className="text-2xl font-bold text-[#4B367C] mb-4">
            No pudimos verificar tu estado legal
          </h2>

          <p className="text-gray-600 mb-6">
            {verification.error}
          </p>

          <button
            type="button"
            onClick={retryVerification}
            className="w-full bg-[#9275D8] hover:bg-[#8063C5] text-white font-bold py-3 rounded-xl transition"
          >
            Volver a intentar
          </button>

        </div>
      </div>
    );
  }

  if (!verification.completed) {
    return (
      <LegalAcceptance
        key={`${userId}-${role}`}
        onCompleted={retryVerification}
      />
    );
  }

  return children;
};

export default LegalAcceptanceGuard;