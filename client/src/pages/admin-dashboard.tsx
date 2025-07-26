import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, Bus, DollarSign, Truck, Settings, UserPlus, Route, BarChart, Cog } from "lucide-react";
import Navbar from "@/components/ui/navbar";

export default function AdminDashboard() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Redirect to home if not authenticated or not admin
  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== 'admin')) {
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
  }, [isAuthenticated, isLoading, user, toast]);

  const { data: stats = { totalCustomers: 0, totalEmployees: 0, monthlyRevenue: 0, totalPickups: 0 }, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/admin/stats"],
    retry: false,
    enabled: isAuthenticated && user?.role === 'admin',
  });

  const { data: customers = [], isLoading: customersLoading } = useQuery({
    queryKey: ["/api/admin/customers"],
    retry: false,
    enabled: isAuthenticated && user?.role === 'admin',
  });

  const { data: employees = [], isLoading: employeesLoading } = useQuery({
    queryKey: ["/api/admin/employees"],
    retry: false,
    enabled: isAuthenticated && user?.role === 'admin',
  });

  const { data: routes = [], isLoading: routesLoading } = useQuery({
    queryKey: ["/api/admin/routes"],
    retry: false,
    enabled: isAuthenticated && user?.role === 'admin',
  });

  if (isLoading || statsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto p-6">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Admin Dashboard</h2>
          <p className="text-gray-600">Manage customers, employees, and operations</p>
        </div>

        {/* KPI Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold">{stats?.totalCustomers || 0}</div>
                  <div className="text-sm text-gray-600">Total Customers</div>
                </div>
                <Users className="text-primary text-2xl" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold">{stats?.totalEmployees || 0}</div>
                  <div className="text-sm text-gray-600">Active Employees</div>
                </div>
                <Bus className="text-secondary text-2xl" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold">${(stats?.monthlyRevenue || 0).toFixed(0)}</div>
                  <div className="text-sm text-gray-600">Monthly Revenue</div>
                </div>
                <DollarSign className="text-success text-2xl" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold">{stats?.totalPickups || 0}</div>
                  <div className="text-sm text-gray-600">Pickups This Month</div>
                </div>
                <Truck className="text-accent text-2xl" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Customer Management */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Recent Customers</CardTitle>
                  <Button variant="ghost" size="sm">View All</Button>
                </div>
              </CardHeader>
              <CardContent>
                {customersLoading ? (
                  <div className="text-center py-4">Loading customers...</div>
                ) : customers && customers.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Customer</TableHead>
                        <TableHead>Plan</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {customers.slice(0, 5).map((customer: any) => (
                        <TableRow key={customer.id}>
                          <TableCell>
                            <div className="font-medium">{customer.streetAddress}</div>
                            <div className="text-sm text-gray-500">{customer.city}, {customer.state}</div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {customer.subscriptionPlan === 'auto-pay' ? 'Auto-Pay' : 'Manual Pay'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={customer.subscriptionStatus === 'active' ? 'default' : 'secondary'}>
                              {customer.subscriptionStatus}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="space-x-2">
                              <Button variant="ghost" size="sm">View</Button>
                              <Button variant="ghost" size="sm">Edit</Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-4 text-gray-500">No customers found</div>
                )}
              </CardContent>
            </Card>

            {/* Route Management */}
            <Card className="mt-6">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Today's Routes</CardTitle>
                  <Button size="sm">
                    <Route className="w-4 h-4 mr-2" />
                    Generate Routes
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {routesLoading ? (
                  <div className="text-center py-4">Loading routes...</div>
                ) : routes && routes.length > 0 ? (
                  <div className="space-y-3">
                    {routes.map((route: any) => (
                      <div key={route.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                        <div>
                          <div className="font-medium">{route.name}</div>
                          <div className="text-sm text-gray-600">
                            {route.employeeId ? 'Assigned' : 'Unassigned'}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm">{route.totalAddresses} addresses</div>
                          <Badge variant={
                            route.status === 'completed' ? 'default' :
                            route.status === 'in-progress' ? 'secondary' : 'outline'
                          }>
                            {route.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 text-gray-500">No routes for today</div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Admin Actions Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button variant="ghost" className="w-full justify-start">
                    <UserPlus className="w-4 h-4 mr-3" />
                    Add New Customer
                  </Button>
                  <Button variant="ghost" className="w-full justify-start">
                    <Bus className="w-4 h-4 mr-3" />
                    Manage Employees
                  </Button>
                  <Button variant="ghost" className="w-full justify-start">
                    <Route className="w-4 h-4 mr-3" />
                    Route Optimization
                  </Button>
                  <Button variant="ghost" className="w-full justify-start">
                    <BarChart className="w-4 h-4 mr-3" />
                    View Reports
                  </Button>
                  <Button variant="ghost" className="w-full justify-start">
                    <Cog className="w-4 h-4 mr-3" />
                    System Settings
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>System Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Payment Processing</span>
                    <Badge className="bg-success/10 text-success">Online</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Route Generation</span>
                    <Badge className="bg-success/10 text-success">Active</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Email Notifications</span>
                    <Badge className="bg-success/10 text-success">Running</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">New customer signup</span>
                    <span className="text-gray-500">5 min ago</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Route completed</span>
                    <span className="text-gray-500">12 min ago</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Payment processed</span>
                    <span className="text-gray-500">18 min ago</span>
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
