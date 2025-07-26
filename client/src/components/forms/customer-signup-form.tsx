import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertCustomerSchema } from "@shared/schema";

const customerFormSchema = insertCustomerSchema.extend({
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  streetAddress: z.string().min(1, "Street address is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(2, "State is required"),
  zipCode: z.string().min(5, "ZIP code is required"),
  subscriptionPlan: z.enum(["auto-pay", "manual-pay"]),
});

type CustomerFormData = z.infer<typeof customerFormSchema>;

interface CustomerSignupFormProps {
  onSuccess?: () => void;
}

export default function CustomerSignupForm({ onSuccess }: CustomerSignupFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<CustomerFormData>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: {
      subscriptionPlan: "auto-pay",
    },
  });

  const createCustomer = useMutation({
    mutationFn: async (data: CustomerFormData) => {
      const response = await apiRequest("POST", "/api/customers/register", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Welcome to The Evening Trash!",
        description: "Your account has been created successfully.",
      });
      onSuccess?.();
    },
    onError: (error: any) => {
      toast({
        title: "Registration Failed",
        description: error.message || "Unable to create your account. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CustomerFormData) => {
    setIsSubmitting(true);
    createCustomer.mutate(data);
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
        <Label htmlFor="pickupDay">Preferred Pickup Day</Label>
        <Select onValueChange={(value) => form.setValue("pickupDay", value)}>
          <SelectTrigger>
            <SelectValue placeholder="Select a day" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="monday">Monday</SelectItem>
            <SelectItem value="tuesday">Tuesday</SelectItem>
            <SelectItem value="wednesday">Wednesday</SelectItem>
            <SelectItem value="thursday">Thursday</SelectItem>
            <SelectItem value="friday">Friday</SelectItem>
            <SelectItem value="saturday">Saturday</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label>Subscription Plan</Label>
        <RadioGroup
          defaultValue="auto-pay"
          onValueChange={(value) => form.setValue("subscriptionPlan", value as "auto-pay" | "manual-pay")}
          className="mt-2"
        >
          <div className="flex items-center space-x-2 p-3 border rounded-lg">
            <RadioGroupItem value="auto-pay" id="auto-pay" />
            <Label htmlFor="auto-pay" className="flex-1 cursor-pointer">
              <div className="font-semibold">Auto-Pay - $20/month</div>
              <div className="text-sm text-gray-600">Automatic monthly billing</div>
            </Label>
          </div>
          <div className="flex items-center space-x-2 p-3 border rounded-lg">
            <RadioGroupItem value="manual-pay" id="manual-pay" />
            <Label htmlFor="manual-pay" className="flex-1 cursor-pointer">
              <div className="font-semibold">Manual Pay - $25/month</div>
              <div className="text-sm text-gray-600">Pay manually each month</div>
            </Label>
          </div>
        </RadioGroup>
      </div>

      <div>
        <Label htmlFor="pickupInstructions">Pickup Instructions (Optional)</Label>
        <Textarea
          id="pickupInstructions"
          {...form.register("pickupInstructions")}
          placeholder="Any special instructions for pickup..."
          rows={3}
        />
      </div>

      <Button 
        type="submit" 
        className="w-full" 
        disabled={isSubmitting || createCustomer.isPending}
      >
        {isSubmitting || createCustomer.isPending ? "Creating Account..." : "Create Account"}
      </Button>
    </form>
  );
}