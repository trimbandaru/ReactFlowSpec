import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Sparkles } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function AIQuery() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any>(null);

  //todo: remove mock functionality
  const handleSearch = () => {
    console.log('Searching for:', query);
    
    setResults({
      type: "jobs",
      title: query || "Recent jobs",
      data: [
        {
          jobId: "MRO-2024-001",
          type: "Engine Overhaul",
          status: "Ready",
          priority: "Critical",
          duration: "8h",
        },
        {
          jobId: "MRO-2024-003",
          type: "Landing Gear",
          status: "Assigned",
          priority: "Medium",
          duration: "3h",
        },
        {
          jobId: "MRO-2024-005",
          type: "Cabin Pressure",
          status: "Completed",
          priority: "Medium",
          duration: "1.5h",
        },
      ],
    });
  };

  //todo: remove mock functionality
  const suggestedQueries = [
    "Show jobs completed on time last week",
    "Show technicians who finish early",
    "Show jobs waiting for parts",
    "Show slot usage last 7 days",
    "Show critical priority jobs",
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
            />
          </div>
          <Button onClick={handleSearch} data-testid="button-search">
            <Sparkles className="h-4 w-4 mr-2" />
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
                setTimeout(handleSearch, 100);
              }}
              data-testid={`button-suggestion-${q.split(' ').slice(0, 2).join('-').toLowerCase()}`}
            >
              {q}
            </Button>
          ))}
        </div>
      </div>

      {results && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">{results.title}</h3>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Job ID</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Duration</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.data.map((row: any) => (
                <TableRow key={row.jobId}>
                  <TableCell className="font-mono">{row.jobId}</TableCell>
                  <TableCell>{row.type}</TableCell>
                  <TableCell>{row.status}</TableCell>
                  <TableCell>{row.priority}</TableCell>
                  <TableCell>{row.duration}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
