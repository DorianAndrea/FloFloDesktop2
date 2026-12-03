
import { Link, useParams } from "react-router-dom";
import { FaArrowLeft, FaClipboardList } from "react-icons/fa";
import { useFloFlo } from "../context/FloFloContext";
import RoutineAnalytics from "../components/dashboard/RoutineAnalytics";

const ReporteRutinas = () => {
  const { childId } = useParams();
  const { user } = useFloFlo();

  const cleanChildId = Number(childId);

  if (
    !Number.isSafeInteger(cleanChildId) ||
    cleanChildId <= 0
  ) {
    return (
      <div className="max-w-7xl mx-auto p-8">
        <p className="text-[#4B367C] font-bold">
          Perfil infantil inválido.
        </p>

        <Link to="/" className="text-[#7955B8]">
          Volver al inicio
        </Link>
      </div>
    );
  }

  if (!user?.id || user.role !== "parent") {
    return (
      <div className="max-w-7xl mx-auto p-8">
        <p className="text-[#4B367C]">
          No tienes permiso para consultar este reporte.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F3ECFF] px-4 sm:px-6 py-10">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* NAVEGACIÓN */}

        <Link
          to="/"
          className="inline-flex items-center gap-2
            text-[#7955B8] font-semibold
            hover:text-[#4B367C] transition"
        >
          <FaArrowLeft />
          Volver al inicio
        </Link>

        {/* ENCABEZADO */}

        <header
          className="bg-white rounded-[2rem]
            border border-[#E3D9FF]
            shadow-sm p-6 md:p-9"
        >
          <div className="flex items-center gap-5">
            <div
              className="w-16 h-16 rounded-2xl
                bg-[#E8DDFF] flex items-center
                justify-center shrink-0"
            >
              <FaClipboardList
                className="text-3xl text-[#7955B8]"
              />
            </div>

            <div>
              <p className="text-sm font-bold text-[#8B6FD6]">
                Seguimiento individual
              </p>

              <h1
                className="text-2xl md:text-4xl
                  font-extrabold text-[#4B367C]"
              >
                Detalle de las experiencias
              </h1>

              <p className="mt-2 text-[#6B5B92]">
                Consulta las rutinas realizadas,
                sus implementaciones y los apoyos
                registrados durante cada experiencia.
              </p>
            </div>
          </div>
        </header>

        {/* REPORTE DETALLADO */}

        <RoutineAnalytics
          key={`${user.id}:${cleanChildId}`}
          childId={cleanChildId}
          actorUserId={user.id}
          view="detail"
        />

      </div>
    </div>
  );
};

export default ReporteRutinas;
