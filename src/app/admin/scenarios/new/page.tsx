import ScenarioForm from "../ScenarioForm";

export default function NewScenarioPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="section-title mb-6">+ 새 시나리오 추가</h1>
      <ScenarioForm />
    </div>
  );
}
