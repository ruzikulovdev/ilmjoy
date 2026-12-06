import React from "react";
import { EducationCentersClient } from "@/components/education/education-centers-client";
import { listPlaces, listProgramAndCatalogResources } from "@/lib/store/platform-store";

export const dynamic = "force-dynamic";

export default async function EducationCentersPage() {
  const [places, resources] = await Promise.all([
    listPlaces({ category: "education_center" }),
    listProgramAndCatalogResources(),
  ]);

  return <EducationCentersClient places={places} courses={resources.courses} />;
}
