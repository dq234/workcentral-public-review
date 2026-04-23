import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAdvancedSupport } from '@/hooks/support/useAdvancedSupport';

const TicketManagementBoard = () => {
  const { useAdvancedTickets } = useAdvancedSupport();
  const { data: tickets, isLoading } = useAdvancedTickets();

  if (isLoading) {
    return <div>Loading tickets...</div>;
  }

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Ticket Management Board</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {tickets?.map((ticket: any) => (
              <Card key={ticket.id}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold">{ticket.subject}</h3>
                      <p className="text-sm text-muted-foreground">
                        Ticket #{ticket.ticket_number}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Category: {ticket.category}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Priority: {ticket.priority}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Date: {new Date(ticket.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge variant={ticket.status === 'resolved' ? 'default' : 'secondary'}>
                      {ticket.status}
                    </Badge>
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

export default TicketManagementBoard;