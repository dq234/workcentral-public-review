
import React from "react";
import { useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const WorkspaceDetails = () => {
  const { type, id } = useParams<{ type: string; id: string }>();

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Workspace Details</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>{type} Workspace #{id}</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Details for this workspace will appear here.</p>
          <div className="mt-4">
            <strong>Type:</strong> {type}<br />
            <strong>ID:</strong> {id}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default WorkspaceDetails;
