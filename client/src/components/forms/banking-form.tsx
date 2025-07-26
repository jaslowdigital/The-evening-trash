import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Building, Shield, AlertCircle, Eye, EyeOff } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

const bankingSchema = z.object({
  bankName: z.string().min(2, "Bank name is required"),
  bankAccountNumber: z.string().min(8, "Account number must be at least 8 digits").max(17, "Account number too long"),
  bankRoutingNumber: z.string().length(9, "Routing number must be exactly 9 digits"),
  confirmAccountNumber: z.string(),
}).refine((data) => data.bankAccountNumber === data.confirmAccountNumber, {
  message: "Account numbers don't match",
  path: ["confirmAccountNumber"],
});

type BankingFormData = z.infer<typeof bankingSchema>;

interface BankingFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function BankingForm({ onSuccess, onCancel }: BankingFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAccountNumber, setShowAccountNumber] = useState(false);
  const [showConfirmAccount, setShowConfirmAccount] = useState(false);

  const form = useForm<BankingFormData>({
    resolver: zodResolver(bankingSchema),
    defaultValues: {
      bankName: "",
      bankAccountNumber: "",
      bankRoutingNumber: "",
      confirmAccountNumber: "",
    },
  });

  const submitBankingMutation = useMutation({
    mutationFn: async (data: BankingFormData) => {
      const { confirmAccountNumber, ...submitData } = data;
      const response = await apiRequest("POST", "/api/employees/banking", submitData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Banking Information Updated",
        description: "Your banking information has been saved securely for direct deposit payments.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/employees/dashboard"] });
      onSuccess?.();
    },
    onError: (error: Error) => {
      console.error("Banking update error:", error);
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update banking information. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: BankingFormData) => {
    setIsSubmitting(true);
    try {
      await submitBankingMutation.mutateAsync(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  const validateRoutingNumber = (value: string) => {
    // Basic routing number validation using checksum algorithm
    if (value.length !== 9) return false;
    
    const digits = value.split('').map(Number);
    const checksum = (
      3 * (digits[0] + digits[3] + digits[6]) +
      7 * (digits[1] + digits[4] + digits[7]) +
      (digits[2] + digits[5] + digits[8])
    ) % 10;
    
    return checksum === 0;
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building className="w-5 h-5" />
          Direct Deposit Banking Information
        </CardTitle>
        <Alert>
          <Shield className="h-4 w-4" />
          <AlertDescription>
            Your banking information is encrypted and stored securely. This information is used solely 
            for processing your direct deposit payments as an independent contractor.
          </AlertDescription>
        </Alert>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Bank Account Details</h3>
              
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="bankName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bank Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Bank of America, Wells Fargo, Chase" {...field} />
                      </FormControl>
                      <FormDescription>
                        Enter the full name of your bank or credit union
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="bankRoutingNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Routing Number</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="123456789"
                          maxLength={9}
                          {...field}
                          onChange={(e) => {
                            const value = e.target.value.replace(/\D/g, '');
                            field.onChange(value);
                          }}
                        />
                      </FormControl>
                      <FormDescription>
                        9-digit number found on your checks or bank statement. Used to identify your bank.
                      </FormDescription>
                      {field.value && field.value.length === 9 && !validateRoutingNumber(field.value) && (
                        <div className="text-sm text-destructive">
                          Please verify your routing number. The checksum validation failed.
                        </div>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="bankAccountNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Account Number</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input 
                            type={showAccountNumber ? "text" : "password"}
                            placeholder="Enter your checking account number"
                            {...field}
                            onChange={(e) => {
                              const value = e.target.value.replace(/\D/g, '');
                              field.onChange(value);
                            }}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                            onClick={() => setShowAccountNumber(!showAccountNumber)}
                          >
                            {showAccountNumber ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </FormControl>
                      <FormDescription>
                        Your checking account number (8-17 digits). This must be a checking account for direct deposit.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="confirmAccountNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirm Account Number</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input 
                            type={showConfirmAccount ? "text" : "password"}
                            placeholder="Re-enter your account number"
                            {...field}
                            onChange={(e) => {
                              const value = e.target.value.replace(/\D/g, '');
                              field.onChange(value);
                            }}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                            onClick={() => setShowConfirmAccount(!showConfirmAccount)}
                          >
                            {showConfirmAccount ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </FormControl>
                      <FormDescription>
                        Please re-enter your account number to confirm
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <Separator />

            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Important:</strong>
                <ul className="list-disc list-inside mt-2 space-y-1 text-sm">
                  <li>Only provide checking account information (not savings accounts)</li>
                  <li>Ensure all information is accurate to avoid payment delays</li>
                  <li>You can update this information at any time from your dashboard</li>
                  <li>First direct deposit may take 1-2 business days to process</li>
                </ul>
              </AlertDescription>
            </Alert>

            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-sm mb-2">Payment Schedule</h4>
              <p className="text-sm text-gray-600">
                Direct deposits are processed every Friday for work completed during the previous week. 
                You'll receive $20 for each completed route of 10+ addresses.
              </p>
            </div>

            {/* Form Actions */}
            <div className="flex gap-4 pt-6">
              {onCancel && (
                <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
                  Cancel
                </Button>
              )}
              <Button
                type="submit"
                disabled={isSubmitting || submitBankingMutation.isPending}
                className="flex-1"
              >
                {isSubmitting || submitBankingMutation.isPending ? (
                  <>
                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                    Saving Banking Info...
                  </>
                ) : (
                  "Save Banking Information"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
