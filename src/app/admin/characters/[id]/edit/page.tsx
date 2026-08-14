"use client";

import { useEffect, useState } from "react";
import CharacterForm from "../../CharacterForm";
import type { Character } from "@/types";

export default function EditCharacterPage({ params }: { params: { id: string } }) {
  const [character, setCharacter] = useState<Character | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetch(`/api/characters/${params.id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.character) setCharacter(d.character);
        else setNotFound(true);
      });
  }, [params.id]);

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="section-title mb-6">캐릭터 정보 수정</h1>
      {notFound && <p className="text-sm text-red-600">캐릭터를 찾을 수 없습니다.</p>}
      {character && <CharacterForm id={character._id} initial={character} />}
    </div>
  );
}
