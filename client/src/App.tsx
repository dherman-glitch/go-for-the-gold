import { Switch, Route, Router } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";
import { useAuth } from "./lib/auth";
import LoginPage from "./pages/login";
import RegisterPage from "./pages/register";
import StudentDashboard from "./pages/student-dashboard";
import CompanyDashboard from "./pages/company-dashboard";
import AdminDashboard from "./pages/admin-dashboard";
import AdminSetupPage from "./pages/admin-setup";
import NotFound from "./pages/not-found";

function AppRoutes() {
  const { user } = useAuth();

  if (!user) {
    return (
      <Switch>
        <Route path="/" component={LoginPage} />
        <Route path="/login" component={LoginPage} />
        <Route path="/register" component={RegisterPage} />
        <Route path="/admin-setup" component={AdminSetupPage} />
        <Route component={LoginPage} />
      </Switch>
    );
  }

  if (user.role === "student") {
    return (
      <Switch>
        <Route path="/" component={StudentDashboard} />
        <Route path="/student/:tab?" component={StudentDashboard} />
        <Route component={StudentDashboard} />
      </Switch>
    );
  }

  if (user.role === "company") {
    return (
      <Switch>
        <Route path="/" component={CompanyDashboard} />
        <Route path="/company/:tab?" component={CompanyDashboard} />
        <Route component={CompanyDashboard} />
      </Switch>
    );
  }

  if (user.role === "admin") {
    return (
      <Switch>
        <Route path="/" component={AdminDashboard} />
        <Route path="/admin/:tab?" component={AdminDashboard} />
        <Route component={AdminDashboard} />
      </Switch>
    );
  }

  return <NotFound />;
}

export default function App() {
  return (
    <Router hook={useHashLocation}>
      <AppRoutes />
    </Router>
  );
}
