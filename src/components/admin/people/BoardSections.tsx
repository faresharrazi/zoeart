import { useState } from "react";
import { ArrowDown, ArrowUp, Loader2, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiClient, errorMessage } from "@/lib/apiClient";
import type { BoardSection } from "@/types/api";
import { ConfirmDelete, IconAction, Panel } from "../AdminUI";
import ChecklistField from "../ChecklistField";
import type { PersonData } from "./PersonForm";

interface SectionForm {
  /** Missing for a new section */
  id?: number;
  title: string;
  memberIds: string[];
}

/** Create, name, order and fill the titled sections of the Board page. */
const BoardSections = ({
  sections,
  people,
  onChange,
}: {
  sections: BoardSection[];
  people: PersonData[];
  /** Reloads the sections after a change */
  onChange: () => Promise<void>;
}) => {
  const { toast } = useToast();
  const [form, setForm] = useState<SectionForm | null>(null);
  const [saving, setSaving] = useState(false);

  const run = async (action: () => Promise<unknown>, success: string) => {
    setSaving(true);
    try {
      await action();
      await onChange();
      toast({ title: success });
      return true;
    } catch (error) {
      toast({
        title: "Couldn't save the change",
        description: errorMessage(error, "Please try again."),
        variant: "destructive",
      });
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const { id } = form;
    const data = {
      title: form.title.trim(),
      member_ids: form.memberIds.map(Number),
    };
    const saved = await run(
      () =>
        id
          ? apiClient.updateBoardSection(id, data)
          : apiClient.createBoardSection(data),
      id ? "Section saved" : "Section created"
    );
    if (saved) setForm(null);
  };

  const move = (index: number, step: number) => {
    const ids = sections.map((s) => s.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(index + step, 0, moved);
    run(() => apiClient.reorderBoardSections(ids), "Order saved");
  };

  const edit = (section: BoardSection) =>
    setForm({
      id: section.id,
      title: section.title,
      memberIds: section.member_ids.map(String),
    });

  const nameOf = (id: number) =>
    people.find((person) => person.id === String(id))?.name;
  const unassigned = people.filter(
    (person) => !sections.some((s) => s.member_ids.includes(Number(person.id)))
  );

  const sectionForm = form && (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="section-title">Section title</Label>
        <Input
          id="section-title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="e.g. Board of Trustees"
          maxLength={200}
          autoFocus
          required
        />
      </div>
      <ChecklistField
        label="Members"
        emptyText="No board members yet. Create them first, then add them here."
        options={people.map((person) => ({
          id: person.id,
          label: person.name,
          detail: person.specialty,
        }))}
        selected={form.memberIds}
        onChange={(memberIds) => setForm({ ...form, memberIds })}
      />
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          disabled={saving}
          onClick={() => setForm(null)}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={saving || !form.title.trim()}>
          {saving && <Loader2 className="animate-spin" aria-hidden="true" />}
          {saving ? "Saving…" : form.id ? "Save section" : "Create section"}
        </Button>
      </div>
    </form>
  );

  return (
    <Panel
      title="Sections"
      description="Group the members under titles on the Board page, in this order. A member can be in several sections."
      actions={
        !form && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setForm({ title: "", memberIds: [] })}
          >
            <Plus aria-hidden="true" />
            New section
          </Button>
        )
      }
      bodyClassName="p-0"
    >
      {sections.length === 0 && !form && (
        <p className="px-5 py-6 text-sm text-mist">
          No sections yet. The Board page shows all members in one list.
        </p>
      )}
      <ul className="divide-y">
        {sections.map((section, index) =>
          form?.id === section.id ? (
            <li key={section.id} className="p-5">
              {sectionForm}
            </li>
          ) : (
            <li key={section.id} className="flex items-center gap-4 px-5 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">
                  {section.title}
                </p>
                <p className="mt-1 truncate text-[13px] text-mist">
                  {section.member_ids.map(nameOf).filter(Boolean).join(", ") ||
                    "No members yet, so it isn't on the website"}
                </p>
              </div>
              <div className="flex shrink-0 items-center">
                <IconAction
                  label="Move up"
                  icon={ArrowUp}
                  disabled={saving || index === 0}
                  onClick={() => move(index, -1)}
                />
                <IconAction
                  label="Move down"
                  icon={ArrowDown}
                  disabled={saving || index === sections.length - 1}
                  onClick={() => move(index, 1)}
                />
                <IconAction
                  label="Edit section"
                  icon={Pencil}
                  disabled={saving}
                  onClick={() => edit(section)}
                />
                <ConfirmDelete
                  title="Delete this section?"
                  description={
                    <>
                      “{section.title}” will be removed from the Board page. Its
                      members stay on the board.
                    </>
                  }
                  disabled={saving}
                  onConfirm={() =>
                    run(
                      () => apiClient.deleteBoardSection(section.id),
                      "Section deleted"
                    )
                  }
                />
              </div>
            </li>
          )
        )}
        {form && !form.id && <li className="p-5">{sectionForm}</li>}
      </ul>
      {sections.length > 0 && unassigned.length > 0 && (
        <p className="border-t px-5 py-3 text-[13px] text-mist">
          Not in a section: {unassigned.map((p) => p.name).join(", ")}. They
          appear last on the Board page, under “Other members”.
        </p>
      )}
    </Panel>
  );
};

export default BoardSections;
