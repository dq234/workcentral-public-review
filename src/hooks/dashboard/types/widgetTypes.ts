
export interface Widget {
  id: string;
  title: string;
  widget_type: string;
  configuration: Record<string, any>;
  position: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
  is_active: boolean;
  user_id: string;
  workspace_id?: string;
}

export interface WidgetInsert {
  title: string;
  widget_type: string;
  configuration: Record<string, any>;
  position: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
  is_active?: boolean;
  workspace_id?: string;
}

export interface WidgetUpdate {
  id: string;
  title?: string;
  widget_type?: string;
  configuration?: Record<string, any>;
  position?: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
  is_active?: boolean;
  workspace_id?: string;
}
