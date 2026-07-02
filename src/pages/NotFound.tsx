import { Link } from "react-router-dom";
import { AlertTriangle } from "lucide-react";
import { Button } from "../components/ui/Button";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-4">
      <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mb-8 border border-red-500/20">
        <AlertTriangle className="h-10 w-10 text-red-500" />
      </div>
      <h1 className="text-6xl font-bold text-slate-900 dark:text-white mb-4">404</h1>
      <h2 className="text-2xl font-medium text-slate-700 dark:text-slate-300 mb-6">Page Not Found</h2>
      <p className="text-slate-400 dark:text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-8">
        The page you are looking for doesn't exist or has been moved. 
        Please check the URL or return to the dashboard.
      </p>
      <Link to="/">
        <Button size="lg">Return Home</Button>
      </Link>
    </div>
  );
}
