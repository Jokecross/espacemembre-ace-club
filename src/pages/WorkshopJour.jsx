import { useEffect } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import Icone from '../components/Icone.jsx'
import Capture from '../components/CaptureJour.jsx'
import Compte from '../components/CompteJour.jsx'
import PromptAtelier from '../components/PromptAtelier.jsx'
import { textePrompt, useWorkshop } from '../lib/useWorkshop.js'
import { lecteur } from '../lib/lecteur.js'
import { JOURS } from '../lib/atelier.js'
import { JOURS_WORKSHOP } from '../lib/marque'

/**
 * Une page par jour, toujours dans le même ordre : le titre, ce qu'on
 * construit, une vidéo s'il y en a une, puis les blocs rangés dans
 * `lib/atelier.js` (étapes, à savoir, aide, prompts, réussite). Les jours 1
 * et 7 ont deux parties, avec un prompt chacune.
 *
 * Les prompts viennent de la base (`mon_workshop`, ou les réglages pour le
 * jour 0), qui ne les renvoie que pour un jour ouvert.
 */
export default function WorkshopJour() {
  const { n } = useParams()
  const num = Number(n)
  const page = JOURS.find((j) => j.jour === num)
  const { jours, reglages, recharger } = useWorkshop()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [num])

  if (!page) return <Navigate to="/workshop" replace />
  if (!jours) return <p className="text-muted">Chargement…</p>

  const j = jours.find((x) => x.jour === num)
  const ouvert = num === 0 || !!j?.ouvert
  const suivant = jours.find((x) => x.jour === num + 1)

  return (
    <div className="max-w-[860px]">
      <Link
        to="/workshop"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-muted hover:text-navy"
      >
        <span className="rotate-180"><Icone nom="fleche" taille={15} /></span>
        Tous les jours
      </Link>

      <div className="mt-2 flex items-center gap-4">
        <span className={`jour-num ${ouvert ? 'atteint' : ''}`}>
          <small>Jour</small>
          <b>{num}</b>
        </span>
        <div className="min-w-0">
          <p className="eyebrow">Jour {num} / {JOURS_WORKSHOP}</p>
          <h1 className="mt-1 text-[26px] sm:text-[36px]">{page.titre}</h1>
        </div>
      </div>

      {!ouvert ? (
        <div className="ligne-video verrou mt-6">
          <Icone nom="cadenas" taille={18} className="flex-none text-muted" />
          <p className="min-w-0 flex-1 text-sm">Ce jour n'est pas encore ouvert.</p>
          <Compte ouvreLe={j?.ouvre_le} />
        </div>
      ) : (
        <>
          <div className="mt-5">
            <p className="eyebrow">Ce que tu construis aujourd'hui</p>
            <p className="mt-1.5 max-w-[68ch] text-[15.5px] leading-relaxed text-navy">{page.construit}</p>
          </div>

          {j?.video_url && (
            <div className="mt-5 aspect-video overflow-hidden rounded-[14px] border border-line bg-black">
              <iframe
                src={lecteur(j.video_url)}
                title={`Jour ${num}`}
                allow="fullscreen"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          )}

          {page.blocs.map((bloc, i) => (
            <Bloc key={i} bloc={bloc} jours={jours} reglages={reglages} />
          ))}

          {j?.consignes && (
            <div className="mt-6 rounded-[14px] border border-line-strong bg-surface p-4">
              <b className="block font-title text-[14.5px] font-bold text-navy">Avant demain</b>
              <span className="mt-0.5 block whitespace-pre-line text-sm">{j.consignes}</span>
            </div>
          )}

          {num > 0 && <Capture key={num} jour={num} deja={j?.capture_faite} onDepose={recharger} />}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/workshop/si-ca-ne-marche-pas"
              className="inline-flex min-h-[44px] items-center text-[13px] font-semibold text-muted underline underline-offset-2 hover:text-navy"
            >
              Ça coince ? Va dans « Si ça ne marche pas »
            </Link>
            {(num === 0 || suivant?.ouvert) && num < JOURS_WORKSHOP && (
              <Link to={`/workshop/jour/${num + 1}`} className="btn w-full sm:w-auto">
                Jour {num + 1}
                <Icone nom="fleche" taille={18} />
              </Link>
            )}
          </div>
        </>
      )}
    </div>
  )
}

function Bloc({ bloc, jours, reglages }) {
  switch (bloc.type) {
    case 'partie':
      return (
        <h2 className="mt-10 flex items-center gap-3 border-t border-line pt-7 text-[20px] sm:text-[24px]">
          <span aria-hidden="true" className="barres" />
          {bloc.titre}
        </h2>
      )
    case 'etapes':
      return <Etapes bloc={bloc} />
    case 'aide':
      return (
        <div className="mt-5 rounded-[14px] border border-dashed border-line-strong bg-panel p-4 sm:p-5">
          <h3 className="flex items-center gap-2 text-[15px] font-bold">
            <Icone nom="coach" taille={17} className="text-accent" />
            {bloc.titre}
          </h3>
          <ol className="mt-3 space-y-2">
            {bloc.items.map((texte, i) => (
              <li key={i} className="flex gap-2.5 text-[14.5px] leading-relaxed text-navy">
                <span className="flex-none font-bold text-accent">{bloc.debut + i}.</span>
                <span className="min-w-0">{texte}</span>
              </li>
            ))}
          </ol>
        </div>
      )
    case 'savoir':
      return <Liste titre="Bon à savoir" items={bloc.items} />
    case 'prompt':
      return <PromptAtelier id={bloc.id} titre={bloc.titre} texte={textePrompt(bloc.id, jours, reglages)} />
    case 'reussite':
      return <Liste titre="Tu as réussi si…" items={bloc.items} coche />
    case 'fin':
      return (
        <div className="carte-phare mt-6 !p-5 text-[15px] leading-relaxed text-navy sm:!p-6">
          <p className="pr-12">{bloc.texte}</p>
        </div>
      )
    default:
      return null
  }
}

/** Les étapes, numérotées et reliées : on voit d'un coup d'œil le chemin. */
function Etapes({ bloc }) {
  return (
    <div className="mt-5 rounded-[14px] border border-line bg-surface p-4 sm:p-5">
      <h3 className="text-[15px] font-bold">Les étapes</h3>
      <ol className="mt-4">
        {bloc.items.map((texte, i) => (
          <li key={i} className="relative flex gap-3.5 pb-5 last:pb-0">
            {i < bloc.items.length - 1 && (
              <span aria-hidden="true" className="absolute bottom-0 left-[16px] top-8 w-px bg-line-strong" />
            )}
            <span className="num-video !h-[30px] !w-[34px] !text-[13px]">{bloc.debut + i}</span>
            <p className="min-w-0 flex-1 pt-[4px] text-[14.5px] leading-relaxed text-navy">{texte}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Liste({ titre, items, coche }) {
  return (
    <div
      className={`mt-5 rounded-[14px] border p-4 sm:p-5 ${
        coche ? 'border-accent/35 bg-accent-pastel' : 'border-line bg-surface'
      }`}
    >
      <h3 className="text-[15px] font-bold">{titre}</h3>
      <ul className="mt-3 space-y-2.5">
        {items.map((texte) => (
          <li key={texte} className="flex gap-2.5 text-[14.5px] leading-relaxed text-navy">
            {coche ? (
              <Icone nom="valide" taille={17} className="mt-[3px] flex-none text-accent" />
            ) : (
              <span aria-hidden="true" className="mt-[9px] h-[6px] w-3 flex-none -skew-x-12 rounded-[1px] bg-accent" />
            )}
            <span className="min-w-0">{texte}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
