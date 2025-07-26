import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Trash2, Pause, Mail, Receipt, CreditCard, MapPin } from "lucide-react";
import Navbar from "@/components/ui/navbar";

export default function CustomerDashboard() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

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

  const { data: dashboardData = { customer: null, payments: [] }, isLoading: dashboardLoading } = useQuery({
    queryKey: ["/api/customers/dashboard"],
    retry: false,
    enabled: isAuthenticated && user?.role === 'customer',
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
            <h2 className="text-2xl font-bold text-gray-900 mb-4">No Customer Data Found</h2>
            <p className="text-gray-600 mb-4">
              It looks like you haven't completed your customer registration yet.
            </p>
            <Button onClick={() => window.location.href = '/subscription'}>
              Complete Registration
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const { customer, payments } = dashboardData;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto p-6">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Customer Dashboard</h2>
          <p className="text-gray-600">Manage your subscription and account settings</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Subscription Status Card */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Subscription Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <Badge variant={customer.subscriptionStatus === 'active' ? 'default' : 'secondary'} className="text-sm">
                      {customer.subscriptionStatus}
                    </Badge>
                    <div className="text-sm text-gray-600 mt-1">
                      {customer.subscriptionPlan === 'auto-pay' ? 'Auto-Pay Plan' : 'Manual Pay Plan'}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-semibold">
                      ${customer.subscriptionPlan === 'auto-pay' ? '20.00' : '25.00'}
                    </div>
                    <div className="text-sm text-gray-600">per month + tax</div>
                  </div>
                </div>
                <Separator className="my-4" />
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Next billing date:</span>
                    <span>March 15, 2025</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Payment method:</span>
                    <span>•••• 1234</span>
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap gap-4">
                  <Button variant="outline" size="sm">
                    <CreditCard className="w-4 h-4 mr-2" />
                    Update Payment
                  </Button>
                  <Button variant="outline" size="sm">
                    Change Plan
                  </Button>
                  <Button variant="destructive" size="sm">
                    Cancel Subscription
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Address & Pickup Details */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>
                  <MapPin className="w-5 h-5 inline mr-2" />
                  Pickup Address
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-gray-600 mb-4">
                  <div>{customer.streetAddress}</div>
                  <div>
                    {customer.city}, {customer.state} {customer.zipCode}
                  </div>
                </div>
                <Separator className="my-4" />
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Pickup day:</span>
                    <span>{customer.pickupDay || 'Every Tuesday'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Instructions:</span>
                    <span>{customer.pickupInstructions || 'Leave by door'}</span>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="mt-4">
                  Update Details
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button variant="ghost" className="w-full justify-start">
                    <Pause className="w-4 h-4 mr-3" />
                    Pause Service
                  </Button>
                  <Button variant="ghost" className="w-full justify-start">
                    <Mail className="w-4 h-4 mr-3" />
                    Contact Support
                  </Button>
                  <Button variant="ghost" className="w-full justify-start">
                    <Receipt className="w-4 h-4 mr-3" />
                    View Billing History
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  {payments && payments.length > 0 ? (
                    payments.slice(0, 3).map((payment: any, index: number) => (
                      <div key={payment.id} className="flex justify-between">
                        <span className="text-gray-600">
                          {payment.status === 'succeeded' ? 'Payment processed' : 'Payment failed'}
                        </span>
                        <span className="text-gray-500">
                          {new Date(payment.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="text-gray-500 text-sm">No recent activity</div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
