import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

export default function Navbar() {
  const { user, isAuthenticated } = useAuth();

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  return (
    <header className="bg-white border-b border-gray-200 px-4 py-4">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex items-center">
          <Trash2 className="text-primary text-xl mr-2" />
          <h1 className="text-xl font-bold">
            {user?.role === 'admin' ? 'Admin Portal' :
             user?.role === 'employee' ? 'Employee Portal' :
             'The Evening Trash'}
          </h1>
        </div>
        <div className="flex items-center space-x-4">
          {isAuthenticated && user && (
            <>
              <span className="text-sm text-gray-600">
                Welcome, {user.firstName || 'User'}
              </span>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                Logout
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
