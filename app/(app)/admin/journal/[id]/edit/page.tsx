import JournalArticleEditor from "@/components/journal/admin/JournalArticleEditor";

interface EditJournalArticlePageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditJournalArticlePage({
  params,
}: EditJournalArticlePageProps) {
  const { id } = await params;

  return <JournalArticleEditor articleId={id} />;
}