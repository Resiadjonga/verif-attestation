import { NextResponse } from "next/server";

const CANDIDATS = [
  {
    numeroAttestation: "3000102",
    dateSession: "2026-06-20",
    intitule: "TCF Canada - Test de connaissance du français pour le Canada",
    nom: "UTABAZI",
    prenom: "Theo Robert",
    dateNaissance: "01 janvier 1995",
    codeCandidat: "000000-01-260620-3000102",
    centre: "Nom de votre centre / établissement",
    dateDelivrance: "19 août 2026",
    dateExpiration: "18 août 2028",
    photo: "/photos/1.jpeg", // Mets ton image dans public/photos/candidat.jpg
    epreuvesQCM: [
      { nom: "Compréhension orale", score: "283", niveau: "A2" },
      { nom: "Compréhension écrite", score: "320", niveau: "B1" },
    ],
    epreuvesExpression: [
      { nom: "Expression orale", score: "9", niveau: "B1" },
      { nom: "Expression écrite", score: "10", niveau: "B2" },
    ],
  },
];

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const numero = searchParams.get("numero")?.trim();
  const date = searchParams.get("date")?.trim();

  if (!numero || !date) {
    return NextResponse.json(
      { message: "Veuillez renseigner le numéro d'attestation et la date de session." },
      { status: 400 }
    );
  }

  const candidat = CANDIDATS.find(
    (c) => c.numeroAttestation === numero && c.dateSession === date
  );

  if (!candidat) {
    return NextResponse.json(
      { message: "Aucun résultat trouvé pour ce numéro et cette date." },
      { status: 404 }
    );
  }

  return NextResponse.json(candidat);
}