import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import { useAuth } from "./hooks/use-auth";
import AppRoutes from "./routes";
import Logo from "./components/logo";
import { Spinner } from "./components/ui/spinner";
import { isAuthRoute } from "./routes/routes";

function App() {
  const { pathname } = useLocation();
  const { user, isAuthStatus, isAuthStatusLoading } = useAuth();

  const isAuth = isAuthRoute(pathname);

  useEffect(() => {
    if (isAuth) return;

    isAuthStatus();
  }, [isAuth, isAuthStatus]);

  if (isAuthStatusLoading && !user) {
    return (
      <div className="flex h-screen flex-col items-center justify-center">
        <Logo imgClass="size-20" showText={false} />
        <Spinner className="h-6 w-6" />
      </div>
    );
  }

  return <AppRoutes />;
}

export default App;