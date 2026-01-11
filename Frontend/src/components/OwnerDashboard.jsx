import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

function OwnerDashboard() {
  const navigate = useNavigate();
  
  // Redirect to Kitchen Management page
  useEffect(() => {
    navigate("/kitchen-management", { replace: true });
  }, [navigate]);
  
  // Return null while redirecting to prevent flash of content
  return null;
}

export default OwnerDashboard;
