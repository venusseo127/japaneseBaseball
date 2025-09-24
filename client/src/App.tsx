
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import Teams from "@/pages/Teams";
import Players from "@/pages/Players";
import Schedule from "@/pages/Schedule";
import Statistics from "@/pages/Statistics";
import Messages from "@/pages/Messages";
import Scorekeeping from "@/pages/Scorekeeping";
import AppShell from "@/components/layout/AppShell";
import LoginPage from "@/components/auth/LoginPage";
import { useEffect, useState } from "react";
import { User } from "@/types";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/teams" component={Teams} />
      <Route path="/players" component={Players} />
      <Route path="/schedule" component={Schedule} />
      <Route path="/statistics" component={Statistics} />
      <Route path="/messages" component={Messages} />
      <Route path="/scorekeeping" component={Scorekeeping} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const { currentUser } = useAuth();
  const [wsConnected, setWsConnected] = useState(false);
  
  useEffect(() => {
    // Setup WebSocket connection
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const socket = new WebSocket(wsUrl);
    
    socket.onopen = () => {
      console.log("WebSocket connected");
      setWsConnected(true);
    };
    
    socket.onclose = () => {
      console.log("WebSocket disconnected");
      setWsConnected(false);
    };
    
    return () => {
      socket.close();
    };
  }, []);

  if (!currentUser) {
    return <LoginPage />;
  }

  const userForApp: User = {
    id: currentUser.uid,
    name: currentUser.displayName || currentUser.email || "User",
    role: "coach",
    team: "Tokyo Eagles Youth Baseball Team",
    avatar: currentUser.photoURL || ""
  };

  return (
    <AppShell currentUser={userForApp}>
      <Router />
    </AppShell>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <LanguageProvider>
          <AppContent />
          <Toaster />
        </LanguageProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
