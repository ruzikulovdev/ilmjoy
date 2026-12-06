import React from "react";
import { BookstoresClient } from "@/components/bookstores/bookstores-client";
import { listPlaces, listProgramAndCatalogResources } from "@/lib/store/platform-store";

export const dynamic = "force-dynamic";

export default async function BookstoresPage() {
  const [places, resources] = await Promise.all([
    listPlaces({ category: "bookstore" }),
    listProgramAndCatalogResources(),
  ]);

  return <BookstoresClient places={places} books={resources.books} />;
}
