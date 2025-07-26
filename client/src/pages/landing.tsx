import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Trash2, Calendar, DoorOpen, Truck, Check, Users, Bus, Cog } from "lucide-react";
import CustomerSignupForm from "@/components/forms/customer-signup-form";
import EmployeeSignupForm from "@/components/forms/employee-signup-form";

export default function Landing() {
  const [customerDialogOpen, setCustomerDialogOpen] = useState(false);
  const [employeeDialogOpen, setEmployeeDialogOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <Trash2 className="text-primary text-2xl mr-2" />
                <h1 className="text-xl font-bold text-gray-900">The Evening Trash</h1>
              </div>
            </div>
            <nav className="hidden md:flex space-x-8">
              <a href="#how-it-works" className="text-gray-600 hover:text-primary transition-colors">How It Works</a>
              <a href="#pricing" className="text-gray-600 hover:text-primary transition-colors">Pricing</a>
              <a href="#coverage" className="text-gray-600 hover:text-primary transition-colors">Coverage</a>
              <a href="#employees" className="text-gray-600 hover:text-primary transition-colors">For Employees</a>
            </nav>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={() => window.location.href = '/api/login'}>
                Login
              </Button>
              <Dialog open={customerDialogOpen} onOpenChange={setCustomerDialogOpen}>
                <DialogTrigger asChild>
                  <Button>Get Started</Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Start Your Subscription</DialogTitle>
                  </DialogHeader>
                  <CustomerSignupForm onSuccess={() => setCustomerDialogOpen(false)} />
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary to-blue-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-6">Door-to-Dumpster Trash Service</h1>
              <p className="text-xl mb-8 text-blue-100">
                Skip the walk to the dumpster. We'll pick up your trash from your doorstep for just $5 per week.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Dialog open={customerDialogOpen} onOpenChange={setCustomerDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="lg" className="bg-white text-primary hover:bg-gray-100">
                      Start Subscription
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Start Your Subscription</DialogTitle>
                    </DialogHeader>
                    <CustomerSignupForm onSuccess={() => setCustomerDialogOpen(false)} />
                  </DialogContent>
                </Dialog>
                <Dialog open={employeeDialogOpen} onOpenChange={setEmployeeDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="lg" variant="outline" className="border-2 border-white text-white hover:bg-white hover:text-primary">
                      Join as Worker
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Join Our Team</DialogTitle>
                    </DialogHeader>
                    <EmployeeSignupForm onSuccess={() => setEmployeeDialogOpen(false)} />
                  </DialogContent>
                </Dialog>
              </div>
            </div>
            <div className="hidden md:block">
              <img 
                src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=600" 
                alt="Modern residential building exterior" 
                className="rounded-xl shadow-2xl w-full h-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-xl text-gray-600">Simple, reliable trash pickup service</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="text-primary text-2xl" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Subscribe</h3>
              <p className="text-gray-600">
                Choose your plan and set up your pickup schedule. $20/month with auto-pay or $25/month manual.
              </p>
            </div>
            <div className="text-center">
              <div className="bg-secondary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <DoorOpen className="text-secondary text-2xl" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Place Outside</h3>
              <p className="text-gray-600">
                Leave your trash outside your door on pickup days. No need to walk to the dumpster.
              </p>
            </div>
            <div className="text-center">
              <div className="bg-accent/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Truck className="text-accent text-2xl" />
              </div>
              <h3 className="text-xl font-semibold mb-2">We Handle It</h3>
              <p className="text-gray-600">
                Our team picks up and delivers your trash to your building's dumpster safely and reliably.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Simple, Transparent Pricing</h2>
            <p className="text-xl text-gray-600">Choose the plan that works for you</p>
          </div>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="text-center">
                  <h3 className="text-2xl font-bold mb-2">Auto-Pay Plan</h3>
                  <div className="text-4xl font-bold text-primary mb-2">$20</div>
                  <p className="text-gray-600 font-normal">per month + tax</p>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center">
                    <Check className="text-success mr-3 w-5 h-5" />
                    Weekly trash pickup
                  </li>
                  <li className="flex items-center">
                    <Check className="text-success mr-3 w-5 h-5" />
                    Automatic billing
                  </li>
                  <li className="flex items-center">
                    <Check className="text-success mr-3 w-5 h-5" />
                    No contract required
                  </li>
                  <li className="flex items-center">
                    <Check className="text-success mr-3 w-5 h-5" />
                    Cancel anytime
                  </li>
                </ul>
                <Dialog open={customerDialogOpen} onOpenChange={setCustomerDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="w-full">Choose Auto-Pay</Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Start Your Subscription</DialogTitle>
                    </DialogHeader>
                    <CustomerSignupForm onSuccess={() => setCustomerDialogOpen(false)} />
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>

            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="text-center">
                  <h3 className="text-2xl font-bold mb-2">Manual Pay Plan</h3>
                  <div className="text-4xl font-bold text-gray-900 mb-2">$25</div>
                  <p className="text-gray-600 font-normal">per month + tax</p>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center">
                    <Check className="text-success mr-3 w-5 h-5" />
                    Weekly trash pickup
                  </li>
                  <li className="flex items-center">
                    <Check className="text-success mr-3 w-5 h-5" />
                    Manual billing
                  </li>
                  <li className="flex items-center">
                    <Check className="text-success mr-3 w-5 h-5" />
                    No contract required
                  </li>
                  <li className="flex items-center">
                    <Check className="text-success mr-3 w-5 h-5" />
                    Cancel anytime
                  </li>
                </ul>
                <Dialog open={customerDialogOpen} onOpenChange={setCustomerDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="secondary" className="w-full">Choose Manual Pay</Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Start Your Subscription</DialogTitle>
                    </DialogHeader>
                    <CustomerSignupForm onSuccess={() => setCustomerDialogOpen(false)} />
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
