
import { useEffect, useState } from "react";
import { getChildSensoryProfile } from "../../services/sensoryProfileService";
import felix from "../../assets/svg/felix_feliz.svg";

const sensoryFields = [
  {
    key: "noise_sensitivity",
    label: "Sonidos",
    icon: "👂",
  },
  {
    key: "light_sensitivity",
    label: "Luces",
    icon: "💡",
  },
  {
    key: "texture_sensitivity",
    label: "Texturas",
    icon: "👕",
  },
  {
    key: "crowd_sensitivity",
    label: "Multitudes",
    icon: "👥",
  },
  {
    key: "touch_sensitivity",
    label: "Contacto físico",
    icon: "✋",
  },
  {
    key: "smell_sensitivity",
    label: "Olores",
    icon: "👃",
  },
  {
    key: "food_sensitivity",
    label: "Alimentación",
    icon: "🍎",
  },
  {
    key: "unexpected_changes",
    label: "Cambios inesperados",
    icon: "🔄",
  },
  {
    key: "waiting_sensitivity",
    label: "Espera",
    icon: "⏳",
  },
];

const regulationFields = [
  {
    key: "calming_items",
    label: "Objetos de calma",
    icon: "🧸",
    color: "bg-[#E7F4EA]",
  },
  {
    key: "calming_activities",
    label: "Actividades de regulación",
    icon: "🌿",
    color: "bg-[#E8DDFF]",
  },
  {
    key: "stress_signals",
    label: "Señales de estrés",
    icon: "💬",
    color: "bg-[#FFF3C4]",
  },
  {
    key: "support_strategies",
    label: "Estrategias de acompañamiento",
    icon: "🤝",
    color: "bg-[#DDF7FF]",
  },
];

const hasValue = (value) =>
  typeof value === "string" &&
  value.trim().length > 0;

const getCoverage = (profile, fields) => {
  const documented = fields.filter((field) =>
    hasValue(profile[field.key])
  ).length;

  return {
    documented,
    total: fields.length,
    percentage: fields.length
      ? (documented / fields.length) * 100
      : 0,
  };
};

const SensoryProfileReport = ({
  childId,
  actorUserId,
  childName,
}) => {
  const [state, setState] = useState({
    loading: true,
    profile: null,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    setState({
      loading: true,
      profile: null,
      error: null,
    });

    if (!childId) return;

    const loadProfile = async () => {
      try {
        const profile =
          await getChildSensoryProfile(childId);

        if (cancelled) return;

        if (
          profile &&
          Number(profile.user_id) !== Number(childId)
        ) {
          throw new Error(
            "El perfil recibido pertenece a otro niño/a"
          );
        }

        setState({
          loading: false,
          profile,
          error: null,
        });
      } catch (error) {
        if (cancelled) return;

        console.error(
          "Error cargando perfil sensorial:",
          error
        );

        setState({
          loading: false,
          profile: null,
          error:
            error?.response?.status === 403
              ? "No tienes permiso para consultar este perfil."
              : "No pudimos cargar el perfil sensorial.",
        });
      }
    };

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, [childId, actorUserId]);

  const profile = state.profile;

  const groups = profile
    ? [
        {
          label: "Características sensoriales",
          ...getCoverage(
            profile,
            sensoryFields.slice(0, 7)
          ),
          color: "bg-[#9B7BE8]",
        },
        {
          label: "Cambios y espera",
          ...getCoverage(
            profile,
            sensoryFields.slice(7)
          ),
          color: "bg-[#E5BC65]",
        },
        {
          label: "Recursos de regulación",
          ...getCoverage(
            profile,
            regulationFields.slice(0, 2)
          ),
          color: "bg-[#85BE9C]",
        },
        {
          label: "Señales y estrategias de apoyo",
          ...getCoverage(
            profile,
            regulationFields.slice(2)
          ),
          color: "bg-[#8BB9DC]",
        },
      ]
    : [];

  const documentedSensory = profile
    ? sensoryFields.filter((field) =>
        hasValue(profile[field.key])
      )
    : [];

  const totalCoverage = profile
    ? getCoverage(profile, [
        ...sensoryFields,
        ...regulationFields,
      ])
    : null;

  const updaterName = profile
    ? [
        profile.updater_first_name,
        profile.updater_last_name,
      ]
        .filter(Boolean)
        .join(" ")
    : "";

  const updatedDate = profile?.updated_at
    ? new Date(profile.updated_at)
    : null;

  return (
    <section
      className="mb-12 rounded-[2.5rem]
        bg-white p-6 md:p-9 shadow-md
        border border-[#E3D9FF]"
      aria-label="Reporte del perfil sensorial"
    >
      {/* ENCABEZADO */}

      <header className="flex items-center gap-4 mb-8">
        <div className="rounded-2xl bg-[#E8DDFF] p-4 text-4xl">
          🧠
        </div>

        <div>
          <p className="text-sm font-bold text-[#8B6FD6]">
            Conociendo mi mundo
          </p>

          <h2 className="text-2xl md:text-3xl font-extrabold text-[#4B367C]">
            Mi perfil sensorial
          </h2>

          <p className="mt-1 text-[#6B5A95]">
            {childName
              ? `Características y apoyos registrados de ${childName}.`
              : "Características y apoyos sensoriales registrados."}
          </p>
        </div>
      </header>

      {state.loading ? (
        <p role="status" className="text-[#6B5A95]">
          Cargando perfil sensorial...
        </p>
      ) : state.error ? (
        <p role="alert" className="text-[#925B24]">
          {state.error}
        </p>
      ) : !profile ? (
        <div className="rounded-2xl bg-[#F3ECFF] p-6">
          <p className="font-bold text-[#4B367C]">
            Todavía no hay un perfil sensorial registrado.
          </p>

          <p className="mt-2 text-[#6B5A95]">
            Cuando se complete el perfil, podrás
            consultar aquí sus características y
            estrategias de acompañamiento.
          </p>
        </div>
      ) : (
        <div className="space-y-10">

          {/* MAPA SENSORIAL Y GRÁFICO */}

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">

            <div className="rounded-[2rem] bg-[#F8F5FF] p-5">

              <h3 className="text-xl font-extrabold text-[#4B367C] text-center">
                Mi mundo sensorial
              </h3>

              <svg
                viewBox="0 0 420 420"
                className="w-full max-w-md mx-auto"
                role="img"
                aria-label="Mapa de características sensoriales documentadas"
              >
                {sensoryFields.map((field, index) => {
                  const angle =
                    (index / sensoryFields.length) *
                      Math.PI * 2 -
                    Math.PI / 2;

                  const x = 210 + 145 * Math.cos(angle);
                  const y = 210 + 145 * Math.sin(angle);

                  const documented = hasValue(
                    profile[field.key]
                  );

                  return (
                    <g key={field.key}>
                      <line
                        x1="210"
                        y1="210"
                        x2={x}
                        y2={y}
                        stroke={
                          documented
                            ? "#9B7BE8"
                            : "#D9D2E5"
                        }
                        strokeWidth="2"
                        strokeDasharray="5 5"
                      />

                      <circle
                        cx={x}
                        cy={y}
                        r="29"
                        fill={
                          documented
                            ? "#E8DDFF"
                            : "#F0EDF5"
                        }
                        stroke={
                          documented
                            ? "#9B7BE8"
                            : "#D9D2E5"
                        }
                        strokeWidth="2"
                      />

                      <text
                        x={x}
                        y={y + 8}
                        textAnchor="middle"
                        fontSize="24"
                      >
                        {field.icon}
                      </text>

                      <text
                        x={x}
                        y={y + 44}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="600"
                        fill="#4B367C"
                      >
                        {field.label}
                      </text>
                    </g>
                  );
                })}

                <circle
                  cx="210"
                  cy="210"
                  r="65"
                  fill="#FFFFFF"
                  stroke="#B9A1E8"
                  strokeWidth="3"
                />

                <image
                  href={felix}
                  x="155"
                  y="155"
                  width="110"
                  height="110"
                  preserveAspectRatio="xMidYMid meet"
                />
              </svg>

              <div className="flex flex-wrap justify-center gap-4 text-xs text-[#6B5A95]">
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#9B7BE8]" />
                  Información registrada
                </span>

                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#D9D2E5]" />
                  Sin información
                </span>
              </div>
            </div>

            {/* GRÁFICO DE COBERTURA */}

            <div className="rounded-[2rem] bg-[#F8F5FF] p-6">

              <h3 className="text-xl font-extrabold text-[#4B367C]">
                Información documentada
              </h3>

              <div className="my-6">
                <p className="text-5xl font-extrabold text-[#7955B8]">
                  {Math.round(totalCoverage.percentage)}%
                </p>

                <p className="mt-2 text-sm text-[#6B5A95]">
                  {totalCoverage.documented} de{" "}
                  {totalCoverage.total} campos documentados
                </p>
              </div>

              <div className="space-y-6">
                {groups.map((group) => (
                  <div key={group.label}>
                    <div className="flex justify-between gap-3 mb-2">
                      <span className="text-sm font-bold text-[#4B367C]">
                        {group.label}
                      </span>

                      <span className="text-sm text-[#6B5A95]">
                        {group.documented}/{group.total}
                      </span>
                    </div>

                    <div
                      className="h-4 rounded-full bg-white overflow-hidden"
                      role="progressbar"
                      aria-label={group.label}
                      aria-valuenow={group.documented}
                      aria-valuemin={0}
                      aria-valuemax={group.total}
                    >
                      <div
                        className={`h-full rounded-full ${group.color}`}
                        style={{
                          width: `${group.percentage}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <p className="mt-6 text-xs leading-relaxed text-[#79699B]">
                Este gráfico representa la cantidad de
                información documentada. No mide la
                intensidad de las sensibilidades ni
                el desempeño del niño/a.
              </p>
            </div>
          </div>

          {/* EXPLICACIÓN DEL PERFIL */}

          <div>
            <h3 className="text-xl font-extrabold text-[#4B367C] mb-3">
              Comprendiendo mi perfil
            </h3>

            <p className="text-[#6B5A95] leading-relaxed mb-5">
              {documentedSensory.length > 0
                ? `El perfil contiene información sobre ${documentedSensory.length} de las 9 áreas exploradas. Estas características permiten conocer mejor cómo el niño/a experimenta su entorno y orientar su acompañamiento cotidiano.`
                : "Todavía no se han documentado características sensoriales específicas."}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {documentedSensory.map((field) => (
                <article
                  key={field.key}
                  className="rounded-2xl bg-[#F3ECFF] p-5"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-3xl">
                      {field.icon}
                    </span>

                    <h4 className="font-bold text-[#4B367C]">
                      {field.label}
                    </h4>
                  </div>

                  <p className="text-[#6B5A95] leading-relaxed whitespace-pre-wrap break-words">
                    {profile[field.key]}
                  </p>
                </article>
              ))}
            </div>
          </div>

          {/* REGULACIÓN Y ACOMPAÑAMIENTO */}

          <div>
            <h3 className="text-xl font-extrabold text-[#4B367C] mb-5">
              ¿Cómo podemos acompañarme?
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {regulationFields.map((field) => (
                <article
                  key={field.key}
                  className={`${field.color} rounded-[1.5rem] p-6`}
                >
                  <div className="text-4xl mb-3">
                    {field.icon}
                  </div>

                  <h4 className="text-lg font-extrabold text-[#4B367C] mb-3">
                    {field.label}
                  </h4>

                  <p className="text-[#6B5A95] leading-relaxed whitespace-pre-wrap break-words">
                    {hasValue(profile[field.key])
                      ? profile[field.key]
                      : "Sin información registrada."}
                  </p>
                </article>
              ))}
            </div>
          </div>

          {/* OBSERVACIONES */}

          {hasValue(profile.notes) && (
            <div className="rounded-2xl border border-[#E3D9FF] p-6">
              <h3 className="font-extrabold text-[#4B367C] mb-3">
                Observaciones adicionales
              </h3>

              <p className="text-[#6B5A95] whitespace-pre-wrap break-words">
                {profile.notes}
              </p>
            </div>
          )}

          {/* AUTORÍA */}

          <footer className="border-t border-[#E3D9FF] pt-6">

            <div className="flex flex-wrap justify-between gap-4">

              <div>
                <p className="text-sm font-bold text-[#4B367C]">
                  Última actualización
                </p>

                <p className="text-sm text-[#6B5A95]">
                  {updatedDate &&
                  !Number.isNaN(updatedDate.getTime())
                    ? updatedDate.toLocaleDateString(
                        "es-CL",
                        {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        }
                      )
                    : "Sin fecha registrada"}
                </p>
              </div>

              <div>
                <p className="text-sm font-bold text-[#4B367C]">
                  Actualizado por
                </p>

                <p className="text-sm text-[#6B5A95]">
                  {updaterName || "Sin autor registrado"}
                </p>
              </div>

            </div>

            <p className="mt-6 text-xs leading-relaxed text-[#79699B]">
              Este reporte presenta información
              descriptiva registrada en FloFlo.
              No constituye una evaluación diagnóstica
              ni reemplaza el criterio profesional.
            </p>

          </footer>
        </div>
      )}
    </section>
  );
};

export default SensoryProfileReport;
