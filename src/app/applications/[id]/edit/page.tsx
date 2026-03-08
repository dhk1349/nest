import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ApplicationForm } from "@/components/application-form";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditApplicationPage({ params }: Props) {
  const { id } = await params;
  const application = await prisma.application.findUnique({ where: { id } });

  if (!application) notFound();

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold mb-6">Edit Application</h1>
      <ApplicationForm
        initialData={{
          ...application,
          appliedAt: application.appliedAt?.toISOString() ?? null,
        }}
      />
    </div>
  );
}
