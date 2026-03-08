"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, User, Mail, Linkedin } from "lucide-react";
import { toast } from "sonner";

interface Contact {
  id: string;
  name: string;
  role: string | null;
  email: string | null;
  linkedin: string | null;
  notes: string | null;
}

export function ApplicationContacts({
  applicationId,
  contacts,
}: {
  applicationId: string;
  contacts: Contact[];
}) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    try {
      const res = await fetch(
        `/api/applications/${applicationId}/contacts`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formData.get("name"),
            role: formData.get("role"),
            email: formData.get("email"),
            linkedin: formData.get("linkedin"),
          }),
        }
      );
      if (!res.ok) throw new Error("Failed");
      toast.success("Contact added");
      setShowForm(false);
      router.refresh();
    } catch {
      toast.error("Failed to add contact");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Contacts</CardTitle>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowForm(!showForm)}
        >
          <Plus className="h-4 w-4 mr-1" />
          Add
        </Button>
      </CardHeader>
      <CardContent>
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="space-y-3 mb-4 p-4 border rounded-lg"
          >
            <Input name="name" placeholder="Name" required />
            <Input name="role" placeholder="Role (e.g. Recruiter)" />
            <Input name="email" placeholder="Email" type="email" />
            <Input name="linkedin" placeholder="LinkedIn URL" />
            <div className="flex gap-2">
              <Button type="submit" size="sm" disabled={loading}>
                {loading ? "Adding..." : "Add"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}

        <div className="space-y-3">
          {contacts.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              No contacts yet.
            </p>
          )}
          {contacts.map((contact) => (
            <div key={contact.id} className="p-3 border rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">{contact.name}</span>
              </div>
              {contact.role && (
                <p className="text-xs text-muted-foreground ml-6">
                  {contact.role}
                </p>
              )}
              <div className="flex gap-3 mt-2 ml-6">
                {contact.email && (
                  <a
                    href={`mailto:${contact.email}`}
                    className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                  >
                    <Mail className="h-3 w-3" />
                    {contact.email}
                  </a>
                )}
                {contact.linkedin && (
                  <a
                    href={contact.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                  >
                    <Linkedin className="h-3 w-3" />
                    LinkedIn
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
