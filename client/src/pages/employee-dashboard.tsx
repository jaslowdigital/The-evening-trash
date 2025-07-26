import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Truck, MapPin, Clock, DollarSign, FileText, Building, Mail } from "lucide-react";
import Navbar from "@/components/ui/navbar";

export default function EmployeeDashboard() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: dashboardData = { employee: null, todaysRoutes: [] }, isLoading: dashboardLoading } = useQuery({
    queryKey: ["/api/employees/dashboard"],
    retry: false,
    enabled: isAuthenticated && user?.role === 'employee',
  });

  if (isLoading || dashboardLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto p-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Employee Dashboard</h2>
            <p className="text-gray-600">Loading your employee data...</p>
          </div>
        </div>
      </div>
    );
  }

  const { employee, todaysRoutes } = dashboardData;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto p-6">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Employee Dashboard</h2>
          <p className="text-gray-600">Manage your routes and track earnings</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Today's Routes */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Today's Routes</CardTitle>
                  <span className="text-sm text-gray-600">
                    {new Date().toLocaleDateString()}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                {todaysRoutes && todaysRoutes.length > 0 ? (
                  <div className="space-y-4">
                    {todaysRoutes.map((route: any) => (
                      <div key={route.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="font-semibold">{route.name}</h4>
                            <p className="text-sm text-gray-600">
                              {route.totalAddresses} pickup addresses
                            </p>
                          </div>
                          <Badge variant={
                            route.status === 'completed' ? 'default' :
                            route.status === 'in-progress' ? 'secondary' : 'outline'
                          }>
                            {route.status === 'in-progress' ? 'In Progress' : 
                             route.status === 'completed' ? 'Completed' : 'Pending'}
                          </Badge>
                        </div>
                        <div className="text-sm text-gray-600 mb-3 space-y-1">
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 mr-2" />
                            Estimated time: {route.estimatedDuration || 45} minutes
                          </div>
                          <div className="flex items-center">
                            <DollarSign className="w-4 h-4 mr-2" />
                            Earnings: ${route.earnings}
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <Button variant="ghost" size="sm">
                            <MapPin className="w-4 h-4 mr-2" />
                            View Route Details
                          </Button>
                          {route.status === 'pending' && (
                            <Button size="sm">
                              Start Route
                            </Button>
                          )}
                          {route.status === 'in-progress' && (
                            <Button variant="secondary" size="sm">
                              Mark Complete
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Truck className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>No routes assigned for today</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Account Setup */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Account Setup</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <div className="flex items-center">
                      <FileText className="w-5 h-5 mr-3 text-success" />
                      <span className="font-medium">W-9 Form</span>
                    </div>
                    <Badge variant={employee.w9Status === 'approved' ? 'default' : 'secondary'}>
                      {employee.w9Status === 'approved' ? 'Complete' : 
                       employee.w9Status === 'submitted' ? 'Submitted' : 'Pending'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <div className="flex items-center">
                      <Building className="w-5 h-5 mr-3 text-warning" />
                      <span className="font-medium">Banking Information</span>
                    </div>
                    <Badge variant={employee.bankingStatus === 'verified' ? 'default' : 'secondary'}>
                      {employee.bankingStatus === 'verified' ? 'Verified' :
                       employee.bankingStatus === 'setup' ? 'Submitted' : 'Setup Required'}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Earnings Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Earnings Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="text-2xl font-bold text-secondary">
                      ${(employee.totalEarnings || 0).toFixed(2)}
                    </div>
                    <div className="text-sm text-gray-600">Total Earnings</div>
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Routes completed:</span>
                      <span>{employee.routesCompleted || 0}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Rating:</span>
                      <span>{employee.rating || '5.0'}/5</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Next payout:</span>
                      <span>March 15</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button variant="ghost" className="w-full justify-start">
                    <Building className="w-4 h-4 mr-3" />
                    Update Banking Info
                  </Button>
                  <Button variant="ghost" className="w-full justify-start">
                    <FileText className="w-4 h-4 mr-3" />
                    Download W-9
                  </Button>
                  <Button variant="ghost" className="w-full justify-start">
                    <Mail className="w-4 h-4 mr-3" />
                    Contact Support
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">On-time rate:</span>
                    <span className="text-sm font-medium">98%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Customer rating:</span>
                    <span className="text-sm font-medium">{employee.rating || '5.0'}/5</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Routes this month:</span>
                    <span className="text-sm font-medium">{employee.routesCompleted || 0}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
