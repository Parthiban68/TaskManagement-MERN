import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./context/ToastContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { TaskProvider } from "./context/TaskContext";
import { AppShell } from "./components/layout/AppShell";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ProjectWorkspace from "./pages/ProjectWorkspace";
import Inbox from "./pages/Inbox";
import Automation from "./pages/Automation";
import Team from "./pages/Team";
import Settings from "./pages/Settings";
import Help from "./pages/Help";
import NotFound from "./pages/NotFound";

function Protected() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <AppShell />;
}

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <TaskProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />

                <Route element={<Protected />}>
                  <Route path="/" element={<ProjectWorkspace />} />
                  <Route path="/inbox" element={<Inbox />} />
                  <Route path="/automation" element={<Automation />} />
                  <Route path="/team" element={<Team />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="/help" element={<Help />} />

                  <Route path="/tasks" element={<Navigate to="/?view=list" replace />} />
                  <Route path="/calendar" element={<Navigate to="/?view=calendar" replace />} />
                  <Route path="/today" element={<Navigate to="/?view=list" replace />} />
                  <Route path="/upcoming" element={<Navigate to="/?view=list" replace />} />
                  <Route path="/important" element={<Navigate to="/?view=list" replace />} />
                  <Route path="/in-progress" element={<Navigate to="/?view=list" replace />} />
                  <Route path="/completed" element={<Navigate to="/?view=list" replace />} />
                </Route>

                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </TaskProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
