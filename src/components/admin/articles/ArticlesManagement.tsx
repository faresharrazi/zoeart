import { useState } from "react";
import { ExternalLink, Newspaper, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiClient, normalizeImageUrl } from "@/lib/apiClient";
import { formatDate } from "@/lib/dates";
import { EVENT_TYPE_LIST, EVENT_TYPES, eventPath } from "@/lib/events";
import { useAdminArticles, type Article } from "@/hooks/useArticles";
import {
  AdminPage,
  ConfirmDelete,
  EmptyState,
  IconAction,
  IconLink,
  ListPanel,
  ListRow,
  LoadingPanel,
  ResultCount,
  SearchField,
  StatusBadge,
  Thumb,
} from "../AdminUI";
import ArticleForm from "./ArticleForm";

const ArticlesManagement = () => {
  const { toast } = useToast();
  const { articles, loading, error, refetch } = useAdminArticles();
  // null: the list; "new": a new article; otherwise the article being edited
  const [editing, setEditing] = useState<Article | "new" | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const handleDelete = async (article: Article) => {
    try {
      const response = await apiClient.deleteArticle(article.id);
      if (response.success) {
        toast({ title: `“${article.title}” deleted` });
        refetch();
      } else {
        toast({
          title: "Couldn't delete the article",
          description: response.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error deleting article:", error);
      toast({ title: "Couldn't delete the article", variant: "destructive" });
    }
  };

  if (editing) {
    return (
      <ArticleForm
        article={editing === "new" ? null : editing}
        onCancel={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          refetch();
        }}
      />
    );
  }

  const newButton = (
    <Button onClick={() => setEditing("new")}>
      <Plus aria-hidden="true" />
      New article
    </Button>
  );

  const search = searchTerm.toLowerCase();
  const filteredArticles = articles.filter((article) => {
    const matchesSearch = [article.title, article.event_title ?? ""].some(
      (text) => text.toLowerCase().includes(search)
    );
    const matchesType =
      typeFilter === "all" || article.event_type === typeFilter;
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "published") === article.is_published;
    return matchesSearch && matchesType && matchesStatus;
  });
  const filtered =
    searchTerm !== "" || typeFilter !== "all" || statusFilter !== "all";

  return (
    <AdminPage
      title="Articles"
      description="Longer texts about an exhibition, conference or workshop, shown on its page once published."
      actions={newButton}
    >
      {loading && articles.length === 0 ? (
        <LoadingPanel label="Loading articles…" />
      ) : error ? (
        <EmptyState
          icon={Newspaper}
          title="Couldn't load the articles"
          description={error}
          action={
            <Button variant="outline" onClick={refetch}>
              Try again
            </Button>
          }
        />
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row">
            <SearchField
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Search articles"
            />
            <div className="grid grid-cols-2 gap-3 sm:flex">
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger
                  className="bg-white sm:w-40"
                  aria-label="Type of event"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any type</SelectItem>
                  {EVENT_TYPE_LIST.map((type) => (
                    <SelectItem key={type} value={type}>
                      {EVENT_TYPES[type].title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="bg-white sm:w-40" aria-label="Status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any status</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3">
            <ResultCount
              shown={filteredArticles.length}
              total={articles.length}
              noun="articles"
              onClear={
                filtered
                  ? () => {
                      setSearchTerm("");
                      setTypeFilter("all");
                      setStatusFilter("all");
                    }
                  : undefined
              }
            />

            {filteredArticles.length === 0 ? (
              <EmptyState
                icon={Newspaper}
                title={
                  articles.length === 0
                    ? "No articles yet"
                    : "No articles match"
                }
                description={
                  articles.length === 0
                    ? "Write one to tell the story behind an exhibition, conference or workshop."
                    : "Try another search or filter."
                }
                action={articles.length === 0 && newButton}
              />
            ) : (
              <ListPanel>
                {filteredArticles.map((article) => {
                  const { event_type: type, event_slug: slug } = article;
                  const details = [
                    type && EVENT_TYPES[type].label,
                    article.event_title,
                    formatDate(article.published_at ?? article.created_at),
                  ].filter(Boolean);
                  return (
                    <ListRow key={article.id}>
                      <Thumb
                        src={
                          article.featured_image ||
                          normalizeImageUrl(article.event_image)
                        }
                        shape="poster"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          <button
                            type="button"
                            onClick={() => setEditing(article)}
                            className="min-w-0 truncate text-left text-sm font-medium text-ink hover:underline focus-visible:underline focus-visible:outline-none"
                          >
                            {article.title}
                          </button>
                          {article.is_published ? (
                            <StatusBadge tone="success">Published</StatusBadge>
                          ) : (
                            <StatusBadge tone="neutral">Draft</StatusBadge>
                          )}
                        </div>
                        {details.length > 0 && (
                          <p className="mt-1 truncate text-[13px] text-mist">
                            {details.join(" · ")}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center">
                        {article.is_published && type && slug && (
                          <span className="hidden sm:inline-flex">
                            <IconLink
                              label="View on website"
                              icon={ExternalLink}
                              href={eventPath({ type, slug })}
                            />
                          </span>
                        )}
                        <IconAction
                          label="Edit"
                          icon={Pencil}
                          onClick={() => setEditing(article)}
                        />
                        <ConfirmDelete
                          title="Delete this article?"
                          description={
                            <>
                              “{article.title}” will be removed from the website
                              and the admin. This can't be undone.
                            </>
                          }
                          onConfirm={() => handleDelete(article)}
                        />
                      </div>
                    </ListRow>
                  );
                })}
              </ListPanel>
            )}
          </div>
        </>
      )}
    </AdminPage>
  );
};

export default ArticlesManagement;
