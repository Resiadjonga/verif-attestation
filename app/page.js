"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";

function VerificationContent() {
  const searchParams = useSearchParams();

  const [afficherFormulaire, setAfficherFormulaire] = useState(
    () => Boolean(searchParams.get("numero") && searchParams.get("date"))
  );
  const [afficherRecap, setAfficherRecap] = useState(false);
  const [numero, setNumero] = useState(() => searchParams.get("numero") || "");
  const [dateSession, setDateSession] = useState(() => searchParams.get("date") || "");
  const [resultat, setResultat] = useState(null);
  const [erreur, setErreur] = useState("");
  const [loading, setLoading] = useState(false);

  const rechercher = async (numVal, dateVal) => {
    setErreur("");
    setResultat(null);
    setAfficherRecap(false);
    setLoading(true);

    try {
      const res = await fetch(
        `/api/verifier?numero=${encodeURIComponent(numVal)}&date=${encodeURIComponent(dateVal)}`
      );
      const data = await res.json();

      if (!res.ok) {
        setErreur(data.message || "Introuvable.");
      } else {
        setResultat(data);
      }
    } catch {
      setErreur("Erreur de connexion au serveur.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const numUrl = searchParams.get("numero");
    const dateUrl = searchParams.get("date");
    if (!numUrl || !dateUrl) return;

    let annule = false;

    const chargerDepuisUrl = async () => {
      try {
        const res = await fetch(
          `/api/verifier?numero=${encodeURIComponent(numUrl)}&date=${encodeURIComponent(dateUrl)}`
        );
        const data = await res.json();
        if (annule) return;

        if (!res.ok) {
          setErreur(data.message || "Introuvable.");
          setResultat(null);
        } else {
          setResultat(data);
          setErreur("");
        }
      } catch {
        if (!annule) {
          setErreur("Erreur de connexion au serveur.");
        }
      }
    };

    chargerDepuisUrl();

    return () => {
      annule = true;
    };
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    rechercher(numero, dateSession);
  };

  const qrUrl =
    resultat && typeof window !== "undefined"
      ? `${window.location.origin}/?numero=${encodeURIComponent(
          resultat.numeroAttestation
        )}&date=${encodeURIComponent(resultat.dateSession)}`
      : "";

  const formaterDate = (isoDate) => {
    if (!isoDate) return "";
    const [y, m, d] = isoDate.split("-");
    return `${d}/${m}/${y}`;
  };

  const toutesEpreuves = resultat
    ? [
        ...(resultat.epreuvesQCM || []).map((e) => ({
          ...e,
          scoreAffiche: `${e.score} / 699`,
        })),
        ...(resultat.epreuvesExpression || []).map((e) => ({
          ...e,
          scoreAffiche: `${e.score} / 20`,
        })),
        ...(resultat.epreuves || []).map((e) => ({
          ...e,
          scoreAffiche: e.score,
        })),
      ]
    : [];

  return (
    <main className="min-h-screen bg-[#f4f6f9] py-6 px-4 flex justify-center">
      <div className="max-w-xl w-full bg-white shadow-md rounded-lg overflow-hidden border border-gray-200">
        {/* En-tête avec tes deux logos et la bande bleue à droite */}
        <header className="relative bg-white border-b border-gray-200 h-24 flex items-center overflow-hidden">
          <div className="flex items-center h-full z-10">
            {/* Logo 1 (gauche) */}
            <div className="h-full flex items-center justify-center px-3 bg-white border-r-8 border-[#1b4f9c]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/photos/rep.png"
                alt="Logo principal"
                className="h-14 w-auto object-contain"
              />
            </div>

            {/* Logo 2 (centre) */}
            <div className="h-full flex items-center justify-center px-4 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/photos/france.png"
                alt="Logo secondaire"
                className="h-12 w-auto object-contain"
              />
            </div>
          </div>

          {/* Bande décorative bleue à droite */}
          <div className="absolute right-0 top-0 h-full w-28 bg-[#1b4f9c] overflow-hidden">
            <div className="w-24 h-24 rounded-full border-[14px] border-white/95 -mt-6 ml-8" />
          </div>
        </header>

        <div className="p-6 space-y-6">
          {/* Bloc d'avertissement */}
          <div className="bg-[#f5ebd1] border border-[#e3d2a6] rounded-md p-4 text-sm text-gray-800">
            <p className="font-bold uppercase mb-2">Attention, très important :</p>
            <p>
              Veuillez vérifier que l&apos;URL sur laquelle mène le QR Code correspond bien au
              domaine officiel de votre application.
            </p>
          </div>

          <h2 className="text-2xl font-semibold text-center text-gray-800">
            Consultation et vérification des résultats
          </h2>

          {/* Premier bouton : reste visible et affiche le formulaire en bas au clic */}
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => setAfficherFormulaire(true)}
              className="w-full bg-[#1b4f9c] hover:bg-[#153e7a] text-white font-semibold py-3 rounded-md transition cursor-pointer"
            >
              Vérifier une attestation
            </button>
          </div>

          {/* Formulaire affiché en bas sur la même page */}
          {afficherFormulaire && (
            <form
              onSubmit={handleSubmit}
              className="space-y-4 pt-4 border-t border-gray-200"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Numéro d&apos;attestation
                </label>
                <input
                  type="text"
                  required
                  value={numero}
                  onChange={(e) => setNumero(e.target.value)}
                  placeholder="Ex : 3000102"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1b4f9c]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date de session
                </label>
                <input
                  type="date"
                  required
                  value={dateSession}
                  onChange={(e) => setDateSession(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1b4f9c]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#1b4f9c] hover:bg-[#153e7a] text-white font-semibold py-2.5 rounded-md transition cursor-pointer disabled:opacity-60"
              >
                {loading ? "Recherche en cours..." : "Consulter le résultat"}
              </button>
            </form>
          )}

          {/* Message d'erreur */}
          {erreur && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-md text-center">
              {erreur}
            </div>
          )}

          {/* Résultat affiché en bas sur la même page */}
          {resultat && (
            <section className="space-y-5">
              {/* 1. Informations en haut */}
              <div className="bg-[#f5ebd1] border border-[#e3d2a6] rounded-md p-4 text-sm text-gray-800 space-y-1">
                <p>
                  Résultats pour « <strong>{resultat.intitule}</strong> » du{" "}
                  <strong>{formaterDate(resultat.dateSession)}</strong> pour le candidat n°{" "}
                  <strong>{resultat.numeroAttestation}</strong>.
                </p>
                <p>
                  <span className="font-semibold">Nom :</span> {resultat.nom}
                </p>
                <p>
                  <span className="font-semibold">Prénom :</span> {resultat.prenom}
                </p>
              </div>

              {/* 2. Photo centrée en grand format */}
              <div className="flex justify-center">
                <div className="bg-white p-2 border border-gray-200 rounded-md shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={resultat.photo}
                    alt={`${resultat.nom} ${resultat.prenom}`}
                    className="w-56 h-72 rounded-sm object-cover"
                  />
                </div>
              </div>

              {/* 3. Tableau récapitulatif des épreuves */}
              {toutesEpreuves.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse border border-gray-300 bg-white">
                    <thead>
                      <tr className="bg-gray-100 text-gray-800">
                        <th className="border border-gray-300 px-3 py-2 text-left">
                          Épreuve
                        </th>
                        <th className="border border-gray-300 px-3 py-2 text-center">
                          Score/Note
                        </th>
                        <th className="border border-gray-300 px-3 py-2 text-center">
                          Niveau CECRL
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {toutesEpreuves.map((item, idx) => (
                        <tr key={idx} className="even:bg-gray-50">
                          <td className="border border-gray-300 px-3 py-2 text-gray-800">
                            {item.nom}
                          </td>
                          <td className="border border-gray-300 px-3 py-2 text-center font-medium">
                            {item.scoreAffiche}
                          </td>
                          <td className="border border-gray-300 px-3 py-2 text-center font-bold text-[#1b4f9c]">
                            {item.niveau}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* 4. Code QR en bas (sans URL affichée) */}
              <div className="flex flex-col items-center pt-4 border-t border-gray-200">
                <div className="bg-white p-3 border border-gray-200 rounded-md shadow-sm">
                  <QRCodeSVG value={qrUrl} size={140} />
                </div>
              </div>

              {/* 5. Bouton pour afficher / masquer l'attestation générique */}
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setAfficherRecap((prev) => !prev)}
                  className="bg-gray-800 hover:bg-gray-900 text-white text-sm font-semibold px-5 py-2.5 rounded-md transition cursor-pointer"
                >
                  {afficherRecap
                    ? "Masquer le récapitulatif"
                    : "Afficher le récapitulatif détaillé"}
                </button>
              </div>

              {/* 6. Fiche d'attestation générique personnalisable */}
              {afficherRecap && (
                <div className="bg-white border border-gray-300 rounded-md p-6 sm:p-8 space-y-6 shadow-md text-gray-900">
                  {/* Titre */}
                  <div className="text-center space-y-1">
                    <h3 className="text-2xl font-extrabold tracking-tight">
                      Attestation de Résultats
                    </h3>
                    <p className="text-sm font-semibold text-gray-700">
                      {resultat.intitule}
                    </p>
                  </div>

                  {/* Infos candidat à gauche + Photo à droite */}
                  <div className="flex justify-between items-start gap-4">
                    <div className="text-xs sm:text-sm space-y-1.5 w-full">
                      <div className="grid grid-cols-[150px_1fr] gap-2">
                        <span className="font-medium text-gray-600">Nom</span>
                        <span className="font-semibold uppercase">{resultat.nom}</span>
                      </div>
                      <div className="grid grid-cols-[150px_1fr] gap-2">
                        <span className="font-medium text-gray-600">Prénom</span>
                        <span className="font-semibold">{resultat.prenom}</span>
                      </div>
                      <div className="grid grid-cols-[150px_1fr] gap-2">
                        <span className="font-medium text-gray-600">Date de naissance</span>
                        <span>{resultat.dateNaissance || "—"}</span>
                      </div>
                      <div className="grid grid-cols-[150px_1fr] gap-2">
                        <span className="font-medium text-gray-600">Code candidat</span>
                        <span>{resultat.codeCandidat || "—"}</span>
                      </div>
                      <div className="pt-2 space-y-1.5">
                        <div className="grid grid-cols-[150px_1fr] gap-2">
                          <span className="font-medium text-gray-600">Centre</span>
                          <span>{resultat.centre || "—"}</span>
                        </div>
                        <div className="grid grid-cols-[150px_1fr] gap-2">
                          <span className="font-medium text-gray-600">Date de la session</span>
                          <span>{formaterDate(resultat.dateSession)}</span>
                        </div>
                        <div className="grid grid-cols-[150px_1fr] gap-2">
                          <span className="font-medium text-gray-600">Date de délivrance</span>
                          <span>{resultat.dateDelivrance || "—"}</span>
                        </div>
                        <div className="grid grid-cols-[150px_1fr] gap-2">
                          <span className="font-medium text-gray-600">Expire le</span>
                          <span>{resultat.dateExpiration || "—"}</span>
                        </div>
                        <div className="grid grid-cols-[150px_1fr] gap-2">
                          <span className="font-medium text-gray-600">N° de dossier</span>
                          <span className="font-mono">{resultat.numeroAttestation}</span>
                        </div>
                      </div>
                    </div>

                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={resultat.photo}
                      alt={`${resultat.nom} ${resultat.prenom}`}
                      className="w-24 h-28 object-cover border border-gray-300 shrink-0"
                    />
                  </div>

                  {/* Tableaux à gauche + QR Code à droite */}
                  <div>
                    <p className="text-sm font-bold mb-2">Résultats aux épreuves</p>
                    <div className="grid grid-cols-1 sm:grid-cols-[1fr_160px] gap-4 items-start">
                      <div className="space-y-3">
                        {/* Tableau 1 : QCM */}
                        {resultat.epreuvesQCM && (
                          <table className="w-full text-xs border-collapse border border-gray-400">
                            <thead>
                              <tr>
                                <th className="border border-gray-400 px-2 py-1.5 text-center font-medium">
                                  Épreuves QCM
                                </th>
                                <th className="border border-gray-400 px-2 py-1.5 text-center font-medium w-16">
                                  Score /699
                                </th>
                                <th className="border border-gray-400 px-2 py-1.5 text-center font-medium w-20">
                                  Niveau
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {resultat.epreuvesQCM.map((item, idx) => (
                                <tr key={idx}>
                                  <td className="border border-gray-400 px-2 py-1.5 text-center">
                                    {item.nom}
                                  </td>
                                  <td className="border border-gray-400 px-2 py-1.5 text-center font-medium">
                                    {item.score}
                                  </td>
                                  <td className="border border-gray-400 px-2 py-1.5 text-center font-bold">
                                    {item.niveau}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}

                        {/* Tableau 2 : Expression */}
                        {resultat.epreuvesExpression && (
                          <table className="w-full text-xs border-collapse border border-gray-400">
                            <thead>
                              <tr>
                                <th className="border border-gray-400 px-2 py-1.5 text-center font-medium">
                                  Épreuves d&apos;expression
                                </th>
                                <th className="border border-gray-400 px-2 py-1.5 text-center font-medium w-16">
                                  Note /20
                                </th>
                                <th className="border border-gray-400 px-2 py-1.5 text-center font-medium w-20">
                                  Niveau
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {resultat.epreuvesExpression.map((item, idx) => (
                                <tr key={idx}>
                                  <td className="border border-gray-400 px-2 py-1.5 text-center">
                                    {item.nom}
                                  </td>
                                  <td className="border border-gray-400 px-2 py-1.5 text-center font-medium">
                                    {item.score}
                                  </td>
                                  <td className="border border-gray-400 px-2 py-1.5 text-center font-bold">
                                    {item.niveau}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}
                      </div>

                      {/* QR code de contrôle à droite */}
                      <div className="flex flex-col items-center text-center space-y-2 text-[11px] text-gray-700">
                        <p className="font-semibold">
                          Pour contrôler la validité de ce document, scannez le QR code.
                        </p>
                        <div className="p-2 border border-gray-300 bg-white">
                          <QRCodeSVG value={qrUrl} size={100} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bas de page : Signatures */}
                  <div className="pt-6 border-t border-gray-200 grid grid-cols-1 sm:grid-cols-2 gap-6 items-end text-xs">
                    <div className="text-center">
                      <p className="font-medium mb-1">Signature du candidat</p>
                      <div className="h-16 border border-gray-400 bg-white" />
                    </div>
                    <div className="text-center">
                      <p className="font-bold">Direction du centre</p>
                      <p className="text-gray-600 mb-2">Nom du responsable</p>
                      <div className="h-14 border border-dashed border-gray-400 flex items-center justify-center text-gray-400">
                        Cachet / Signature
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </main>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Chargement...</div>}>
      <VerificationContent />
    </Suspense>
  );
}