import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Network, Users, Building2, Star } from 'lucide-react';

interface RelationshipMapProps {
  contactId?: string;
}

const RelationshipMap: React.FC<RelationshipMapProps> = ({ contactId }) => {
  // No relationship data available yet — populated when relationship mapping is configured
  const relationships: { id: string; name: string; company: string; relationship_type: string; strength: number; mutual_connections: number }[] = [];

  const getRelationshipBadgeVariant = (type: string) => {
    switch (type) {
      case 'manager': return 'default';
      case 'colleague': return 'secondary';
      case 'partner': return 'outline';
      default: return 'secondary';
    }
  };

  const getStrengthColor = (strength: number) => {
    if (strength >= 80) return 'text-green-600';
    if (strength >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Network className="w-5 h-5" />
            Relationship Network
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Total Connections</p>
                    <p className="text-2xl font-bold">{relationships.length}</p>
                  </div>
                  <Users className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Avg Strength</p>
                    <p className="text-2xl font-bold">
                      {Math.round(relationships.reduce((acc, r) => acc + r.strength, 0) / relationships.length)}%
                    </p>
                  </div>
                  <Star className="w-8 h-8 text-yellow-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Companies</p>
                    <p className="text-2xl font-bold">
                      {new Set(relationships.map(r => r.company)).size}
                    </p>
                  </div>
                  <Building2 className="w-8 h-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-3">
            <h3 className="text-lg font-semibold">Key Relationships</h3>
            {relationships.map((relationship) => (
              <Card key={relationship.id} className="p-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{relationship.name}</h4>
                      <Badge variant={getRelationshipBadgeVariant(relationship.relationship_type)}>
                        {relationship.relationship_type}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{relationship.company}</p>
                    <p className="text-xs text-muted-foreground">
                      {relationship.mutual_connections} mutual connections
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-medium ${getStrengthColor(relationship.strength)}`}>
                      {relationship.strength}% strength
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <div className="flex gap-2 pt-4">
            <Button variant="outline" size="sm">
              <Network className="w-4 h-4 mr-2" />
              Map Network
            </Button>
            <Button variant="outline" size="sm">
              <Users className="w-4 h-4 mr-2" />
              Find Connections
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RelationshipMap;