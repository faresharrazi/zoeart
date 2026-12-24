import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import RichTextEditor from "@/components/ui/rich-text-editor";
import { useApi } from "@/hooks/useApi";
import { useToast } from "@/hooks/use-toast";
import { apiClient, errorMessage } from "@/lib/apiClient";
import { EVENT_TYPE_LIST, EVENT_TYPES } from "@/lib/events";
import type { Article } from "@/hooks/useArticles";
import type { EventType, GalleryEvent } from "@/types/api";
import { AdminPage, Panel } from "../AdminUI";

interface ArticleFormProps {
  /** The article to edit, or null to write a new one */
  article: Article | null;
  onSaved: () => void;
  onCancel: () => void;
}

/** Write or edit the article shown on an event's page. */
const ArticleForm = ({ article, onSaved, onCancel }: ArticleFormProps) => {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    // What the article is about: first the type of event, then which one
    event_type: (article?.event_type ?? "") as EventType | "",
    event_id: article ? article.event_id.toString() : "",
    title: article?.title ?? "",
    content: article?.content ?? "",
    media_files: article?.media_files ?? ([] as string[]),
    is_published: article?.is_published ?? false,
  });

  const handleInputChange = (
    field: keyof typeof formData,
    value: string | boolean | string[]
  ) => setFormData((prev) => ({ ...prev, [field]: value }));

  const { event_type: eventType } = formData;
  const info = eventType ? EVENT_TYPES[eventType] : null;
  const {
    data: events = [],
    loading: loadingEvents,
    error: eventsError,
  } = useApi<GalleryEvent[]>(
    async () => (eventType ? apiClient.getAdminEvents(eventType) : []),
    [eventType]
  );
  const eventPlaceholder = !info
    ? "Choose a type first"
    : loadingEvents
      ? "Loading…"
      : eventsError
        ? `Couldn't load the ${info.many}`
        : events.length === 0
          ? `No ${info.many} yet`
          : `Choose ${info.a}`;

  const complete =
    Boolean(formData.event_id) &&
    Boolean(formData.title) &&
    Boolean(formData.content);

  const handleSave = async () => {
    if (!complete) {
      toast({
        title: "Some details are missing",
        description:
          "Choose what the article is about and add a title and some content.",
        variant: "destructive",
      });
      return;
    }

    const media_files =
      formData.media_files.length > 0 ? formData.media_files : undefined;
    setSaving(true);
    try {
      const response = article
        ? await apiClient.updateArticle(article.id, {
            title: formData.title,
            content: formData.content,
            media_files,
            is_published: formData.is_published,
          })
        : await apiClient.createArticle({
            event_id: parseInt(formData.event_id),
            title: formData.title,
            content: formData.content,
            media_files,
            is_published: formData.is_published,
          });

      if (response.success) {
        toast({ title: article ? "Article saved" : "Article created" });
        onSaved();
      } else {
        toast({
          title: "Couldn't save the article",
          description: response.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error saving article:", error);
      toast({
        title: "Couldn't save the article",
        description: errorMessage(error, "Please try again."),
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminPage
      title={article ? "Edit article" : "New article"}
      description={
        article
          ? article.title
          : "Once published, the article appears on the page of its exhibition, conference or workshop."
      }
      onBack={onCancel}
      backLabel="Back to articles"
      actions={
        <>
          <Button variant="ghost" onClick={onCancel} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!complete || saving}>
            {saving && <Loader2 className="animate-spin" aria-hidden="true" />}
            {saving ? "Saving…" : article ? "Save article" : "Create article"}
          </Button>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
        <Panel bodyClassName="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="article-title">Title</Label>
            <Input
              id="article-title"
              value={formData.title}
              onChange={(e) => handleInputChange("title", e.target.value)}
              placeholder="e.g. A poetic stitch of time"
            />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium leading-none">Content</p>
            <RichTextEditor
              content={formData.content}
              onChange={(content) => handleInputChange("content", content)}
              placeholder="Write the article here. Use the toolbar to format text and add images, videos and links."
            />
          </div>
        </Panel>

        <Panel title="Settings" bodyClassName="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="article-event-type">Type of event</Label>
            <Select
              value={eventType}
              onValueChange={(value: EventType) =>
                setFormData((prev) => ({
                  ...prev,
                  event_type: value,
                  event_id: "",
                }))
              }
              disabled={!!article}
            >
              <SelectTrigger id="article-event-type">
                <SelectValue placeholder="Choose a type" />
              </SelectTrigger>
              <SelectContent>
                {EVENT_TYPE_LIST.map((type) => (
                  <SelectItem key={type} value={type}>
                    {EVENT_TYPES[type].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="article-event">{info?.label ?? "Event"}</Label>
            <Select
              // Starts empty again when another type is chosen
              key={eventType}
              value={formData.event_id}
              onValueChange={(value) => handleInputChange("event_id", value)}
              disabled={!!article || loadingEvents || events.length === 0}
            >
              <SelectTrigger id="article-event" className="text-left">
                <SelectValue placeholder={eventPlaceholder} />
              </SelectTrigger>
              <SelectContent>
                {events.map((event) => (
                  <SelectItem key={event.id} value={event.id.toString()}>
                    {event.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {article && (
              <p className="text-xs text-mist">
                Can't be changed once the article is created.
              </p>
            )}
          </div>

          <div className="flex items-start justify-between gap-4 border-t pt-5">
            <div className="space-y-1">
              <Label htmlFor="article-published">Published</Label>
              <p className="text-xs text-mist">
                Shown on the {info?.one ?? "event"} page.
              </p>
            </div>
            <Switch
              id="article-published"
              checked={formData.is_published}
              onCheckedChange={(checked) =>
                handleInputChange("is_published", checked)
              }
            />
          </div>
        </Panel>
      </div>
    </AdminPage>
  );
};

export default ArticleForm;
