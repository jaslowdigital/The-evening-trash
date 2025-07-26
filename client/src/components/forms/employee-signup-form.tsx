import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertEmployeeSchema } from "@shared/schema";

const employeeFormSchema = insertEmployeeSchema.extend({
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  streetAddress: z.string().min(1, "Street address is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(2, "State is required"),
  zipCode: z.string().min(5, "ZIP code is required"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
}).omit({
  ssn: true,
  bankAccountNumber: true,
  bankRoutingNumber: true,
  bankName: true,
});

type EmployeeFormData = z.infer<typeof employeeFormSchema>;

interface EmployeeSignupFormProps {
  onSuccess?: () => void;
}

export default function EmployeeSignupForm({ onSuccess }: EmployeeSignupFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<EmployeeFormData>({
    resolver: zodResolver(employeeFormSchema),
    defaultValues: {},
  });

  const createEmployee = useMutation({
    mutationFn: async (data: EmployeeFormData) => {
      // Convert dateOfBirth string to Date object
      const employeeData = {
        ...data,
        dateOfBirth: new Date(data.dateOfBirth),
      };
      const response = await apiRequest("POST", "/api/employees/register", employeeData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Welcome to The Evening Trash Team!",
        description: "Your employee account has been created successfully.",
      });
      onSuccess?.();
    },
    onError: (error: any) => {
      toast({
        title: "Registration Failed",
        description: error.message || "Unable to create your employee account. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: EmployeeFormData) => {
    setIsSubmitting(true);
    createEmployee.mutate(data);
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="phone">Phone Number</Label>
          <Input
            id="phone"
            {...form.register("phone")}
            placeholder="(555) 123-4567"
          />
          {form.formState.errors.phone && (
            <p className="text-sm text-red-600 mt-1">{form.formState.errors.phone.message}</p>
          )}
        </div>
        <div>
          <Label htmlFor="dateOfBirth">Date of Birth</Label>
          <Input
            id="dateOfBirth"
            type="date"
            {...form.register("dateOfBirth")}
          />
          {form.formState.errors.dateOfBirth && (
            <p className="text-sm text-red-600 mt-1">{form.formState.errors.dateOfBirth.message}</p>
          )}
        </div>
      </div>

      <div>
        <Label htmlFor="streetAddress">Street Address</Label>
        <Input
          id="streetAddress"
          {...form.register("streetAddress")}
          placeholder="123 Main Street"
        />
        {form.formState.errors.streetAddress && (
          <p className="text-sm text-red-600 mt-1">{form.formState.errors.streetAddress.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="city">City</Label>
          <Input
            id="city"
            {...form.register("city")}
            placeholder="Your City"
          />
          {form.formState.errors.city && (
            <p className="text-sm text-red-600 mt-1">{form.formState.errors.city.message}</p>
          )}
        </div>
        <div>
          <Label htmlFor="state">State</Label>
          <Input
            id="state"
            {...form.register("state")}
            placeholder="CA"
            maxLength={2}
          />
          {form.formState.errors.state && (
            <p className="text-sm text-red-600 mt-1">{form.formState.errors.state.message}</p>
          )}
        </div>
      </div>

      <div>
        <Label htmlFor="zipCode">ZIP Code</Label>
        <Input
          id="zipCode"
          {...form.register("zipCode")}
          placeholder="12345"
        />
        {form.formState.errors.zipCode && (
          <p className="text-sm text-red-600 mt-1">{form.formState.errors.zipCode.message}</p>
        )}
      </div>

      <div className="p-4 bg-blue-50 rounded-lg">
        <h4 className="font-semibold text-blue-900 mb-2">Next Steps After Registration:</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Complete your W-9 tax form</li>
          <li>• Set up banking information for payments</li>
          <li>• Get assigned to routes and start earning $20 per route</li>
        </ul>
      </div>

      <Button 
        type="submit" 
        className="w-full" 
        disabled={isSubmitting || createEmployee.isPending}
      >
        {isSubmitting || createEmployee.isPending ? "Creating Account..." : "Join Our Team"}
      </Button>
    </form>
  );
}