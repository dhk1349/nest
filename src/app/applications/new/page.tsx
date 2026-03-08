import { ApplicationForm } from "@/components/application-form";

export default function NewApplicationPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold mb-6">New Application</h1>
      <ApplicationForm />
    </div>
  );
}
