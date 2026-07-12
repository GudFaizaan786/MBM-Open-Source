import { AppLayout } from "@/components/layout/app-layout";
import { useGetMe, useUpdateMe, getGetMeQueryKey } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, ShieldCheck } from "lucide-react";

const formSchema = z.object({
  displayName: z.string().min(2, "Name must be at least 2 characters"),
  username: z.string().min(3, "Username must be at least 3 characters").regex(/^[a-zA-Z0-9_-]+$/, "Alphanumeric and underscores only"),
  bio: z.string().max(160).optional(),
  branch: z.string().optional(),
  year: z.string().optional(),
  batchYear: z.coerce.number().int().min(2015).max(2030).optional().nullable(),
  section: z.string().max(4).optional().nullable(),
  collegeEmail: z
    .string()
    .optional()
    .nullable()
    .refine(
      (v) => !v || v.endsWith("@mbm.ac.in") || v.endsWith("@mits.ac.in"),
      "Must be a valid @mbm.ac.in or @mits.ac.in email"
    ),
  shareableCardEnabled: z.boolean().optional(),
});

export default function Settings() {
  const { data: me, isLoading } = useGetMe();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const updateMe = useUpdateMe({
    mutation: {
      onSuccess: () => {
        toast({ title: "Profile updated successfully" });
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
      },
      onError: (err: any) => {
        toast({ title: "Failed to update profile", description: err.message, variant: "destructive" });
      }
    }
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      displayName: "",
      username: "",
      bio: "",
      branch: "",
      year: "",
      batchYear: null,
      section: null,
      collegeEmail: null,
      shareableCardEnabled: true,
    },
  });

  useEffect(() => {
    if (me) {
      form.reset({
        displayName: (me as any).displayName || "",
        username: (me as any).username || "",
        bio: (me as any).bio || "",
        branch: (me as any).branch || "",
        year: (me as any).year || "",
        batchYear: (me as any).batchYear ?? null,
        section: (me as any).section ?? null,
        collegeEmail: (me as any).collegeEmail ?? null,
        shareableCardEnabled: (me as any).shareableCardEnabled ?? true,
      });
    }
  }, [me, form]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    updateMe.mutate({ data: values as any });
  }

  if (isLoading) {
    return (
      <AppLayout>
        <div className="max-w-2xl mx-auto space-y-6">
          <Skeleton className="h-10 w-1/3" />
          <Skeleton className="h-[400px] w-full" />
        </div>
      </AppLayout>
    );
  }

  const emailVerified = (me as any)?.emailVerified;

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-1">Manage your account settings and campus profile.</p>
        </div>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Public Profile</CardTitle>
            <CardDescription>This information will be displayed publicly on your profile.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="displayName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl><Input {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Username</FormLabel>
                      <FormControl>
                        <div className="flex items-center">
                          <div className="bg-muted px-3 py-2 border border-r-0 border-border rounded-l-md text-muted-foreground text-sm font-mono">
                            mbm-osc.app/u/
                          </div>
                          <Input className="rounded-l-none" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="bio"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bio</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Tell us a little bit about yourself" className="resize-none" {...field} />
                      </FormControl>
                      <FormDescription>Maximum 160 characters.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid sm:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="branch"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Branch / Department</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || undefined}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select a branch" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="CSE">Computer Science</SelectItem>
                            <SelectItem value="IT">Information Technology</SelectItem>
                            <SelectItem value="ECE">Electronics & Communication</SelectItem>
                            <SelectItem value="EE">Electrical Engineering</SelectItem>
                            <SelectItem value="ME">Mechanical Engineering</SelectItem>
                            <SelectItem value="CE">Civil Engineering</SelectItem>
                            <SelectItem value="PIE">Production & Industrial</SelectItem>
                            <SelectItem value="MIN">Mining Engineering</SelectItem>
                            <SelectItem value="ARCH">Architecture</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="year"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Year of Study</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || undefined}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select year" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="1st Year">1st Year</SelectItem>
                            <SelectItem value="2nd Year">2nd Year</SelectItem>
                            <SelectItem value="3rd Year">3rd Year</SelectItem>
                            <SelectItem value="4th Year">4th Year</SelectItem>
                            <SelectItem value="Alumni">Alumni</SelectItem>
                            <SelectItem value="Faculty">Faculty</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="batchYear"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Batch Year</FormLabel>
                        <Select
                          onValueChange={(v) => field.onChange(v ? parseInt(v) : null)}
                          value={field.value != null ? String(field.value) : undefined}
                        >
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select batch year" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {[2020, 2021, 2022, 2023, 2024, 2025, 2026].map((y) => (
                              <SelectItem key={y} value={String(y)}>{y}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="section"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Section</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. A, B, C"
                            maxLength={4}
                            {...field}
                            value={field.value ?? ""}
                            onChange={(e) => field.onChange(e.target.value || null)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="collegeEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        College Email
                        {emailVerified && (
                          <Badge variant="outline" className="gap-1 text-green-500 border-green-500/30 text-xs">
                            <CheckCircle2 className="h-3 w-3" />
                            Verified
                          </Badge>
                        )}
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="you@mbm.ac.in"
                          {...field}
                          value={field.value ?? ""}
                          onChange={(e) => field.onChange(e.target.value || null)}
                        />
                      </FormControl>
                      <FormDescription className="flex items-center gap-1 text-xs">
                        <ShieldCheck className="h-3 w-3" />
                        Must end in @mbm.ac.in or @mits.ac.in
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="shareableCardEnabled"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-lg border border-border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-sm font-medium">Shareable Contribution Card</FormLabel>
                        <FormDescription className="text-xs">
                          Allow others to view your contribution card publicly
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch checked={field.value ?? true} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <div className="flex justify-end">
                  <Button type="submit" disabled={updateMe.isPending}>
                    {updateMe.isPending ? "Saving..." : "Update profile"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
