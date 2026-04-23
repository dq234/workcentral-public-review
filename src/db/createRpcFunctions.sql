
-- Create function to update visitor session page
CREATE OR REPLACE FUNCTION update_visitor_session_page(
  p_session_id UUID,
  p_current_page TEXT
)
RETURNS VOID AS $$
BEGIN
  UPDATE visitor_sessions 
  SET current_page = p_current_page
  WHERE id = p_session_id;
END;
$$ LANGUAGE plpgsql;

-- Create function to update visitor session status
CREATE OR REPLACE FUNCTION update_visitor_session_status(
  p_session_id UUID,
  p_is_active BOOLEAN,
  p_session_end TIMESTAMP WITH TIME ZONE
)
RETURNS VOID AS $$
BEGIN
  UPDATE visitor_sessions 
  SET 
    is_active = p_is_active,
    session_end = p_session_end
  WHERE id = p_session_id;
END;
$$ LANGUAGE plpgsql;
