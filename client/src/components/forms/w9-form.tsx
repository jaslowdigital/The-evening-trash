import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { FileText, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

const w9Schema = z.object({
  businessName: z.string().optional(),
  businessType: z.enum(['individual', 'corporation', 'partnership', 'limited-liability-company', 'other']),
  taxClassification: z.string().min(1, "Tax classification is required"),
  exemptPayeeCode: z.string().optional(),
  exemptFromFatca: z.boolean().default(false),
  addressLine1: z.string().min(5, "Address is required"),
  addressLine2: z.string().optional(),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  zipCode: z.string().min(5, "ZIP code is required"),
  listAccountNumbers: z.string().optional(),
  requestorName: z.string().min(1, "Requestor name is required").default("The Evening Trash LLC"),
  requestorAddress: z.string().min(1, "Requestor address is required").default("123 Business St, Boston, MA 02101"),
});

type W9FormData = z.infer<typeof w9Schema>;

interface W9FormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function W9Form({ onSuccess, onCancel }: W9FormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<W9FormData>({
    resolver: zodResolver(w9Schema),
    defaultValues: {
      businessName: "",
      businessType: "individual",
      taxClassification: "Individual/sole proprietor",
      exemptPayeeCode: "",
      exemptFromFatca: false,
      addressLine1: "",
      addressLine2: "",
      city: "",
      state: "",
      zipCode: "",
      listAccountNumbers: "",
      requestorName: "The Evening Trash LLC",
      requestorAddress: "123 Business St, Boston, MA 02101",
    },
  });

  const submitW9Mutation = useMutation({
    mutationFn: async (data: W9FormData) => {
      const response = await apiRequest("POST", "/api/employees/w9", {
        ...data,
        signedDate: new Date().toISOString(),
        submittedAt: new Date().toISOString(),
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "W-9 Form Submitted",
        description: "Your W-9 form has been submitted successfully and is pending approval.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/employees/dashboard"] });
      onSuccess?.();
    },
    onError: (error: Error) => {
      console.error("W-9 submission error:", error);
      toast({
        title: "Submission Failed", 
        description: error.message || "Failed to submit W-9 form. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: W9FormData) => {
    setIsSubmitting(true);
    try {
      await submitW9Mutation.mutateAsync(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  const businessType = form.watch("businessType");

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Form W-9: Request for Taxpayer Identification Number and Certification
        </CardTitle>
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            This form is required for all independent contractors. Please complete all sections accurately.
            The information provided will be used for tax reporting purposes.
          </AlertDescription>
        </Alert>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Part I: Taxpayer Identification Number */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Part I: Taxpayer Identification Number (TIN)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="businessName"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>
                        Name (Business name/disregarded entity name, if different from above)
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="Leave blank if individual" {...field} />
                      </FormControl>
                      <FormDescription>
                        Only fill this if you have a business name different from your legal name
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="businessType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Federal Tax Classification</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="individual">Individual/sole proprietor or single-member LLC</SelectItem>
                          <SelectItem value="corporation">C Corporation</SelectItem>
                          <SelectItem value="partnership">Partnership</SelectItem>
                          <SelectItem value="limited-liability-company">Multi-member LLC</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="taxClassification"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tax Classification Details</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder={
                            businessType === 'individual' ? "Individual/sole proprietor" :
                            businessType === 'corporation' ? "Corporation" :
                            businessType === 'partnership' ? "Partnership" :
                            businessType === 'limited-liability-company' ? "LLC" :
                            "Specify classification"
                          }
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>
                        Enter your specific tax classification
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <Separator />

            {/* Part II: Certification */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Part II: Address Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="addressLine1"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Address (number, street, and apt. or suite no.)</FormLabel>
                      <FormControl>
                        <Input placeholder="123 Main Street, Apt 4B" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="addressLine2"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Address Line 2 (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="Additional address information" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>City</FormLabel>
                      <FormControl>
                        <Input placeholder="Boston" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="state"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>State</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select state" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="MA">Massachusetts</SelectItem>
                          <SelectItem value="NY">New York</SelectItem>
                          <SelectItem value="CT">Connecticut</SelectItem>
                          <SelectItem value="RI">Rhode Island</SelectItem>
                          <SelectItem value="NH">New Hampshire</SelectItem>
                          <SelectItem value="VT">Vermont</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="zipCode"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>ZIP Code</FormLabel>
                      <FormControl>
                        <Input placeholder="02101" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <Separator />

            {/* Part III: Certification and Additional Information */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Part III: Additional Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="exemptPayeeCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Exempt Payee Code (if applicable)</FormLabel>
                      <FormControl>
                        <Input placeholder="Leave blank if not exempt" {...field} />
                      </FormControl>
                      <FormDescription>
                        Most individual contractors can leave this blank
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="exemptFromFatca"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>
                          Exempt from FATCA reporting code (if applicable)
                        </FormLabel>
                        <FormDescription>
                          Check only if you are exempt from FATCA reporting
                        </FormDescription>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="listAccountNumbers"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>List account numbers (if requested by requester)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Enter any account numbers if specifically requested" 
                          className="min-h-[80px]"
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>
                        Only complete if The Evening Trash has specifically requested account numbers
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <Separator />

            {/* Requestor Information */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Requestor Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="requestorName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Requestor's Name</FormLabel>
                      <FormControl>
                        <Input {...field} disabled />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="requestorAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Requestor's Address</FormLabel>
                      <FormControl>
                        <Input {...field} disabled />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <Separator />

            {/* Certification Notice */}
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Certification:</strong> Under penalties of perjury, I certify that:
                <ul className="list-disc list-inside mt-2 space-y-1 text-sm">
                  <li>The number shown on this form is my correct taxpayer identification number</li>
                  <li>I am not subject to backup withholding because: (a) I am exempt from backup withholding, or (b) I have not been notified by the IRS that I am subject to backup withholding</li>
                  <li>I am a U.S. citizen or other U.S. person</li>
                  <li>The FATCA code(s) entered on this form (if any) indicating that I am exempt from FATCA reporting is correct</li>
                </ul>
              </AlertDescription>
            </Alert>

            {/* Form Actions */}
            <div className="flex gap-4 pt-6">
              {onCancel && (
                <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
                  Cancel
                </Button>
              )}
              <Button
                type="submit"
                disabled={isSubmitting || submitW9Mutation.isPending}
                className="flex-1"
              >
                {isSubmitting || submitW9Mutation.isPending ? (
                  <>
                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                    Submitting W-9...
                  </>
                ) : (
                  "Submit W-9 Form"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
