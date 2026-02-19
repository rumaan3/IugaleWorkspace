import { EngineClientListPage } from "./EngineClientListPage";

export default function SmmEngineListPage() {
  return (
    <EngineClientListPage
      engineLabel="SMM Engine"
      description="List view of clients for social media content planning and generation."
      basePath="/engines/smm"
    />
  );
}
