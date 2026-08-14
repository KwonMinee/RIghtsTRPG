import CharacterForm from "../CharacterForm";

export default function NewCharacterPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="section-title mb-6">+ 캐릭터 추가</h1>
      <CharacterForm />
    </div>
  );
}
