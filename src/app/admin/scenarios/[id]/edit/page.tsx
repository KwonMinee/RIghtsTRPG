"use client";

import { useEffect, useState } from "react";
import ScenarioForm from "../../ScenarioForm";

export default function EditScenarioPage({ params }: { params: { id: string } }) {
  const [scenario, setScenario] = useState<any>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetch(`/api/scenarios/${params.id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.scenario) setScenario(d.scenario);
        else setNotFound(true);
      });
  }, [params.id]);

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="section-title mb-6">시나리오 수정</h1>
      {notFound && <p className="text-sm text-red-600">시나리오를 찾을 수 없습니다.</p>}
      {scenario && <ScenarioForm id={scenario._id} initial={scenario} />}
    </div>
  );
}
