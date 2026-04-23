import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAdvancedSupport } from '@/hooks/support/useAdvancedSupport';

const KnowledgeBaseIntelligence = () => {
  const { useKnowledgeArticles } = useAdvancedSupport();
  const { data: articles, isLoading } = useKnowledgeArticles();

  if (isLoading) {
    return <div>Loading knowledge articles...</div>;
  }

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Knowledge Base Intelligence</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {articles?.map((article: any) => (
              <Card key={article.id}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold">{article.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        Status: {article.status}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Views: {article.views}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Likes: {article.likes} | Dislikes: {article.dislikes}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Date: {new Date(article.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )) || []}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default KnowledgeBaseIntelligence;