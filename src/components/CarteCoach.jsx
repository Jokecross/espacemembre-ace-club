import { Link } from 'react-router-dom'
import Icone from './Icone.jsx'

/**
 * Le coach IA de l'élève.
 *
 * Il n'est pas fourni tout fait : l'élève le construit au jour 1 du
 * workshop, dans son app Atelier (prompt « Jour 1 · Mon coach »). Il lit
 * ses données (agence, services, commerces, devis) et répond dans l'app et
 * sur WhatsApp. Cette carte dit où il se trouve et mène au jour 1.
 */
export default function CarteCoach({ compact = false }) {
  return (
    <section className={`card flex flex-wrap items-center gap-4 ${compact ? 'p-4 sm:p-5' : 'mt-6 p-5 sm:p-6'}`}>
      <span className="grid h-12 w-12 flex-none place-items-center rounded-xl border border-accent/50 bg-accent-pastel text-accent">
        <Icone nom="coach" taille={22} />
      </span>
      <div className="min-w-[200px] flex-1">
        <b className="block font-title text-[15.5px] font-bold text-navy">Ton coach IA, dans ton app et sur WhatsApp</b>
        <span className="mt-0.5 block text-[14px] leading-relaxed">
          Tu le construis au jour 1 du workshop, dans ton app Atelier. Il connaît ton agence, tes
          prix et tes commerces : écris-lui dès que tu bloques.
        </span>
      </div>
      <Link to="/workshop/jour/1" className="btn-ghost w-full whitespace-nowrap sm:w-auto">
        Voir le jour 1
        <Icone nom="fleche" taille={17} />
      </Link>
    </section>
  )
}
