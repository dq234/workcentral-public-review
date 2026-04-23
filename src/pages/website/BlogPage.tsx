import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Calendar, User, ArrowRight, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from 'react-router-dom';
import { usePublishedPosts, useBlogCategories, useNewsletterSubscribe } from '@/hooks/useBlog';

const PAGE_SIZE = 9;

const BlogPage = () => {
  const [activeCategory, setActiveCategory] = useState<string | undefined>();
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data: categories = [] } = useBlogCategories();
  const { data, isLoading } = usePublishedPosts({
    categorySlug: activeCategory,
    search: debouncedSearch,
    page,
    pageSize: PAGE_SIZE,
  });

  const posts = data?.posts ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  // Newsletter
  const [email, setEmail] = useState('');
  const subscribe = useNewsletterSubscribe();

  // Debounced search
  const searchTimeoutRef = React.useRef<ReturnType<typeof setTimeout>>();
  const handleSearch = (val: string) => {
    setSearchQuery(val);
    clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => {
      setDebouncedSearch(val);
      setPage(1);
    }, 400);
  };

  const handleCategoryClick = (slug?: string) => {
    setActiveCategory(slug);
    setPage(1);
  };

  return (
    <>
      <Helmet>
        <title>WorkCentral Blog — Workspace & Business Insights</title>
        <meta name="description" content="Stay updated with the latest insights on workspace solutions, business setup, remote work, and entrepreneurship in Nigeria." />
        <link rel="canonical" href="https://workcentral.io/blog" />
        <meta property="og:title" content="WorkCentral Blog — Workspace & Business Insights" />
        <meta property="og:description" content="Stay updated with the latest insights on workspace solutions and business trends." />
        <meta property="og:url" content="https://workcentral.io/blog" />
        <meta property="og:type" content="website" />
      </Helmet>

      <div className="min-h-screen bg-background">
        {/* Hero */}
        <section className="bg-gradient-to-br from-primary/90 to-primary py-20">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-primary-foreground">WorkCentral Blog</h1>
            <p className="text-lg text-primary-foreground/80 max-w-2xl mx-auto mb-8">
              Insights, trends, and expert advice on workspace solutions, business setup, and entrepreneurship in Nigeria.
            </p>
            <div className="max-w-md mx-auto relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search articles…"
                className="pl-10 bg-background"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="py-6 border-b bg-muted/30">
          <div className="container mx-auto px-4 flex flex-wrap gap-2 justify-center">
            <Button
              variant={!activeCategory ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleCategoryClick(undefined)}
            >
              All
            </Button>
            {categories.map((c) => (
              <Button
                key={c.id}
                variant={activeCategory === c.slug ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleCategoryClick(c.slug)}
              >
                {c.name}
              </Button>
            ))}
          </div>
        </section>

        {/* Posts grid */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Card key={i}>
                    <CardHeader>
                      <Skeleton className="h-4 w-20 mb-2" />
                      <Skeleton className="h-6 w-full" />
                      <Skeleton className="h-4 w-full mt-2" />
                    </CardHeader>
                    <CardContent><Skeleton className="h-10 w-full" /></CardContent>
                  </Card>
                ))}
              </div>
            ) : posts.length === 0 ? (
              <p className="text-center text-muted-foreground py-20 text-lg">No articles found.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {posts.map((post) => (
                  <Link key={post.id} to={`/blog/${post.slug}`} className="group">
                    <Card className="h-full hover:shadow-lg transition-shadow">
                      {post.featured_image && (
                        <div className="h-48 overflow-hidden rounded-t-lg">
                          <img
                            src={post.featured_image}
                            alt={post.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                          />
                        </div>
                      )}
                      <CardHeader>
                        <div className="flex items-center gap-2 mb-2">
                          {post.category && (
                            <Badge variant="secondary" style={{ backgroundColor: post.category.color ?? undefined }} className="text-xs text-white">
                              {post.category.name}
                            </Badge>
                          )}
                          <span className="text-xs text-muted-foreground">{post.read_time_minutes} min read</span>
                        </div>
                        <CardTitle className="text-lg group-hover:text-primary transition-colors line-clamp-2">
                          {post.title}
                        </CardTitle>
                        <CardDescription className="line-clamp-3">{post.excerpt}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <User className="h-3.5 w-3.5" />
                            <span>{post.author_name}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            <span>{post.published_at ? new Date(post.published_at).toLocaleDateString() : ''}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-4 mt-12">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
                  <ChevronLeft className="h-4 w-4 mr-1" /> Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {page} of {totalPages}
                </span>
                <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>
                  Next <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            )}
          </div>
        </section>

        {/* Newsletter */}
        <section className="py-20 bg-primary text-primary-foreground">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">Stay Updated</h2>
            <p className="text-lg opacity-80 mb-8">Subscribe to our newsletter for the latest workspace insights and business tips.</p>
            <form
              className="max-w-md mx-auto flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (email) subscribe.mutate(email, { onSuccess: () => setEmail('') });
              }}
            >
              <Input
                type="email"
                required
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-background text-foreground"
              />
              <Button type="submit" variant="secondary" disabled={subscribe.isPending}>
                {subscribe.isPending ? 'Subscribing…' : 'Subscribe'}
              </Button>
            </form>
          </div>
        </section>
      </div>
    </>
  );
};

export default BlogPage;
