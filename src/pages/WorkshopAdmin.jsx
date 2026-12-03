import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { JOURS, SECOURS } from '../lib/atelier.js'
import { JOURS_WORKSHOP, OUTIL } from '../lib/marque'

/**
 * Le back-office du workshop « Atelier » : les prompts du jour 0 et des sept
 * jours, ceux de « Si ça ne marche pas », et les réglages qui décident du
 * rythme.
 *
 * Les prompts vivent ici et pas dans le code : en corriger un ne demande ni
 * déploiement ni développeur, et un prompt n'entre jamais dans le dépôt. Les
 * textes autour (étapes, à savoir, réussite) sont dans src/lib/atelier.js.
 */
export default function WorkshopAdmin() {
  const [jours, setJours] = useState(null)
  const [reglages, setReglages] = useState(null)
  const [ouvert, setOuvert] = useState(null)
  const [erreur, setErreur] = useState('')

  async function charger() {
    const [{ data: j, error }, { data: r }] = await Promise.all([
      supabase.from('workshop_jours').select('*').order('jour'),
      supabase.from('workshop_reglages').select('*').eq('id', 1).maybeSingle(),
    ])
    setErreur(error ? error.message : '')
    setJours(j || [])
    setReglages(r)
  }

  useEffect(() => {
    charger()
  }, [])

  if (!jours) return <p className="text-muted">Chargement…</p>

  // 16 prompts : le jour 0, 9 pour les jours 1 à 7, et 6 de secours.
  const attendus = JOURS.flatMap((p) => p.blocs.filter((b) => b.type === 'prompt')).length + SECOURS.prompts.length
  const presents =
    (reglages?.prompt_j0 ? 1 : 0) +
    jours.reduce((n, j) => n + (j.prompt ? 1 : 0) + (j.prompt_2 ? 1 : 0), 0) +
    SECOURS.prompts.filter((p) => reglages?.prompts_sos?.[p.id]).length

  return (
    <>
      <div className="card mb-5 flex flex-wrap items-center gap-4 p-5">
        <span className={`jour-num !h-12 !w-14 ${presents === attendus ? 'atteint' : ''}`}>
          <b className="!text-[17px]">{presents}</b>
        </span>
        <p className="min-w-0 flex-1 text-sm">
          <b className="block font-title text-[15px] font-bold text-navy">
            {presents} / {attendus} prompts en base
          </b>
          <span className="text-muted">
            Ils se chargent d'un coup avec <code>scripts/installation-workshop-atelier.sql</code>{' '}
            (CRM, hors git), ou se corrigent un par un ici.
          </span>
        </p>
      </div>

      {reglages && <Reglages reglages={reglages} onChange={charger} />}

      <h2 className="mt-8 text-lg">Les {JOURS_WORKSHOP} jours</h2>
      <p className="mt-1 text-sm">
        Le jour 0 est ouvert à tous (son prompt est ci-dessus). Le jour 1 s'ouvre dès l'inscription,
        puis un nouveau jour à chaque minuit, à l'heure de l'élève. Pour chaque jour : le ou les
        prompts, et si besoin une vidéo et une consigne.
      </p>

      {erreur && <p className="mt-3 text-sm font-semibold text-red-600">La base ne répond pas : {erreur}</p>}
      {!erreur && !jours.length && (
        <p className="mt-3 text-sm text-muted">
          Aucun jour en base : passe d'abord <code>INSTALLATION.sql</code> du CRM ACE Club.
        </p>
      )}

      <div className="mt-4 space-y-3">
        {jours.map((j) => (
          <JourAdmin
            key={j.jour}
            jour={j}
            ouvert={ouvert === j.jour}
            onToggle={() => setOuvert(ouvert === j.jour ? null : j.jour)}
            onSave={charger}
          />
        ))}
      </div>
    </>
  )
}

const longueur = (t) => `${(t?.length || 0).toLocaleString('fr-FR')} caractères`

function Reglages({ reglages, onChange }) {
  const [form, setForm] = useState(reglages)
  const [busy, setBusy] = useState(false)
  const [erreur, setErreur] = useState('')
  const [ok, setOk] = useState(false)

  useEffect(() => {
    setForm(reglages)
  }, [reglages])

  async function enregistrer(e) {
    e.preventDefault()
    setBusy(true)
    setErreur('')
    const { error } = await supabase
      .from('workshop_reglages')
      .update({
        modules_avant_j3: Number(form.modules_avant_j3),
        jour_deblocage: Number(form.jour_deblocage),
        video_systeme_url: form.video_systeme_url?.trim() || null,
        prompt_j0: form.prompt_j0 || null,
        prompts_sos: form.prompts_sos || {},
        updated_at: new Date().toISOString(),
      })
      .eq('id', 1)
    setBusy(false)
    if (error) return setErreur(`Enregistrement impossible : ${error.message}`)
    setOk(true)
    setTimeout(() => setOk(false), 2500)
    onChange()
  }

  return (
    <form onSubmit={enregistrer} className="card space-y-4 p-5">
      <h2 className="text-lg">Le rythme et le jour 0</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="font-bold text-navy">Modules ouverts avant le déblocage</span>
          <span className="mt-0.5 block text-xs text-muted">
            Combien de modules du programme sont accessibles pendant les premiers jours.
          </span>
          <input
            type="number"
            min="0"
            className="field mt-2"
            value={form.modules_avant_j3}
            onChange={(e) => setForm({ ...form, modules_avant_j3: e.target.value })}
          />
        </label>

        <label className="block text-sm">
          <span className="font-bold text-navy">Jour qui débloque tout le reste</span>
          <span className="mt-0.5 block text-xs text-muted">
            À partir de ce jour du workshop, chacun retrouve tous les modules de sa formule.
          </span>
          <input
            type="number"
            min="1"
            max={JOURS_WORKSHOP}
            className="field mt-2"
            value={form.jour_deblocage}
            onChange={(e) => setForm({ ...form, jour_deblocage: e.target.value })}
          />
        </label>
      </div>

      <div className="border-t border-line pt-4">
        <label className="block text-sm">
          <span className="font-bold text-navy">La vidéo à regarder avant le jour 1</span>
          <span className="mt-0.5 block text-xs text-muted">
            En haut du workshop. Lien Vimeo, YouTube, Loom ou Google Drive. Vide, l'encadré
            n'apparaît pas.
          </span>
          <input
            className="field mt-2"
            value={form.video_systeme_url || ''}
            onChange={(e) => setForm({ ...form, video_systeme_url: e.target.value })}
            placeholder="https://vimeo.com/…"
          />
        </label>
      </div>

      <div className="border-t border-line pt-4">
        <label className="block text-sm">
          <span className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-bold text-navy">Le prompt du jour 0</span>
            <span className="text-xs text-muted">{longueur(form.prompt_j0)}</span>
          </span>
          <span className="mt-0.5 block text-xs text-muted">
            Celui qui crée l'app Atelier, que le setter colle pendant l'appel. Il apparaît sous le
            lien d'accès (CRM et onglet Invitations) et en tête du jour 0 de chaque élève.
          </span>
          <textarea
            className="field mt-2 font-mono text-xs"
            rows={10}
            value={form.prompt_j0 || ''}
            onChange={(e) => setForm({ ...form, prompt_j0: e.target.value })}
            placeholder={`Le prompt du jour 0, à coller dans ${OUTIL} pendant l'appel.`}
          />
        </label>
      </div>

      <div className="border-t border-line pt-4">
        <span className="block text-sm font-bold text-navy">Les prompts « Si ça ne marche pas »</span>
        <span className="mt-0.5 block text-xs text-muted">
          Ouverts à tous les élèves, quel que soit leur jour.
        </span>
        <div className="mt-2 space-y-2">
          {SECOURS.prompts.map((p) => (
            <details key={p.id} className="rounded-xl border border-line p-3">
              <summary className="flex cursor-pointer flex-wrap items-baseline justify-between gap-2 text-sm font-bold text-navy">
                {p.titre}
                <span className="text-xs font-normal text-muted">
                  {form.prompts_sos?.[p.id] ? longueur(form.prompts_sos[p.id]) : 'vide'}
                </span>
              </summary>
              <textarea
                className="field mt-3 font-mono text-xs"
                rows={8}
                value={form.prompts_sos?.[p.id] || ''}
                onChange={(e) =>
                  setForm({ ...form, prompts_sos: { ...form.prompts_sos, [p.id]: e.target.value } })
                }
              />
            </details>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="btn" disabled={busy}>
          {busy ? 'Enregistrement…' : 'Enregistrer'}
        </button>
        {ok && <span className="text-sm font-bold text-success">Enregistré</span>}
      </div>
      {erreur && <p className="text-sm font-semibold text-red-600">{erreur}</p>}
    </form>
  )
}

function JourAdmin({ jour: j, ouvert, onToggle, onSave }) {
  const [form, setForm] = useState(j)
  const [busy, setBusy] = useState(false)
  const [erreur, setErreur] = useState('')

  const page = JOURS.find((x) => x.jour === j.jour)
  const prompts = page ? page.blocs.filter((b) => b.type === 'prompt') : []

  useEffect(() => {
    setForm(j)
  }, [j])

  async function enregistrer() {
    setBusy(true)
    setErreur('')
    const { error } = await supabase
      .from('workshop_jours')
      .update({
        video_url: form.video_url?.trim() || null,
        prompt: form.prompt || null,
        prompt_2: form.prompt_2 || null,
        consignes: form.consignes?.trim() || null,
        updated_at: new Date().toISOString(),
      })
      .eq('jour', j.jour)
    setBusy(false)
    if (error) return setErreur(`Enregistrement impossible : ${error.message}`)
    onSave()
  }

  const nbPrompts = (j.prompt ? 1 : 0) + (j.prompt_2 ? 1 : 0)
  const caracteres = (j.prompt?.length || 0) + (j.prompt_2?.length || 0)
  const complet = nbPrompts === prompts.length && prompts.length > 0

  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className={`jour-num !h-11 !w-11 ${complet ? 'atteint' : ''}`}>
          <b className="!text-[17px]">{j.jour}</b>
        </span>
        <div className="min-w-0 flex-1">
          <b className="block font-title text-navy">
            Jour {j.jour} · {page?.titre || j.titre}
          </b>
          <span className="text-xs text-muted">
            {nbPrompts
              ? `${nbPrompts} / ${prompts.length} prompt${prompts.length > 1 ? 's' : ''} · ${caracteres.toLocaleString('fr-FR')} caractères`
              : 'Pas de prompt'}
            {j.video_url ? ' · vidéo' : ''}
          </span>
        </div>
        <button onClick={onToggle} className="btn-ghost px-4 py-2 text-sm">
          {ouvert ? 'Fermer' : 'Modifier'}
        </button>
      </div>

      {ouvert && (
        <div className="mt-4 space-y-5">
          {prompts.map((p, i) => {
            const colonne = i === 0 ? 'prompt' : 'prompt_2'
            return (
              <label key={p.id} className="block text-sm">
                <span className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-bold text-navy">{p.titre}</span>
                  <span className="text-xs text-muted">{longueur(form[colonne])}</span>
                </span>
                <textarea
                  className="field mt-2 font-mono text-xs"
                  rows={10}
                  value={form[colonne] || ''}
                  onChange={(e) => setForm({ ...form, [colonne]: e.target.value })}
                  placeholder={`Le prompt à coller dans ${OUTIL}`}
                />
              </label>
            )
          })}

          <label className="block text-sm">
            <span className="font-bold text-navy">Avant demain</span>
            <span className="mt-0.5 block text-xs text-muted">Facultatif. Affiché en bas de la page du jour.</span>
            <textarea
              className="field mt-2"
              rows={2}
              value={form.consignes || ''}
              onChange={(e) => setForm({ ...form, consignes: e.target.value })}
            />
          </label>

          <label className="block text-sm">
            <span className="font-bold text-navy">Facultatif : une vidéo pour ce jour</span>
            <input
              className="field mt-2"
              value={form.video_url || ''}
              onChange={(e) => setForm({ ...form, video_url: e.target.value })}
              placeholder="Lien Vimeo, YouTube, Loom ou Google Drive, affiché au-dessus des étapes"
            />
          </label>

          <button onClick={enregistrer} disabled={busy} className="btn">
            {busy ? 'Enregistrement…' : 'Enregistrer ce jour'}
          </button>
          {erreur && <p className="text-sm font-semibold text-red-600">{erreur}</p>}
        </div>
      )}
    </div>
  )
}
