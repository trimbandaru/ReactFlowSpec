import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Sparkles, Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function AIQuery() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<{ answer: string; data: any } | null>(null);

  const queryMutation = useMutation({
    mutationFn: async (q: string) => {
      const res = await apiRequest('POST', '/api/query', { query: q });
      return await res.json();
    },
    onSuccess: (data) => {
      setResult(data);
    },
  });

  const handleSearch = () => {
    if (query.trim()) {
      queryMutation.mutate(query);
    }
  };

  const suggestedQueries = [
    "How many jobs are in the system?",
    "Show available technicians",
    "Show available slots",
    "Show critical priority jobs",
    "Which parts are out of stock?",
    "Who is the best performing technician?",
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">AI Query Interface</h1>
        <p className="text-muted-foreground">Ask natural language questions about your operations</p>
      </div>

      <Card className="p-6">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Ask anything about your jobs, technicians, or performance..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="pl-10"
              data-testid="input-ai-query"
              disabled={queryMutation.isPending}
            />
          </div>
          <Button 
            onClick={handleSearch} 
            data-testid="button-search"
            disabled={queryMutation.isPending}
          >
            {queryMutation.isPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4 mr-2" />
            )}
            Ask AI
          </Button>
        </div>
      </Card>

      <div>
        <h3 className="text-sm font-medium mb-3">Suggested Queries</h3>
        <div className="flex flex-wrap gap-2">
          {suggestedQueries.map((q) => (
            <Button
              key={q}
              variant="outline"
              size="sm"
              onClick={() => {
                setQuery(q);
                queryMutation.mutate(q);
              }}
              data-testid={`button-suggestion-${q.split(' ').slice(0, 2).join('-').toLowerCase()}`}
              disabled={queryMutation.isPending}
            >
              {q}
            </Button>
          ))}
        </div>
      </div>

      {result && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Answer</h3>
          <p className="text-base mb-4">{result.answer}</p>
          
          {result.data && Array.isArray(result.data) && result.data.length > 0 && (
            <div className="mt-4">
              <h4 className="text-sm font-medium mb-2">Details</h4>
              <div className="space-y-2">
                {result.data.map((item: any, idx: number) => (
                  <div key={idx} className="text-sm p-2 border rounded">
                    {item.name || item.jobId || item.slotId || JSON.stringify(item)}
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
