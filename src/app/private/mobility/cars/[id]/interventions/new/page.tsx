import type { Metadata } from "next";
import { Heading1 } from "@/components/typography";
import { CreateInterventionForm } from "@/modules/mobility/components/forms/create-intervention-form";
import { getCarById } from "@/modules/mobility/server-actions";

export const metadata: Metadata = {
  title: "New Intervention",
};

export default async function NewInterventionPage(props: {
  params: Promise<{ id: string }>;
}) {
  const carId = (await props.params).id;
  const car = await getCarById(carId);
  return (
    <div className="space-y-12">
      <Heading1>Add Intervention</Heading1>
      <CreateInterventionForm car={car} />
    </div>
  );
}
