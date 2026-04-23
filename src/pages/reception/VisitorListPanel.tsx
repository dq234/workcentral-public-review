import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useReceptionData } from "@/hooks/useReceptionData";

interface VisitorListPanelProps {
  refreshKey?: number;
}

const VISITOR_STATUS_COLORS: Record<string, string> = {
  checked_in: "bg-blue-100 text-blue-700",
  checked_out: "bg-gray-100 text-gray-700",
  expected: "bg-yellow-100 text-yellow-700",
  cancelled: "bg-red-100 text-red-700"
};

const VisitorListPanel: React.FC<VisitorListPanelProps> = ({ refreshKey }) => {
  const { visitors = [], isLoading, checkOutVisitor, getActiveVisitors } = useReceptionData();
  
  const activeVisitors = getActiveVisitors();

  return (
    <div className="bg-white rounded-lg shadow mb-6 p-6 border">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold text-lg">Active Visitors ({activeVisitors.length})</h2>
      </div>
      {isLoading ? (
        <div className="text-muted-foreground">Loading...</div>
      ) : activeVisitors.length === 0 ? (
        <div className="text-muted-foreground">No visitors currently checked in.</div>
      ) : (
        <table className="w-full text-left text-sm">
          <thead>
            <tr>
              <th className="py-1">Name</th>
              <th className="py-1">Company</th>
              <th className="py-1">Type</th>
              <th className="py-1">Host</th>
              <th className="py-1">Status</th>
              <th className="py-1">Check-In</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {activeVisitors.map((visitor) => (
              <tr key={visitor.id} className="border-t">
                <td>
                  <div className="flex items-center gap-2">
                    {visitor.photo_url ? (
                       <img
                         src={visitor.photo_url}
                         alt="Visitor photo"
                         className="w-8 h-8 rounded-full object-cover border"
                       />
                    ) : (
                      <span className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-400">
                        {visitor.first_name.charAt(0)}{visitor.last_name.charAt(0)}
                      </span>
                    )}
                    <div>
                      <span className="font-medium">{visitor.first_name} {visitor.last_name}</span>
                    </div>
                  </div>
                </td>
                <td>{visitor.company || "-"}</td>
                <td>
                  <span className="capitalize">
                    {visitor.visitor_type?.replace("_", " ") || ""}
                  </span>
                </td>
                <td>{visitor.host_name || "-"}</td>
                <td>
                  <span className={`px-2 py-0.5 rounded ${VISITOR_STATUS_COLORS[visitor.status] || "bg-gray-100"}`}>
                    {visitor.status?.replace("_", " ")}
                  </span>
                </td>
                <td>
                  {visitor.check_in_time ? 
                    new Date(visitor.check_in_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
                    : "-"
                  }
                </td>
                <td>
                  {visitor.status === "checked_in" && (
                    <Button size="sm" onClick={() => checkOutVisitor(visitor.id)}>
                      Check-out
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default VisitorListPanel;
