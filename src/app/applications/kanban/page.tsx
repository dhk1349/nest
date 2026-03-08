import { prisma } from "@/lib/prisma";
import { KanbanBoard } from "@/components/kanban-board";

export const dynamic = "force-dynamic";

export default async function KanbanPage() {
  const applications = await prisma.application.findMany({
    where: {
      status: {
        notIn: ["accepted", "rejected"],
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Kanban Board</h1>
      <KanbanBoard applications={applications} />
    </div>
  );
}
